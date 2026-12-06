import { useState, useMemo } from "react";
import SubTabs from "../components/SubTabs";
import { mockOtherUsers } from "../data/mockRanking";

const subTabs = [
  { key: "ranking", label: "랭킹", icon: "🏆" },
  { key: "meetup", label: "번개모임", icon: "⚡" },
  { key: "freecourse", label: "자유코스·후기", icon: "🗺️" },
];

export default function Community({ footprints }) {
  const [activeTab, setActiveTab] = useState("ranking");

  const myMonthlyKm = useMemo(() => {
    const thisMonth = new Date().toISOString().slice(0, 7);
    return footprints
      .filter((f) => f.date.slice(0, 7) === thisMonth)
      .reduce((sum, f) => sum + f.distance, 0);
  }, [footprints]);

  const ranking = useMemo(() => {
    const list = [...mockOtherUsers, { id: "me", name: "나", monthlyKm: myMonthlyKm }];
    return list.sort((a, b) => b.monthlyKm - a.monthlyKm);
  }, [myMonthlyKm]);

  return (
    <div>
      <h2 className="mb-6 text-xl font-semibold text-[#3f4636]">커뮤니티</h2>
      <SubTabs tabs={subTabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === "ranking" && (
        <div className="max-w-2xl">
          <p className="mb-3 text-sm text-[#7a7362]">이번 달 러닝·산책 순위</p>
          <div className="overflow-hidden rounded-xl border-[1.5px] border-[#e4dcc8] bg-white">
            {ranking.map((user, index) => (
              <div
                key={user.id}
                className={`flex items-center justify-between border-b border-[#efece1] p-4 last:border-b-0 ${
                  user.id === "me" ? "bg-[#eef0e6]" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center font-bold text-[#5c6a4f]">{index + 1}</span>
                  <span className={user.id === "me" ? "font-bold text-[#3f4636]" : "text-gray-700"}>
                    {user.name}
                  </span>
                </div>
                <span className="text-sm text-gray-500">{user.monthlyKm.toFixed(1)}km</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "meetup" && (
        <p className="py-10 text-center text-gray-400">번개모임 기능 (준비 중)</p>
      )}

      {activeTab === "freecourse" && (
        <p className="py-10 text-center text-gray-400">자유 코스·후기 기능 (준비 중)</p>
      )}
    </div>
  );
}