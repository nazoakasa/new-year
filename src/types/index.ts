export type SectionId =
  | 'greeting'
  | 'notices'
  | 'omikuji'
  | 'lottery'
  | 'countdown'
  | 'gift-tax'
  | 'kakizome';

export type FortuneRank = '大吉' | '中吉' | '小吉' | '吉' | '末吉' | '凶' | '大凶';

export interface OmikujiCategory {
  label: string;
  reading: string;
}

export interface OmikujiSlipData {
  id: string;
  number: number;
  rank: FortuneRank;
  waka: string;
  wakaMeaning: string;
  summary: string;
  categories: OmikujiCategory[];
  luckyItem: string;
  luckyDirection: string;
  luckyNumber: string;
  drawnAt: string;
  tied?: boolean;
}

export interface OmikujiTemplate {
  rank: FortuneRank;
  weight: number;
  isBad: boolean;
  wakas: Array<{ verse: string; meaning: string }>;
  summaries: string[];
  wish: string[];
  waiting: string[];
  money: string[];
  study: string[];
  giftTax: string[];
  health: string[];
  love: string[];
  travel: string[];
  luckyItems: string[];
  luckyDirections: string[];
}

export type TaxRateCategory = 'special' | 'general';

export interface GiftEntry {
  id: string;
  label: string;
  amount: number;
  category: TaxRateCategory;
}

export interface TaxBracket {
  max: number;
  rate: number;
  deduction: number;
  label: string;
}

export interface GiftTaxResult {
  totalReceived: number;
  generalTotal: number;
  specialTotal: number;
  basicDeduction: number;
  taxableAmount: number;
  effectiveMode: 'none' | 'general' | 'special' | 'mixed';
  appliedBracket: TaxBracket | null;
  specialTaxPart: number;
  generalTaxPart: number;
  totalTax: number;
  netReceived: number;
  effectiveRate: number;
  requiresFiling: boolean;
  isUnderOtoshidamaCustom: boolean;
}

export type KakizomeCategory =
  | 'classic'
  | 'fortune'
  | 'relaxed'
  | 'reiwa9'
  | 'meme'
  | 'custom';

export type KakizomeSpeed = 'slow' | 'normal' | 'fast';

export type PaperStyle = 'hanshi' | 'kinari' | 'kinpaku' | 'suminagashi';

export type InkStyle = 'deep' | 'pine' | 'vermilion' | 'indigo';

export interface KakizomePhrase {
  text: string;
  reading: string;
  meaning: string;
  category: Exclude<KakizomeCategory, 'custom'>;
}

export interface KakizomeConfig {
  phrase: string;
  subText: string;
  sealText: string;
  paper: PaperStyle;
  ink: InkStyle;
  showGrid: boolean;
  showSeal: boolean;
  showFrame: boolean;
  inkDensity: number;
  seed: number;
}

export interface CountdownSnapshot {
  targetTimestamp: number;
  nowTimestamp: number;
  totalMsRemaining: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
  isReached: boolean;
  yearLabel: string;
  phase: 'before-2027' | 'during-2027' | 'after-2028';
  yearProgressPercent: number;
  elapsedDaysInYear: number;
  totalDaysInYear: number;
}
