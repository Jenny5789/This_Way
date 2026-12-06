import Icon from "../Icon";
import { Mascot } from "./Illustrations";

export default function AiRecommendBanner({ message, onViewCourse, onShuffle, disabled }) {
  return (
    <section className="mb-10 flex flex-col gap-4 rounded-3xl border border-moss-200 bg-gradient-to-r from-moss-100 via-moss-50 to-[#fbfaf2] px-6 py-4 shadow-card md:flex-row md:items-center lg:px-8">
      <div className="flex shrink-0 items-center gap-3">
        <Mascot className="h-16 w-16" />
        <span className="rounded-full bg-moss-700 px-5 py-2 text-[15px] font-bold text-white shadow-sm">
          오늘의 AI 추천
        </span>
      </div>

      <span className="hidden h-12 w-px bg-moss-200 md:block" />

      <div className="min-w-0 flex-1">
        <p className="text-[17px] leading-snug font-bold break-keep text-balance text-ink">{message.title}</p>
        <p className="mt-1 text-sm break-keep text-balance text-ink-soft">{message.body}</p>
      </div>

      <div className="flex shrink-0 gap-2">
        <button
          onClick={onViewCourse}
          disabled={disabled}
          className="flex items-center gap-1.5 rounded-full bg-moss-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-moss-800 disabled:opacity-50"
        >
          <Icon name="route" size={16} />
          추천 코스 보기
          <Icon name="chevronRight" size={14} />
        </button>
        <button
          onClick={onShuffle}
          disabled={disabled}
          className="flex items-center gap-1.5 rounded-full border-[1.5px] border-moss-600 bg-white px-5 py-2.5 text-sm font-semibold text-moss-700 transition-colors hover:bg-moss-50 disabled:opacity-50"
        >
          <Icon name="shuffle" size={16} />
          다른 추천 받기
        </button>
      </div>
    </section>
  );
}
