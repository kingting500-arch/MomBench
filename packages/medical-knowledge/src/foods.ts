import type {
  FlaggedIngredient,
  FoodCategory,
  FoodDictionaryResponse,
  FoodSafetyItem,
  TrafficLightLevel,
} from '@mombench/shared-contract';
import { FOOD_ITEMS_PART1 } from './foodsDataPart1.ts';
import { FOOD_ITEMS_PART2 } from './foodsDataPart2.ts';
import { FOOD_ITEMS_PART3 } from './foodsDataPart3.ts';
import { getFdaRecallStatsForFood } from './fdaFoodRecallStats.ts';

export const FOOD_CATEGORIES: FoodCategory[] = [
  '主食杂粮',
  '肉禽蛋',
  '水产海鲜',
  '蔬菜菌菇',
  '时令水果',
  '饮品奶茶',
  '零食调料',
  '中药滋补',
];

/**
 * Complete Evidence-Based Chinese Pregnancy Food Traffic-Light Dataset (364 distinct items, 2,400+ searchable terms & pinyin tokens),
 * enriched with BigQuery-mined FDA Food Enforcement recall statistics across high-risk food categories.
 */
export const FOOD_SAFETY_ITEMS: FoodSafetyItem[] = [
  ...FOOD_ITEMS_PART1,
  ...FOOD_ITEMS_PART2,
  ...FOOD_ITEMS_PART3,
].map((item) => {
  const fdaRecallStatsMd = getFdaRecallStatsForFood(item);
  return fdaRecallStatsMd ? { ...item, fdaRecallStatsMd } : item;
});

/**
 * Alias export for consumers looking up `FOOD_SAFETY_DICTIONARY`.
 */
export const FOOD_SAFETY_DICTIONARY: FoodSafetyItem[] = FOOD_SAFETY_ITEMS;

export const FOOD_DICTIONARY_VERSION_HASH = `mombench-foods-v1.4-${FOOD_SAFETY_ITEMS.length}`;

