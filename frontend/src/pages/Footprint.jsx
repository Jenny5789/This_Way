import { useState, useMemo } from "react";
import FootprintCard from "../components/FootprintCard";
import StampModal from "../components/StampModal";
import MonthPicker from "../components/MonthPicker";
import SortToggle from "../components/SortToggle";

export default function Footprint({ footprints, onRate }) {
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [ratingTarget, setRatingTarget] = useState(null);

  const availableMonths = useMemo(() => {
    const set = new Set(footprints.map((f) => f.date.slice(0, 7)));
    return Array.from(set).sort().reverse();
  }, [footprints]);

  let displayed = [...footprints];

  if (selectedMonth !== "all") {
    displayed = displayed.filter((f) => f.date.slice(0, 7) === selectedMonth);
  }

  displayed.sort((a, b) => {
    if (a.rating === null && b.rating === null) return 0;
    if (a.rating === null) return 1;
    if (b.rating === null) return -1;
    return sortOrder === "asc" ? a.rating - b.rating : b.rating - a.rating;
  });

  return (
    <div>
      <h2 className="mb-6 text-xl font-semibold text-[#3f4636]">내 발도장 기록</h2>

      <div className="mb-5 flex flex-wrap gap-2">
        <MonthPicker
          availableMonths={availableMonths}
          selectedMonth={selectedMonth}
          onSelect={setSelectedMonth}
        />
        <SortToggle sortOrder={sortOrder} onChange={setSortOrder} />
      </div>

      {displayed.length === 0 ? (
        <p className="text-center text-[#a39c86] py-10">해당 조건의 발도장 기록이 없어요.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayed.map((footprint) => (
            <FootprintCard
              key={footprint.id}
              footprint={footprint}
              onRateClick={() => setRatingTarget(footprint)}
            />
          ))}
        </div>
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