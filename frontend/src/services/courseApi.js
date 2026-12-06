const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export async function fetchRecommendedCourses({ lat, lng, radiusKm = 10, difficulty }) {
  const params = new URLSearchParams({
    lat: lat,
    lng: lng,
    radius_km: radiusKm,
  });
  if (difficulty && difficulty !== "all") {
    params.append("preferred_difficulty", difficulty);
  }

  const res = await fetch(`${API_BASE_URL}/courses/recommend?${params.toString()}`);
  if (!res.ok) throw new Error("코스를 불러오지 못했어요.");
  return res.json(); // { weather: {...}, courses: [...] }
}