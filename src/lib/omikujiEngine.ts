import { OMIKUJI_TEMPLATES } from '../data/omikujiData';
import { OmikujiSlipData, OmikujiTemplate } from '../types';

function pickRandom<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function pickWeightedTemplate(): OmikujiTemplate {
  const totalWeight = OMIKUJI_TEMPLATES.reduce((sum, item) => sum + item.weight, 0);
  let cursor = Math.random() * totalWeight;
  for (const template of OMIKUJI_TEMPLATES) {
    cursor -= template.weight;
    if (cursor <= 0) {
      return template;
    }
  }
  return OMIKUJI_TEMPLATES[0];
}

export function drawOmikuji(): OmikujiSlipData {
  const template = pickWeightedTemplate();
  const wakaObj = pickRandom(template.wakas);
  const luckyNum = Math.floor(Math.random() * 99) + 1;
  const slipNumber = Math.floor(Math.random() * 100) + 1;

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    number: slipNumber,
    rank: template.rank,
    waka: wakaObj.verse,
    wakaMeaning: wakaObj.meaning,
    summary: pickRandom(template.summaries),
    categories: [
      { label: '願望', reading: pickRandom(template.wish) },
      { label: '待人', reading: pickRandom(template.waiting) },
      { label: '金運', reading: pickRandom(template.money) },
      { label: '贈与税', reading: pickRandom(template.giftTax) },
      { label: '学問', reading: pickRandom(template.study) },
      { label: '健康', reading: pickRandom(template.health) },
      { label: '縁談', reading: pickRandom(template.love) },
      { label: '旅行', reading: pickRandom(template.travel) },
    ],
    luckyItem: pickRandom(template.luckyItems),
    luckyDirection: pickRandom(template.luckyDirections),
    luckyNumber: `第${luckyNum}番`,
    drawnAt: new Date().toISOString(),
    tied: false,
  };
}

export function isBadRank(rank: OmikujiSlipData['rank']): boolean {
  return rank === '凶' || rank === '大凶';
}
