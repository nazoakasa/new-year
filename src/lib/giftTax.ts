import {
  GENERAL_TAX_BRACKETS,
  GIFT_TAX_BASIC_DEDUCTION,
  SPECIAL_TAX_BRACKETS,
} from '../data/taxBrackets';
import { GiftEntry, GiftTaxResult, TaxBracket, TaxRateCategory } from '../types';
import { formatManYen } from './formatters';

export function getBracketForAmount(amount: number, category: TaxRateCategory): TaxBracket {
  const table = category === 'special' ? SPECIAL_TAX_BRACKETS : GENERAL_TAX_BRACKETS;
  return table.find((b) => amount <= b.max) ?? table[table.length - 1];
}

function calcRawTaxByTable(taxableAmount: number, category: TaxRateCategory): number {
  if (taxableAmount <= 0) return 0;
  const bracket = getBracketForAmount(taxableAmount, category);
  return Math.max(0, taxableAmount * bracket.rate - bracket.deduction);
}

export function calculateGiftTax(entries: GiftEntry[], recipientAgeUnder18: boolean): GiftTaxResult {
  let specialTotal = 0;
  let generalTotal = 0;

  for (const entry of entries) {
    const safeAmount = Math.max(0, Number.isFinite(entry.amount) ? Math.floor(entry.amount) : 0);
    // 18歳未満は直系尊属からの贈与でも特例税率は適用不可（一般税率）
    if (entry.category === 'special' && !recipientAgeUnder18) {
      specialTotal += safeAmount;
    } else {
      generalTotal += safeAmount;
    }
  }

  const totalReceived = specialTotal + generalTotal;
  const rawTaxable = Math.max(0, totalReceived - GIFT_TAX_BASIC_DEDUCTION);
  // 国税通則法第118条: 課税価格は1,000円未満切捨て
  const taxableAmount = Math.floor(rawTaxable / 1000) * 1000;

  if (totalReceived <= GIFT_TAX_BASIC_DEDUCTION || taxableAmount <= 0) {
    return {
      totalReceived,
      generalTotal,
      specialTotal,
      basicDeduction: GIFT_TAX_BASIC_DEDUCTION,
      taxableAmount: 0,
      effectiveMode: 'none',
      appliedBracket: null,
      specialTaxPart: 0,
      generalTaxPart: 0,
      totalTax: 0,
      netReceived: totalReceived,
      effectiveRate: 0,
      requiresFiling: false,
      isUnderOtoshidamaCustom: totalReceived <= 100_000,
    };
  }

  if (specialTotal > 0 && generalTotal === 0) {
    const bracket = getBracketForAmount(taxableAmount, 'special');
    const rawTax = calcRawTaxByTable(taxableAmount, 'special');
    // 国税通則法第119条: 税額は100円未満切捨て
    const totalTax = Math.floor(rawTax / 100) * 100;
    return {
      totalReceived,
      generalTotal,
      specialTotal,
      basicDeduction: GIFT_TAX_BASIC_DEDUCTION,
      taxableAmount,
      effectiveMode: 'special',
      appliedBracket: bracket,
      specialTaxPart: totalTax,
      generalTaxPart: 0,
      totalTax,
      netReceived: totalReceived - totalTax,
      effectiveRate: totalReceived > 0 ? totalTax / totalReceived : 0,
      requiresFiling: true,
      isUnderOtoshidamaCustom: false,
    };
  }

  if (generalTotal > 0 && specialTotal === 0) {
    const bracket = getBracketForAmount(taxableAmount, 'general');
    const rawTax = calcRawTaxByTable(taxableAmount, 'general');
    const totalTax = Math.floor(rawTax / 100) * 100;
    return {
      totalReceived,
      generalTotal,
      specialTotal,
      basicDeduction: GIFT_TAX_BASIC_DEDUCTION,
      taxableAmount,
      effectiveMode: 'general',
      appliedBracket: bracket,
      specialTaxPart: 0,
      generalTaxPart: totalTax,
      totalTax,
      netReceived: totalReceived - totalTax,
      effectiveRate: totalReceived > 0 ? totalTax / totalReceived : 0,
      requiresFiling: true,
      isUnderOtoshidamaCustom: false,
    };
  }

  // 一般贈与財産と特例贈与財産の両方がある場合の併用計算方式（国税庁方式）
  const specialIfAll = calcRawTaxByTable(taxableAmount, 'special');
  const generalIfAll = calcRawTaxByTable(taxableAmount, 'general');
  const specialTaxPart = specialIfAll * (specialTotal / totalReceived);
  const generalTaxPart = generalIfAll * (generalTotal / totalReceived);
  const totalTax = Math.floor((specialTaxPart + generalTaxPart) / 100) * 100;

  return {
    totalReceived,
    generalTotal,
    specialTotal,
    basicDeduction: GIFT_TAX_BASIC_DEDUCTION,
    taxableAmount,
    effectiveMode: 'mixed',
    appliedBracket: getBracketForAmount(taxableAmount, 'general'),
    specialTaxPart: Math.round(specialTaxPart),
    generalTaxPart: Math.round(generalTaxPart),
    totalTax,
    netReceived: totalReceived - totalTax,
    effectiveRate: totalReceived > 0 ? totalTax / totalReceived : 0,
    requiresFiling: true,
    isUnderOtoshidamaCustom: false,
  };
}

