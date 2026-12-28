import { pad2 } from '../../lib/formatters';
import { CountdownSnapshot } from '../../types';

interface CountdownDigitsProps {
  snapshot: CountdownSnapshot;
}

export function CountdownDigits({ snapshot }: CountdownDigitsProps) {
  const units = [
    { label: '日', value: String(snapshot.days).padStart(3, '0') },
    { label: '時間', value: pad2(snapshot.hours) },
    { label: '分', value: pad2(snapshot.minutes) },
    { label: '秒', value: pad2(snapshot.seconds) },
  ];

  if (snapshot.isReached) {
    return (
      <div className="bg-white border border-[#D8D1C6] p-10 text-center">
        <p className="font-serif-jp text-3xl sm:text-4xl font-bold text-[#991B1B] mb-2">
          二〇二八年を迎えました
        </p>
        <p className="text-sm text-[#57534E]">
          あけましておめでとうございます。令和十年も穏やかな一年になりますように。
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#D8D1C6]">
      <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#E2DBD0]">
        {units.map((unit, idx) => (
          <div
            key={unit.label}
            className={`px-6 py-8 md:py-10 flex flex-col items-center justify-center ${
              idx === 0 || idx === 1 ? 'border-b md:border-b-0 border-[#E2DBD0]' : ''
            } ${idx === 0 || idx === 2 ? 'border-r md:border-r-0 border-[#E2DBD0]' : ''}`}
          >
            <span className="font-mono-num text-[clamp(2.2rem,5vw,3.8rem)] font-semibold tracking-tight text-[#1C1917] leading-none">
              {unit.value}
            </span>
            <span className="mt-3 text-xs font-medium text-[#57534E] tracking-[0.12em]">
              {unit.label}
            </span>
          </div>
        ))}
      </div>

      {/* Subtle footer line inside countdown block */}
      <div className="px-6 py-3.5 border-t border-[#E2DBD0] bg-[#FBF8F3] flex flex-col gap-1.5 text-xs text-[#57534E]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            合計残り時間：<span className="font-mono-num text-[#1C1917] font-medium">{Math.floor(snapshot.totalMsRemaining / 3_600_000).toLocaleString('ja-JP')}時間</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono-num text-[#1C1917] font-medium">{Math.floor(snapshot.totalMsRemaining / 1_000).toLocaleString('ja-JP')}秒</span>
          </span>
          <span className="font-mono-num">
            10分の1秒：{Math.floor(snapshot.milliseconds / 100)}
          </span>
        </div>
        <div className="text-[11px] text-[#78716C] flex flex-wrap gap-x-4 gap-y-1">
          <span>
            8時間睡眠換算：あと <strong className="font-mono-num text-[#57534E]">{Math.floor(snapshot.totalMsRemaining / (8 * 3_600_000)).toLocaleString('ja-JP')}回</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            カップ麺（3分）換算：あと <strong className="font-mono-num text-[#57534E]">{Math.floor(snapshot.totalMsRemaining / 180_000).toLocaleString('ja-JP')}杯分</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            ※2027年が終わってもたぶん眠いです
          </span>
        </div>
      </div>
    </div>
  );
}
