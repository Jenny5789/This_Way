const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

export async function searchLocation(query) {
  const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=1&appid=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("지역을 찾지 못했어요.");
  const results = await res.json();
  if (results.length === 0) throw new Error("검색 결과가 없어요.");
  return results[0];
}

export async function fetchWeatherByCoords(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=kr&appid=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("날씨 정보를 가져오지 못했어요.");
  return res.json();
}

export async function fetchForecastByCoords(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&lang=kr&appid=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("예보 정보를 가져오지 못했어요.");
  const data = await res.json();

  const dailyMap = new Map();
  data.list.forEach((entry) => {
    const date = entry.dt_txt.slice(0, 10);
    const hour = entry.dt_txt.slice(11, 13);
    if (hour === "12" && !dailyMap.has(date)) {
      dailyMap.set(date, entry);
    }
  });
  return Array.from(dailyMap.values());
}