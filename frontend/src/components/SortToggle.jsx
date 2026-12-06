export default function SortToggle({ sortOrder, onChange }) {
  return (
    <div className="inline-flex overflow-hidden rounded-full border-[1.5px] border-[#c9bfa0]">
      <button
        onClick={() => onChange("desc")}
        className={`px-4 py-2 text-sm ${
          sortOrder === "desc" ? "bg-[#6b7256] font-semibold text-white" : "bg-white text-[#5c614c]"
        }`}
      >
        높은순
      </button>
      <button
        onClick={() => onChange("asc")}
        className={`border-l border-[#d9d2bd] px-4 py-2 text-sm ${
          sortOrder === "asc" ? "bg-[#6b7256] font-semibold text-white" : "bg-white text-[#5c614c]"
        }`}
      >
        낮은순
      </button>
    </div>
  );
}