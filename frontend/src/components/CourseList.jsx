import { useState } from "react";
import CourseCard from "./CourseCard";
import ConfirmModal from "./ConfirmModal";
import RatePromptModal from "./RatePromptModal";
import StampModal from "./StampModal";

export default function CourseList({ courses, footprints, onStamp, onRate, favoriteIds, onToggleFavorite, emptyMessage }) {
  const [pendingConfirmCourse, setPendingConfirmCourse] = useState(null);
  const [justStampedFootprint, setJustStampedFootprint] = useState(null);
  const [ratingTarget, setRatingTarget] = useState(null);

  const today = new Date().toISOString().slice(0, 10);
  const stampedTodayNames = new Set(
    footprints.filter((f) => f.date === today).map((f) => f.courseName)
  );

  const doStamp = (course) => {
    const newFootprint = onStamp(course);
    setJustStampedFootprint(newFootprint);
  };

  const handleStampClick = (course) => {
    if (stampedTodayNames.has(course.name)) {
      setPendingConfirmCourse(course);
    } else {
      doStamp(course);
    }
  };

  if (courses.length === 0) {
    return <p className="text-center text-gray-400 py-10">{emptyMessage || "표시할 코스가 없어요."}</p>;
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            onStampClick={() => handleStampClick(course)}
            onFavoriteClick={() => onToggleFavorite(course.id)}
            isFavorite={favoriteIds.includes(course.id)}
          />
        ))}
      </div>

      {pendingConfirmCourse && (
        <ConfirmModal
          message={`오늘 이미 '${pendingConfirmCourse.name}'을(를) 찍으셨어요. 한 번 더 찍으시겠어요?`}
          onCancel={() => setPendingConfirmCourse(null)}
          onConfirm={() => {
            doStamp(pendingConfirmCourse);
            setPendingConfirmCourse(null);
          }}
        />
      )}

      {justStampedFootprint && (
        <RatePromptModal
          courseName={justStampedFootprint.courseName}
          onCancel={() => setJustStampedFootprint(null)}
          onConfirm={() => {
            setRatingTarget(justStampedFootprint);
            setJustStampedFootprint(null);
          }}
        />
      )}

      {ratingTarget && (
        <StampModal
          courseName={ratingTarget.courseName}
          onClose={() => setRatingTarget(null)}
          onConfirm={(rating) => {
            onRate(ratingTarget.id, rating);
            setRatingTarget(null);
          }}
        />
      )}
    </div>
  );
}