export interface TaxCommentary {
  verdict: string;
  detail: string;
  tone: 'neutral' | 'close' | 'taxed';
}

export function getTaxCommentary(result: GiftTaxResult): TaxCommentary {
  const { totalReceived, taxableAmount, totalTax, basicDeduction } = result;

  if (totalReceived === 0) {
    return {
      verdict: '待機中',
      detail: 'まだ一銭も受け取っていません。ポチ袋の到着をお待ちください。',
      tone: 'neutral',
    };
  }

  if (totalReceived === basicDeduction) {
    return {
      verdict: 'ギリギリセーフ',
      detail: '基礎控除110万円ぴったりです。あと1円もらっていたら課税対象でした。惜しいのか危ないのか絶妙なラインです。',
      tone: 'close',
    };
  }

  if (totalReceived < basicDeduction) {
    const gap = basicDeduction - totalReceived;
    if (gap <= 100_000) {
      return {
        verdict: '惜しい！',
        detail: `基礎控除110万円まで残り${formatManYen(gap)}。あと${formatManYen(gap)}を超えると課税ラインです。紙一重で非課税圏内です。`,
        tone: 'close',
      };
    }
    if (totalReceived >= 700_000) {
      return {
        verdict: 'あと一歩',
        detail: `基礎控除110万円まで残り${formatManYen(gap)}。油断すると届きそうな気配があります。`,
        tone: 'neutral',
      };
    }
    if (totalReceived <= 50_000) {
      return {
        verdict: '平和',
        detail: '実に穏やかなお年玉です。安心してお餅を焼き、みかんを剥いてください。',
        tone: 'neutral',
      };
    }
    return {
      verdict: '余裕',
      detail: `基礎控除110万円まであと${formatManYen(gap)}ほど余裕があります。`,
      tone: 'neutral',
    };
  }

  // Over basic deduction (1,100,000 yen)
  const over = totalReceived - basicDeduction;
  if (taxableAmount === 0) {
    return {
      verdict: 'ギリギリ回避！',
      detail: `基礎控除を${formatManYen(over)}超えましたが、課税価格の千円未満切捨てにより税額は0円です。`,
      tone: 'close',
    };
  }

  if (over <= 150_000) {
    return {
      verdict: '惜しい！',
      detail: `あと${formatManYen(over)}だけ少なければ丸ごと非課税でした。なんとも悔やまれる超過です。`,
      tone: 'close',
    };
  }

  if (taxableAmount > 0 && taxableAmount < 100_000) {
    return {
      verdict: 'ほんの少し課税',
      detail: `課税価格は${taxableAmount.toLocaleString('ja-JP')}円。少しだけ控除の壁を踏み越えました。`,
      tone: 'taxed',
    };
  }

  if (totalTax < 100_000) {
    return {
      verdict: 'しっかり課税',
      detail: '少額とはいえ納税は納税です。翌年3月15日の申告期限をお忘れなく。',
      tone: 'taxed',
    };
  }

  if (totalTax < 1_000_000) {
    return {
      verdict: '本気の贈与税',
      detail: 'おめでとうございます。嬉しいのと同時に税理士検索タブが開く頃です。',
      tone: 'taxed',
    };
  }

  if (totalTax < 10_000_000) {
    return {
      verdict: '物理法則の限界',
      detail: 'ポチ袋の厚みが限界に挑み始めています。銀行振込をおすすめします。',
      tone: 'taxed',
    };
  }

  return {
    verdict: '国家財政級',
    detail: 'もはやポチ袋ではなくアタッシュケースです。税収への多大な貢献に感謝します。',
    tone: 'taxed',
  };
}
