import type {
  MedSkincareCategory,
  MedSkincareDictionaryResponse,
  MedSkincareItem,
  MedSkincareKind,
  TrafficLightLevel,
} from '@mombench/shared-contract';
import { MEDICATION_SAFETY_ITEMS } from './medsData.ts';
import { SKINCARE_SAFETY_ITEMS } from './skincareData.ts';

export const MED_SKINCARE_CATEGORIES: MedSkincareCategory[] = [
  '退烧镇痛',
  '感冒止咳',
  '抗感染抗生素',
  '胃肠止吐通便',
  '过敏外用药',
  '孕期补充剂',
  '护肤保湿清洁',
  '功效抗老祛痘',
  '彩妆防晒美发',
];

/**
 * Complete Offline Evidence-Based Pregnancy & Lactation Medication + Skincare Safety Dictionary
 * (238 distinct items: 161 medications + 77 skincare/cosmetic/haircare items).
 */
export const MED_SKINCARE_ITEMS: MedSkincareItem[] = [
  ...MEDICATION_SAFETY_ITEMS,
  ...SKINCARE_SAFETY_ITEMS,
];

export const MED_SKINCARE_VERSION_HASH = 'mombench-meds-v1.4-238-70ad71c0bc';

export function getMedSkincareVersionHash(): string {
  return MED_SKINCARE_VERSION_HASH;
}

export function buildMedSkincareDictionaryResponse(): MedSkincareDictionaryResponse {
  return {
    versionHash: MED_SKINCARE_VERSION_HASH,
    total: MED_SKINCARE_ITEMS.length,
    items: MED_SKINCARE_ITEMS,
  };
}

/**
 * Instant (< 5ms) ranked offline search across Chinese names, colloquial aliases,
 * English generic/brand names, full pinyin, and pinyin initials (e.g. blf -> 布洛芬, dyxajf -> 对乙酰氨基酚, ac -> 视黄醇/A醇).
 */
export function searchMedSkincare(
  query?: string | null,
  options?: {
    kind?: MedSkincareKind | 'all' | '全部' | string | null;
    category?: MedSkincareCategory | 'all' | '全部' | string | null;
    level?: TrafficLightLevel | 'all' | string | null;
    limit?: number;
  }
): MedSkincareItem[] {
  const q = (query ?? '').trim().toLowerCase();
  const kindFilter =
    options?.kind === 'medication' || options?.kind === 'skincare' ? options.kind : null;
  const catFilter =
    options?.category && options.category !== '全部' && options.category !== 'all'
      ? options.category
      : null;
  const levelFilter =
    options?.level === 'green' || options?.level === 'yellow' || options?.level === 'red'
      ? options.level
      : null;

  let pool = MED_SKINCARE_ITEMS;
  if (kindFilter) {
    pool = pool.filter((it) => it.kind === kindFilter);
  }
  if (catFilter) {
    pool = pool.filter((it) => it.category === catFilter);
  }
  if (levelFilter) {
    pool = pool.filter((it) => it.pregnancyLevel === levelFilter);
  }

  if (!q) {
    return options?.limit ? pool.slice(0, options.limit) : pool;
  }

  const scored: Array<{ item: MedSkincareItem; score: number }> = [];
  for (const item of pool) {
    const cnameLower = item.canonicalName.toLowerCase();
    const enLower = (item.englishGenericName ?? '').toLowerCase();
    const aliasesLower = (item.aliases ?? []).map((a) => a.toLowerCase());
    const pyTokens = item.aliasesPinyin.toLowerCase().split(/\s+/);

    let score = 0;
    if (cnameLower === q || enLower === q || aliasesLower.includes(q)) {
      score = 100;
    } else if (pyTokens.includes(q)) {
      // Exact pinyin initial / full pinyin / English generic token match (e.g. blf, dyxajf, ac, yxa, tb, fss)
      score = 92;
    } else if (
      cnameLower.startsWith(q) ||
      enLower.startsWith(q) ||
      aliasesLower.some((a) => a.startsWith(q))
    ) {
      score = 86;
    } else if (
      cnameLower.includes(q) ||
      enLower.includes(q) ||
      aliasesLower.some((a) => a.includes(q))
    ) {
      score = 68;
    } else if (pyTokens.some((t) => t.startsWith(q))) {
      score = 52;
    } else if (item.aliasesPinyin.toLowerCase().includes(q)) {
      score = 36;
    } else if (item.oneLineVerdict.toLowerCase().includes(q)) {
      score = 16;
    }

    if (score > 0) {
      // Prioritize primary exact/red safety alerts cleanly
      if (item.pregnancyLevel === 'red' && score >= 80) score += 1;
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const results = scored.map((s) => s.item);
  return options?.limit ? results.slice(0, options.limit) : results;
}
