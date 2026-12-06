export default function CourseCard({ course, onStampClick, onFavoriteClick, isFavorite }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border-[1.5px] border-[#e4dcc8] bg-white shadow-[0_2px_8px_rgba(107,114,86,0.08)]">
      <div className="flex h-24 items-center justify-center bg-[#efece1] text-xs text-[#a39c86]">
        사진
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#3f4636]">{course.name}</h3>
          <button onClick={onFavoriteClick} className="text-lg leading-none">
            {isFavorite ? "❤️" : "🤍"}
          </button>
        </div>

        <div className="mt-1 flex items-center gap-1.5">
          {course.verified && (
            <span className="rounded-full bg-[#e3ecd9] px-2 py-0.5 text-[11px] font-medium text-[#4b5a3f]">
              ✔ 검증됨
            </span>
          )}
          <span className="text-xs text-[#7a7362]">
            {course.distance}km · {course.openTime}
          </span>
        </div>

        {course.roadside && (
          <p className="mt-1 text-xs font-medium text-red-600">⚠ 도로 인접 구간 포함</p>
        )}

        <button
          onClick={onStampClick}
          className="mt-3 w-full rounded-lg border-[1.5px] border-[#5f7a3f] bg-[#8ba05c] py-2 text-xs font-medium text-white"
        >
          👣 발도장 찍기
        </button>
      </div>
    </div>
  );
}