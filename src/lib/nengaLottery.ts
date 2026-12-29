import { LOTTERY_PRIZES, LotteryRank } from '../data/lotteryData';

export interface WinningNumbers {
  first: string;   // 6 digits
  second: string;  // 4 digits
  thirds: string[]; // 3 distinct 2-digit strings
  drawnAt: string;
}

export interface LotteryCardResult {
  id: string;
  serial: string; // 6-digit string
  rank: LotteryRank;
  matchedTailLength: number; // 6, 4, 2, or 0
}

export interface LotteryBatchResult {
  checkedCount: number;
  firstCount: number;
  secondCount: number;
  thirdCount: number;
  missCount: number;
  totalPrizeYen: number;
  sampleCards: LotteryCardResult[]; // winners prioritized, up to 24
  stoppedByHit?: boolean;
}

export interface LotteryCumulativeStats {
  totalChecked: number;
  firstCount: number;
  secondCount: number;
  thirdCount: number;
  totalPrizeYen: number;
}

export function padDigits(num: number, width: number): string {
  return String(Math.floor(Math.max(0, num))).padStart(width, '0');
}

export function generateWinningNumbers(): WinningNumbers {
  const first = padDigits(Math.floor(Math.random() * 1_000_000), 6);
  const second = padDigits(Math.floor(Math.random() * 10_000), 4);

  const thirdSet = new Set<string>();
  // Keep 3 distinct 2-digit numbers (avoid matching the 2-digit tail of 1st/2nd only slightly optional; real draws allow distinct thirds)
  while (thirdSet.size < 3) {
    thirdSet.add(padDigits(Math.floor(Math.random() * 100), 2));
  }

  return {
    first,
    second,
    thirds: Array.from(thirdSet).sort(),
    drawnAt: new Date().toISOString(),
  };
}

export function evaluatePostcard(serial: string, winning: WinningNumbers): LotteryRank {
  if (serial === winning.first) return '1等';
  if (serial.slice(-4) === winning.second) return '2等';
  if (winning.thirds.includes(serial.slice(-2))) return '3等';
  return 'はずれ';
}

function getMatchedLength(rank: LotteryRank): number {
  if (rank === '1等') return 6;
  if (rank === '2等') return 4;
  if (rank === '3等') return 2;
  return 0;
}

function getPrizeValue(rank: LotteryRank): number {
  if (rank === 'はずれ') return 0;
  return LOTTERY_PRIZES.find((p) => p.rank === rank)?.valueYen ?? 0;
}

export function simulateBatch(
  count: number,
  winning: WinningNumbers,
  stopOnHighTier = false
): LotteryBatchResult {
  const safeCount = Math.max(1, Math.min(200_000, Math.floor(count)));
  let firstCount = 0;
  let secondCount = 0;
  let thirdCount = 0;
  let missCount = 0;
  let totalPrizeYen = 0;
  let checkedCount = 0;
  let stoppedByHit = false;

  const winners: LotteryCardResult[] = [];
  const misses: LotteryCardResult[] = [];

  for (let i = 0; i < safeCount; i++) {
    const serial = padDigits(Math.floor(Math.random() * 1_000_000), 6);
    const rank = evaluatePostcard(serial, winning);
    checkedCount++;

    if (rank === '1等') {
      firstCount++;
      totalPrizeYen += getPrizeValue(rank);
      if (winners.length < 24) {
        winners.unshift({
          id: `${i}-${serial}`,
          serial,
          rank,
          matchedTailLength: 6,
        });
      }
      if (stopOnHighTier) {
        stoppedByHit = true;
        break;
      }
    } else if (rank === '2等') {
      secondCount++;
      totalPrizeYen += getPrizeValue(rank);
      if (winners.length < 24) {
        winners.unshift({
          id: `${i}-${serial}`,
          serial,
          rank,
          matchedTailLength: 4,
        });
      }
      if (stopOnHighTier) {
        stoppedByHit = true;
        break;
      }
    } else if (rank === '3等') {
      thirdCount++;
      totalPrizeYen += getPrizeValue(rank);
      if (winners.length < 24) {
        winners.push({
          id: `${i}-${serial}`,
          serial,
          rank,
          matchedTailLength: 2,
        });
      }
    } else {
      missCount++;
      if (misses.length < 18) {
        misses.push({
          id: `${i}-${serial}`,
          serial,
          rank,
          matchedTailLength: 0,
        });
      }
    }
  }

  // Sort winners by tier priority (1st -> 2nd -> 3rd) and fill remaining slots with misses
  const rankWeight: Record<LotteryRank, number> = {
    '1等': 0,
    '2等': 1,
    '3等': 2,
    はずれ: 3,
  };
  winners.sort((a, b) => rankWeight[a.rank] - rankWeight[b.rank]);
  const sampleCards = [...winners, ...misses].slice(0, 18);

  return {
    checkedCount,
    firstCount,
    secondCount,
    thirdCount,
    missCount,
    totalPrizeYen,
    sampleCards,
    stoppedByHit,
  };
}

export function checkManualSerial(rawInput: string, winning: WinningNumbers): LotteryCardResult | null {
  const digitsOnly = rawInput.replace(/\D/g, '');
  if (digitsOnly.length === 0) return null;
  const serial = padDigits(Number(digitsOnly.slice(-6)), 6);
  const rank = evaluatePostcard(serial, winning);
  return {
    id: `manual-${Date.now()}-${serial}`,
    serial,
    rank,
    matchedTailLength: getMatchedLength(rank),
  };
}

export function getLotteryCommentary(batch: LotteryBatchResult): string {
  if (batch.firstCount > 0) {
    return '1等当せん。100万分の1を引き当てました。なお現金30万円でも基礎控除110万円以下のため贈与税はかかりません。';
  }
  if (batch.secondCount > 0) {
    return '2等当せん（1万分の1）。カタログギフトが選べます。深夜23時に書いていないことを祈るばかりです。';
  }
  if (batch.thirdCount > 0) {
    const sheets = batch.thirdCount;
    return `切手シート${sheets}枚当せん。とりあえず来年の年賀はがき代が少しだけ浮きました。`;
  }
  if (batch.checkedCount >= 100) {
    return `${batch.checkedCount.toLocaleString('ja-JP')}枚すべてはずれ。確率3%の壁がここまで冷たく感じる正月も珍しいです。`;
  }
  return 'すべてはずれでした。でも下書きを大きく左上にそれて書いた件に比べれば些細なことです。';
}
