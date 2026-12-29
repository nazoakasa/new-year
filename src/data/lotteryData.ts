export type LotteryRank = '1等' | '2等' | '3等' | 'はずれ';

export interface LotteryPrizeInfo {
  rank: Exclude<LotteryRank, 'はずれ'>;
  name: string;
  oddsLabel: string;
  matchDigits: number;
  valueYen: number;
  note: string;
}

export const POSTCARD_PRICE_YEN = 85; // 通常年賀はがき単価

export const LOTTERY_PRIZES: LotteryPrizeInfo[] = [
  {
    rank: '1等',
    name: '現金30万円（または電子マネー31万円分等）',
    oddsLabel: '100万本に1本',
    matchDigits: 6,
    valueYen: 300_000,
    note: '下6けた一致',
  },
  {
    rank: '2等',
    name: 'ふるさと小包など賞品カタログギフト',
    oddsLabel: '1万本に1本',
    matchDigits: 4,
    valueYen: 10_000,
    note: '下4けた一致',
  },
  {
    rank: '3等',
    name: 'お年玉切手シート（85円＋110円）',
    oddsLabel: '100本に3本',
    matchDigits: 2,
    valueYen: 195,
    note: '下2けた一致（3種）',
  },
];

export const LOTTERY_COUNT_PRESETS = [1, 10, 30, 100, 1_000, 10_000];
