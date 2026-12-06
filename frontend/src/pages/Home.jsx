import { useState, useEffect, useRef } from "react";
import CourseList from "../components/CourseList";
import { fetchRecommendedCourses } from "../services/courseApi";

const filters = [
  { key: "all", label: "전체" },
  { key: "easy", label: "쉬움" },
  { key: "medium", label: "보통" },
  { key: "hard", label: "어려움" },
];

function formatOpenTime(course) {
  if (!course.open_time && !course.close_time) return "24시간";
  return `${course.open_time} ~ ${course.close_time}`;
}

function toCardCourse(course) {
  return {
    id: course.id,
    name: course.name,
    distance: course.distance_km,
    verified: course.is_verified,
    roadside: course.is_road_adjacent,
    openTime: formatOpenTime(course),
    difficulty: course.difficulty,
  };
}

function getRegionName(lat, lng, callback) {
  if (!window.kakao || !window.kakao.maps || !window.kakao.maps.services) {
    callback(null);
    return;
  }
  const geocoder = new window.kakao.maps.services.Geocoder();
  geocoder.coord2RegionCode(lng, lat, (result, status) => {
    if (status === window.kakao.maps.services.Status.OK) {
      const region = result.find((r) => r.region_type === "H") || result[0];
      callback(region ? `${region.region_2depth_name}` : null);
    } else {
      callback(null);
    }
  });
}

export default function Home({ onStamp, onRate, footprints, onToggleFavorite, favoriteIds }) {
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [rawCourses, setRawCourses] = useState([]);
  const [weather, setWeather] = useState(null);
  const [status, setStatus] = useState("loading");
  const [locationName, setLocationName] = useState(null);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  const loadCourses = (lat, lng, difficulty) => {
    setStatus("loading");
    fetchRecommendedCourses({ lat, lng, radiusKm: 15, difficulty })
      .then((data) => {
        setRawCourses(data.courses);
        setWeather(data.weather);
        setStatus("done");
      })
      .catch(() => setStatus("error"));
  };

  const renderMap = (lat, lng) => {
    if (!window.kakao || !window.kakao.maps || !mapContainerRef.current) return;

    const position = new window.kakao.maps.LatLng(lat, lng);

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = new window.kakao.maps.Map(mapContainerRef.current, {
        center: position,
        level: 5,
      });
      markerRef.current = new window.kakao.maps.Marker({ position });
      markerRef.current.setMap(mapInstanceRef.current);
    } else {
      mapInstanceRef.current.setCenter(position);
      markerRef.current.setPosition(position);
    }
  };

  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus("error");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        loadCourses(latitude, longitude, activeFilter);
        getRegionName(latitude, longitude, setLocationName);
        renderMap(latitude, longitude);
      },
      () => setStatus("error")
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterChange = (key) => {
    setActiveFilter(key);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        loadCourses(pos.coords.latitude, pos.coords.longitude, key);
      },
      () => setStatus("error")
    );
  };

  const displayedCourses = rawCourses.map(toCardCourse);

  return (
    <div>
      <div className="mb-6 grid grid-cols-1 gap-0 overflow-hidden rounded-2xl border-[1.5px] border-[#e4dcc8] bg-white md:grid-cols-2">
        <div className="flex flex-col justify-center gap-3 p-8">
          <p className="text-2xl font-semibold leading-snug text-[#3f4636]">
            오늘, 어디서 걷고
            <br />
            달려볼까요?
          </p>

          {locationName && (
            <p className="flex items-center gap-1 text-xs font-medium text-[#5c6a4f]">
              📍 현재 위치: {locationName}
            </p>
          )}

          <p className="text-sm text-[#7a7362]">
            {weather
              ? `현재 ${weather.condition} · 체감 ${Math.round(weather.feels_like)}° · 이 조건을 반영해 추천해요.`
              : "안전도, 날씨, 실시간 재난정보를 반영해 지금 이 순간 가장 좋은 코스를 추천해요."}
          </p>

          <div className="mt-2 flex gap-2">
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="지역을 검색하거나 지도에서 선택"
              className="flex-1 rounded-lg border-[1.5px] border-[#c9bfa0] bg-white px-3 py-2 text-sm text-[#3f4636] placeholder:text-[#a39c86]"
            />
            <button className="rounded-lg bg-[#6b7256] px-4 py-2 text-sm font-medium text-white">
              추천받기
            </button>
          </div>
        </div>

        <div ref={mapContainerRef} className="min-h-[280px] w-full" />
      </div>

      <div className="mb-4 flex gap-2">
        {filters.map((filter) => (
          <button
            key={filter.key}
            onClick={() => handleFilterChange(filter.key)}
            className={`rounded-full px-3 py-1.5 text-sm ${
              activeFilter === filter.key
                ? "border-[1.5px] border-[#4f5a3f] bg-[#6b7256] text-white"
                : "border-[1.5px] border-[#c9bfa0] bg-white text-[#5c614c]"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {status === "loading" && (
        <p className="py-10 text-center text-[#a39c86]">코스를 불러오는 중...</p>
      )}

      {status === "error" && (
        <p className="py-10 text-center text-[#a39c86]">
          위치 정보를 가져오지 못했어요. 브라우저 위치 권한을 확인해주세요.
        </p>
      )}

      {status === "done" && (
        <CourseList
          courses={displayedCourses}
          footprints={footprints}
          onStamp={onStamp}
          onRate={onRate}
          favoriteIds={favoriteIds}
          onToggleFavorite={onToggleFavorite}
          emptyMessage="조건에 맞는 코스가 없어요."
        />
      )}
    </div>
  );
}