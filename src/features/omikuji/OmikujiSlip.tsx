import { Check, Copy, Link2 } from 'lucide-react';
import { useState } from 'react';
import { isBadRank } from '../../lib/omikujiEngine';
import { OmikujiSlipData } from '../../types';

interface OmikujiSlipProps {
  slip: OmikujiSlipData;
  onTie: (id: string) => void;
  onRedraw: () => void;
}

export function OmikujiSlip({ slip, onTie, onRedraw }: OmikujiSlipProps) {
  const [copied, setCopied] = useState(false);
  const bad = isBadRank(slip.rank);

  const handleCopy = async () => {
    const lines = [
      `【AKEOME / 令和九年 おみくじ】第${slip.number}番：${slip.rank}`,
      slip.waka,
      slip.summary,
      ...slip.categories.map((c) => `${c.label}：${c.reading}`),
      `縁起物：${slip.luckyItem} / 吉方：${slip.luckyDirection} / 幸運の数：${slip.luckyNumber}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <article
      key={slip.id}
      className="bg-white border border-[#D8D1C6] p-6 sm:p-8 animate-slip-unfold"
    >
      {/* Top header */}
      <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#E2DBD0]">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#57534E] mb-2">
            <span className="font-mono-num">第{slip.number}番</span>
            <span aria-hidden="true">·</span>
            <span>令和九年 御神籤</span>
            {slip.tied && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#991B1B] font-medium">結び済み</span>
              </>
            )}
          </div>
          <p
            className={`font-serif-jp text-5xl sm:text-6xl font-extrabold tracking-[0.14em] leading-none ${
              bad ? 'text-[#44403C]' : 'text-[#991B1B]'
            }`}
          >
            {slip.rank}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1C1917] bg-[#FBF8F3] border border-[#D8D1C6] rounded-[3px] hover:border-[#1C1917] transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'コピー済み' : '結果を写す'}</span>
          </button>
        </div>
      </div>

      {/* Waka verse */}
      <div className="py-6 border-b border-[#E2DBD0]">
        <p className="font-serif-jp text-lg sm:text-xl text-[#1C1917] leading-relaxed tracking-wide">
          {slip.waka}
        </p>
        <p className="mt-2.5 text-sm text-[#57534E] leading-relaxed">
          {slip.wakaMeaning}
        </p>
      </div>

      {/* Summary */}
      <p className="py-5 text-[15px] text-[#1C1917] leading-[1.8] border-b border-[#E2DBD0]">
        {slip.summary}
      </p>

      {/* Readings grid */}
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 py-6 border-b border-[#E2DBD0]">
        {slip.categories.map((cat) => (
          <div key={cat.label} className="flex items-start gap-3">
            <dt className="font-serif-jp text-sm font-bold text-[#991B1B] w-14 shrink-0 pt-0.5">
              {cat.label}
            </dt>
            <dd className="text-sm text-[#1C1917] leading-relaxed">
              {cat.reading}
            </dd>
          </div>
        ))}
      </dl>

      {/* Lucky metadata line */}
      <div className="py-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#57534E]">
        <span>
          縁起物：<strong className="text-[#1C1917] font-medium">{slip.luckyItem}</strong>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          吉方：<strong className="text-[#1C1917] font-medium">{slip.luckyDirection}</strong>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          幸運の数：<strong className="text-[#1C1917] font-medium font-mono-num">{slip.luckyNumber}</strong>
        </span>
      </div>

      {/* Actions */}
      <div className="pt-4 border-t border-[#E2DBD0] flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onTie(slip.id)}
          disabled={slip.tied}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-[3px] border transition-colors whitespace-nowrap ${
            slip.tied
              ? 'border-[#E2DBD0] bg-[#F3EEE5] text-[#78716C] cursor-default'
              : bad
                ? 'border-[#991B1B] text-[#991B1B] bg-white hover:bg-[#FEF2F2] cursor-pointer'
                : 'border-[#D8D1C6] text-[#57534E] bg-white hover:border-[#1C1917] hover:text-[#1C1917] cursor-pointer'
          }`}
        >
          <Link2 className="w-3.5 h-3.5" />
          <span>{slip.tied ? '結び所に納めました' : bad ? '結び所に結んで仕切り直す' : '結び所に結んでおく'}</span>
        </button>

        <button
          type="button"
          onClick={onRedraw}
          className="px-4 py-2 text-xs font-medium bg-[#1C1917] text-[#FBF8F3] rounded-[3px] hover:bg-[#33302C] transition-colors cursor-pointer whitespace-nowrap"
        >
          もう一度引く
        </button>
      </div>
    </article>
  );
}
