import Icon from "../Icon";
import { weatherVerdict, windLabel } from "../../utils/homeData";

// 날씨 상태별 일러스트 아이콘 (해/구름/비/눈)
export function WeatherGlyph({ main = "Clear", size = 40 }) {
  const sun = (
    <g>
      <circle cx="22" cy="20" r="9" fill="#f6b73c" />
      <g stroke="#f6b73c" strokeWidth="2.4" strokeLinecap="round">
        <path d="M22 5v3M22 32v3M7 20h3M34 20h3M11.4 9.4l2.1 2.1M30.5 28.5l2.1 2.1M11.4 30.6l2.1-2.1M30.5 11.5l2.1-2.1" />
      </g>
    </g>
  );
  const cloud = (dy = 0, color = "#e8eef4") => (
    <path
      transform={`translate(0 ${dy})`}
      d="M14 38h22a7 7 0 0 0 0-14 9 9 0 0 0-17-2 7 7 0 0 0-5 16Z"
      fill={color}
      stroke="#cdd8e3"
      strokeWidth="1"
    />
  );
  const wet = ["Rain", "Drizzle", "Thunderstorm"].includes(main);
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      {main === "Clear" && (
        <>
          {sun}
          <g transform="translate(-6 6) scale(0.8)">{cloud()}</g>
        </>
      )}
      {main === "Clouds" && (
        <>
          <g transform="translate(6 -4) scale(0.8)">{sun}</g>
          {cloud(2)}
        </>
      )}
      {wet && (
        <>
          {cloud(-6, "#d5dee8")}
          <g stroke="#6fb4e8" strokeWidth="2.4" strokeLinecap="round">
            <path d="M18 38l-2 5M26 38l-2 5M34 38l-2 5" />
          </g>
        </>
      )}
      {main === "Snow" && (
        <>
          {cloud(-6)}
          <g fill="#9cc7e8">
            <circle cx="18" cy="41" r="2" />
            <circle cx="26" cy="43" r="2" />
            <circle cx="34" cy="41" r="2" />
          </g>
        </>
      )}
      {!["Clear", "Clouds", "Snow"].includes(main) && !wet && cloud(-2, "#e3e6e0")}
    </svg>
  );
}

const verdictStyle = {
  good: "bg-moss-100 text-moss-800",
  caution: "bg-[#fbf0d6] text-[#7a5a12]",
  bad: "bg-[#fbe3dc] text-[#8a3a22]",
};

function Divider() {
  return <span className="hidden h-10 w-px bg-sand-200 lg:block" />;
}

export default function WeatherStrip({ weather, locationName }) {
  const verdict = weatherVerdict(weather);

  return (
    <section className="mb-5 flex flex-wrap items-center gap-x-8 gap-y-4 rounded-3xl border border-sand-200 bg-white/80 px-6 py-4 shadow-card lg:flex-nowrap lg:justify-between lg:px-8">
      <div className="flex items-center gap-3">
        <WeatherGlyph main={weather?.main} size={44} />
        <span className="text-base font-bold text-ink">{locationName ?? "내 주변"} 지금 날씨</span>
      </div>

      <div className="flex items-baseline gap-3">
        <span className="text-[34px] font-extrabold leading-none tracking-tight text-ink">
          {weather ? `${weather.temp}°C` : "--°C"}
        </span>
        <span className="text-sm text-ink-soft">체감 {weather ? `${weather.feelsLike}°C` : "-"}</span>
      </div>

      <Divider />

      <div className="flex items-center gap-3 text-ink-soft">
        <Icon name="wind" size={28} strokeWidth={1.6} className="text-[#7f8fa3]" />
        <div className="text-sm leading-tight">
          <p>
            바람 <b className="font-bold text-ink">{weather?.windSpeed != null ? `${weather.windSpeed} m/s` : "-"}</b>
          </p>
          {weather?.windSpeed != null && <p className="text-xs">({windLabel(weather.windSpeed)})</p>}
        </div>
      </div>

      <Divider />

      <div className="flex items-center gap-3">
        <Icon name="droplet" size={24} filled strokeWidth={0} className="text-sky" />
        <span className="text-sm text-ink-soft">습도</span>
        <b className="text-lg font-bold text-ink">{weather?.humidity != null ? `${weather.humidity}%` : "-"}</b>
      </div>

      <Divider />

      {verdict && (
        <div
          className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-bold ${verdictStyle[verdict.level]}`}
        >
          <Icon name={verdict.level === "bad" ? "alert" : "walk"} size={20} />
          {verdict.text}
        </div>
      )}
    </section>
  );
}
