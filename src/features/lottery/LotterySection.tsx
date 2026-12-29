import { Dices, RefreshCw, RotateCcw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { SectionHeading } from '../../components/common/SectionHeading';
import {
  LOTTERY_COUNT_PRESETS,
  LOTTERY_PRIZES,
  POSTCARD_PRICE_YEN,
} from '../../data/lotteryData';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { formatYen } from '../../lib/formatters';
import {
  checkManualSerial,
  generateWinningNumbers,
  getLotteryCommentary,
  LotteryBatchResult,
  LotteryCardResult,
  LotteryCumulativeStats,
  simulateBatch,
  WinningNumbers,
} from '../../lib/nengaLottery';
import { PostcardStub } from './PostcardStub';

const INITIAL_STATS: LotteryCumulativeStats = {
  totalChecked: 0,
  firstCount: 0,
  secondCount: 0,
  thirdCount: 0,
  totalPrizeYen: 0,
};

export function LotterySection() {
  const [winning, setWinning] = useState<WinningNumbers>(() => generateWinningNumbers());
  const [batchCount, setBatchCount] = useState<number>(30);
  const [lastBatch, setLastBatch] = useState<LotteryBatchResult | null>(null);
  const [manualInput, setManualInput] = useState<string>('');
  const [manualResult, setManualResult] = useState<LotteryCardResult | null>(null);
  const [stats, setStats] = useLocalStorage<LotteryCumulativeStats>(
    'reiwa9_nenga_lottery_stats',
    INITIAL_STATS
  );

  const commitBatch = (result: LotteryBatchResult) => {
    setLastBatch(result);
    setManualResult(null);
    setStats((prev) => ({
      totalChecked: prev.totalChecked + result.checkedCount,
      firstCount: prev.firstCount + result.firstCount,
      secondCount: prev.secondCount + result.secondCount,
      thirdCount: prev.thirdCount + result.thirdCount,
      totalPrizeYen: prev.totalPrizeYen + result.totalPrizeYen,
    }));
  };

  const handleDrawBatch = (overrideCount?: number) => {
    const count = overrideCount ?? batchCount;
    const result = simulateBatch(count, winning, false);
    commitBatch(result);
  };

  const handleChaseHighTier = () => {
    const result = simulateBatch(200_000, winning, true);
    commitBatch(result);
  };

  const handleRedrawWinningNumbers = () => {
    setWinning(generateWinningNumbers());
    setLastBatch(null);
    setManualResult(null);
  };

  const handleCheckManual = (e: React.FormEvent) => {
    e.preventDefault();
    const res = checkManualSerial(manualInput, winning);
    if (!res) return;
    setManualResult(res);
    setLastBatch(null);
    setStats((prev) => ({
      totalChecked: prev.totalChecked + 1,
      firstCount: prev.firstCount + (res.rank === '1等' ? 1 : 0),
      secondCount: prev.secondCount + (res.rank === '2等' ? 1 : 0),
      thirdCount: prev.thirdCount + (res.rank === '3等' ? 1 : 0),
      totalPrizeYen:
        prev.totalPrizeYen +
        (res.rank === '1等'
          ? 300_000
          : res.rank === '2等'
            ? 10_000
            : res.rank === '3等'
              ? 195
              : 0),
    }));
  };

  const handleResetStats = () => {
    setStats(INITIAL_STATS);
    setLastBatch(null);
    setManualResult(null);
  };

  const spentYen = stats.totalChecked * POSTCARD_PRICE_YEN;
  const balanceYen = stats.totalPrizeYen - spentYen;

  return (
    <section
      id="lottery"
      className="py-16 md:py-20 border-t border-[#E2DBD0] scroll-mt-20"
    >
      <div className="max-w-[1160px] mx-auto px-5 md:px-8">
        <SectionHeading
          index="02"
          kicker="確率体験"
          title="お年玉付年賀はがき 当選シミュレーター"
          description="日本郵便の実際の当せん割合（1等：100万分の1、2等：1万分の1、3等：100分の3）で模擬抽せんします。なお1等30万円が当たっても基礎控除110万円以下のため贈与税はかかりません。"
        />

        {/* Winning Numbers Broadsheet Strip */}
        <div className="bg-white border border-[#D8D1C6] p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E2DBD0]">
            <div>
              <p className="text-xs text-[#57534E] mb-1">
                今回の仮想当せん番号（模擬抽せん用）
              </p>
              <p className="font-serif-jp text-lg font-bold text-[#1C1917]">
                令和九年用 お年玉賞品 模擬番号表
              </p>
            </div>
            <button
              type="button"
              onClick={handleRedrawWinningNumbers}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#FBF8F3] border border-[#D8D1C6] text-[#1C1917] rounded-[3px] hover:border-[#1C1917] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>当せん番号を引き直す</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div className="pb-4 md:pb-0 md:pr-6 border-b md:border-b-0 md:border-r border-[#E2DBD0]">
              <div className="flex items-center justify-between gap-2 text-xs mb-2">
                <span className="font-serif-jp font-bold text-[#991B1B] text-sm">1等</span>
                <span className="text-[#57534E]">{LOTTERY_PRIZES[0].oddsLabel} · {LOTTERY_PRIZES[0].note}</span>
              </div>
              <p className="font-mono-num text-3xl sm:text-4xl font-semibold tracking-[0.12em] text-[#991B1B] leading-none py-1">
                {winning.first}
              </p>
              <p className="mt-2.5 text-xs text-[#57534E]">
                {LOTTERY_PRIZES[0].name}
              </p>
            </div>

            <div className="pb-4 md:pb-0 md:pr-6 border-b md:border-b-0 md:border-r border-[#E2DBD0]">
              <div className="flex items-center justify-between gap-2 text-xs mb-2">
                <span className="font-serif-jp font-bold text-[#1C1917] text-sm">2等</span>
                <span className="text-[#57534E]">{LOTTERY_PRIZES[1].oddsLabel} · {LOTTERY_PRIZES[1].note}</span>
              </div>
              <p className="font-mono-num text-3xl sm:text-4xl font-semibold tracking-[0.16em] text-[#1C1917] leading-none py-1">
                {winning.second}
              </p>
              <p className="mt-2.5 text-xs text-[#57534E]">
                {LOTTERY_PRIZES[1].name}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 text-xs mb-2">
                <span className="font-serif-jp font-bold text-[#1C1917] text-sm">3等</span>
                <span className="text-[#57534E]">{LOTTERY_PRIZES[2].oddsLabel} · {LOTTERY_PRIZES[2].note}</span>
              </div>
              <p className="font-mono-num text-3xl sm:text-4xl font-semibold tracking-[0.12em] text-[#1C1917] leading-none py-1 flex flex-wrap gap-x-4 gap-y-1">
                {winning.thirds.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </p>
              <p className="mt-2.5 text-xs text-[#57534E]">
                {LOTTERY_PRIZES[2].name}
              </p>
            </div>
          </div>
        </div>

        {/* Main 2-column Simulator Controls & Tally */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Draw controls & results */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="bg-white border border-[#D8D1C6] p-5 sm:p-6">
              <div className="mb-4">
                <p className="text-sm font-bold text-[#1C1917] mb-1">
                  枚数を選んで一括抽せん
                </p>
                <p className="text-xs text-[#57534E]">
                  最大20万枚まで一瞬で照合できます（はがき代は1枚85円で換算）。
                </p>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {LOTTERY_COUNT_PRESETS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setBatchCount(n);
                      handleDrawBatch(n);
                    }}
                    className={`px-3 py-1.5 text-xs font-mono-num border rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                      batchCount === n
                        ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF8F3]'
                        : 'border-[#D8D1C6] bg-[#FBF8F3] text-[#1C1917] hover:border-[#991B1B] hover:text-[#991B1B]'
                    }`}
                  >
                    {n.toLocaleString('ja-JP')}枚
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-2">
                  <label htmlFor="lottery-custom-count" className="sr-only">
                    枚数を入力
                  </label>
                  <input
                    id="lottery-custom-count"
                    type="number"
                    min={1}
                    max={200000}
                    value={batchCount}
                    onChange={(e) =>
                      setBatchCount(
                        Math.max(1, Math.min(200_000, Number(e.target.value) || 1))
                      )
                    }
                    className="w-28 h-10 px-3 text-sm font-mono-num text-right bg-[#FBF8F3] border border-[#D8D1C6] rounded-[3px] text-[#1C1917] focus:border-[#991B1B]"
                  />
                  <span className="text-xs text-[#57534E]">枚</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleDrawBatch()}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium bg-[#991B1B] text-[#FBF8F3] rounded-[3px] hover:bg-[#7F1D1D] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Dices className="w-4 h-4" />
                  <span>照合する</span>
                </button>

                <button
                  type="button"
                  onClick={handleChaseHighTier}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-white border border-[#991B1B] text-[#991B1B] rounded-[3px] hover:bg-[#FEF2F2] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>1等か2等が出るまで回す</span>
                </button>
              </div>

              {/* Manual 6-digit check */}
              <form
                onSubmit={handleCheckManual}
                className="mt-5 pt-5 border-t border-[#E2DBD0] flex flex-wrap items-center gap-2.5"
              >
                <label
                  htmlFor="lottery-manual-serial"
                  className="text-xs text-[#57534E] whitespace-nowrap"
                >
                  番号を指定して照合（6けた）：
                </label>
                <input
                  id="lottery-manual-serial"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="例：123456"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-32 h-9 px-3 text-sm font-mono-num tracking-[0.12em] bg-[#FBF8F3] border border-[#D8D1C6] rounded-[3px] text-[#1C1917] focus:border-[#991B1B]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs font-medium bg-[#1C1917] text-[#FBF8F3] rounded-[3px] hover:bg-[#33302C] transition-colors cursor-pointer whitespace-nowrap"
                >
                  1枚だけ確認
                </button>
              </form>
            </div>

            {/* Latest Draw Result */}
            {manualResult && (
              <div className="bg-white border border-[#D8D1C6] p-6">
                <p className="text-xs text-[#57534E] mb-3">指定番号の照合結果</p>
                <div className="max-w-[240px] mb-3">
                  <PostcardStub card={manualResult} />
                </div>
                <p className="text-sm text-[#1C1917]">
                  {manualResult.rank === 'はずれ'
                    ? '惜しくもはずれでした。番号を引き直すか、次の枚数でどうぞ。'
                    : `おめでとうございます。「${manualResult.rank}」当せんです。`}
                </p>
              </div>
            )}

            {lastBatch && (
              <div className="bg-white border border-[#D8D1C6] p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 mb-4 border-b border-[#E2DBD0]">
                  <h3 className="text-sm font-bold text-[#1C1917]">
                    今回の結果（{lastBatch.checkedCount.toLocaleString('ja-JP')}枚）
                  </h3>
                  <span className="font-mono-num text-xs text-[#991B1B] font-medium">
                    当せん総額目安：{formatYen(lastBatch.totalPrizeYen)}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 text-center">
                  <div className="py-2.5 bg-[#FBF8F3] border border-[#E2DBD0]">
                    <p className="text-[11px] text-[#57534E]">1等</p>
                    <p className={`font-mono-num text-lg font-semibold ${lastBatch.firstCount > 0 ? 'text-[#991B1B]' : 'text-[#1C1917]'}`}>
                      {lastBatch.firstCount}
                    </p>
                  </div>
                  <div className="py-2.5 bg-[#FBF8F3] border border-[#E2DBD0]">
                    <p className="text-[11px] text-[#57534E]">2等</p>
                    <p className={`font-mono-num text-lg font-semibold ${lastBatch.secondCount > 0 ? 'text-[#991B1B]' : 'text-[#1C1917]'}`}>
                      {lastBatch.secondCount}
                    </p>
                  </div>
                  <div className="py-2.5 bg-[#FBF8F3] border border-[#E2DBD0]">
                    <p className="text-[11px] text-[#57534E]">3等</p>
                    <p className="font-mono-num text-lg font-semibold text-[#1C1917]">
                      {lastBatch.thirdCount.toLocaleString('ja-JP')}
                    </p>
                  </div>
                  <div className="py-2.5 bg-[#FBF8F3] border border-[#E2DBD0]">
                    <p className="text-[11px] text-[#57534E]">はずれ</p>
                    <p className="font-mono-num text-lg font-semibold text-[#78716C]">
                      {lastBatch.missCount.toLocaleString('ja-JP')}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[#57534E] leading-relaxed mb-5">
                  {getLotteryCommentary(lastBatch)}
                  {lastBatch.stoppedByHit && '（上位賞が出たため自動で停止しました）'}
                </p>

                <p className="text-[11px] text-[#78716C] mb-2.5">
                  はがき下部のイメージ（当せん優先で最大18枚表示）
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {lastBatch.sampleCards.map((card) => (
                    <PostcardStub key={card.id} card={card} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Cumulative stats */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#D8D1C6] p-6 sm:p-7">
              <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-[#E2DBD0]">
                <h3 className="text-sm font-bold text-[#1C1917]">
                  累計戦績と収支目安
                </h3>
                <button
                  type="button"
                  onClick={handleResetStats}
                  className="inline-flex items-center gap-1 text-xs text-[#57534E] hover:text-[#991B1B] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>リセット</span>
                </button>
              </div>

              <dl className="divide-y divide-[#E2DBD0] text-sm">
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-[#57534E]">累計チェック枚数</dt>
                  <dd className="font-mono-num font-semibold text-[#1C1917]">
                    {stats.totalChecked.toLocaleString('ja-JP')}枚
                  </dd>
                </div>
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-[#57534E]">1等（30万円）</dt>
                  <dd className="font-mono-num text-[#991B1B] font-medium">
                    {stats.firstCount.toLocaleString('ja-JP')}本
                  </dd>
                </div>
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-[#57534E]">2等（1万円相当）</dt>
                  <dd className="font-mono-num text-[#1C1917]">
                    {stats.secondCount.toLocaleString('ja-JP')}本
                  </dd>
                </div>
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-[#57534E]">3等（切手シート 195円）</dt>
                  <dd className="font-mono-num text-[#1C1917]">
                    {stats.thirdCount.toLocaleString('ja-JP')}本
                  </dd>
                </div>
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-[#57534E]">仮想はがき代（85円/枚）</dt>
                  <dd className="font-mono-num text-[#1C1917]">
                    {formatYen(spentYen)}
                  </dd>
                </div>
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-[#57534E]">当せん賞品換算額</dt>
                  <dd className="font-mono-num font-medium text-[#1C1917]">
                    {formatYen(stats.totalPrizeYen)}
                  </dd>
                </div>
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#1C1917] font-medium">累計収支差額</dt>
                  <dd
                    className={`font-mono-num font-bold text-base ${
                      balanceYen >= 0 ? 'text-[#15803D]' : 'text-[#991B1B]'
                    }`}
                  >
                    {balanceYen > 0 ? '+' : ''}
                    {formatYen(balanceYen)}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 pt-4 border-t border-[#E2DBD0] text-xs text-[#57534E] leading-relaxed">
                ※年賀はがきは本来「人からもらうもの」なので、上記はあくまで自腹購入した場合の参考収支です。なお、当せん番号は本ページ内の模擬抽せんであり、実際の日本郵便の当せん番号とは異なります。
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
