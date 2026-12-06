// 홈 화면용 데이터 변환 함수들.
// 백엔드가 아직 주지 않는 필드(카테고리, 소요시간, 안전도 %, 주소 등)는
// 여기서 임시로 계산/추정한다. 백엔드에 필드가 생기면 그 값을 우선 사용한다.

export const DEFAULT_LOCATION = { lat: 37.5384, lng: 126.9654, name: "용산구" };

const WALK_KMH = 4.2; // 평균 보행 속도 (소요시간 추정용)

export const CATEGORIES = {
  river: { label: "강변 코스" },
  city: { label: "도심 힐링 코스" },
  forest: { label: "숲길 코스" },
};

// 카테고리별 기본 코스 사진 (public/images). 백엔드의 image_url 이 있으면 그 값이 우선.
export const CATEGORY_IMAGES = {
  river: "/images/han-river.jpg",
  city: "/images/city-park.jpg",
  forest: "/images/forest-trail.jpg",
};

export const DIFFICULTY_LABEL = { easy: "쉬움", medium: "보통", hard: "어려움" };
const DIFFICULTY_LEVEL = { easy: 1, medium: 2, hard: 3 };

// 백엔드에 category 가 생기기 전까지 코스 이름으로 분류를 추정한다.
function guessCategory(name = "") {
  const n = name.replace(/용산/g, ""); // "용산"의 '산'과 "산책로"의 '산'이 숲길로 잘못 분류되지 않게 한다.
  if (/한강|강변|천|호수|하천/.test(n)) return "river";
  if (/숲|자락|도성|산(?!책)/.test(n)) return "forest";
  if (/공원/.test(n)) return "city";
  if (/둘레/.test(n)) return "forest";
  return "city";
}

function formatOpenTime(course) {
  if (!course.open_time && !course.close_time) return "24시간";
  return `${course.open_time} ~ ${course.close_time}`;
}

export function formatMinutes(minutes) {
  if (minutes == null) return "-";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `약 ${m}분`;
  return m === 0 ? `약 ${h}시간` : `약 ${h}시간 ${m}분`;
}

export function difficultyLevel(difficulty) {
  return DIFFICULTY_LEVEL[difficulty] ?? 0;
}

// /courses/recommend 응답의 코스 → 카드용 객체
export function toCardCourse(course) {
  // NOTE: 백엔드의 distance_km 는 현재 "내 위치~코스" 거리로 덮어써져 있다.
  // 코스 자체 길이(length_km)가 추가되면 그 값을 쓴다.
  const lengthKm = course.length_km ?? course.distance_km ?? null;
  const minutes = course.estimated_minutes ?? (lengthKm ? Math.round((lengthKm / WALK_KMH) * 60) : null);
  const safety =
    course.safety_percent ?? (course.safety_score != null ? Math.round(course.safety_score * 10) : null);

  const category = course.category ?? guessCategory(course.name);

  return {
    id: course.id,
    name: course.name,
    address: course.address ?? course.region ?? "",
    category,
    imageUrl: course.image_url ?? CATEGORY_IMAGES[category],
    lengthKm,
    distance: lengthKm, // 발도장 기록 호환용
    minutes,
    difficulty: course.difficulty,
    safety,
    verified: course.is_verified,
    roadside: course.is_road_adjacent,
    openTime: formatOpenTime(course),
    latitude: course.latitude,
    longitude: course.longitude,
  };
}

// OpenWeather 현재 날씨 응답 → 홈 화면 날씨 객체
export function toHomeWeather(raw) {
  return {
    main: raw.weather?.[0]?.main ?? "Clear",
    description: raw.weather?.[0]?.description ?? "",
    temp: Math.round(raw.main.temp),
    feelsLike: Math.round(raw.main.feels_like),
    humidity: raw.main.humidity ?? null,
    windSpeed: raw.wind?.speed ?? null,
  };
}

// 백엔드 /courses/recommend 의 weather 필드 → 홈 화면 날씨 객체 (바람/습도는 아직 없음)
export function fromBackendWeather(w) {
  if (!w) return null;
  return {
    main: w.main ?? "Clear",
    description: w.condition ?? "",
    temp: Math.round(w.temp),
    feelsLike: Math.round(w.feels_like),
    humidity: w.humidity ?? null,
    windSpeed: w.wind_speed ?? null,
  };
}

export function windLabel(speed) {
  if (speed == null) return "";
  if (speed < 1.5) return "거의 없음";
  if (speed < 4) return "약한 바람";
  if (speed < 8) return "조금 강한 바람";
  return "강한 바람";
}

// 산책·러닝 적합도 판정 (backend calculate_weather_penalty 와 같은 기준)
export function weatherVerdict(w) {
  if (!w) return null;
  const wet = ["Rain", "Thunderstorm", "Snow", "Drizzle"].includes(w.main);
  if (wet || w.feelsLike >= 33 || w.feelsLike <= -10 || (w.windSpeed ?? 0) >= 10) {
    return { level: "bad", text: "오늘은 실내 운동을 추천해요" };
  }
  if (w.feelsLike >= 30 || w.feelsLike <= 0 || (w.windSpeed ?? 0) >= 7) {
    return { level: "caution", text: "가볍게 걷기 좋아요, 무리는 금물!" };
  }
  return { level: "good", text: "산책·러닝 하기 좋은 날씨예요!" };
}

// 오늘의 AI 추천 문구 (LLM API 연동 전 임시 템플릿)
export function buildAiMessage(weather, course) {
  if (!course) {
    return {
      title: "주변 코스를 찾고 있어요.",
      body: "날씨와 안전 정보를 반영해 곧 추천해드릴게요.",
    };
  }
  const level = weatherVerdict(weather)?.level ?? "good";
  // 코스 이름 중간에서 줄이 바뀌지 않도록 공백을 줄바꿈 없는 공백으로 바꾼다.
  const courseName = course.name.replace(/ /g, " ");
  const place = { river: "강변을 따라", forest: "숲길을 따라", city: "도심 공원에서" }[course.category] ?? "가까운 곳에서";
  const title = {
    good: `선선한 바람과 맑은 하늘, 오늘은 ${place} '${courseName}'에서 가볍게 러닝하기 좋은 날이에요!`,
    caution: `조금 조심해야 하는 날씨지만, '${courseName}'에서 가볍게 걷기는 괜찮아요.`,
    bad: `날씨가 좋지 않은 날이에요. 잠깐 다녀오려면 '${courseName}'처럼 가까운 곳이 좋아요.`,
  }[level];
  return {
    title,
    body: "지금 날씨와 안전 정보를 반영해, 부담 없이 즐길 수 있는 코스를 추천했어요.",
  };
}

// 자유 입력 → 추천 조건 (AI API 연동 전 키워드 매핑)
export function parseQuery(text) {
  const q = text.trim();
  const result = { difficulty: null, category: null };
  if (/가볍|쉬운|짧|천천/.test(q)) result.difficulty = "easy";
  if (/빡|힘든|어려|오르막|등산/.test(q)) result.difficulty = "hard";
  if (/한강|강변|물가|호수/.test(q)) result.category = "river";
  if (/숲|산|자연|조용/.test(q)) result.category = "forest";
  if (/도심|공원|야경|저녁/.test(q)) result.category = "city";
  return result;
}
