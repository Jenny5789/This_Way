import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import Footprint from "./pages/Footprint";
import MyPage from "./pages/MyPage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import { mockFootprints } from "./data/mockFootprints";
import { fetchMe } from "./services/authApi";

function App() {
  const [fontSize, setFontSize] = useState("medium");
  const [footprints, setFootprints] = useState(mockFootprints);
  // 찜한 코스는 id가 아니라 코스 정보 전체를 저장한다. (마이페이지가 DB 코스를 그대로 보여주기 위해)
  const [favorites, setFavorites] = useState([]);
  const favoriteIds = favorites.map((c) => c.id);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const sizes = { small: "14px", medium: "16px", large: "18px" };
    document.documentElement.style.fontSize = sizes[fontSize];
  }, [fontSize]);

  useEffect(() => {
    const savedToken = localStorage.getItem("access_token");
    if (!savedToken) {
      setAuthChecked(true);
      return;
    }
    fetchMe(savedToken)
      .then((data) => {
        setUser(data);
        setToken(savedToken);
      })
      .catch(() => localStorage.removeItem("access_token"))
      .finally(() => setAuthChecked(true));
  }, []);

  const handleLoginSuccess = (newToken, userData) => {
    localStorage.setItem("access_token", newToken);
    setUser(userData);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    setUser(null);
    setToken(null);
  };

  const addFootprint = (course) => {
    const now = new Date();
    const newFootprint = {
      id: Date.now(),
      courseName: course.name,
      date: now.toISOString().slice(0, 10),
      time: now.toTimeString().slice(0, 5),
      distance: course.distance,
      rating: null,
    };
    setFootprints((prev) => [newFootprint, ...prev]);
    return newFootprint;
  };

  const updateFootprintRating = (footprintId, rating) => {
    setFootprints((prev) =>
      prev.map((f) => (f.id === footprintId ? { ...f, rating } : f))
    );
  };

  const toggleFavorite = (course) => {
    setFavorites((prev) =>
      prev.some((c) => c.id === course.id)
        ? prev.filter((c) => c.id !== course.id)
        : [...prev, { ...course, recommended: false }]
    );
  };

  if (!authChecked) {
    return <div className="min-h-screen bg-cream" />;
  }

  return (
    <div className="min-h-screen bg-cream">
      <Header user={user} onLogout={handleLogout} />
      <main className="mx-auto max-w-[1240px] px-6 py-8">
        <Routes>
          <Route
            path="/"
            element={
              <Home
                onStamp={addFootprint}
                onRate={updateFootprintRating}
                footprints={footprints}
                onToggleFavorite={toggleFavorite}
                favoriteIds={favoriteIds}
              />
            }
          />
          <Route
            path="/footprint"
            element={<Footprint footprints={footprints} onRate={updateFootprintRating} />}
          />
          <Route
            path="/mypage"
            element={
              user ? (
                <MyPage
                  token={token}
                  favorites={favorites}
                  favoriteIds={favoriteIds}
                  onToggleFavorite={toggleFavorite}
                  footprints={footprints}
                  onStamp={addFootprint}
                  onRate={updateFootprintRating}
                  fontSize={fontSize}
                  setFontSize={setFontSize}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/login"
            element={user ? <Navigate to="/" replace /> : <Login onLoginSuccess={handleLoginSuccess} />}
          />
          <Route
            path="/signup"
            element={user ? <Navigate to="/" replace /> : <Signup />}
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;