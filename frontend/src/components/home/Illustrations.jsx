// 실제 이미지 에셋이 준비되기 전까지 쓰는 SVG 일러스트들.
// 디자이너 원본(PNG/WebP)이 생기면 <img>로 교체하면 된다.

function Tree({ x, y, s = 1, tone = "#7e9a3f", dark = "#506626" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3" y="0" width="6" height="34" rx="2" fill="#7a5a3a" />
      <circle cx="0" cy="-8" r="20" fill={dark} />
      <circle cx="-12" cy="-2" r="14" fill={tone} />
      <circle cx="12" cy="-4" r="15" fill={tone} />
      <circle cx="2" cy="-18" r="14" fill={tone} />
    </g>
  );
}

function Blossom({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-2.5" y="0" width="5" height="26" rx="2" fill="#6d5a4a" />
      <circle cx="0" cy="-6" r="15" fill="#f4c6cf" />
      <circle cx="-10" cy="-1" r="10" fill="#f8d6dc" />
      <circle cx="10" cy="-2" r="11" fill="#f1b9c4" />
    </g>
  );
}

function Skyline({ y, color, tower = false }) {
  const blocks = [
    [0, 26, 18], [20, 40, 14], [36, 30, 20], [58, 52, 12], [72, 36, 18], [92, 22, 22],
    [116, 46, 14], [132, 30, 16], [150, 58, 12], [164, 34, 20], [186, 24, 18], [206, 44, 14],
    [222, 30, 22], [246, 50, 12], [260, 28, 20], [282, 40, 16], [300, 26, 22], [324, 48, 12],
    [338, 32, 20], [360, 22, 18], [380, 38, 20],
  ];
  return (
    <g fill={color}>
      {blocks.map(([x, h, w]) => (
        <rect key={x} x={x} y={y - h} width={w} height={h} rx="1" />
      ))}
      {tower && (
        <g transform={`translate(300 ${y - 40})`}>
          <path d="M-30 40 Q0 -2 30 40Z" fill="#8aa560" opacity="0.8" />
          <rect x="-2" y="-34" width="4" height="40" />
          <rect x="-6" y="-26" width="12" height="6" rx="2" />
          <rect x="-0.8" y="-46" width="1.6" height="14" />
        </g>
      )}
    </g>
  );
}

export function HeroScene({ className = "" }) {
  return (
    <svg viewBox="0 0 420 300" className={className} preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdf6e6" />
          <stop offset="1" stopColor="#f3ead2" />
        </linearGradient>
        <linearGradient id="hero-river" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bcdcf0" />
          <stop offset="1" stopColor="#d9ecf6" />
        </linearGradient>
        <radialGradient id="hero-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff3c9" />
          <stop offset="1" stopColor="#fff3c9" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hero-fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset="0.5" stopColor="white" stopOpacity="1" />
        </linearGradient>
        <mask id="hero-mask">
          <rect width="420" height="300" fill="url(#hero-fade)" />
        </mask>
      </defs>
      <g mask="url(#hero-mask)">
        <rect width="420" height="300" fill="url(#hero-sky)" />
        <circle cx="250" cy="90" r="90" fill="url(#hero-sun)" />
        <Skyline y={172} color="#dcdfcf" tower />
        <path d="M0 168 C120 160 260 170 420 160 L420 222 C300 214 160 226 0 222Z" fill="url(#hero-river)" />
        <path d="M60 300 C150 260 230 230 300 205 C330 196 360 190 420 186 L420 214 C370 216 340 222 310 232 C250 254 200 280 170 300Z" fill="#e9d9b6" />
        <path d="M0 230 C80 220 180 222 300 205 L170 300 L0 300Z" fill="#b7c98a" />
        <path d="M300 205 C340 196 380 192 420 190 L420 300 L170 300 Z" fill="#a3bb6c" opacity="0.6" />
        <g stroke="#7a5a3a" strokeWidth="2">
          {[180, 200, 220, 240, 260, 280].map((x, i) => (
            <line key={x} x1={x} y1={258 - i * 9} x2={x} y2={246 - i * 9} />
          ))}
          <path d="M180 250 C220 236 250 222 282 206" fill="none" />
        </g>
        <Tree x={392} y={118} s={2.1} />
        <Tree x={330} y={214} s={1.1} tone="#93ad57" />
        <g fill="#7e9a3f" opacity="0.7">
          <circle cx="120" cy="236" r="10" />
          <circle cx="135" cy="240" r="8" />
        </g>
      </g>
    </svg>
  );
}

