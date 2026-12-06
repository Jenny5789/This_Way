import { mockCourses } from "../data/mockCourses";
import CourseList from "../components/CourseList";

const fontSizeOptions = [
  { key: "small", label: "작게" },
  { key: "medium", label: "보통" },
  { key: "large", label: "크게" },
];

export default function MyPage({ favoriteIds, onToggleFavorite, footprints, onStamp, onRate, fontSize, setFontSize }) {
  const favoriteCourses = mockCourses.filter((course) => favoriteIds.includes(course.id));

  return (
    <div>
      <h2 className="mb-6 text-xl font-semibold text-[#3f4636]">마이페이지</h2>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_280px]">
        <section>
          <h3 className="mb-3 text-sm font-semibold text-[#7a7362]">즐겨찾기한 코스</h3>
          <CourseList
            courses={favoriteCourses}
            footprints={footprints}
            onStamp={onStamp}
            onRate={onRate}
            favoriteIds={favoriteIds}
            onToggleFavorite={onToggleFavorite}
            emptyMessage="아직 찜한 코스가 없어요."
          />
        </section>

        <section>
          <h3 className="mb-3 text-sm font-semibold text-[#7a7362]">설정</h3>
          <div className="rounded-xl border-[1.5px] border-[#e4dcc8] bg-white p-4 shadow-sm">
            <p className="mb-2 text-sm text-[#3f4636]">글자 크기</p>
            <div className="flex gap-2">
              {fontSizeOptions.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => setFontSize(opt.key)}
                  className={`flex-1 rounded-lg py-2 text-sm ${
                    fontSize === opt.key
                      ? "border-[1.5px] border-[#4f5a3f] bg-[#6b7256] text-white"
                      : "border-[1.5px] border-[#c9bfa0] text-[#5c614c]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}