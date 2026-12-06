import { useEffect, useMemo, useRef, useState } from "react";
import CourseList from "../components/CourseList";
import Icon from "../components/Icon";
import HomeMap from "../components/home/HomeMap";
import WeatherStrip from "../components/home/WeatherStrip";
import AiRecommendBanner from "../components/home/AiRecommendBanner";
import { fetchRecommendedCourses } from "../services/courseApi";
import { fetchWeatherByCoords } from "../services/weatherApi";
import { mockCourses } from "../data/mockCourses";
import {
  DEFAULT_LOCATION,
  buildAiMessage,
  fromBackendWeather,
  parseQuery,
  toCardCourse,
  toHomeWeather,
} from "../utils/homeData";

const EXAMPLES = ["조용한 코스", "가볍게 걷기", "저녁 러닝"];
const SAMPLE_WEATHER = { main: "Clear", description: "맑음", temp: 13, feelsLike: 12, humidity: 56, windSpeed: 2.8 };
const VISIBLE_COUNT = 3;

function getRegionName(lat, lng) {
  return new Promise((resolve) => {
    if (!window.kakao?.maps?.services) return resolve(null);
    const geocoder = new window.kakao.maps.services.Geocoder();
    geocoder.coord2RegionCode(lng, lat, (result, status) => {
      if (status !== window.kakao.maps.services.Status.OK) return resolve(null);
      const region = result.find((r) => r.region_type === "H") || result[0];
      resolve(region ? region.region_2depth_name : null);
    });
  });
}

function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("no geolocation"));
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      reject,
      { timeout: 8000 }
    );
  });
}

// 검색 조건에 맞는 코스를 앞으로 정렬 (AI 추천 API 연동 전 임시 로직)
function rankByQuery(courses, { difficulty, category }) {
  if (!difficulty && !category) return courses;
  const score = (c) => (c.category === category ? 2 : 0) + (c.difficulty === difficulty ? 1 : 0);
  return [...courses].sort((a, b) => score(b) - score(a));
}

