function getIcon(main) {
  const icons = {
    Clear: "☀️",
    Clouds: "☁️",
    Rain: "🌧️",
    Drizzle: "🌦️",
    Thunderstorm: "⛈️",
    Snow: "❄️",
    Mist: "🌫️",
    Fog: "🌫️",
    Haze: "🌫️",
  };
  return icons[main] || "🌡️";
}

export default function WeatherIcon({ main, size = 24 }) {
  return <span style={{ fontSize: size }}>{getIcon(main)}</span>;
}