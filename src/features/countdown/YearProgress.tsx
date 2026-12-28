import { REIWA_9_MILESTONES } from '../../data/newYearFacts';
import { CountdownSnapshot } from '../../types';

interface YearProgressProps {
  snapshot: CountdownSnapshot;
}

export function YearProgress({ snapshot }: YearProgressProps) {
  const now = snapshot.nowTimestamp;

  return (
    <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Progress bar column */}
      <div className="lg:col-span-5">
        <div className="flex items-baseline justify-between gap-4 mb-2">
          <h3 className="text-sm font-medium text-[#1C1917]">
            {snapshot.yearLabel} の経過率
          </h3>
          <span className="font-mono-num text-lg font-semibold text-[#991B1B]">
            {snapshot.yearProgressPercent.toFixed(4)}%
          </span>
        </div>

        <div
          className="w-full h-2.5 bg-[#EAE4D9] overflow-hidden"
          role="progressbar"
          aria-valuenow={Math.round(snapshot.yearProgressPercent)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${snapshot.yearLabel}の経過率`}
        >
          <div
            className="h-full bg-[#991B1B] transition-[width] duration-300 ease-out"
            style={{ width: `${Math.min(100, Math.max(0, snapshot.yearProgressPercent))}%` }}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between text-xs text-[#57534E] font-mono-num">
          <span>経過 {snapshot.elapsedDaysInYear}日</span>
          <span>全 {snapshot.totalDaysInYear}日</span>
        </div>

        <p className="mt-4 text-xs text-[#57534E] leading-relaxed">
          {snapshot.phase === 'before-2027'
            ? '現在は2026年の終盤です。2027年元旦を越え、そのまま2028年1月1日0時までの残り時間を表示しています。'
            : snapshot.phase === 'during-2027'
              ? '令和九年（2027年）の歩みを進めながら、令和十年（2028年）元旦までの残りを刻んでいます。'
              : '2028年に到達しました。'}
        </p>
      </div>

      {/* Milestones table */}
      <div className="lg:col-span-7">
        <h3 className="text-xs font-medium text-[#57534E] tracking-[0.06em] mb-3">
          令和九年の主な節目
        </h3>
        <div className="border-t border-[#E2DBD0] divide-y divide-[#E2DBD0]">
          {REIWA_9_MILESTONES.map((m) => {
            const target = Date.parse(m.dateIso);
            const passed = now >= target;
            const daysDiff = Math.ceil((target - now) / 86_400_000);
            return (
              <div
                key={m.label}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4"
              >
                <div className="min-w-0">
                  <span className="text-sm font-medium text-[#1C1917]">{m.label}</span>
                  <span className="ml-2 text-xs text-[#57534E]">{m.note}</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono-num whitespace-nowrap shrink-0">
                  <span className="text-[#57534E]">{m.displayDate}</span>
                  <span className={passed ? 'text-[#78716C]' : 'text-[#991B1B] font-medium'}>
                    {passed ? '経過済' : `あと${daysDiff}日`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
