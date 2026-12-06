import { useState } from "react";
import Icon from "./Icon";
import { CourseScene } from "./home/Illustrations";
import { CATEGORIES, CATEGORY_IMAGES, DIFFICULTY_LABEL, difficultyLevel, formatMinutes } from "../utils/homeData";

function DifficultyBars({ level }) {
  return (
    <span className="flex items-end gap-[2px]" aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className={`w-[4px] rounded-sm ${n <= level ? "bg-sun" : "bg-sand-200"}`}
          style={{ height: 5 + n * 3 }}
        />
      ))}
    </span>
  );
}

function Stat({ children }) {
  return <span className="flex items-center gap-1 whitespace-nowrap">{children}</span>;
}

export default function CourseCard({ course, onStampClick, onFavoriteClick, isFavorite }) {
  const category = CATEGORIES[course.category] ?? CATEGORIES.city;
  const length = course.lengthKm ?? course.distance;
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = course.imageUrl ?? CATEGORY_IMAGES[course.category];

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-card transition-shadow hover:shadow-[0_4px_8px_rgba(62,79,31,0.06),0_16px_32px_rgba(62,79,31,0.12)]">
      <div className="relative h-36 overflow-hidden bg-sand-100">
        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt={course.name}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <CourseScene category={course.category} className="h-full w-full" />
        )}

        <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-moss-800 shadow-sm">
          {course.recommended ? (
            <>
              <Icon name="star" size={12} filled strokeWidth={0} className="text-moss-600" />
              추천
              <span className="h-3 w-px bg-sand-300" />
            </>
          ) : (
            <Icon name="leaf" size={12} className="text-moss-600" />
          )}
          {category.label}
        </span>

        <button
          onClick={onFavoriteClick}
          aria-label={isFavorite ? "찜 해제" : "찜하기"}
          aria-pressed={isFavorite}
          className="absolute top-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-transform hover:scale-110"
        >
          <Icon
            name="heart"
            size={26}
            filled={isFavorite}
            className={isFavorite ? "text-[#ef5a5a]" : "text-white"}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
        <h3 className="text-lg font-bold text-ink">{course.name}</h3>
        {course.address && (
          <p className="mt-1 flex items-center gap-1 text-[13px] text-ink-soft">
            <Icon name="mapPin" size={14} />
            {course.address}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-ink-soft">
          {length != null && (
            <Stat>
              <Icon name="walk" size={15} className="text-moss-600" />
              <b className="font-semibold text-ink">{length}km</b>
            </Stat>
          )}
          {course.minutes != null && (
            <Stat>
              <Icon name="clock" size={14} />
              {formatMinutes(course.minutes)}
            </Stat>
          )}
          {course.difficulty && (
            <Stat>
              <DifficultyBars level={difficultyLevel(course.difficulty)} />
              {DIFFICULTY_LABEL[course.difficulty] ?? course.difficulty}
            </Stat>
          )}
          {course.safety != null && (
            <Stat>
              <Icon name="shield" size={15} className="text-moss-600" />
              안전도 <b className="font-bold text-moss-600">{course.safety}%</b>
            </Stat>
          )}
        </div>

        {course.roadside && (
          <p className="mt-2 flex items-center gap-1 text-xs font-medium text-[#b8472c]">
            <Icon name="alert" size={13} />
            도로 인접 구간 포함
          </p>
        )}

        <div className="flex-1" />
        <button
          onClick={onStampClick}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-moss-700 py-3 text-[15px] font-semibold text-white shadow-sm transition-colors hover:bg-moss-800"
        >
          <Icon name="footprints" size={18} filled strokeWidth={0} />
          발도장 찍기
        </button>
      </div>
    </article>
  );
}
