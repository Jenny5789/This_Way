import { useState } from "react";

function formatMonthLabel(yyyyMm) {
  const [y, m] = yyyyMm.split("-");
  return `${y}년 ${parseInt(m, 10)}월`;
}

export default function MonthPicker({ availableMonths, selectedMonth, onSelect }) {
  const [open, setOpen] = useState(false);
  const years = Array.from(new Set(availableMonths.map((m) => m.slice(0, 4))));
  const initialYear =
    selectedMonth !== "all" ? selectedMonth.slice(0, 4) : years[0] || String(new Date().getFullYear());
  const [viewYear, setViewYear] = useState(initialYear);

  const monthLabel = selectedMonth === "all" ? "전체 기간" : formatMonthLabel(selectedMonth);

  const handleSelectMonth = (monthNum) => {
    const key = `${viewYear}-${String(monthNum).padStart(2, "0")}`;
    if (!availableMonths.includes(key)) return;
    onSelect(key);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-full border-[1.5px] border-[#c9bfa0] bg-white px-3.5 py-2 text-sm text-[#5c614c]"
      >
        {monthLabel} <span className="text-xs">▾</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 z-20 mt-1 w-64 rounded-xl border-[1.5px] border-[#c9bfa0] bg-white p-3.5 shadow-md">
            <div className="mb-2.5 flex items-center justify-between">
              <button
                onClick={() => setViewYear(String(parseInt(viewYear, 10) - 1))}
                className="px-2 text-sm text-[#5c614c]"
              >
                ‹
              </button>
              <span className="text-sm font-medium text-[#3f4636]">{viewYear}년</span>
              <button
                onClick={() => setViewYear(String(parseInt(viewYear, 10) + 1))}
                className="px-2 text-sm text-[#5c614c]"
              >
                ›
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 12 }, (_, i) => i + 1).map((monthNum) => {
                const key = `${viewYear}-${String(monthNum).padStart(2, "0")}`;
                const hasData = availableMonths.includes(key);
                const isSelected = selectedMonth === key;
                return (
                  <button
                    key={monthNum}
                    onClick={() => handleSelectMonth(monthNum)}
                    disabled={!hasData}
                    className={`rounded-lg py-2 text-sm ${
                      isSelected
                        ? "bg-[#6b7256] font-medium text-white"
                        : hasData
                        ? "text-[#5c614c]"
                        : "text-[#c8c2b1]"
                    }`}
                  >
                    {monthNum}월
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => {
                onSelect("all");
                setOpen(false);
              }}
              className="mt-2.5 w-full border-t border-[#e4dcc8] pt-2.5 text-sm text-[#5c614c]"
            >
              전체 기간 보기
            </button>
          </div>
        </>
      )}
    </div>
  );
}