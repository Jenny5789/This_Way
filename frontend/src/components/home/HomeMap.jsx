import { useEffect, useRef, useState } from "react";
import Icon from "../Icon";
import { WeatherGlyph } from "./WeatherStrip";

function hasKakao() {
  return Boolean(window.kakao && window.kakao.maps && window.kakao.maps.LatLng);
}

// 카카오 지도 + 날씨 배지 + 현재위치/확대/축소 버튼.
// 코스에 좌표(latitude/longitude)가 있으면 코스 마커도 찍는다.
export default function HomeMap({ center, courses, weather, locationName }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const meMarkerRef = useRef(null);
  const courseOverlaysRef = useRef([]);
  const [ready] = useState(hasKakao);

  // 지도 생성 / 중심 이동
  useEffect(() => {
    if (!ready || !center || !containerRef.current) return;
    const { kakao } = window;
    const pos = new kakao.maps.LatLng(center.lat, center.lng);
    if (!mapRef.current) {
      mapRef.current = new kakao.maps.Map(containerRef.current, { center: pos, level: 6 });
      meMarkerRef.current = new kakao.maps.CustomOverlay({
        position: pos,
        content:
          '<div style="width:18px;height:18px;border-radius:50%;background:#3b82f6;border:3px solid white;box-shadow:0 0 0 8px rgba(59,130,246,.18)"></div>',
        yAnchor: 0.5,
      });
      meMarkerRef.current.setMap(mapRef.current);
    } else {
      mapRef.current.setCenter(pos);
      meMarkerRef.current.setPosition(pos);
    }
  }, [ready, center]);

  // 코스 마커
  useEffect(() => {
    if (!ready || !mapRef.current) return;
    const { kakao } = window;
    courseOverlaysRef.current.forEach((o) => o.setMap(null));
    courseOverlaysRef.current = courses
      .filter((c) => c.latitude != null && c.longitude != null)
      .map((c) => {
        const el = document.createElement("div");
        el.textContent = c.name;
        el.style.cssText =
          "padding:4px 10px;border-radius:999px;background:#506626;color:#fff;font-size:12px;font-weight:600;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.2)";
        const overlay = new kakao.maps.CustomOverlay({
          position: new kakao.maps.LatLng(c.latitude, c.longitude),
          content: el,
          yAnchor: 1.3,
        });
        overlay.setMap(mapRef.current);
        return overlay;
      });
  }, [ready, courses, center]);

  const zoom = (delta) => {
    if (!mapRef.current) return;
    mapRef.current.setLevel(mapRef.current.getLevel() + delta, { animate: true });
  };

  const recenter = () => {
    if (mapRef.current && center) {
      mapRef.current.panTo(new window.kakao.maps.LatLng(center.lat, center.lng));
    }
  };

  return (
    <div className="relative min-h-[320px] overflow-hidden rounded-3xl border border-sand-200 bg-[#eef1e6] shadow-card">
      <div ref={containerRef} className="absolute inset-0" />

      {!ready && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[linear-gradient(135deg,#eef3e2_0%,#f6f3ea_55%,#d9ecf6_100%)] text-sm text-ink-mute">
          <Icon name="mapPin" size={32} className="text-moss-600" />
          <span>지도를 불러오지 못했어요</span>
          <span className="max-w-[80%] text-center text-xs">
            카카오 지도 SDK가 로드되지 않았어요. 카카오 개발자 콘솔에서 이 주소(
            {window.location.origin})가 웹 도메인에 등록돼 있고 카카오맵 사용이 켜져 있는지 확인해주세요.
          </span>
        </div>
      )}

      {weather && (
        <div className="absolute top-4 right-4 z-10 flex items-center gap-2 rounded-2xl bg-white/95 px-4 py-2.5 shadow-card">
          <WeatherGlyph main={weather.main} size={36} />
          <div className="leading-tight">
            <p className="text-xs font-medium text-ink-soft">{locationName ?? "내 주변"}</p>
            <p className="text-2xl font-extrabold tracking-tight text-ink">{weather.temp}°C</p>
          </div>
        </div>
      )}

      <div className="absolute right-4 bottom-4 z-10 flex flex-col gap-2">
        <button
          onClick={recenter}
          aria-label="현재 위치로 이동"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-ink shadow-card hover:bg-sand-100"
        >
          <Icon name="locate" size={20} />
        </button>
        <div className="flex flex-col overflow-hidden rounded-xl bg-white shadow-card">
          <button
            onClick={() => zoom(-1)}
            aria-label="확대"
            className="flex h-10 w-10 items-center justify-center text-ink hover:bg-sand-100"
          >
            <Icon name="plus" size={20} />
          </button>
          <span className="mx-2 h-px bg-sand-200" />
          <button
            onClick={() => zoom(1)}
            aria-label="축소"
            className="flex h-10 w-10 items-center justify-center text-ink hover:bg-sand-100"
          >
            <Icon name="minus" size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