export default function Home({ onStamp, onRate, footprints, onToggleFavorite, favoriteIds }) {
  const [location, setLocation] = useState(null);
  const [locationName, setLocationName] = useState(null);
  const [usingDefaultLocation, setUsingDefaultLocation] = useState(false);
  const [courses, setCourses] = useState([]);
  const [weather, setWeather] = useState(null);
  const [status, setStatus] = useState("loading");
  const [isSample, setIsSample] = useState(false);
  const [query, setQuery] = useState("");
  const [criteria, setCriteria] = useState({ difficulty: null, category: null });
  const [offset, setOffset] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const coursesRef = useRef(null);

  // 1) 위치 정하기: 권한이 없으면 기본 위치로
  useEffect(() => {
    getPosition()
      .then((pos) => setLocation(pos))
      .catch(() => {
        setUsingDefaultLocation(true);
        setLocation({ lat: DEFAULT_LOCATION.lat, lng: DEFAULT_LOCATION.lng });
      });
  }, []);

  // 2) 위치가 정해지면 지역명, 코스, 날씨 불러오기
  useEffect(() => {
    if (!location) return;
    let cancelled = false;
    const { lat, lng } = location;

    getRegionName(lat, lng).then((name) => {
      if (!cancelled) setLocationName(name ?? (usingDefaultLocation ? DEFAULT_LOCATION.name : null));
    });

    const coursesPromise = fetchRecommendedCourses({ lat, lng, radiusKm: 15, difficulty: criteria.difficulty })
      .then((data) => ({ courses: data.courses.map(toCardCourse), weather: fromBackendWeather(data.weather), sample: false }))
      .catch(() => ({ courses: mockCourses, weather: null, sample: true }));

    const weatherPromise = fetchWeatherByCoords(lat, lng)
      .then(toHomeWeather)
      .catch(() => null);

    Promise.all([coursesPromise, weatherPromise]).then(([c, w]) => {
      if (cancelled) return;
      setCourses(c.courses);
      setIsSample(c.sample);
      setWeather(w ?? c.weather ?? (c.sample ? SAMPLE_WEATHER : null));
      setOffset(0);
      setStatus("done");
    });

    return () => {
      cancelled = true;
    };
  }, [location, criteria.difficulty, usingDefaultLocation]);

  const ranked = useMemo(() => {
    const list = rankByQuery(courses, criteria);
    if (list.length === 0) return list;
    const shift = offset % list.length;
    return [...list.slice(shift), ...list.slice(0, shift)].map((c, i) => ({ ...c, recommended: i === 0 }));
  }, [courses, criteria, offset]);

  const visible = showAll ? ranked : ranked.slice(0, VISIBLE_COUNT);
  const aiMessage = buildAiMessage(weather, ranked[0]);

  const applyQuery = (text) => {
    setQuery(text);
    setCriteria(parseQuery(text));
    setOffset(0);
    coursesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      {/* 히어로 + 지도 */}
      <section className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_1fr]">
        <div className="relative overflow-hidden rounded-3xl border border-sand-200 bg-sand-100 shadow-card">
          <img
            src="/images/han-river.jpg"
            alt=""
            className="pointer-events-none absolute inset-y-0 right-0 h-full w-[75%] object-cover object-right"
          />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#f5efe2_0%,#f5efe2_38%,rgba(245,239,226,0.55)_58%,rgba(245,239,226,0)_85%)]" />
          <div className="relative flex h-full flex-col p-7 lg:p-9">
            <p className="flex items-center gap-2 text-sm font-medium text-ink-soft">
              <Icon name="leaf" size={18} className="text-moss-600" />
              안전하게 검증된 산책·러닝 코스
            </p>
            <h1 className="mt-4 text-[34px] font-extrabold leading-[1.25] tracking-tight text-ink lg:text-[42px]">
              오늘, 어디서 걷고
              <br />
              <span className="bg-[linear-gradient(transparent_62%,#dfe9a8_62%)] px-0.5">달려볼까요?</span>
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
              날씨와 안전까지 고려한 AI 추천으로
              <br />
              지금 딱 맞는 걷기·러닝 코스를 찾아드려요.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                applyQuery(query);
              }}
              className="mt-6 flex items-center gap-2 rounded-2xl border border-sand-200 bg-white p-1.5 pl-4 shadow-card"
            >
              <Icon name="sparkle" size={20} filled strokeWidth={0} className="shrink-0 text-sun" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="원하는 산책·러닝 코스를 입력해보세요"
                className="min-w-0 flex-1 bg-transparent py-2 text-[15px] text-ink outline-none placeholder:text-ink-mute"
              />
              <button
                type="submit"
                className="flex shrink-0 items-center gap-1.5 rounded-xl bg-moss-700 px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-moss-800"
              >
                <Icon name="sparkle" size={16} filled strokeWidth={0} className="text-[#e4f29a]" />
                AI 추천받기
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm text-ink-soft">예시로 찾아보기</span>
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => applyQuery(ex)}
                  className="flex items-center gap-1.5 rounded-full border border-sand-300 bg-white/90 px-4 py-1.5 text-sm text-ink-soft transition-colors hover:border-moss-400 hover:text-moss-700"
                >
                  <Icon name="search" size={14} />
                  {ex}
                </button>
              ))}
            </div>

            {usingDefaultLocation && (
              <p className="mt-4 text-xs text-ink-mute">
                위치 권한이 없어 {DEFAULT_LOCATION.name} 기준으로 보여드려요.
              </p>
            )}
          </div>
        </div>

        <HomeMap center={location} courses={ranked} weather={weather} locationName={locationName} />
      </section>

      <WeatherStrip weather={weather} locationName={locationName} />

      <AiRecommendBanner
        message={aiMessage}
        disabled={ranked.length === 0}
        onViewCourse={() => coursesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
        onShuffle={() => setOffset((o) => o + 1)}
      />

      {/* 추천 코스 */}
      <section ref={coursesRef} className="scroll-mt-24">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div className="flex items-start gap-3">
            <Icon name="signpost" size={36} strokeWidth={2.2} className="mt-0.5 text-moss-700" />
            <div>
              <h2 className="text-[26px] font-extrabold tracking-tight text-ink">지금 추천하는 코스</h2>
              <p className="mt-1 text-sm text-ink-soft">
                지금 날씨와 안전도를 반영해, 가장 걷기·달리기 좋은 코스를 골랐어요.
              </p>
            </div>
          </div>
          {ranked.length > VISIBLE_COUNT && (
            <button
              onClick={() => setShowAll((v) => !v)}
              className="flex shrink-0 items-center gap-0.5 text-sm font-semibold text-moss-700 hover:underline"
            >
              {showAll ? "접기" : "전체 코스 보기"}
              <Icon name="chevronRight" size={16} className={showAll ? "-rotate-90" : ""} />
            </button>
          )}
        </div>

        {isSample && status === "done" && (
          <p className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-sand-100 px-3 py-1 text-xs text-ink-soft">
            <Icon name="alert" size={13} />
            서버에 연결하지 못해 예시 코스를 보여드리고 있어요.
          </p>
        )}

        {status === "loading" ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[290px] animate-pulse rounded-3xl bg-sand-100" />
            ))}
          </div>
        ) : (
          <CourseList
            courses={visible}
            footprints={footprints}
            onStamp={onStamp}
            onRate={onRate}
            favoriteIds={favoriteIds}
            onToggleFavorite={onToggleFavorite}
            emptyMessage="조건에 맞는 코스가 없어요."
          />
        )}
      </section>
    </div>
  );
}
