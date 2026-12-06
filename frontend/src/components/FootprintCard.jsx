export default function FootprintCard({ footprint, onRateClick }) {
  return (
    <div className="rounded-xl border-[1.5px] border-[#e4dcc8] bg-white p-4 shadow-[0_2px_8px_rgba(107,114,86,0.08)]">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#3f4636]">{footprint.courseName}</h3>
        {footprint.rating === null ? (
          <button
            onClick={onRateClick}
            className="whitespace-nowrap rounded-full bg-[#e3ecd9] px-2 py-0.5 text-[11px] font-medium text-[#4b5a3f]"
          >
            평가하기
          </button>
        ) : (
          <span className="whitespace-nowrap text-xs text-amber-500">
            {"★".repeat(footprint.rating)}
            {"☆".repeat(5 - footprint.rating)}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-xs text-[#7a7362]">
        {footprint.date} · {footprint.time} · {footprint.distance}km
      </p>
    </div>
  );
}