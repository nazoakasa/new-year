import { TaxBracket } from '../types';

export const GIFT_TAX_BASIC_DEDUCTION = 1_100_000; // 基礎控除額 110万円

// 国税庁 No.4408 贈与税の計算と税率（暦年課税）
// 一般贈与財産用（一般税率）
export const GENERAL_TAX_BRACKETS: TaxBracket[] = [
  { max: 2_000_000, rate: 0.1, deduction: 0, label: '200万円以下' },
  { max: 3_000_000, rate: 0.15, deduction: 100_000, label: '300万円以下' },
  { max: 4_000_000, rate: 0.2, deduction: 250_000, label: '400万円以下' },
  { max: 6_000_000, rate: 0.3, deduction: 650_000, label: '600万円以下' },
  { max: 10_000_000, rate: 0.4, deduction: 1_250_000, label: '1,000万円以下' },
  { max: 15_000_000, rate: 0.45, deduction: 1_750_000, label: '1,500万円以下' },
  { max: 30_000_000, rate: 0.5, deduction: 2_500_000, label: '3,000万円以下' },
  { max: Infinity, rate: 0.55, deduction: 4_000_000, label: '3,000万円超' },
];

// 特例贈与財産用（特例税率：18歳以上が直系尊属から贈与を受ける場合）
export const SPECIAL_TAX_BRACKETS: TaxBracket[] = [
  { max: 2_000_000, rate: 0.1, deduction: 0, label: '200万円以下' },
  { max: 4_000_000, rate: 0.15, deduction: 100_000, label: '400万円以下' },
  { max: 6_000_000, rate: 0.2, deduction: 300_000, label: '600万円以下' },
  { max: 10_000_000, rate: 0.3, deduction: 900_000, label: '1,000万円以下' },
  { max: 15_000_000, rate: 0.4, deduction: 1_900_000, label: '1,500万円以下' },
  { max: 30_000_000, rate: 0.45, deduction: 2_650_000, label: '3,000万円以下' },
  { max: 45_000_000, rate: 0.5, deduction: 4_150_000, label: '4,500万円以下' },
  { max: Infinity, rate: 0.55, deduction: 6_400_000, label: '4,500万円超' },
];

export const OTOSHIDAMA_PRESETS = [
  {
    id: 'standard',
    label: '現実的なお年玉',
    note: '合計 3万円',
    entries: [
      { label: '祖父母', amount: 15_000, category: 'special' as const },
      { label: '両親', amount: 10_000, category: 'special' as const },
      { label: '叔父・叔母', amount: 5_000, category: 'general' as const },
    ],
  },
  {
    id: 'close-under',
    label: '惜しい109万円',
    note: '合計 109万円',
    entries: [
      { label: '祖父母', amount: 1_000_000, category: 'special' as const },
      { label: '親戚一同', amount: 90_000, category: 'general' as const },
    ],
  },
  {
    id: 'borderline',
    label: '惜しい115万円',
    note: '合計 115万円',
    entries: [
      { label: '祖父（太っ腹）', amount: 1_000_000, category: 'special' as const },
      { label: '親戚一同', amount: 150_000, category: 'general' as const },
    ],
  },
  {
    id: 'luxury',
    label: '豪族級のお年玉',
    note: '合計 500万円',
    entries: [
      { label: '祖父', amount: 3_000_000, category: 'special' as const },
      { label: '祖母', amount: 1_500_000, category: 'special' as const },
      { label: '伯父', amount: 500_000, category: 'general' as const },
    ],
  },
  {
    id: 'zaibatsu',
    label: '石油王の気まぐれ',
    note: '合計 1億円',
    entries: [
      { label: '祖父（油田所有）', amount: 70_000_000, category: 'special' as const },
      { label: '謎の親族財団', amount: 30_000_000, category: 'general' as const },
    ],
  },
];
