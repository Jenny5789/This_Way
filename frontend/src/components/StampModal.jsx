import { useState } from "react";

export default function StampModal({ courseName, onConfirm, onClose }) {
  const [rating, setRating] = useState(3);

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-xs rounded-xl border-[1.5px] border-[#e4dcc8] bg-white p-5">
        <h3 className="mb-1 text-center font-semibold text-[#3f4636]">{courseName}</h3>
        <p className="mb-3 text-center text-sm text-[#7a7362]">별점을 선택하세요</p>
        <div className="mb-4 flex justify-center gap-1 text-2xl">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setRating(n)}>
              {n <= rating ? "★" : "☆"}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 rounded-lg border-[1.5px] border-[#c9bfa0] py-2 text-sm text-[#5c614c]">
            취소
          </button>
          <button
            onClick={() => onConfirm(rating)}
            className="flex-1 rounded-lg border-[1.5px] border-[#4f5a3f] bg-[#6b7256] py-2 text-sm text-white"
          >
            발도장 찍기
          </button>
        </div>
      </div>
    </div>
  );
}