export function getFoodDictionaryStats(): {
  totalCount: number;
  aliasCount: number;
  byCategory: Record<FoodCategory, number>;
  byLevel: Record<TrafficLightLevel, number>;
} {
  const byCategory: Record<FoodCategory, number> = {
    主食杂粮: 0,
    肉禽蛋: 0,
    水产海鲜: 0,
    蔬菜菌菇: 0,
    时令水果: 0,
    饮品奶茶: 0,
    零食调料: 0,
    中药滋补: 0,
  };
  const byLevel: Record<TrafficLightLevel, number> = {
    green: 0,
    yellow: 0,
    red: 0,
  };
  let aliasCount = 0;

  for (const item of FOOD_SAFETY_ITEMS) {
    byCategory[item.category] = (byCategory[item.category] ?? 0) + 1;
    byLevel[item.pregnancyLevel] = (byLevel[item.pregnancyLevel] ?? 0) + 1;
    const tokens = item.aliasesPinyin
      .split(/\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    aliasCount += tokens.length;
  }

  return {
    totalCount: FOOD_SAFETY_ITEMS.length,
    aliasCount,
    byCategory,
    byLevel,
  };
}

export function buildFoodDictionaryResponse(): FoodDictionaryResponse {
  const stats = getFoodDictionaryStats();
  return {
    versionHash: FOOD_DICTIONARY_VERSION_HASH,
    totalCount: stats.totalCount,
    aliasCount: stats.aliasCount,
    items: FOOD_SAFETY_ITEMS,
  };
}

/**
 * Instant (< 5ms) ranked offline/server search over Chinese names, colloquial aliases, full pinyin, and pinyin initials.
 */
export function searchFoodSafety(
  query?: string | null,
  options?: {
    category?: FoodCategory | '全部' | 'all' | string | null;
    level?: TrafficLightLevel | 'all' | string | null;
    limit?: number;
  }
): FoodSafetyItem[] {
  const q = (query ?? '').trim().toLowerCase();
  const catFilter =
    options?.category && options.category !== '全部' && options.category !== 'all'
      ? options.category
      : null;
  const levelFilter =
    options?.level &&
    (options.level === 'green' || options.level === 'yellow' || options.level === 'red')
      ? options.level
      : null;

  let pool = FOOD_SAFETY_ITEMS;
  if (catFilter) {
    pool = pool.filter((it) => it.category === catFilter);
  }
  if (levelFilter) {
    pool = pool.filter((it) => it.pregnancyLevel === levelFilter);
  }

  if (!q) {
    return options?.limit ? pool.slice(0, options.limit) : pool;
  }

  const scored: Array<{ item: FoodSafetyItem; score: number }> = [];
  for (const item of pool) {
    const cnameLower = item.canonicalName.toLowerCase();
    const aliasesLower = (item.aliases ?? []).map((a) => a.toLowerCase());
    const pyTokens = item.aliasesPinyin.toLowerCase().split(/\s+/);

    let score = 0;
    if (cnameLower === q || aliasesLower.includes(q)) {
      score = 100;
    } else if (cnameLower.startsWith(q) || aliasesLower.some((a) => a.startsWith(q))) {
      score = 85;
    } else if (pyTokens.includes(q)) {
      // Exact pinyin initial or full pinyin match (e.g. "swy" -> 三文鱼, "px" -> 螃蟹, "nc" -> 奶茶)
      score = 80;
    } else if (cnameLower.includes(q) || aliasesLower.some((a) => a.includes(q))) {
      score = 65;
    } else if (pyTokens.some((t) => t.startsWith(q))) {
      score = 50;
    } else if (item.aliasesPinyin.toLowerCase().includes(q)) {
      score = 35;
    } else if (item.oneLineVerdict.toLowerCase().includes(q)) {
      score = 15;
    }

    if (score > 0) {
      // Slight tie-breaker boost so primary everyday items surface nicely alongside red warnings
      if (item.pregnancyLevel === 'green' && score >= 80) score += 2;
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const results = scored.map((s) => s.item);
  return options?.limit ? results.slice(0, options.limit) : results;
}

// ============================================================================
// Deterministic Package Ingredient & Menu Pre-Scanner (第 1 级本地毫秒扫雷)
// ============================================================================

interface IngredientRule {
  pattern: RegExp;
  excludePattern?: RegExp;
  name: string;
  level: TrafficLightLevel;
  category: NonNullable<FlaggedIngredient['category']>;
  reason: string;
  safeAlternative: string;
}

export const PACKAGE_LABEL_RISK_RULES: IngredientRule[] = [
  {
    pattern:
      /(未经?巴氏杀菌|未杀菌生[牛羊]?乳|散装生[鲜牛羊]?奶|现挤[牛羊]奶|raw\s*milk|unpasteurized)/i,
    name: '未经巴氏杀菌生乳 (Raw Milk)',
    level: 'red',
    category: 'microbial',
    reason:
      '未经巴氏杀菌的生鲜原奶/软奶酪极易携带单核细胞增生李斯特菌与布鲁氏菌，可穿透胎盘引发严重宫内感染或流产。',
    safeAlternative: '请换购明确标注「巴氏杀菌乳」或「超高温灭菌乳」的正规乳制品。',
  },
  {
    pattern:
      /(布里奶酪|蓝纹奶酪|卡门培尔|\bbrie\b|camembert|blue\s*cheese|roquefort)/i,
    name: '霉菌成熟软奶酪',
    level: 'red',
    category: 'microbial',
    reason: '高水分霉菌软奶酪在冷链储运中极易滋生李斯特菌，孕期禁冷食。',
    safeAlternative: '改选巴氏杀菌切达干酪、原制奶酪棒或高温烤至冒泡熟透的马苏里拉芝士。',
  },
  {
    pattern:
      /(食用酒精|白酒|黄酒|米酒|甜酒酿|醪糟|朗姆酒|白兰地|威士忌|伏特加|葡萄酒|清酒|力娇酒|\balcohol\b|\bethanol\b)/i,
    excludePattern: /(零酒精|无醇|0\.0%vol)/i,
    name: '酒精 / 含乙醇发酵成分',
    level: 'red',
    category: 'alcohol',
    reason:
      '孕期酒精安全阈值为 0！乙醇可自由穿过胎盘影响胎儿大脑神经发育（即使甜酒酿或夹心糕点亦含真实乙醇）。',
    safeAlternative: '选购完全不含酒及酒酿成分的无醇原味食品。',
  },
  {
    pattern: /(刺身|生鱼片|潮汕生腌|生腌|溏心蛋|生鸡蛋液|生牛肉)/,
    name: '生食 / 半熟动物性高危食材',
    level: 'red',
    category: 'microbial',
    reason: '存在李斯特菌、沙门氏菌、弓形虫及戊肝病毒感染高风险，孕期严禁生食。',
    safeAlternative: '务必要求餐厅加热至中心 ≥75°C 100% 彻底全熟。',
  },
  {
    pattern: /(鲨鱼|鱼翅|剑鱼|方头鱼|马头鱼|大眼金枪鱼|蓝鳍金枪鱼|马林鱼|旗鱼)/,
    name: '高甲基汞大型掠食海鱼',
    level: 'red',
    category: 'mercury',
    reason: '海洋顶级捕食鱼类生物富集高浓度甲基汞，损害胎儿中枢神经系统发育。',
    safeAlternative: '改选三文鱼（全熟）、真鳕鱼、银鳕鱼、鲈鱼、黄花鱼等低汞高 DHA 鱼类。',
  },
  {
    pattern: /(藏红花|西红花|番红花|益母草|麝香|当归|川芎|红花|番泻叶|大黄|库拉索芦荟|芦荟粒|何首乌)/,
    name: '孕期禁忌活血/致泻中草药成分',
    level: 'red',
    category: 'herb_pharmacological',
    reason: '含兴奋子宫平滑肌、刺激盆腔充血或肝毒性活性物质，孕期严禁摄入。',
    safeAlternative: '选择不含药理活血与刺激性泻下草本的天然食品。',
  },
  {
    pattern: /(糖精钠|甜蜜素|环己基氨基磺酸钠)/,
    name: '糖精钠 / 甜蜜素（不推荐合成代糖）',
    level: 'red',
    category: 'sweetener',
    reason: '初代人工合成甜味剂可通过胎盘且胎儿代谢清除缓慢，围产营养指南建议孕期避开。',
    safeAlternative: '优先选无甜味剂天然食品，或仅少量使用赤藓糖醇/甜菊糖苷的产品。',
  },
  {
    pattern: /(植脂末|奶精|氢化植物油|部分氢化|人造奶油|人造黄油|代可可脂|起酥油|植物起酥油)/,
    name: '反式脂肪酸来源（植脂末/氢化植物油/代可可脂）',
    level: 'red',
    category: 'sugar_sodium_transfat',
    reason: '反式脂肪酸可通过胎盘干扰胎儿必需脂肪酸（DHA/AA）合成转运并加重胰岛素抵抗。',
    safeAlternative: '认准「生牛乳、纯动物稀奶油/黄油、纯可可脂」配方。',
  },
  {
    pattern: /(咖啡粉|速溶咖啡|浓缩咖啡|红茶粉|抹茶粉|乌龙茶粉|绿茶粉|无水咖啡因|咖啡因|瓜拉纳|牛磺酸)/,
    name: '咖啡因 / 茶碱兴奋成分',
    level: 'yellow',
    category: 'caffeine',
    reason: '孕期每日咖啡因总摄入上限为 ≤ 200mg，需合并计入当日咖啡、奶茶、抹茶与可乐总量并避免影响铁吸收与睡眠。',
    safeAlternative: '控制份量在每日 ≤200mg 内，或改选低因（Decaf）/零咖啡因花果牛乳饮。',
  },
  {
    pattern: /(阿斯巴甜|安赛蜜|乙酰磺胺酸钾|三氯蔗糖|蔗糖素|赤藓糖醇|甜菊糖苷|罗汉果甜苷|木糖醇|麦芽糖醇)/,
    name: '代糖 / 甜味剂（孕期可接受类，宜控量）',
    level: 'yellow',
    category: 'sweetener',
    reason:
      '赤藓糖醇、三氯蔗糖、甜菊糖苷等属 FDA 孕期可接受代糖（苯丙酮尿症患者禁阿斯巴甜），偶尔解馋不升血糖，但不宜长期大量替代白开水。',
    safeAlternative: '偶尔少量享用，日常优先以鲜柠檬片、百香果或新鲜莓果提味。',
  },
  {
    pattern: /(果葡糖浆|玉米糖浆|麦芽糊精|葡萄糖浆|冰糖|白砂糖)/,
    name: '精制添加游离糖',
    level: 'yellow',
    category: 'sugar_sodium_transfat',
    reason: '若排在配料表前 3 位说明游离糖含量较高，易引起餐后血糖骤升及过快增重。',
    safeAlternative: '控制单次食用份量，GDM 控糖妈妈优先选「0添加蔗糖/果葡糖浆」款。',
  },
  {
    pattern: /(复原乳|调制乳粉|含乳饮料)/,
    name: '复原乳 / 含乳饮料提示',
    level: 'yellow',
    category: 'dairy_quality',
    reason: '安全无害但蛋白质与钙性价比低于鲜生牛乳，且含乳饮料往往添加较多糖分香精。',
    safeAlternative: '补钙优选配料表仅有「生牛乳」的巴氏杀菌鲜奶或纯牛奶。',
  },
  {
    pattern: /(亚硝酸钠|亚硝酸钾)/,
    name: '亚硝酸盐（加工腌腊护色剂）',
    level: 'yellow',
    category: 'sugar_sodium_transfat',
    reason: '深加工肉制品常见防腐护色剂且通常伴随高钠，孕期不宜频繁食用且须彻底加热防李斯特菌。',
    safeAlternative: '优先选新鲜冷鲜牛猪禽肉现做，吃加工肉时搭配猕猴桃/彩椒等富含维生素 C 蔬果。',
  },
];

export const DEFAULT_TAKEOUT_PREGNANCY_NOTE =
  '【孕妇用餐麻烦多关照🙏】请务必100%彻底煮熟炒透（忌半熟/流心蛋）、少盐少油清淡制作、不放料酒生腌及桂皮八角重香料，生熟分开，非常感谢！';

/**
 * Deterministic < 1ms ingredient label & menu text pre-scanner.
 * Combines evidence-based `PACKAGE_LABEL_RISK_RULES` + individual mom's `activeDirectives` allergies/orders!
 */
export function scanIngredientsDeterministic(
  rawText: string,
  activeDirectives: Array<{
    category: string;
    title: string;
    detailNote?: string | null;
  }> = []
): {
  overallLevel: TrafficLightLevel;
  oneLineVerdict: string;
  flaggedIngredients: FlaggedIngredient[];
  takeoutNoteSuggestion: string;
} {
  const text = (rawText ?? '').trim();
  const flagged: FlaggedIngredient[] = [];

  // 1. Check personal allergies & doctor directives first!
  for (const dir of activeDirectives) {
    if (dir.category === 'allergy') {
      // Extract core allergen keywords (strip suffixes like 过敏 / 忌口)
      const cleaned = dir.title
        .replace(/(严重|轻度|食物|对|过敏|不耐受|禁食|忌口)/g, ' ')
        .split(/[\s,，、/]+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 1);
      for (const kw of cleaned) {
        if (kw && text.toLowerCase().includes(kw.toLowerCase())) {
          flagged.push({
            name: `${kw}（命中个人过敏台账：${dir.title}）`,
            level: 'red',
            category: 'personal_allergy',
            reason: `您的个人健康档案已登记「${dir.title}」，配料/菜品中包含「${kw}」，请严格规避！`,
            safeAlternative: '更换不含该过敏源的替代食品。',
          });
          break;
        }
      }
    }
  }

  // 2. Check evidence-based package label rules
  for (const rule of PACKAGE_LABEL_RISK_RULES) {
    if (rule.pattern.test(text)) {
      if (rule.excludePattern && rule.excludePattern.test(text)) {
        continue;
      }
      flagged.push({
        name: rule.name,
        level: rule.level,
        category: rule.category,
        reason: rule.reason,
        safeAlternative: rule.safeAlternative,
      });
    }
  }

  // 3. Also check if text directly matches a single known red/yellow food item when no label rule fired
  if (flagged.length === 0 && text.length <= 24) {
    const directHits = searchFoodSafety(text, { limit: 1 });
    if (directHits.length > 0) {
      const top = directHits[0]!;
      if (top.pregnancyLevel !== 'green') {
        flagged.push({
          name: top.canonicalName,
          level: top.pregnancyLevel,
          category: 'other',
          reason: top.oneLineVerdict,
          safeAlternative: top.safeConditionMd,
        });
      } else {
        return {
          overallLevel: 'green',
          oneLineVerdict: top.oneLineVerdict,
          flaggedIngredients: [],
          takeoutNoteSuggestion: DEFAULT_TAKEOUT_PREGNANCY_NOTE,
        };
      }
    }
  }

  const hasRed = flagged.some((f) => f.level === 'red');
  const hasYellow = flagged.some((f) => f.level === 'yellow');
  const overallLevel: TrafficLightLevel = hasRed ? 'red' : hasYellow ? 'yellow' : 'green';

  let oneLineVerdict = '🟢 配料干净温和，未检出孕期禁用或高危敏感成分，可安心适量享用！';
  if (overallLevel === 'red') {
    const redNames = flagged
      .filter((f) => f.level === 'red')
      .map((f) => f.name)
      .join('、');
    oneLineVerdict = `🔴 检出孕期高危/禁用成分（${redNames}），建议准妈妈直接放下避开！`;
  } else if (overallLevel === 'yellow') {
    const yellowNames = flagged
      .map((f) => f.name)
      .slice(0, 3)
      .join('、');
    oneLineVerdict = `🟡 检出需控量关注成分（${yellowNames}），请留意每日摄入上限适量食用。`;
  }

  return {
    overallLevel,
    oneLineVerdict,
    flaggedIngredients: flagged,
    takeoutNoteSuggestion: DEFAULT_TAKEOUT_PREGNANCY_NOTE,
  };
}
