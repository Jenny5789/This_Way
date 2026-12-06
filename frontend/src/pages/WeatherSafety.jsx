import { useState, useEffect } from "react";
import SubTabs from "../components/SubTabs";
import WeatherIcon from "../components/WeatherIcon";
import { searchLocation, fetchWeatherByCoords, fetchForecastByCoords } from "../services/weatherApi";
import { mockCourses } from "../data/mockCourses";

const subTabs = [
  { key: "weather", label: "날씨", icon: "🌤️" },
  { key: "safety", label: "안전안내", icon: "⚠️" },
];

function getSafetyWarning(weather) {
  const main = weather.weather[0].main;
  const temp = weather.main.temp;

  if (main === "Rain" || main === "Thunderstorm") {
    return { level: "주의", message: "비가 오고 있어요. 미끄러운 구간을 조심하세요." };
  }
  if (main === "Snow") {
    return { level: "주의", message: "눈이 오고 있어요. 빙판길에 유의하세요." };
  }
  if (temp >= 33) {
    return { level: "경고", message: "폭염 수준의 더위예요. 무리한 야외 활동을 피하세요." };
  }
  if (temp <= -10) {
    return { level: "경고", message: "한파 수준의 추위예요. 보온에 신경 쓰세요." };
  }
  return null;
}

export default function WeatherSafety() {
  const [activeTab, setActiveTab] = useState("weather");
  const [locationName, setLocationName] = useState("Seoul");
  const [searchInput, setSearchInput] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [status, setStatus] = useState("loading");
  const [recentSearches, setRecentSearches] = useState([]);

  const loadWeather = async (query) => {
    setStatus("loading");
    try {
      const loc = await searchLocation(query);
      const [weatherData, forecastData] = await Promise.all([
        fetchWeatherByCoords(loc.lat, loc.lon),
        fetchForecastByCoords(loc.lat, loc.lon),
      ]);
      setWeather(weatherData);
      setForecast(forecastData);
      setLocationName(query);
      setStatus("done");

      setRecentSearches((prev) => {
        const next = [query, ...prev.filter((q) => q !== query)];
        return next.slice(0, 5);
      });
    } catch (err) {
      setStatus("error");
    }
  };

  useEffect(() => {
    loadWeather("Seoul");
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    loadWeather(searchInput.trim());
    setSearchInput("");
  };

  const removeRecentSearch = (query) => {
    setRecentSearches((prev) => prev.filter((q) => q !== query));
  };

  const suggestedCourses = mockCourses.slice(0, 3);

  return (
    <div>
      <h2 className="mb-6 text-xl font-semibold text-[#3f4636]">날씨·안전 안내</h2>

      <SubTabs tabs={subTabs} activeTab={activeTab} onChange={setActiveTab} />

      <form onSubmit={handleSearch} className="mb-3 flex max-w-md gap-2">
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="지역명을 검색하세요 (예: 부산)"
          className="flex-1 rounded-full border-[1.5px] border-[#8a9a6f] bg-white px-4 py-2 text-sm text-[#3f4636] placeholder:text-[#a39c86]"
        />
        <button
          type="submit"
          className="rounded-full border-[1.5px] border-[#4f5a3f] bg-[#6b7256] px-4 py-2 text-sm font-medium text-white"
        >
          검색
        </button>
      </form>

      {recentSearches.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <p className="text-xs font-medium text-[#7a7362]">최근 검색</p>
          {recentSearches.map((q) => (
            <div
              key={q}
              className="flex items-center gap-1 rounded-full border-[1.5px] border-[#c9bfa0] bg-white pl-3 pr-2 py-1 text-xs text-[#5c614c]"
            >
              <button onClick={() => loadWeather(q)}>{q}</button>
              <button
                onClick={() => removeRecentSearch(q)}
                className="text-[#a39c86]"
                aria-label={`${q} 삭제`}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {status === "loading" && (
        <p className="py-10 text-center text-[#a39c86]">날씨를 불러오는 중...</p>
      )}

      {status === "error" && (
        <p className="py-10 text-center text-[#a39c86]">
          날씨 정보를 가져오지 못했어요. 지역명을 다시 확인해주세요.
        </p>
      )}

      {status === "done" && activeTab === "weather" && (
        <div>
          <div className="mb-6 grid grid-cols-1 gap-0 overflow-hidden rounded-2xl border-[1.5px] border-[#8a9a6f] bg-[#f1f4ec] md:grid-cols-[280px_1fr]">
            <div className="flex flex-col items-center justify-center gap-1 p-6 text-center">
              <p className="text-sm text-[#7a7362]">{locationName}</p>
              <WeatherIcon main={weather.weather[0].main} size={32} />
              <p className="text-3xl font-bold text-[#3f4636]">{Math.round(weather.main.temp)}°C</p>
              <p className="text-xs text-[#5c614c]">{weather.weather[0].description}</p>
              <div className="mt-3 flex gap-4 border-t border-[#d9d2bd] pt-3">
                <div className="text-center">
                  <p className="text-[10px] text-[#7a7362]">체감</p>
                  <p className="text-xs text-[#3f4636]">{Math.round(weather.main.feels_like)}°</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-[#7a7362]">습도</p>
                  <p className="text-xs text-[#3f4636]">{weather.main.humidity}%</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-[#7a7362]">풍속</p>
                  <p className="text-xs text-[#3f4636]">{weather.wind.speed}m/s</p>
                </div>
              </div>
            </div>

            <div className="border-t border-[#d9d2bd] p-6 md:border-l md:border-t-0">
              <p className="mb-3 text-sm font-medium text-[#7a7362]">{locationName} 5일 예보</p>
              <div className="grid grid-cols-5 gap-2">
                {forecast.map((day) => (
                  <div key={day.dt_txt} className="flex flex-col items-center gap-1 rounded-lg bg-white/60 p-2">
                    <span className="text-xs text-[#7a7362]">{day.dt_txt.slice(5, 10)}</span>
                    <WeatherIcon main={day.weather[0].main} size={20} />
                    <span className="text-sm font-medium text-[#3f4636]">{Math.round(day.main.temp)}°</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="mb-3 text-left text-sm font-semibold text-[#7a7362]">오늘 같은 날씨엔 이런 코스 어때요?</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {suggestedCourses.map((course) => (
              <div
                key={course.id}
                className="rounded-xl border-[1.5px] border-[#8a9a6f] bg-[#f1f4ec] p-4"
              >
                <p className="text-sm font-medium text-[#3f4636]">{course.name}</p>
                <p className="mt-1 text-xs text-[#7a7362]">
                  {course.distance}km {course.verified && "· 검증됨"}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {status === "done" && activeTab === "safety" && (
        <div className="max-w-2xl">
          {(() => {
            const warning = getSafetyWarning(weather);
            return warning ? (
              <div className="rounded-xl border-[1.5px] border-red-300 bg-red-50 p-4">
                <p className="text-sm font-semibold text-red-700">⚠ {warning.level}</p>
                <p className="mt-1 text-sm text-red-600">{warning.message}</p>
              </div>
            ) : (
              <p className="py-10 text-center text-[#a39c86]">현재 특별한 안전 경고가 없어요.</p>
            );
          })()}
        </div>
      )}
    </div>
  );
}