import type { AppLocale, TrafficLightLevel } from '@mombench/shared-contract';

export type Locale = AppLocale;

export interface LocaleOption {
  code: Locale;
  short: string;
  label: string;
  htmlLang: string;
  speechLang: string;
  docTitle: string;
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  {
    code: 'zh-CN',
    short: '简',
    label: '简体中文',
    htmlLang: 'zh-CN',
    speechLang: 'zh-CN',
    docTitle: '安孕工作台 · MomBench',
  },
  {
    code: 'en',
    short: 'EN',
    label: 'English',
    htmlLang: 'en',
    speechLang: 'en-US',
    docTitle: 'MomBench · Maternity Workbench',
  },
  {
    code: 'zh-HK',
    short: '粵',
    label: '粵語',
    htmlLang: 'zh-HK',
    speechLang: 'zh-HK',
    docTitle: '安孕工作台 · MomBench（粵語）',
  },
];

export function normalizeLocale(raw?: string | null): Locale | null {
  if (!raw) return null;
  const s = raw.trim().toLowerCase();
  if (s === 'en' || s.startsWith('en-')) return 'en';
  if (s === 'zh-hk' || s === 'zh-yue' || s === 'yue' || s === 'hk' || s === 'cantonese') return 'zh-HK';
  if (s === 'zh-cn' || s === 'zh' || s === 'cn') return 'zh-CN';
  return null;
}

export function resolveInitialLocale(): Locale {
  if (typeof window !== 'undefined') {
    const q = new URLSearchParams(window.location.search).get('lang');
    const fromQuery = normalizeLocale(q);
    if (fromQuery) {
      try {
        localStorage.setItem('mb.locale', fromQuery);
      } catch {
        /* ignore */
      }
      return fromQuery;
    }
    try {
      const saved = normalizeLocale(localStorage.getItem('mb.locale'));
      if (saved) return saved;
    } catch {
      /* ignore */
    }
  }
  return 'zh-CN';
}

export function nextLocale(cur: Locale): Locale {
  if (cur === 'zh-CN') return 'en';
  if (cur === 'en') return 'zh-HK';
  return 'zh-CN';
}

export function localeMeta(locale: Locale): LocaleOption {
  return LOCALE_OPTIONS.find((o) => o.code === locale) ?? LOCALE_OPTIONS[0]!;
}

/** Concise inline trilingual selector: pick(locale, zhCN, en, zhHK). */
export function pick<T>(locale: Locale, zhCN: T, en: T, zhHK: T): T {
  return locale === 'en' ? en : locale === 'zh-HK' ? zhHK : zhCN;
}

/** Format gestational week + day badge cleanly per locale. */
export function fmtGestBadge(locale: Locale, weeks: number, days: number): string {
  if (locale === 'en') return `Week ${weeks} + ${days}d`;
  if (locale === 'zh-HK') return `孕 ${weeks} 週 + ${days} 日`;
  return `孕 ${weeks} 周 + ${days} 天`;
}

export function fmtGestShort(locale: Locale, weeks: number, days: number): string {
  if (locale === 'en') return `W${weeks}+${days}`;
  return `孕 ${weeks}+${days}`;
}

export function fmtMomName(locale: Locale, raw?: string | null): string {
  const n = (raw || '').trim();
  if (!n || n === '老婆') return pick(locale, '老婆', 'Mama', '老婆');
  return n;
}

export function fmtDadName(locale: Locale, raw?: string | null): string {
  const n = (raw || '').trim();
  if (!n || n === '老公') return pick(locale, '老公', 'Partner', '老公');
  return n;
}

/** Food safety verdict badge labels. */
export function foodLevelText(locale: Locale, level: TrafficLightLevel): string {
  if (locale === 'en') {
    return level === 'green' ? 'Safe' : level === 'yellow' ? 'Moderate' : 'Avoid';
  }
  if (locale === 'zh-HK') {
    return level === 'green' ? '安心食' : level === 'yellow' ? '適量食' : '嚴禁食';
  }
  return level === 'green' ? '安心吃' : level === 'yellow' ? '适量吃' : '严禁吃';
}

/** Medication & skincare safety verdict badge labels. */
export function medLevelText(locale: Locale, level: TrafficLightLevel): string {
  if (locale === 'en') {
    return level === 'green' ? 'Safe' : level === 'yellow' ? 'Caution' : 'Avoid';
  }
  if (locale === 'zh-HK') {
    return level === 'green' ? '安心用' : level === 'yellow' ? '謹慎用' : '禁用';
  }
  return level === 'green' ? '安心用' : level === 'yellow' ? '谨慎用' : '禁用';
}

/** Food category display label (internal filter value remains canonical Chinese key). */
export const FOOD_CAT_LABELS: Record<string, [string, string, string]> = {
  全部: ['全部', 'All', '全部'],
  饮品奶茶: ['饮品奶茶', 'Drinks & Tea', '飲品奶茶'],
  水产海鲜: ['水产海鲜', 'Seafood', '水產海鮮'],
  时令水果: ['时令水果', 'Fruits', '時令水果'],
  肉禽蛋: ['肉禽蛋', 'Meat & Eggs', '肉禽蛋'],
  蔬菜菌菇: ['蔬菜菌菇', 'Veggies & Fungi', '蔬菜菇菌'],
  主食杂粮: ['主食杂粮', 'Grains & Staples', '主食雜糧'],
  零食调料: ['零食调料', 'Snacks & Sauces', '零食調味'],
  中药滋补: ['中药滋补', 'Herbs & Tonics', '中藥滋補'],
};

