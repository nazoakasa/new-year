import { RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SectionHeading } from '../../components/common/SectionHeading';
import { OTOSHIDAMA_PRESETS } from '../../data/taxBrackets';
import { formatManYen, formatPercent, formatYen } from '../../lib/formatters';
import { calculateGiftTax, getTaxCommentary } from '../../lib/giftTax';
import { GiftEntry } from '../../types';
import { GiverList } from './GiverList';
import { TaxBracketBar } from './TaxBracketBar';

function createInitialEntries(): GiftEntry[] {
  return [
    { id: 'g-1', label: '祖父', amount: 1_000_000, category: 'special' },
    { id: 'g-2', label: '親戚一同', amount: 500_000, category: 'general' },
  ];
}

export function GiftTaxSection() {
  const [entries, setEntries] = useState<GiftEntry[]>(createInitialEntries);
  const [recipientAgeUnder18, setRecipientAgeUnder18] = useState(false);

  const result = useMemo(
    () => calculateGiftTax(entries, recipientAgeUnder18),
    [entries, recipientAgeUnder18]
  );

  const commentary = useMemo(() => getTaxCommentary(result), [result]);

  const handleUpdate = (id: string, patch: Partial<Omit<GiftEntry, 'id'>>) => {
    setEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleAdd = () => {
    setEntries((prev) => [
      ...prev,
      {
        id: `g-${Date.now()}`,
        label: '親戚',
        amount: 100_000,
        category: 'general',
      },
    ]);
  };

  const handleRemove = (id: string) => {
    setEntries((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = OTOSHIDAMA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setEntries(
      preset.entries.map((entry, idx) => ({
        id: `preset-${presetId}-${idx}-${Date.now()}`,
        label: entry.label,
        amount: entry.amount,
        category: entry.category,
      }))
    );
  };

  const handleReset = () => {
    setEntries(createInitialEntries());
    setRecipientAgeUnder18(false);
  };

  return (
    <section
      id="gift-tax"
      className="py-16 md:py-20 border-t border-[#E2DBD0] scroll-mt-20"
    >
      <div className="max-w-[1160px] mx-auto px-5 md:px-8">
        <SectionHeading
          index="04"
          kicker="税額試算"
          title="お年玉に贈与税が来た場合の計算"
          description="万が一お年玉が年間110万円の基礎控除を超えてしまった時のために、国税庁の暦年課税税率（一般・特例・併用）で税額と手取り額を試算します。"
        />

        {/* Presets & Age toggle bar */}
        <div className="mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#57534E] mr-1">想定例：</span>
            {OTOSHIDAMA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset.id)}
                className="px-3 py-1.5 text-xs bg-white border border-[#D8D1C6] text-[#1C1917] rounded-[3px] hover:border-[#991B1B] hover:text-[#991B1B] transition-colors cursor-pointer whitespace-nowrap"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div
              className="inline-flex items-center p-1 bg-[#EFEAE1] rounded-[4px]"
              role="group"
              aria-label="受取人の年齢区分"
            >
              <button
                type="button"
                onClick={() => setRecipientAgeUnder18(false)}
                className={`px-3 py-1.5 text-xs font-medium rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                  !recipientAgeUnder18
                    ? 'bg-white text-[#1C1917]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                18歳以上
              </button>
              <button
                type="button"
                onClick={() => setRecipientAgeUnder18(true)}
                className={`px-3 py-1.5 text-xs font-medium rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                  recipientAgeUnder18
                    ? 'bg-white text-[#1C1917]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                18歳未満
              </button>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs text-[#57534E] hover:text-[#1C1917] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>初期化</span>
            </button>
          </div>
        </div>

        {/* Main split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <GiverList
              entries={entries}
              onUpdate={handleUpdate}
              onAdd={handleAdd}
              onRemove={handleRemove}
              recipientAgeUnder18={recipientAgeUnder18}
            />
            <TaxBracketBar result={result} />
          </div>

          {/* Right result summary panel */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#D8D1C6] p-6 sm:p-8">
              <div className="pb-5 border-b border-[#E2DBD0]">
                <p className="text-xs text-[#57534E] mb-2">
                  試算上の贈与税額
                </p>
                <p
                  className={`font-mono-num text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-none tracking-tight ${
                    result.requiresFiling ? 'text-[#991B1B]' : 'text-[#1C1917]'
                  }`}
                >
                  {formatYen(result.totalTax)}
                </p>
                <p className="mt-2.5 text-xs text-[#57534E]">
                  {result.requiresFiling ? (
                    <span className="text-[#991B1B] font-medium">
                      課税対象・申告要（翌年2月1日〜3月15日）
                    </span>
                  ) : result.totalReceived > result.basicDeduction ? (
                    <span>課税価格が千円未満切捨てで0円のため税額なし</span>
                  ) : (
                    <span>基礎控除額（110万円）以下のため非課税</span>
                  )}
                </p>
                <div className="mt-4 pt-3.5 border-t border-[#E2DBD0]/80 flex flex-col gap-1">
                  <p
                    className={`font-serif-jp text-lg font-bold tracking-wide ${
                      commentary.tone === 'close'
                        ? 'text-[#991B1B]'
                        : commentary.tone === 'taxed'
                          ? 'text-[#1C1917]'
                          : 'text-[#57534E]'
                    }`}
                  >
                    判定：{commentary.verdict}
                  </p>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    {commentary.detail}
                  </p>
                </div>
              </div>

              <dl className="divide-y divide-[#E2DBD0] text-sm">
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#57534E]">年間受取合計</dt>
                  <dd className="font-mono-num font-medium text-[#1C1917] text-right">
                    {formatYen(result.totalReceived)}
                  </dd>
                </div>
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#57534E]">基礎控除額</dt>
                  <dd className="font-mono-num text-[#1C1917] text-right">
                    − {formatYen(result.basicDeduction)}
                  </dd>
                </div>
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#57534E]">課税価格（千円未満切捨）</dt>
                  <dd className="font-mono-num font-medium text-[#1C1917] text-right">
                    {formatYen(result.taxableAmount)}
                  </dd>
                </div>
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#57534E]">適用区分</dt>
                  <dd className="text-xs font-medium text-[#1C1917] text-right">
                    {result.effectiveMode === 'none' && '非課税（控除内）'}
                    {result.effectiveMode === 'special' && '特例税率'}
                    {result.effectiveMode === 'general' && '一般税率'}
                    {result.effectiveMode === 'mixed' && '一般・特例 併用按分'}
                  </dd>
                </div>
                {result.effectiveMode === 'mixed' && (
                  <>
                    <div className="py-2.5 flex items-baseline justify-between gap-4 text-xs">
                      <dt className="text-[#78716C] pl-2">うち特例贈与分</dt>
                      <dd className="font-mono-num text-[#57534E]">
                        {formatYen(result.specialTaxPart)}
                      </dd>
                    </div>
                    <div className="py-2.5 flex items-baseline justify-between gap-4 text-xs">
                      <dt className="text-[#78716C] pl-2">うち一般贈与分</dt>
                      <dd className="font-mono-num text-[#57534E]">
                        {formatYen(result.generalTaxPart)}
                      </dd>
                    </div>
                  </>
                )}
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#57534E]">税引き後の手取り額</dt>
                  <dd className="font-mono-num font-bold text-[#1C1917] text-right">
                    {formatYen(result.netReceived)}
                  </dd>
                </div>
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#57534E]">実効税率（受取額比）</dt>
                  <dd className="font-mono-num text-[#1C1917] text-right">
                    {formatPercent(result.effectiveRate, 2)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 pt-4 border-t border-[#E2DBD0] text-xs text-[#57534E] leading-relaxed space-y-2">
                {result.totalTax > 0 && (
                  <p className="font-mono-num text-[11px] text-[#78716C]">
                    税額換算：切り餅（1袋500円）約{Math.floor(result.totalTax / 500).toLocaleString('ja-JP')}袋分
                    {' · '}
                    うまい棒（15円）約{Math.floor(result.totalTax / 15).toLocaleString('ja-JP')}本分
                  </p>
                )}

                <p>
                  {result.isUnderOtoshidamaCustom
                    ? `受取合計は${formatManYen(result.totalReceived)}です。`
                    : ''}
                  通常のお年玉は相続税法第21条の3における「社会通念上相当と認められる香典・贈答品等」に該当するため非課税扱いとなります。高額な現金贈与・他の贈与との合算で110万円を超える場合の本計算をご参考ください。
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
