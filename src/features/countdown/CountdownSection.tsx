import { useState } from 'react';
import { SectionHeading } from '../../components/common/SectionHeading';
import { useCountdown } from '../../hooks/useCountdown';
import { CountdownDigits } from './CountdownDigits';
import { YearProgress } from './YearProgress';

export function CountdownSection() {
  const [useJst, setUseJst] = useState(true);
  const snapshot = useCountdown(useJst);

  return (
    <section
      id="countdown"
      className="py-16 md:py-20 border-t border-[#E2DBD0] scroll-mt-20"
    >
      <div className="max-w-[1160px] mx-auto px-5 md:px-8">
        <SectionHeading
          index="03"
          kicker="時の経過"
          title="2028年までカウントダウン"
          description="新年を迎えたそばから、次の2028年（令和十年）1月1日0時までの残り時間を刻々と計測します。"
        />

        {/* Timezone segmented control */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#57534E]">
            目標時刻：<span className="font-medium text-[#1C1917] font-mono-num">2028/01/01 00:00:00 {useJst ? 'JST (UTC+9)' : '現地時刻'}</span>
          </p>

          <div
            className="inline-flex items-center p-1 bg-[#EFEAE1] rounded-[4px] self-start sm:self-auto"
            role="group"
            aria-label="基準時刻の切替"
          >
            <button
              type="button"
              onClick={() => setUseJst(true)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                useJst
                  ? 'bg-white text-[#1C1917]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              日本標準時（JST）
            </button>
            <button
              type="button"
              onClick={() => setUseJst(false)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                !useJst
                  ? 'bg-white text-[#1C1917]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              端末の現地時刻
            </button>
          </div>
        </div>

        <CountdownDigits snapshot={snapshot} />
        <YearProgress snapshot={snapshot} />
      </div>
    </section>
  );
}