export function Mascot({ className = "" }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <ellipse cx="50" cy="92" rx="26" ry="4" fill="#506626" opacity="0.15" />
      <line x1="50" y1="22" x2="50" y2="10" stroke="#506626" strokeWidth="3" strokeLinecap="round" />
      <circle cx="50" cy="8" r="5" fill="#9bb35d" />
      <rect x="12" y="44" width="10" height="20" rx="5" fill="#9bb35d" />
      <rect x="78" y="44" width="10" height="20" rx="5" fill="#9bb35d" />
      <rect x="18" y="22" width="64" height="62" rx="26" fill="#f6f8ee" stroke="#d3dfaf" strokeWidth="2" />
      <rect x="26" y="38" width="48" height="30" rx="15" fill="#506626" />
      <circle cx="40" cy="51" r="4" fill="#d9f08a" />
      <circle cx="60" cy="51" r="4" fill="#d9f08a" />
      <path d="M43 59 Q50 64 57 59" stroke="#d9f08a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M86 18 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z" fill="#f6b73c" />
      <path d="M10 30 l1.2 3.6 3.6 1.2 -3.6 1.2 -1.2 3.6 -1.2 -3.6 -3.6 -1.2 3.6 -1.2Z" fill="#f6b73c" opacity="0.7" />
    </svg>
  );
}

export function CourseScene({ category, className = "" }) {
  if (category === "river") {
    return (
      <svg viewBox="0 0 400 160" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="cs-river-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f9dcc8" />
            <stop offset="1" stopColor="#fbefe0" />
          </linearGradient>
        </defs>
        <rect width="400" height="160" fill="url(#cs-river-sky)" />
        <Skyline y={86} color="#9aa3b5" />
        <rect x="236" y="20" width="10" height="66" rx="5" fill="#7f8aa1" />
        <rect y="84" width="400" height="34" fill="#a9cfe6" />
        <path d="M0 96 H400" stroke="#d6ebf6" strokeWidth="2" opacity="0.7" />
        <path d="M150 160 L270 118 L400 118 L400 160Z" fill="#d9c7a4" />
        <path d="M0 118 H270 L150 160 H0Z" fill="#9fbb6a" />
        <g stroke="#5b4a3a" strokeWidth="2">
          {[180, 210, 240, 268].map((x) => (
            <line key={x} x1={x} y1={150 - (x - 180) / 2.5} x2={x} y2={136 - (x - 180) / 2.5} />
          ))}
        </g>
        <Blossom x={330} y={110} s={1.6} />
        <Blossom x={380} y={104} s={1.9} />
        <Blossom x={40} y={116} s={1.2} />
      </svg>
    );
  }
  if (category === "forest") {
    return (
      <svg viewBox="0 0 400 160" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="160" fill="#cfe0a8" />
        <rect width="400" height="160" fill="#7e9a3f" opacity="0.35" />
        {[0, 50, 100, 290, 340, 390].map((x, i) => (
          <Tree key={x} x={x} y={60 + (i % 2) * 14} s={2.2} tone="#6f8c35" dark="#3e4f1f" />
        ))}
        <path d="M150 160 C180 120 195 100 200 70 C205 100 220 120 250 160Z" fill="#d8bf92" />
        <g stroke="#6b4f33" strokeWidth="2.5">
          {[238, 252, 266, 282].map((x, i) => (
            <line key={x} x1={x} y1={110 + i * 12} x2={x} y2={96 + i * 12} />
          ))}
          <path d="M232 104 L286 146" fill="none" />
        </g>
        <circle cx="200" cy="58" r="30" fill="#fff6c8" opacity="0.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 160" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="cs-city-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe0f5" />
          <stop offset="1" stopColor="#eaf5fb" />
        </linearGradient>
      </defs>
      <rect width="400" height="160" fill="url(#cs-city-sky)" />
      <g fill="#8fa9c4">
        <rect x="200" y="22" width="26" height="70" rx="2" />
        <rect x="230" y="38" width="22" height="54" rx="2" />
        <rect x="256" y="14" width="20" height="78" rx="2" />
        <rect x="150" y="48" width="24" height="44" rx="2" />
      </g>
      <rect y="90" width="400" height="70" fill="#a9c66b" />
      <path d="M120 160 C170 128 220 112 300 100 L330 100 C260 116 220 134 200 160Z" fill="#e2d3b3" />
      <rect x="250" y="122" width="22" height="4" rx="1" fill="#6b4f33" />
      <rect x="140" y="132" width="22" height="4" rx="1" fill="#6b4f33" />
      <Tree x={40} y={82} s={1.8} />
      <Tree x={100} y={92} s={1.3} tone="#93ad57" />
      <Tree x={340} y={80} s={1.9} />
      <Tree x={390} y={92} s={1.4} tone="#93ad57" />
    </svg>
  );
}