export function foodCatLabel(locale: Locale, key: string): string {
  const entry = FOOD_CAT_LABELS[key];
  if (!entry) return key;
  return pick(locale, entry[0], entry[1], entry[2]);
}

/** Med/skincare category display label. */
export const MED_CAT_LABELS: Record<string, [string, string, string]> = {
  全部: ['全部', 'All', '全部'],
  退烧镇痛: ['退烧镇痛', 'Fever & Pain', '退燒止痛'],
  感冒止咳: ['感冒止咳', 'Cold & Cough', '感冒止咳'],
  抗感染抗生素: ['抗感染抗生素', 'Antibiotics', '抗生素'],
  胃肠止吐通便: ['胃肠止吐通便', 'GI & Anti-Nausea', '腸胃止嘔通便'],
  过敏外用药: ['过敏外用药', 'Allergy & Topical', '過敏外用藥'],
  孕期补充剂: ['孕期补充剂', 'Supplements', '孕期補充劑'],
  护肤保湿清洁: ['护肤保湿清洁', 'Cleansers & Moisturizers', '保濕潔面'],
  功效抗老祛痘: ['功效抗老祛痘', 'Actives & Anti-Aging', '抗老祛痘成分'],
  彩妆防晒美发: ['彩妆防晒美发', 'SPF, Makeup & Hair', '防曬彩妝美髮'],
};

export function medCatLabel(locale: Locale, key: string): string {
  const entry = MED_CAT_LABELS[key];
  if (!entry) return key;
  return pick(locale, entry[0], entry[1], entry[2]);
}

/** Common English & Hong Kong Cantonese search terms mapped to canonical dictionary terms. */
export const CROSS_LANG_QUERY_MAP: Record<string, string> = {
  // English food queries
  salmon: '三文鱼',
  crab: '螃蟹',
  'milk tea': '奶茶',
  boba: '奶茶',
  coffee: '咖啡',
  espresso: '咖啡',
  latte: '拿铁',
  watermelon: '西瓜',
  'soft egg': '溏心蛋',
  'runny egg': '溏心蛋',
  durian: '榴莲',
  hotpot: '火锅',
  crayfish: '小龙虾',
  lychee: '荔枝',
  yogurt: '酸奶',
  lamb: '羊肉',
  enoki: '金针菇',
  cherry: '樱桃',
  strawberry: '草莓',
  avocado: '牛油果',
  shrimp: '虾',
  sushi: '刺身',
  sashimi: '刺身',
  cheese: '奶酪',
  honey: '蜂蜜',
  ginger: '生姜',
  tea: '茶',
  alcohol: '酒精',
  wine: '红酒',
  beer: '啤酒',
  // English med/skincare queries
  tylenol: '对乙酰氨基酚',
  paracetamol: '对乙酰氨基酚',
  acetaminophen: '对乙酰氨基酚',
  ibuprofen: '布洛芬',
  advil: '布洛芬',
  motrin: '布洛芬',
  retinol: '视黄醇',
  tretinoin: '维A酸',
  salicylic: '水杨酸',
  niacinamide: '烟酰胺',
  lactulose: '乳果糖',
  amoxicillin: '阿莫西林',
  sunscreen: '防晒',
  folic: '叶酸',
  folate: '叶酸',
  // Traditional / Hong Kong Cantonese terms
  三文魚: '三文鱼',
  蟹: '螃蟹',
  榴槤: '榴莲',
  打邊爐: '火锅',
  火鍋: '火锅',
  小龍蝦: '小龙虾',
  乳酪: '酸奶',
  金針菇: '金针菇',
  車厘子: '樱桃',
  士多啤梨: '草莓',
  柑桔: '金桔',
  西柚: '柚子',
  粟米: '玉米',
  椰菜花: '花椰菜',
  菠蘿: '菠萝',
  朱古力: '巧克力',
  雪糕: '冰淇淋',
  凍飲: '冰饮',
  撲熱息痛: '对乙酰氨基酚',
  必理痛: '对乙酰氨基酚',
  止痛藥: '布洛芬',
  視黃醇: '视黄醇',
  水楊酸: '水杨酸',
  煙酰胺: '烟酰胺',
  防曬: '防晒',
  葉酸: '叶酸',
  魚生: '刺身',
  芝士: '奶酪',
  生蠔: '生蚝',
  燕窩: '燕窝',
  花膠: '花胶',
  龍眼: '桂圆',
};

export function normalizeCrossLangQuery(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const low = trimmed.toLowerCase();
  if (CROSS_LANG_QUERY_MAP[low]) return CROSS_LANG_QUERY_MAP[low]!;
  if (CROSS_LANG_QUERY_MAP[trimmed]) return CROSS_LANG_QUERY_MAP[trimmed]!;
  return trimmed;
}
