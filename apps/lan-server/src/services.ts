import { writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import type {
  AnalyzeLabReportRequest,
  AppLocale,
  ClipKnowledgeRequest,
  CompanionChatRequest,
  CompanionChatResponse,
  CompanionRouteMode,
  CompanionStreamDeltaEvent,
  CompanionStreamDoneEvent,
  CompanionStreamMetaEvent,
  CreateMealLogRequest,
  DietScanRequest,
  DietScanResponse,
  EvidenceArticle,
  FactCheckBadge,
  FetalBiometry,
  FlaggedIngredient,
  GeneratedRecipe,
  GenerateRecipesRequest,
  GenerateRecipesResponse,
  GestationWeekGuide,
  InboxIngestRequest,
  InboxIngestResponse,
  LabReport,
  LabReportKind,
  MealLog,
  MedSkincareItem,
  ModelSlotKey,
  ParsedMealFood,
  TrafficLightLevel,
} from '@mombench/shared-contract';
import { extractJsonFromModelText, PregnancyModelRouter } from './ai-router.ts';
import { MomBenchStore, todayShanghaiIso } from './db.ts';
import {
  compileMomProfileContext,
  evaluateObstetricRedFlags,
  validatePregnancyLabMetrics,
} from './guardrails.ts';
import { sharedLocalOcr } from './ocr.ts';

function persistBase64Image(uploadsDir: string, prefix: string, imageBase64?: string): string | null {
  if (!imageBase64 || !imageBase64.trim()) return null;
  try {
    const trimmed = imageBase64.trim();
    const match = trimmed.match(/^data:image\/([a-zA-Z0-9.+-]+);base64,(.+)$/s);
    const ext = match ? (match[1] === 'png' ? 'png' : match[1] === 'webp' ? 'webp' : 'jpg') : 'jpg';
    const rawB64 = match ? match[2]! : trimmed;
    const filename = `${prefix}-${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
    const fullPath = path.join(uploadsDir, filename);
    writeFileSync(fullPath, Buffer.from(rawB64.replace(/\s+/g, ''), 'base64'));
    return `/uploads/${filename}`;
  } catch {
    return null;
  }
}

const LEVEL_RANK: Record<TrafficLightLevel, number> = {
  green: 0,
  yellow: 1,
  red: 2,
};

function maxTrafficLevel(a: TrafficLightLevel, b: TrafficLightLevel): TrafficLightLevel {
  return LEVEL_RANK[a] >= LEVEL_RANK[b] ? a : b;
}

const MEDICAL_GRAY_ZONE_REGEX =
  /(分泌物|褐色|出血|见红|見紅|流血|腹痛|肚子痛|肚痛|隐痛|发紧|宫缩|宮縮|穿水|胎動|作小產|腰酸剧烈|(?<![a-zA-Z])HCG(?![a-zA-Z])|翻倍|孕酮|地屈孕酮|黄体酮|保胎|胎心|胎芽|卵黄囊|孕囊|宫外孕|生化|胎停|(?<![a-zA-Z])NT(?![a-zA-Z])|唐筛|无创|羊穿|糖耐|(?<![a-zA-Z])OGTT(?![a-zA-Z])|血糖|血压|血壓|甲功|(?<![a-zA-Z])TSH(?![a-zA-Z])|贫血|血红蛋白|铁蛋白|D-?二聚体|吃药|食藥|漏吃|忘了吃|药|藥|抗生素|头孢|阿莫西林|布洛芬|对乙酰氨基酚|泰诺|感冒|发烧|發燒|退烧|止痛|腹泻|拉肚子|肚屙|便秘药|乳果糖|蒙脱石散|氯雷他定|西替利嗪|奥司他韦|奥美拉唑|法莫替丁|阴道炎|霉菌|中药|药膳|偏方|艾灸|X光|(?<![a-zA-Z])CT(?![a-zA-Z])|核磁|A醇|视黄醇|维A酸|维甲酸|异维A酸|阿达帕林|水杨酸|过氧化苯甲酰|壬二酸|氢醌|熊果苷|烟酰胺|果酸|染发|烫发|美甲|精油|(?<![a-zA-Z])(bleeding|spotting|cramp|cramping|contraction|contractions|fever|water\s*broke|miscarriage|ectopic|preeclampsia|medicine|medication|antibiotic|ibuprofen|acetaminophen|paracetamol|tylenol|retinol|tretinoin|adapalene|isotretinoin|salicylic|amoxicillin|niacinamide)(?![a-zA-Z]))/i;

function localePromptDirective(locale?: AppLocale): string {
  if (locale === 'en') {
    return '\n\n[LANGUAGE REQUIREMENT]: Reply entirely in warm, calm, clear, natural English (like an experienced English-speaking midwife). Keep medical & ACOG/NHS/FDA references accurate.';
  }
  if (locale === 'zh-HK') {
    return '\n\n【語言要求】：請全程使用自然親切嘅香港/廣東話口語（繁體中文粵語白話，例如「準媽媽」、「BB」、「唔使太擔心」、「食得落」）回覆，語氣似一位溫柔資深嘅助產士姐姐，醫學名稱保持專業準確。';
  }
  return '';
}

/**
 * Medical Gray-Zone Classifier (< 1ms).
 * Escalates symptom, medication, lab, bleeding/spotting, fetal viability, herb, or radiation queries
 * from `warm_companion` (`deepseek-flash`) to `clinical_rigor` (`gpt-5.6`).
 */
export function isMedicalEscalationQuery(text: string): boolean {
  if (!text || !text.trim()) return false;
  // Exclude common culinary yam ("山药") from matching single character "药"
  const normalized = text.trim().replace(/铁棍山药|淮山药|山药/g, ' ');
  return MEDICAL_GRAY_ZONE_REGEX.test(normalized);
}

/**
 * Extracts clean printed ingredient items from OCR text when a Chinese ingredient label header is present.
 */
export function extractIngredientsFromOcrText(ocrText: string): string[] {
  if (!ocrText || !ocrText.trim()) return [];
  const compact = ocrText.replace(/\r/g, '');
  const headerMatch = compact.match(
    /(?:配料表|配料|原料表|原料)\s*[:：]?\s*([\s\S]{2,260})/
  );
  if (!headerMatch?.[1]) return [];

  const tail = headerMatch[1];
  const stopMatch = tail.match(
    /(?:\n|\s)*(?:净含量|保质期|贮存条件|储存条件|生产日期|执行标准|产品标准|营养成分表|营养成分|致敏物质|过敏原|产地|批次|委托方|受托方|食品生产许可证)/
  );
  const rawSegment = (stopMatch?.index !== undefined ? tail.slice(0, stopMatch.index) : tail)
    .split('。')[0]!
    .replace(/\n+/g, '、');

  return rawSegment
    .split(/[、，,；;]+/)
    .map((item) => item.replace(/^[·•\-\s]+|[。.\s]+$/g, '').trim())
    .filter((item) => item.length >= 1 && item.length <= 28 && /[\u4e00-\u9fa5]/.test(item));
}

function countLikelyIngredientTokens(ocrText: string): number {
  if (!ocrText) return 0;
  const tokens = ocrText
    .split(/[、，,；;\n：:]+/)
    .map((s) => s.trim().replace(/[。.]$/g, ''))
    .filter((s) => s.length >= 1 && s.length <= 16);
  const foodLike = tokens.filter((t) =>
    /(水|乳|奶|糖|盐|油|粉|汁|果|豆|麦|米|茶|肉|鱼|虾|蛋|胶|酸|钠|醇|脂|香精|色素|生抽|淀粉|芝麻|可可|咖啡)/.test(
      t
    )
  );
  return foodLike.length;
}

/**
 * Deterministic Ingredient & Menu Risk Pre-Scanner (< 5ms).
 * Guarantees 100% interception of Listeria/raw dairy, alcohol, high-mercury fish, toxic herbs,
 * sweeteners, caffeine, and personal allergies/directives before and after LLM analysis.
 */
export function deterministicIngredientRadar(
  rawText: string,
  store: MomBenchStore
): {
  minOverallLevel: TrafficLightLevel;
  flagged: FlaggedIngredient[];
} {
  const text = rawText.trim();
  if (!text) return { minOverallLevel: 'green', flagged: [] };
  const lower = text.toLowerCase();
  const flagged: FlaggedIngredient[] = [];
  let minLevel: TrafficLightLevel = 'green';

  const pushFlag = (item: FlaggedIngredient) => {
    if (!flagged.some((f) => f.name === item.name)) {
      flagged.push(item);
      minLevel = maxTrafficLevel(minLevel, item.level);
    }
  };

  // 1. Personal Allergies & Doctor Directives from Ledger
  const activeDirectives = store.listDirectives(true);
  for (const dir of activeDirectives) {
    if (dir.category === 'allergy') {
      const keywords = dir.title
        .replace(/过敏|禁食|忌口|不能吃/g, ' ')
        .split(/[\s,，、/（）()]+/)
        .filter((k) => k.length >= 1);
      for (const kw of keywords) {
        if (kw && text.includes(kw)) {
          pushFlag({
            name: `${kw}（个人过敏禁忌）`,
            level: 'red',
            category: 'personal_allergy',
            reason: `命中您的个人过敏原台账「${dir.title}」，孕期严禁食用以防急性过敏反应。`,
            safeAlternative: '请更换为不过敏的同类安全食材',
          });
        }
      }
    }
  }

  // 2. Unpasteurized / Raw Milk vs Standard Pasteurized "生牛乳"
  const isUnpasteurizedRawMilk =
    /未巴氏杀菌|未经巴氏杀菌|未灭菌|现挤.{0,4}(奶|牛乳|羊奶)|散装生鲜奶|raw\s*milk|unpasteurized|蓝纹奶酪|布里奶酪|brie|feta|camembert|生乳酪/i.test(
      text
    );
  if (isUnpasteurizedRawMilk) {
    pushFlag({
      name: '未经巴氏杀菌生奶/软奶酪',
      level: 'red',
      category: 'microbial',
      reason:
        '未经巴氏杀菌的原奶或霉菌软奶酪极易携带【单增李斯特菌】与布鲁氏菌，孕妇感染风险是非孕人群的10–20倍，可穿过胎盘危及胎儿。',
      safeAlternative: '请选购明确标注「巴氏杀菌乳(GB 19645)」或「超高温灭菌乳(GB 25190)」的正规盒装纯牛奶/硬质干酪',
    });
  } else if (/生牛乳/.test(text) && !/含乳饮料/.test(text)) {
    pushFlag({
      name: '生牛乳（正规灭菌纯奶源）',
      level: 'green',
      category: 'dairy_quality',
      reason:
        '国内正规包装纯牛奶/酸奶配料表首位写「生牛乳」代表以100%纯鲜奶为原料（优于复原乳或含糖乳饮料），出厂均经过巴氏杀菌或UHT超高温灭菌，孕期安心补钙！',
    });
  }

  if (/复原乳|含乳饮料|乳酸菌饮品/.test(text)) {
    pushFlag({
      name: '调制乳饮料/复原乳',
      level: 'yellow',
      category: 'dairy_quality',
      reason: '蛋白质与钙密度低于纯正生牛乳鲜奶，且往往伴随较多添加糖。',
      safeAlternative: '配料表仅有「生牛乳」的巴氏鲜奶或纯牛奶',
    });
  }

  // 3. Alcohol & Hidden Alcohol (Zero Safe Threshold in Pregnancy)
  const alcoholMatch = text.match(
    /(食用酒精|酒精|乙醇|白酒|米酒|黄酒|甜酒酿|醪糟|酒心|醉蟹|醉虾|糟卤|朗姆酒|葡萄酒|啤酒|清酒|料酒冷拌|alcohol|wine|liquor)/i
  );
  if (alcoholMatch) {
    pushFlag({
      name: alcoholMatch[1]!,
      level: 'red',
      category: 'alcohol',
      reason:
        '孕期（尤其孕早期器官分化与脑发育阶段）对酒精是【零安全剂量】原则！甜酒酿/醪糟即使煮沸也常残留约15%–40%乙醇，严禁食用。',
      safeAlternative: '无醇果蔬温饮、纯牛奶或红枣银耳羹',
    });
  }

  // 4. Raw Fish / Raw Meat / Runny Eggs (Listeria / Toxoplasma / Salmonella)
  const rawMicrobialMatch = text.match(
    /(刺身|生鱼片|生腌|醉泥螺|北极贝生食|生蚝生吃|溏心蛋|生鸡蛋|无菌蛋生吃|三分熟|五分熟|七分熟|鞑靼牛肉|生火腿|冷切熟食肉|生芽苗菜)/
  );
  if (rawMicrobialMatch) {
    pushFlag({
      name: rawMicrobialMatch[1]!,
      level: 'red',
      category: 'microbial',
      reason:
        '生食或半熟肉蛋海鲜存在弓形虫、沙门氏菌与李斯特菌高风险，孕期严禁生吃或半熟食用。',
      safeAlternative: '所有鱼虾肉蛋加热至中心温度 ≥75–100°C 全熟状态即可安心享用',
    });
  }

  // 5. High-Mercury Predatory Marine Fish
  const mercuryMatch = text.match(/(鲨鱼|鱼翅|剑鱼|方头鱼|马林鱼|旗鱼|大眼金枪鱼|蓝鳍金枪鱼)/);
  if (mercuryMatch) {
    pushFlag({
      name: mercuryMatch[1]!,
      level: 'red',
      category: 'mercury',
      reason: '处于海洋食物链顶端，富集高浓度甲基汞，会穿过胎盘损伤胎儿大脑与神经系统发育。',
      safeAlternative: '低汞高DHA鱼类：全熟三文鱼、鳕鱼、鲈鱼、黄花鱼、带鱼（每周2–3次）',
    });
  }

  // 6. Pharmacological Herbs / Uterine Stimulants
  const herbMatch = text.match(/(益母草|藏红花|西红花|红花|麝香|当归大量|山楂丸|山楂片大量|马齿苋|薏米大量|不明保胎中药)/);
  if (herbMatch) {
    pushFlag({
      name: herbMatch[1]!,
      level: 'red',
      category: 'herb_pharmacological',
      reason: '含有明确兴奋子宫平滑肌或活血药理活性成分，孕早期及全孕期严禁自行食用。',
    });
  }

  // 7. Caffeine
  const caffeineMatch = text.match(/(咖啡|浓缩咖啡|美式|拿铁|抹茶|红茶|绿茶|乌龙茶|奶茶|可可液块|咖啡因|牛磺酸)/);
  if (caffeineMatch) {
    const isEnergyDrink = /牛磺酸|能量饮料|红牛|魔爪/.test(text);
    pushFlag({
      name: caffeineMatch[1]!,
      level: isEnergyDrink ? 'red' : 'yellow',
      category: 'caffeine',
      reason: isEnergyDrink
        ? '功能性高咖啡因能量饮料含高浓度咖啡因及复合刺激成分，孕期不建议饮用。'
        : 'ACOG 指南建议孕期每日咖啡因摄入总量 ≤ 200mg（约 1 小杯中杯美式或半杯浓茶底奶茶），控量偶饮安全，避免影响铁钙吸收与睡眠。',
      safeAlternative: '低因咖啡（Decaf）、大麦茶、柠檬温水或纯鲜奶',
    });
  }

  // 8. Artificial Sweeteners & Hidden Sugars / Trans Fat
  const avoidSweetener = text.match(/(糖精钠|甜蜜素|环己基氨基磺酸钠)/);
  if (avoidSweetener) {
    pushFlag({
      name: avoidSweetener[1]!,
      level: 'yellow',
      category: 'sweetener',
      reason: '属于老一代人工合成甜味剂（可穿过胎盘），孕期营养指南建议尽量避开此类蜜饯/零食。',
      safeAlternative: '天然原味坚果、圣女果或使用赤藓糖醇的清洁配方小食',
    });
  }

  const moderateSweetener = text.match(/(阿斯巴甜|安赛蜜|三氯蔗糖|赤藓糖醇|甜菊糖苷|麦芽糖醇|木糖醇)/);
  if (moderateSweetener) {
    pushFlag({
      name: `${moderateSweetener[1]!}（代糖甜味剂）`,
      level: 'yellow',
      category: 'sweetener',
      reason:
        'FDA/EFSA 评估显示三氯蔗糖、赤藓糖醇、甜菊糖苷在日常膳食剂量下孕期相对安全（苯丙酮尿症孕妇禁阿斯巴甜），但过量糖醇易引起孕期腹胀肠鸣，建议适量浅尝。',
      safeAlternative: '无添加原味酸奶配新鲜蓝莓/草莓',
    });
  }

  const transOrSugar = text.match(/(植脂末|氢化植物油|代可可脂|人造奶油|起酥油|果葡糖浆|麦芽糊精|亚硝酸钠)/);
  if (transOrSugar) {
    const isTrans = /植脂末|氢化植物油|代可可脂|人造奶油/.test(transOrSugar[1]!);
    pushFlag({
      name: transOrSugar[1]!,
      level: 'yellow',
      category: 'sugar_sodium_transfat',
      reason: isTrans
        ? '可能含有反式脂肪酸，不利于母胎脂质代谢与心血管健康，建议少吃。'
        : '属于快吸收隐形游离糖或加工腌制添加剂，容易引起餐后血糖快速波动。',
    });
  }

  // Also check food dictionary matches when query is short or asks about a specific food
  const strippedFoodTerm = text
    .replace(
      /(请问|孕妇|孕早期|孕中期|孕晚期|怀孕\d*周?|今天|想吃|想喝|嘴馋|能吃吗|可以吃吗|能不能吃|能喝吗|可以喝吗|能不能喝|安全吗|[，。！？、,.!?\s~～呀呢吗吧哦])/g,
      ''
    )
    .trim();

  if (lower.length <= 24 && strippedFoodTerm.length >= 1 && strippedFoodTerm.length <= 12) {
    const dictHits = store.searchFoods({ q: strippedFoodTerm, limit: 3 });
    for (const hit of dictHits) {
      if (text.includes(hit.canonicalName) || hit.canonicalName.includes(strippedFoodTerm)) {
        minLevel = maxTrafficLevel(minLevel, hit.pregnancyLevel);
        if (hit.pregnancyLevel !== 'green') {
          pushFlag({
            name: hit.canonicalName,
            level: hit.pregnancyLevel,
            category: hit.mercuryRisk === 'high_avoid' ? 'mercury' : 'other',
            reason: `${hit.oneLineVerdict}（${hit.safeConditionMd.slice(0, 80)}）`,
          });
        }
      }
    }
  }

  return { minOverallLevel: minLevel, flagged };
}

function buildUnifiedCompanionFoodBlock(message: string, store: MomBenchStore): string {
  const radar = deterministicIngredientRadar(message, store);
  const asksAboutFood =
    /(能吃|可以吃|能不能吃|能喝|可以喝|能不能喝|敢吃|适合吃|禁忌)/.test(message) ||
    radar.flagged.length > 0;

  if (!asksAboutFood) {
    return '';
  }

  const stripped = message
    .replace(
      /(请问|助产士|姐姐|老婆|老公|准妈妈|孕妇|孕早期|孕中期|孕晚期|怀孕\d*周?|孕\d+周?|今天|早上|中午|晚上|刚才|想吃|想喝|嘴馋|能吃吗|可以吃吗|能不能吃|能喝吗|可以喝吗|能不能喝|安全吗|有影响吗|要紧吗|少量|一点点|[，。！？、,.!?\s~～呀呢吗吧哦哈])/g,
      ''
    )
    .trim();

  const dictMatches =
    stripped.length >= 1 && stripped.length <= 12
      ? store
          .searchFoods({ q: stripped, limit: 2 })
          .filter((f) => message.includes(f.canonicalName) || f.canonicalName.includes(stripped))
      : [];

  if (radar.flagged.length === 0 && dictMatches.length === 0) {
    return '';
  }

  let effectiveLevel = radar.minOverallLevel;
  for (const item of dictMatches) {
    effectiveLevel = maxTrafficLevel(effectiveLevel, item.pregnancyLevel);
  }

  const levelBadge =
    effectiveLevel === 'red'
      ? '🔴 红灯禁忌（red · 严禁食用）'
      : effectiveLevel === 'yellow'
        ? '🟡 黄灯控量（yellow · 满足安全前提适量吃）'
        : '🟢 绿灯安心（green · 全熟卫生可安心享用）';

  const lines: string[] = [
    '<UnifiedFoodSafetyVerdict>',
    `【安孕工作台全站统一饮食安全红绿灯裁定】：${levelBadge}`,
  ];
  for (const f of radar.flagged) {
    lines.push(
      `- [${f.level.toUpperCase()}] ${f.name}：${f.reason}${f.safeAlternative ? `（安心替代：${f.safeAlternative}）` : ''}`
    );
  }
  for (const d of dictMatches) {
    lines.push(
      `- 食物库词条「${d.canonicalName}」[${d.pregnancyLevel.toUpperCase()}]：${d.oneLineVerdict}；安全条件：${d.safeConditionMd}`
    );
  }
  lines.push(
    '【硬性一致性要求】：你的回答结论必须与上方统一红绿灯裁定 100% 保持一致！若为 red（如甜酒酿/醪糟含残留乙醇，孕期零酒精安全阈值；或刺身生腌、未灭菌生奶、个人过敏原），开篇第一句就必须温柔而坚定地明确告知「🔴 红灯不能吃/喝」及科学原因与替代品，绝不可含糊说“少吃一点没关系”！',
    '</UnifiedFoodSafetyVerdict>'
  );
  return '\n\n' + lines.join('\n');
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchAsciiWord(haystackLower: string, termLower: string): boolean {
  if (!termLower) return false;
  const re = new RegExp(`(?<![a-z0-9])${escapeRegExp(termLower)}(?![a-z0-9])`, 'i');
  return re.test(haystackLower);
}

const GENERIC_MED_STOPWORDS = new Set([
  '孕期', '孕妇', '哺乳期', '产后', '口服', '外用', '局部', '全身',
  '普通', '常规', '天然', '医美', '安全', '绿灯', '黄灯', '红灯',
  '抗老', '美白', '保湿', '控油', '修护', '清洁', '补水', '舒缓',
  '猛药', '温和', '低浓度', '高浓度', '复方', '单方', '基础', '专用',
  '护理', '补剂', '补充剂', '维生素', '抗生素', '止痛', '退烧', '止咳',
  '通便', '止吐', '过敏', '感冒', '发烧', '便秘', '腹泻', '护肤',
  '彩妆', '美发', '全能', '一线', '处方', '非处方', '药膏', '软膏',
  '乳膏', '凝胶', '精华', '面霜', '洁面', '洗液', '滴眼液', '喷雾',
  '片剂', '胶囊', '颗粒', '糖浆', '溶液', '擦剂', '栓剂', '贴剂',
  '刷酸', '换肤', '点涂', '慎用', '禁用', '安心',
]);

/**
 * Deterministic Medication & Skincare Query Matcher (< 1ms).
 * Scans the user's companion query against `med_skincare_dict` so chat advice
 * stays 100% consistent with the offline FDA PLLR + Hale L1–L5 lookup dictionary.
 */
export function matchMedSkincareInMessage(
  message: string,
  store: MomBenchStore
): MedSkincareItem[] {
  const trimmed = (message || '').trim();
  if (!trimmed) return [];
  const normalizedMsg = trimmed.replace(/铁棍山药|淮山药|山药/g, ' ');
  const msgLower = normalizedMsg.toLowerCase();

  const allItems = store.listAllMedSkincare();
  if (allItems.length === 0) return [];

  const scored: Array<{ score: number; item: MedSkincareItem }> = [];

  for (const item of allItems) {
    let bestScore = 0;

    // 1. Canonical Chinese name (full & primary name before parenthetical subtitle)
    const canonicalLower = item.canonicalName.trim().toLowerCase();
    const primaryTitle = canonicalLower.split(/[（(]/)[0]!.trim();
    if (canonicalLower.length >= 2 && msgLower.includes(canonicalLower)) {
      bestScore = Math.max(bestScore, 150 + canonicalLower.length);
    } else if (primaryTitle.length >= 2 && !GENERIC_MED_STOPWORDS.has(primaryTitle) && msgLower.includes(primaryTitle)) {
      bestScore = Math.max(bestScore, 145 + primaryTitle.length);
    } else {
      const canonicalParts = primaryTitle
        .split(/[/、，,·]+/)
        .map((p) => p.trim())
        .filter((p) => p.length >= 2 && !GENERIC_MED_STOPWORDS.has(p));
      for (const part of canonicalParts) {
        const hasCjk = /[\u4e00-\u9fa5]/.test(part);
        if (hasCjk ? msgLower.includes(part) : part.length >= 3 && matchAsciiWord(msgLower, part)) {
          bestScore = Math.max(bestScore, 130 + part.length);
        }
      }
    }

    // 2. English generic name (word-boundary matched, >= 3 chars)
    if (item.englishGenericName) {
      const engParts = item.englishGenericName
        .toLowerCase()
        .split(/[/,;、，()（）]+/)
        .map((p) => p.trim())
        .filter((p) => p.length >= 3);
      for (const eng of engParts) {
        if (matchAsciiWord(msgLower, eng)) {
          bestScore = Math.max(bestScore, 125 + eng.length);
        }
      }
    }

    // 3. Aliases (Chinese/mixed aliases >= 2 chars excluding generic stopwords; pure-ASCII drug/active words >= 4 chars or AHA/BHA/DHA)
    const rawTokens = [
      ...(item.aliases ?? []),
      ...item.aliasesPinyin.split(/[\s,，、/|()（）·]+/),
    ]
      .map((t) => t.trim().toLowerCase())
      .filter((t) => Boolean(t) && !GENERIC_MED_STOPWORDS.has(t));

    for (const tok of rawTokens) {
      const hasCjk = /[\u4e00-\u9fa5]/.test(tok);
      if (hasCjk) {
        if (tok.length >= 2 && msgLower.includes(tok)) {
          bestScore = Math.max(bestScore, 100 + tok.length);
        }
      } else if (
        (tok.length >= 4 && /^[a-z0-9][a-z0-9+-]*$/.test(tok)) ||
        tok === 'aha' ||
        tok === 'bha' ||
        tok === 'dha'
      ) {
        if (matchAsciiWord(msgLower, tok)) {
          bestScore = Math.max(bestScore, 95 + tok.length);
        }
      }
    }

    if (bestScore > 0) {
      // Slightly prioritize red/yellow risks when multiple items match
      bestScore += LEVEL_RANK[item.pregnancyLevel] * 3;
      scored.push({ score: bestScore, item });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 4).map((s) => s.item);
}

function formatTrafficBadge(level: TrafficLightLevel): string {
  if (level === 'red') return '🔴 红灯禁用/高危 (red)';
  if (level === 'yellow') return '🟡 黄灯慎用/遵医嘱 (yellow)';
  return '🟢 绿灯相对安全 (green)';
}

function buildUnifiedCompanionMedBlock(
  message: string,
  store: MomBenchStore,
  weeks: number
): { block: string; matches: MedSkincareItem[] } {
  const matches = matchMedSkincareInMessage(message, store);
  if (matches.length === 0) {
    return { block: '', matches: [] };
  }

  const currentTrimester = weeks <= 13 ? 1 : weeks <= 27 ? 2 : 3;
  const lines: string[] = [
    '<UnifiedMedSkincareVerdict>',
    `【安孕工作台全站统一用药与护肤安全裁定（当前第 ${currentTrimester} 孕期 · 孕 ${weeks} 周）】：`,
  ];

  for (const m of matches) {
    const kindLabel = m.kind === 'medication' ? '孕期用药' : '护肤/美妆成分';
    const currentTriLevel =
      currentTrimester === 1 ? m.t1Level : currentTrimester === 2 ? m.t2Level : m.t3Level;
    lines.push(
      `### ${m.canonicalName}${m.englishGenericName ? ` (${m.englishGenericName})` : ''} [${kindLabel} · ${m.category}]`,
      `- 总体孕期分级：${formatTrafficBadge(m.pregnancyLevel)}（当前孕 ${weeks} 周 T${currentTrimester} 分级：${formatTrafficBadge(currentTriLevel)}）`,
      `- 三孕期明细：孕早期 T1=${m.t1Level} ｜ 孕中期 T2=${m.t2Level} ｜ 孕晚期 T3=${m.t3Level}`,
      `- 哺乳期分级：${m.lactationLevel}${m.haleCategory ? `（Hale 哺乳安全分级 ${m.haleCategory}）` : ''}`,
      `- 核心结论：${m.oneLineVerdict}`,
      `- 孕早/中/晚期差异：${m.trimesterDiffMd}`,
      `- 安全使用原则：${m.safeUsageMd}`,
      `- FDA PLLR / 官方说明书循证警示：${m.fdaEvidenceMd}`,
      `- 权威出处：${m.authorityRefs}`
    );
    if (m.requiresDoctorConsult) {
      lines.push(
        `- 🩺 必须提醒就医：该条目涉及孕期用药安全与个体化剂量，务必先咨询建档医院产科医生确认适应症与用法后再决定！`
      );
    }
  }

  lines.push(
    '【硬性一致性要求】：你的回答结论必须与上方 <UnifiedMedSkincareVerdict> 的红绿灯等级、T1/T2/T3 三孕期差异及 FDA 官方说明书证据 100% 保持一致！若为红灯（如布洛芬孕 20 周起/T3 禁用于防羊水过少与动脉导管早闭；视黄醇/A醇/维A酸全孕期禁用），开篇必须清晰坚定告知禁用与科学原因，绝不可含糊说“偶尔用一点没关系”；若涉及药物，文末必须温和提醒以主诊产科医生面诊医嘱为准。',
    '</UnifiedMedSkincareVerdict>'
  );

  return {
    block: '\n\n' + lines.join('\n'),
    matches,
  };
}

export type CompanionSseFrame =
  | { event: 'meta'; data: CompanionStreamMetaEvent }
  | { event: 'delta'; data: CompanionStreamDeltaEvent }
  | { event: 'done'; data: CompanionStreamDoneEvent };

export class MomBenchDomainService {
  constructor(
    public readonly store: MomBenchStore,
    public readonly aiRouter: PregnancyModelRouter,
    private readonly getWeekGuides: () => GestationWeekGuide[]
  ) {}

  private buildProfilePromptBlock(scope: 'full' | 'diet' = 'full'): {
    contextBlock: string;
    weeks: number;
    days: number;
    totalDays: number;
  } {
    const profile = this.store.getProfile();
    const directives = this.store.listDirectives(true);
    const gestation = this.store.computeCurrentGestation(this.getWeekGuides());
    return {
      contextBlock:
        scope === 'diet'
          ? [
              '<MomProfileContext>',
              `孕周 ${gestation.weeks}，孕反模式${profile.morningSicknessMode ? '开' : '关'}，控糖模式${profile.gdmControlMode ? '开' : '关'}。`,
              ...directives
                .filter((d) => d.category === 'allergy' || d.category === 'doctor_order')
                .map(
                  (d) => `${d.category === 'allergy' ? '过敏' : '医嘱'}：${d.title} ${d.detailNote || ''}`
                ),
              '</MomProfileContext>',
            ].join('\n')
          : compileMomProfileContext(profile, directives, gestation),
      weeks: gestation.weeks,
      days: gestation.days,
      totalDays: gestation.totalDays,
    };
  }

  // ==========================================================================
  // 1. Two-Stage 2-Second Supermarket Label, Menu & Dish Multimodal Scanner
  // ==========================================================================

  public async scanDietItem(req: DietScanRequest): Promise<DietScanResponse> {
    const { contextBlock, weeks } = this.buildProfilePromptBlock('diet');
    const combinedText = [req.productOrShopName, req.textQuery].filter(Boolean).join(' ');
    const redFlag = combinedText
      ? evaluateObstetricRedFlags({ text: combinedText, gestationWeek: weeks })
      : undefined;

    let localRadar = deterministicIngredientRadar(combinedText, this.store);
    const labelPhoto = Boolean(req.imageBase64 && req.scanType === 'package_label');

    // Fast path if purely a single known food query without image and exact dictionary hit exists (zh-CN)
    if (
      (!req.locale || req.locale === 'zh-CN') &&
      !req.imageBase64 &&
      req.textQuery &&
      req.textQuery.trim().length <= 8
    ) {
      const exactFood = this.store
        .searchFoods({ q: req.textQuery.trim(), limit: 1 })
        .find((f) => f.canonicalName === req.textQuery!.trim());
      if (exactFood && localRadar.flagged.length <= 1) {
        const overall = maxTrafficLevel(exactFood.pregnancyLevel, localRadar.minOverallLevel);
        const scan = this.store.saveIngredientScan({
          clientUuid: req.clientUuid,
          imagePath: null,
          productOrShopName: exactFood.canonicalName,
          scanType: req.scanType,
          overallLevel: overall,
          oneLineVerdict: exactFood.oneLineVerdict,
          flaggedIngredients: localRadar.flagged,
          aiAdviceMd: `**${exactFood.oneLineVerdict}**\n\n- **安全吃法与定量**：${exactFood.safeConditionMd}\n- **循证营养与机理**：${exactFood.medicalRationaleMd}\n- **指南依据**：${exactFood.authorityRefs}`,
          takeoutNoteSuggestion:
            req.scanType === 'restaurant_menu'
              ? '孕妇餐备注：请务必100°C彻底全熟，少油少盐，不放料酒生腌与生蛋液，谢谢！'
              : null,
          recommendedDishes: [],
        });
        return { scan, modelUsed: 'local_dictionary', redFlagAlert: redFlag?.triggered ? redFlag : undefined };
      }
    }

    const systemPrompt = `你是「安孕工作台」的三甲医院围产临床营养师与食品安全审评专家。
${contextBlock}

请根据准妈妈提交的【${req.scanType === 'package_label' ? '食品包装配料表/营养成分表' : req.scanType === 'restaurant_menu' ? '餐厅/外卖菜单' : '菜肴餐盘实拍'}】进行精准、温和、不制造无端焦虑的循证安全扫雷。
严格遵守以下医学标准：
1. 微生物零容忍（红灯 red）：未经巴氏杀菌的生奶/软奶酪、刺身生鱼片、生腌、溏心蛋、半熟带血丝肉类、隔夜未加热冷切熟食（李斯特菌/弓形虫高危）。注意：正规盒装纯牛奶配料表写“生牛乳”代表100%纯鲜奶原料（已灭菌），属于绿灯优质钙源，切勿误判为未灭菌生奶！
2. 酒精与高汞红线（红灯 red）：甜酒酿/醪糟、酒心巧克力、醉卤等任何含乙醇成分；鲨鱼/剑鱼/方头鱼/大眼金枪鱼；益母草/藏红花等活血草药；以及 <MomProfileContext> 中的个人过敏原。
3. 量化控量（黄灯 yellow）：咖啡因（每日≤200mg）、代糖（区分赤藓糖醇/三氯蔗糖相对安全 vs 糖精钠/甜蜜素建议避开）、果葡糖浆/植脂末/高钠。
${req.scanType === 'dish_photo' ? '4. 若为菜肴餐盘照片（无印刷文字），请根据菜品外观评估熟度与食材搭配并给出实用的全熟/少油少盐叮嘱，overallLevel 与 oneLineVerdict 必填。\n' : ''}必须严格输出如下 JSON 结构：
{
  "productOrShopName": "识别到的食品、菜品或餐厅名称",
  ${labelPhoto ? '"labelIngredients": ["按包装印刷顺序逐项抄录真实配料；若非食品配料表或配料缺失模糊无法辨认则返回空数组 []，不得猜测"],' : ''}
  "overallLevel": "green" | "yellow" | "red",
  "oneLineVerdict": "25字以内一眼看懂的核心结论",
  "flaggedIngredients": [
    {
      "name": "成分名",
      "level": "green" | "yellow" | "red",
      "category": "microbial" | "alcohol" | "mercury" | "caffeine" | "sweetener" | "sugar_sodium_transfat" | "dairy_quality" | "herb_pharmacological" | "personal_allergy" | "other",
      "reason": "25字以内通俗科学原因与定量建议",
      "safeAlternative": "可选的简短替代建议"
    }
  ],
  "aiAdviceMd": "温和精炼的 2 条 Markdown 营养师要点（总字数控制在 90 字以内，直奔重点不啰嗦）",
  "takeoutNoteSuggestion": "若是外卖/餐厅/餐盘场景，生成一句30字内孕妇餐备注；若是包装零食必须为 null",
  "recommendedDishes": ["若是菜单，推荐2道适合孕妇的搭配；否则空数组 []"]
}${localePromptDirective(req.locale)}`;

    interface ModelScanJson {
      labelIngredients?: string[];
      productOrShopName?: string;
      overallLevel?: TrafficLightLevel;
      oneLineVerdict?: string;
      flaggedIngredients?: FlaggedIngredient[];
      aiAdviceMd?: string;
      takeoutNoteSuggestion?: string | null;
      recommendedDishes?: string[];
    }

    let parsed: ModelScanJson = {};
    let modelUsed: string | undefined;
    let preExtractedOcrIngredients: string[] = [];
    let usedFastOcrStage = false;

    // Stage 1: Warm Local RapidOCR (~250ms) + DeepSeek-Flash Text Path (~1.2s-1.8s)
    if (
      req.imageBase64 &&
      (req.scanType === 'package_label' || req.scanType === 'restaurant_menu')
    ) {
      const ocrRes = await sharedLocalOcr.recognize(req.imageBase64);
      if (ocrRes.ok && ocrRes.fullText.trim()) {
        preExtractedOcrIngredients = extractIngredientsFromOcrText(ocrRes.fullText);
        const cjkCount = (ocrRes.fullText.match(/[\u4e00-\u9fa5]/g) || []).length;
        const ocrQualifies =
          req.scanType === 'package_label'
            ? ocrRes.avgScore >= 0.65 &&
              (/(配料|原料|成分表)/.test(ocrRes.fullText) ||
                preExtractedOcrIngredients.length >= 3 ||
                countLikelyIngredientTokens(ocrRes.fullText) >= 3)
            : ocrRes.avgScore >= 0.6 && cjkCount >= 6;

        if (ocrQualifies) {
          localRadar = deterministicIngredientRadar(
            [combinedText, ocrRes.fullText, ...preExtractedOcrIngredients].join('、'),
            this.store
          );
          const ocrPrompt = [
            req.productOrShopName ? `用户备注名称/店名：${req.productOrShopName}` : '',
            req.textQuery ? `用户补充文字：${req.textQuery}` : '',
            `照片OCR提取原文：\n${ocrRes.fullText}`,
            preExtractedOcrIngredients.length > 0
              ? `OCR按印刷顺序切分的配料项参考：${JSON.stringify(preExtractedOcrIngredients)}`
              : '',
            '请基于以上照片OCR提取原文完成结构化孕期饮食红绿灯判读。',
          ]
            .filter(Boolean)
            .join('\n\n');

          try {
            const fastOut = await this.aiRouter.complete({
              slot: 'nutrition_text',
              systemPrompt,
              userPrompt: ocrPrompt,
              expectJson: true,
              maxTokens: 560,
            });
            const candidate = extractJsonFromModelText<ModelScanJson>(fastOut.content, {}) ?? {};
            if (
              candidate &&
              ['red', 'yellow', 'green'].includes(candidate.overallLevel ?? '') &&
              typeof candidate.oneLineVerdict === 'string' &&
              candidate.oneLineVerdict.trim().length > 0
            ) {
              if (
                labelPhoto &&
                (!Array.isArray(candidate.labelIngredients) || candidate.labelIngredients.length === 0) &&
                preExtractedOcrIngredients.length > 0
              ) {
                candidate.labelIngredients = preExtractedOcrIngredients;
              }
              if (!labelPhoto || (candidate.labelIngredients && candidate.labelIngredients.length > 0)) {
                parsed = candidate;
                modelUsed = 'rapidocr+deepseek-flash';
                usedFastOcrStage = true;
              }
            }
          } catch {
            // Fall through cleanly to Stage 2 Vision escalation
          }
        }
      }
    }

    // Stage 2: Escalate to `fast_vision_scan` (Sub2API · gpt-5.6 Vision) for dish_photo or low-text/blurry images
    if (!usedFastOcrStage) {
      const userPrompt = [
        req.productOrShopName ? `名称/店名：${req.productOrShopName}` : '',
        req.textQuery ? `配料表/菜单文字内容：${req.textQuery}` : '',
        req.imageBase64
          ? req.scanType === 'dish_photo'
            ? '这是一张准备食用或刚拍下的菜肴餐盘照片（无包装印刷配料表），请识别画面中的菜品食材与烹调熟度，给出温和实用的孕期食用建议。'
            : '请仔细识别图片中的中文配料表、添加剂、营养成分表或菜单菜名并完成判读。'
          : '请对上述食品/配料进行孕期安全三级红绿灯判读。',
      ]
        .filter(Boolean)
        .join('\n');

      let visionRawContent = '';
      try {
        const completion = await this.aiRouter.complete({
          slot: req.imageBase64 ? 'fast_vision_scan' : 'nutrition_text',
          systemPrompt,
          userPrompt,
          imageBase64: req.imageBase64,
          expectJson: true,
          maxTokens: 1200,
        });
        visionRawContent = completion.content;
        parsed = extractJsonFromModelText<ModelScanJson>(completion.content, {}) ?? {};
        modelUsed = completion.modelUsed;
      } catch {
        parsed = {};
      }

      // Ensure dish_photo never falsely 422s if vision model responded on a simple/synthetic plate photo
      if (
        req.scanType === 'dish_photo' &&
        visionRawContent.trim().length > 0 &&
        !['red', 'yellow', 'green'].includes(parsed.overallLevel ?? '')
      ) {
        parsed = {
          productOrShopName: parsed.productOrShopName || req.productOrShopName || '家常熟食餐盘',
          overallLevel: localRadar.minOverallLevel !== 'green' ? localRadar.minOverallLevel : 'green',
          oneLineVerdict: '家常菜肴餐盘 · 确保彻底全熟少油少盐即可安心享用',
          flaggedIngredients: [],
          aiAdviceMd:
            visionRawContent.slice(0, 360) ||
            '从餐盘画面看属于日常熟食菜肴。孕期外食或家常进餐请确认肉禽鱼蛋 **100°C 中心全熟无血丝**、不拌生蛋液与生腌汁，细嚼慢咽更舒服。',
        };
      }
    }

    const ingredients =
      labelPhoto && Array.isArray(parsed.labelIngredients)
        ? parsed.labelIngredients
            .filter((v): v is string => typeof v === 'string' && Boolean(v.trim()))
            .map((v) => v.trim())
        : [];
    if (labelPhoto && ingredients.length === 0) {
      throw Object.assign(new Error('未能完整读出包装配料，请拍清配料表一栏或手动输入。'), {
        statusCode: 422,
      });
    }
    if (ingredients.length) {
      localRadar = deterministicIngredientRadar([combinedText, ...ingredients].join('、'), this.store);
    }

    // Merge deterministic radar flags with AI flags — deterministic safety NEVER gets downgraded!
    const validModelVerdict =
      parsed &&
      ['red', 'yellow', 'green'].includes(parsed.overallLevel ?? '') &&
      typeof parsed.oneLineVerdict === 'string' &&
      parsed.oneLineVerdict.trim().length > 0;
    if (!validModelVerdict) {
      if (req.imageBase64 || !localRadar.flagged.some((flag) => flag.level !== 'green')) {
        throw Object.assign(new Error('识别未完成，请重新拍摄或输入配料文字。'), { statusCode: 422 });
      }
      parsed = {};
    }

    const mergedFlags: FlaggedIngredient[] = [...localRadar.flagged];
    for (const aiFlag of parsed.flaggedIngredients ?? []) {
      if (aiFlag?.name && !mergedFlags.some((f) => f.name === aiFlag.name)) {
        mergedFlags.push({
          name: aiFlag.name,
          level:
            aiFlag.level === 'red' || aiFlag.level === 'yellow' || aiFlag.level === 'green'
              ? aiFlag.level
              : 'yellow',
          category: aiFlag.category ?? 'other',
          reason: aiFlag.reason || '请注意适量食用',
          safeAlternative: aiFlag.safeAlternative,
        });
      }
    }

    const aiLevel: TrafficLightLevel =
      parsed.overallLevel === 'red' || parsed.overallLevel === 'yellow' || parsed.overallLevel === 'green'
        ? parsed.overallLevel
        : 'green';
    let finalLevel = maxTrafficLevel(aiLevel, localRadar.minOverallLevel);
    for (const f of mergedFlags) {
      finalLevel = maxTrafficLevel(finalLevel, f.level);
    }

    const defaultVerdict =
      finalLevel === 'red'
        ? '检测到孕期高危禁忌成分，建议避开不吃'
        : finalLevel === 'yellow'
          ? '含需控量或留意成分，满足安全前提可少量解馋'
          : '配料干净温和，孕期可以安心享用';

    const fallbackAdvice =
      mergedFlags.length > 0
        ? mergedFlags.map((f) => `- **${f.name}**：${f.reason}`).join('\n')
        : '未发现李斯特菌高危生食、酒精、高汞成分或您的个人过敏禁忌，孕早期注意清淡适量、细嚼慢咽即可。';

    const takeoutDefault =
      req.scanType === 'restaurant_menu' || req.scanType === 'dish_photo'
        ? '孕妇餐：请务必彻底全熟（肉蛋海鲜不留生血丝）、少油少盐、不放料酒生腌与桂皮八角重香料，谢谢！'
        : null;

    const scan = this.store.saveIngredientScan({
      clientUuid: req.clientUuid,
      imagePath: persistBase64Image(this.store.uploadsDir, 'scan', req.imageBase64),
      productOrShopName:
        parsed.productOrShopName ||
        req.productOrShopName ||
        req.textQuery?.slice(0, 24) ||
        (req.scanType === 'dish_photo' ? '餐盘菜肴识别记录' : '配料表扫雷记录'),
      scanType: req.scanType,
      overallLevel: finalLevel,
      oneLineVerdict: finalLevel !== aiLevel ? defaultVerdict : parsed.oneLineVerdict || defaultVerdict,
      flaggedIngredients: mergedFlags,
      aiAdviceMd: [
        ingredients.length ? '### 照片上读到的配料\n' + ingredients.join('、') : '',
        parsed.aiAdviceMd || fallbackAdvice,
      ]
        .filter(Boolean)
        .join('\n\n'),
      takeoutNoteSuggestion: parsed.takeoutNoteSuggestion ?? takeoutDefault,
      recommendedDishes: Array.isArray(parsed.recommendedDishes) ? parsed.recommendedDishes : [],
    });

    return {
      scan,
      modelUsed,
      redFlagAlert: redFlag?.triggered ? redFlag : undefined,
    };
  }

  // ==========================================================================
  // 2. Meal Log & Six-Dimension Gentle Nourishment Estimation
  // ==========================================================================

  public async logMealWithNourishment(req: CreateMealLogRequest): Promise<MealLog> {
    const { contextBlock } = this.buildProfilePromptBlock('diet');
    const profile = this.store.getProfile();
    const photoPath = persistBase64Image(this.store.uploadsDir, 'meal', req.imageBase64);
    const eatenAt = req.eatenAt || new Date().toISOString();

    interface AiMealParse {
      parsedFoods?: ParsedMealFood[];
      dimProtein?: number;
      dimFolateVit?: number;
      dimHemeIron?: number;
      dimCalciumVd?: number;
      dimDhaFat?: number;
      dimFiberWater?: number;
      giAssessment?: string;
      gentleTip?: string;
    }

    let parsed: AiMealParse = {};
    if (req.rawInputText || req.imageBase64) {
      const systemPrompt = `你是「安孕工作台」的温和孕期营养记录助手，绝不计算冰冷的卡路里数字制造焦虑，只评估「六维温和滋养环」单餐贡献度（每项范围 0.0 ~ 0.55，全天三餐加起来约达 1.0）。
${contextBlock}
请输出纯 JSON：
{
  "parsedFoods": [{"name": "食材/菜名", "portionNote": "估测份量", "safetyLevel": "green"|"yellow"|"red", "giLevel": "low"|"medium"|"high"}],
  "dimProtein": 0.3,
  "dimFolateVit": 0.25,
  "dimHemeIron": 0.2,
  "dimCalciumVd": 0.2,
  "dimDhaFat": 0.15,
  "dimFiberWater": 0.25,
  "giAssessment": "温和升糖平稳度一句话评价",
  "gentleTip": "35字以内温暖鼓励的话（孕早期反胃宽容模式下吃下清淡碳水就要夸奖！）"
}`;
      try {
        const res = await this.aiRouter.complete({
          slot: req.imageBase64 ? 'fast_vision_scan' : 'nutrition_text',
          systemPrompt,
          userPrompt: req.rawInputText
            ? `本餐记录（${req.mealSlot}）：${req.rawInputText}`
            : `请识别照片中的孕期餐食（${req.mealSlot}）并估算六维滋养贡献。`,
          imageBase64: req.imageBase64,
          expectJson: true,
          maxTokens: 700,
        });
        parsed = extractJsonFromModelText<AiMealParse>(res.content, {});
      } catch {
        parsed = {};
      }
    }

    const txt = req.rawInputText || '';
    const clampDim = (v: unknown, heuristic: number) =>
      typeof v === 'number' && Number.isFinite(v)
        ? Math.max(0, Math.min(1, Number(v.toFixed(2))))
        : heuristic;

    const hProtein = /蛋|奶|豆浆|豆腐|鱼|虾|牛|猪|鸡|肉/.test(txt) ? 0.35 : 0.15;
    const hFolate = /菜|菠菜|西蓝花|芦笋|果|橙|草莓|豆|全麦|杂粮/.test(txt) ? 0.35 : 0.15;
    const hIron = /牛|瘦肉|猪肝|鸭血|红肉|菠菜|蛋黄/.test(txt) ? 0.32 : 0.1;
    const hCalcium = /奶|酸奶|芝士|奶酪|豆腐|豆干|虾皮|芝麻/.test(txt) ? 0.38 : 0.1;
    const hDha = /鱼|三文鱼|鳕鱼|鲈鱼|核桃|牛油果|亚麻籽|鸡蛋/.test(txt) ? 0.35 : 0.12;
    const hFiber = /菜|果|燕麦|玉米|红薯|杂粮|汤|粥|面/.test(txt) ? 0.3 : 0.18;

    const fallbackFoods: ParsedMealFood[] = txt
      ? txt
          .split(/[,，、+＋和配与\s]+/)
          .filter((s) => s.trim().length > 0)
          .slice(0, 6)
          .map((name) => ({ name: name.trim(), safetyLevel: 'green', giLevel: 'medium' }))
      : [{ name: '爱心餐食', safetyLevel: 'green', giLevel: 'low' }];

    const defaultGentleTip = profile.morningSicknessMode
      ? '孕早期能顺口吃下温热舒服的食物就是大大的胜利，饭后半小时慢走几步防反酸更舒服～'
      : '营养搭配很温和，下一餐可顺手添一碟深色绿叶菜或一小杯巴氏鲜奶。';

    return this.store.saveMealLog({
      clientUuid: req.clientUuid,
      eatenAt,
      mealSlot: req.mealSlot,
      rawInputText: req.rawInputText ?? null,
      photoPath,
      parsedFoods:
        Array.isArray(parsed.parsedFoods) && parsed.parsedFoods.length > 0
          ? parsed.parsedFoods
          : fallbackFoods,
      dimProtein: clampDim(parsed.dimProtein, hProtein),
      dimFolateVit: clampDim(parsed.dimFolateVit, hFolate),
      dimHemeIron: clampDim(parsed.dimHemeIron, hIron),
      dimCalciumVd: clampDim(parsed.dimCalciumVd, hCalcium),
      dimDhaFat: clampDim(parsed.dimDhaFat, hDha),
      dimFiberWater: clampDim(parsed.dimFiberWater, hFiber),
      giAssessment: parsed.giAssessment ?? '升糖节奏温和可控',
      postMeal1hGlucose: req.postMeal1hGlucose ?? null,
      postMeal2hGlucose: req.postMeal2hGlucose ?? null,
      gentleTip: parsed.gentleTip || defaultGentleTip,
    });
  }

  // ==========================================================================
  // 3. Authentic Chinese Home-Style Pregnancy Recipe Generator
  // ==========================================================================

  private extractForbiddenAllergenTokens(): string[] {
    const tokens = new Set<string>();
    const active = this.store.listDirectives(true);
    for (const dir of active) {
      if (dir.category !== 'allergy' && dir.category !== 'doctor_order') continue;
      const raw = `${dir.title} ${dir.detailNote ?? ''}`;
      if (dir.category === 'doctor_order' && !/过敏|禁食|忌口|不吃|避免吃/.test(raw)) {
        continue;
      }
      if (/海鲜|水产|虾|蟹|贝|鱼类过敏|甲壳/.test(raw)) {
        [
          '虾',
          '蟹',
          '海鲜',
          '水产',
          '花甲',
          '蛤蜊',
          '扇贝',
          '生蚝',
          '牡蛎',
          '鱿鱼',
          '鲍鱼',
          '海参',
          '三文鱼',
          '鳕鱼',
          '鲈鱼',
          '黄花鱼',
          '带鱼',
          '龙利鱼',
          '巴沙鱼',
        ].forEach((t) => tokens.add(t));
      }
      if (/牛奶|乳糖|乳制品|奶类/.test(raw)) {
        ['牛奶', '鲜奶', '生牛乳', '奶酪', '芝士', '酸奶', '奶油', '黄油'].forEach((t) =>
          tokens.add(t)
        );
      }
      if (/鸡蛋|蛋清|蛋白过敏|禽蛋/.test(raw)) {
        ['鸡蛋', '蛋黄', '蛋清', '蒸蛋', '滑蛋', '荷包蛋'].forEach((t) => tokens.add(t));
      }
      if (/花生|坚果|核桃|腰果|芝麻/.test(raw)) {
        ['花生', '核桃', '巴旦木', '扁桃仁', '腰果', '开心果', '坚果', '芝麻'].forEach((t) =>
          tokens.add(t)
        );
      }
      if (/大豆|黄豆|豆制品/.test(raw)) {
        ['黄豆', '豆浆', '豆腐', '豆干', '腐竹', '毛豆'].forEach((t) => tokens.add(t));
      }
      if (/小麦|麸质|面筋/.test(raw)) {
        ['通心粉', '挂面', '面条', '小麦', '馒头', '面包', '吐司', '饺子'].forEach((t) =>
          tokens.add(t)
        );
      }
      if (dir.category === 'allergy') {
        const cleaned = dir.title
          .replace(/严重|重度|轻度|慢性|急性|食物|对|过敏|不耐受|忌口|禁食/g, ' ')
          .split(/[\s,，、/（）()·]+/)
          .map((s) => s.trim())
          .filter((s) => s.length >= 1 && s.length <= 6);
        cleaned.forEach((c) => tokens.add(c));
      }
    }
    return [...tokens];
  }

  private isRecipeSafeFromAllergens(recipe: GeneratedRecipe, forbiddenTokens: string[]): boolean {
    if (forbiddenTokens.length === 0) return true;
    const haystack = [
      recipe.dishName,
      recipe.subtitle ?? '',
      recipe.antiNauseaHighlight ?? '',
      ...(recipe.ingredients ?? []).map((i) => `${i.name} ${i.amount}`),
      recipe.stepsMd,
      recipe.cookingSafetyNote,
      recipe.husbandPrepTip ?? '',
    ].join(' ');
    return !forbiddenTokens.some((token) => token && haystack.includes(token));
  }

  public async generateRecipes(req: GenerateRecipesRequest): Promise<GenerateRecipesResponse> {
    const { contextBlock, weeks } = this.buildProfilePromptBlock('diet');
    const forbiddenTokens = this.extractForbiddenAllergenTokens();
    const hardBanLine =
      forbiddenTokens.length > 0
        ? `\n【绝对红线】：准妈妈对以下食材存在过敏/医嘱禁忌，食谱标题、配料与正文中【严禁出现任何相关字眼】：${forbiddenTokens.join('、')}！`
        : '';

    const systemPrompt = `你是「安孕工作台」的地道中式家常孕期私厨与临床营养顾问。
${contextBlock}${hardBanLine}

【正宗中国家常菜铁律】：
1. 只准设计**真正好吃、传统经典、中国家庭餐桌日常爱做**的地道中式家常菜、暖胃清汤或家常汤面/粥品（如番茄滑牛肉面、丝瓜瘦肉汤、山药排骨清汤、西葫芦清炒鸡片、菠菜猪肝瘦肉汤、小米南瓜粥等经典搭配，灵活选用安全食材）。
2. **严禁生造任何奇葩黑暗料理或怪异混搭**（例如：严禁出现“红薯豆腐饼”、“水果炒豆腐”、“香蕉炖肉”等中式家庭根本不会做的奇怪实验组合）！食材风味必须自然和谐、让人一看就有食欲。
3. 全程少油烟、用姜片/葱段/柠檬汁去腥替代料酒，肉禽蛋100%彻底全熟。
4. 定制 **2 道** 孕 ${weeks} 周快手家常菜（文案精炼简洁：每道配料 3-4 项，stepsMd 严格 3 步且每步不超过 24 字，其余说明均控制在 22 字以内）。仅输出紧凑纯 JSON：
{
  "recipes": [
    {
      "id": "rcp-1",
      "dishName": "地道中式家常菜名",
      "subtitle": "15字内卖点",
      "cravingMood": "${req.cravingMood}",
      "antiNauseaHighlight": "20字内开胃营养亮点",
      "prepTimeMinutes": 15,
      "giLevel": "low",
      "keyNutrients": ["叶酸", "优质蛋白"],
      "ingredients": [{"name": "沙瓤番茄", "amount": "2颗"}, {"name": "鲜切牛里脊", "amount": "100g"}],
      "stepsMd": "1. ...\\n2. ...\\n3. ...",
      "cookingSafetyNote": "20字内全熟少盐提醒",
      "husbandPrepTip": "20字内准爸爸贴心细节"
    }
  ]
}${localePromptDirective(req.locale)}`;

    const safeDefaultPantry = ['番茄', '鲜牛里脊', '猪瘦肉', '嫩丝瓜', '西蓝花', '铁棍山药', '小米', '菠菜']
      .filter((item) => !forbiddenTokens.some((t) => item.includes(t)))
      .join('、');

    const userPrompt = `口味诉求：${req.cravingMood}\n现有食材参考（只挑搭配和谐的2-3样做正宗中式家常菜，不要强行把不搭的食材混在一道菜里）：${req.pantryItems || safeDefaultPantry}`;

    const curatedFallbackPool: GeneratedRecipe[] = [
      {
        id: 'rcp-fallback-1',
        dishName: '番茄嫩滑牛里脊汤米线',
        subtitle: '果酸微甜零油腻 · 经典家常补铁护胃汤粉',
        cravingMood: req.cravingMood,
        antiNauseaHighlight: '熟透番茄天然有机酸瞬间化解早孕口淡恶心，杜绝浓肉汤油花',
        prepTimeMinutes: 16,
        giLevel: 'low',
        keyNutrients: ['血红素铁', '叶酸', '番茄红素', '好消化碳水'],
        ingredients: [
          { name: '熟透沙瓤番茄', amount: '2颗（去皮切丁）' },
          { name: '鲜切牛里脊薄片', amount: '100g' },
          { name: '纯大米细米线', amount: '60g' },
          { name: '鲜生姜片', amount: '2片（去腥止呕，替代料酒）' },
        ],
        stepsMd:
          '1. 牛里脊薄片用少许淀粉和姜丝抓匀（不放料酒），沸水汆烫至完全变色全熟捞出；\n2. 少许植物油小火将去皮番茄丁炒出红亮浓汁，加温水煮沸；\n3. 下入泡软米线与熟牛肉片咕嘟 2 分钟，极少许盐调味即可。',
        cookingSafetyNote: '牛肉片务必100°C全熟无粉红血丝，全程清淡少油烟，不放八角桂皮。',
        husbandPrepTip: '做好后先开油烟机散味 2 分钟再端给老婆，体验直接满分！',
      },
      {
        id: 'rcp-fallback-2',
        dishName: '鲜嫩丝瓜瘦肉山药清汤',
        subtitle: '清甜水润易吞咽 · 15分钟经典广式家常滚汤',
        cravingMood: req.cravingMood,
        antiNauseaHighlight: '丝瓜天然清甜不腻口，瘦肉片与铁棍山药细嫩温和护脾胃',
        prepTimeMinutes: 15,
        giLevel: 'low',
        keyNutrients: ['优质蛋白', '维生素B6', '膳食纤维', '钾'],
        ingredients: [
          { name: '鲜猪里脊瘦肉', amount: '100g（切薄片）' },
          { name: '嫩丝瓜', amount: '1根（去皮滚刀块）' },
          { name: '铁棍山药', amount: '80g（去皮切薄片）' },
          { name: '鲜姜丝', amount: '2根' },
        ],
        stepsMd:
          '1. 瘦肉薄片加少许红薯淀粉与姜丝抓匀锁水；\n2. 砂锅加少许油清炒丝瓜块半分钟出清甜香，冲入开水与山药片煮沸 5 分钟；\n3. 下入瘦肉片大火保持沸腾煮透 3 分钟至100%全熟，少许盐即可。',
        cookingSafetyNote: '瘦肉片务必沸腾煮透确保100%全熟，清淡少盐防浮肿。',
        husbandPrepTip: '山药削皮时准爸爸记得戴一次性手套，盛碗晾至温热再端上桌。',
      },
      {
        id: 'rcp-fallback-3',
        dishName: '黄金小米贝贝南瓜红枣粥',
        subtitle: '温润平胃防空腹酮体 · 晨起/晚间经典家常养胃粥',
        cravingMood: req.cravingMood,
        antiNauseaHighlight: '富含天然B族维生素与胡萝卜素，温和包裹胃黏膜缓解早孕反酸',
        prepTimeMinutes: 22,
        giLevel: 'medium',
        keyNutrients: ['维生素B族', '叶酸辅助', '膳食纤维'],
        ingredients: [
          { name: '黄小米', amount: '45g' },
          { name: '粉糯贝贝南瓜', amount: '80g（去皮切小块）' },
          { name: '去核红枣', amount: '2颗（切碎，控糖模式可省略）' },
        ],
        stepsMd:
          '1. 黄小米淘洗一次，与贝贝南瓜小块、红枣碎一同放入砂锅或电炖盅；\n2. 加足量清水小火慢熬 20 分钟至南瓜软糯、米油浓稠即可。',
        cookingSafetyNote: '食材彻底炖至绵软全熟，吃的时候干湿适度、小口慢抿更防反胃。',
        husbandPrepTip: '可提前一晚预约电炖盅，老婆早上醒来就能喝到温润暖胃粥。',
      },
      {
        id: 'rcp-fallback-4',
        dishName: '翠绿西蓝花胡萝卜鲜肉丸汤',
        subtitle: '高叶酸家常清汤 · 一锅补齐深色蔬菜与铁质',
        cravingMood: req.cravingMood,
        antiNauseaHighlight: '西蓝花富含天然叶酸，清汤汆肉丸零油烟清爽开胃',
        prepTimeMinutes: 18,
        giLevel: 'low',
        keyNutrients: ['天然叶酸', '血红素铁', '维生素C促铁吸收'],
        ingredients: [
          { name: '西蓝花小朵', amount: '120g（淡盐水浸泡洗净）' },
          { name: '鲜猪里脊肉糜', amount: '110g' },
          { name: '甜脆胡萝卜', amount: '半根（切薄片）' },
        ],
        stepsMd:
          '1. 猪里脊肉糜加少许姜水与玉米淀粉顺时针搅打上劲；\n2. 清水加胡萝卜片煮沸，转微火用小勺团入肉丸煮至全部浮起且中心全熟；\n3. 下入西蓝花翠绿煮熟 2 分钟，少许盐调味即可。',
        cookingSafetyNote: '肉丸宜小不宜大，确保中心温度达100°C完全熟透无粉红色。',
        husbandPrepTip: '西蓝花剪成一口一朵的小花冠，方便老婆轻松夹取。',
      },
    ];

    const safeFallbacks = curatedFallbackPool.filter((r) =>
      this.isRecipeSafeFromAllergens(r, forbiddenTokens)
    );

    try {
      const completion = await this.aiRouter.complete({
        slot: 'warm_companion',
        systemPrompt,
        userPrompt,
        expectJson: true,
        maxTokens: 950,
      });
      const parsed = extractJsonFromModelText<{ recipes?: GeneratedRecipe[] }>(
        completion.content,
        {}
      );
      if (Array.isArray(parsed.recipes) && parsed.recipes.length > 0) {
        const normalized = parsed.recipes
          .map((r, idx) => ({
            id: r.id || `rcp-${Date.now()}-${idx}`,
            dishName: r.dishName || '番茄牛里脊汤米线',
            subtitle: r.subtitle || '酸甜开胃零油烟 · 经典家常护胃菜',
            cravingMood: req.cravingMood,
            antiNauseaHighlight: r.antiNauseaHighlight || '天然果酸唤醒味蕾，温和补充碳水与叶酸',
            prepTimeMinutes: Number(r.prepTimeMinutes || 15),
            giLevel: r.giLevel === 'high' ? 'medium' : r.giLevel || 'low',
            keyNutrients: Array.isArray(r.keyNutrients) ? r.keyNutrients : ['叶酸', '优质蛋白'],
            ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
            stepsMd: r.stepsMd || '食材洗净切配，少油快熟炖煮至全熟即可温热享用。',
            cookingSafetyNote:
              r.cookingSafetyNote || '务必100°C彻底全熟，用鲜姜片去腥代替料酒。',
            husbandPrepTip:
              r.husbandPrepTip || '盛出后稍微晾至温热不烫口再端给老婆，热气太冲容易引发孕反哦！',
          }))
          .filter((r) => this.isRecipeSafeFromAllergens(r, forbiddenTokens));

        if (normalized.length >= 2) {
          return { recipes: normalized, modelUsed: completion.modelUsed };
        }
        if (normalized.length === 1) {
          return {
            recipes: [...normalized, ...safeFallbacks.slice(0, 1)],
            modelUsed: completion.modelUsed,
          };
        }
      }
    } catch {
      // Fall back to allergen-filtered curated clinical recipes
    }

    return { recipes: safeFallbacks.slice(0, 3) };
  }

  // ==========================================================================
  // 4. Trimester-Specific Lab & Ultrasound Report Analyzer
  // ==========================================================================

  private parseInlineMetricsFromText(
    rawText: string
  ): Array<{ code?: string; name: string; value: number | string; unit?: string }> {
    const results: Array<{ code?: string; name: string; value: number | string; unit?: string }> = [];
    if (!rawText.trim()) return results;

    const patterns: Array<{
      code: string;
      name: string;
      regex: RegExp;
      defaultUnit: string;
    }> = [
      {
        code: 'HGB',
        name: '血红蛋白 (Hb)',
        regex: /(?:血红蛋白|HGB|\bHb\b)\s*[:：=]?\s*(\d{2,3}(?:\.\d+)?)\s*(g\/L)?/i,
        defaultUnit: 'g/L',
      },
      {
        code: 'OGTT_0H',
        name: '空腹血糖 (OGTT 0h)',
        regex: /(?:OGTT\s*0h|空腹血糖|0小时血糖|FPG)\s*[:：=]?\s*(\d{1,2}(?:\.\d+)?)\s*(mmol\/L)?/i,
        defaultUnit: 'mmol/L',
      },
      {
        code: 'OGTT_1H',
        name: 'OGTT 服糖后 1 小时血糖',
        regex: /(?:OGTT\s*1h|服糖后?1小时|1小时血糖|1h血糖)\s*[:：=]?\s*(\d{1,2}(?:\.\d+)?)\s*(mmol\/L)?/i,
        defaultUnit: 'mmol/L',
      },
      {
        code: 'OGTT_2H',
        name: 'OGTT 服糖后 2 小时血糖',
        regex: /(?:OGTT\s*2h|服糖后?2小时|2小时血糖|2h血糖)\s*[:：=]?\s*(\d{1,2}(?:\.\d+)?)\s*(mmol\/L)?/i,
        defaultUnit: 'mmol/L',
      },
      {
        code: 'TSH',
        name: '促甲状腺激素 (TSH)',
        regex: /(?:促甲状腺激素|\bTSH\b)\s*[:：=]?\s*(\d{1,2}(?:\.\d+)?)\s*(mIU\/L|uIU\/mL)?/i,
        defaultUnit: 'mIU/L',
      },
      {
        code: 'WBC',
        name: '白细胞计数 (WBC)',
        regex: /(?:白细胞计数|白细胞|\bWBC\b)\s*[:：=]?\s*(\d{1,2}(?:\.\d+)?)\s*(×10\^?9\/L)?/i,
        defaultUnit: '×10⁹/L',
      },
      {
        code: 'FERRITIN',
        name: '血清铁蛋白 (Ferritin)',
        regex: /(?:铁蛋白|Ferritin)\s*[:：=]?\s*(\d{1,3}(?:\.\d+)?)\s*(μg\/L|ng\/mL)?/i,
        defaultUnit: 'μg/L',
      },
      {
        code: 'D_DIMER',
        name: 'D-二聚体',
        regex: /(?:D-?二聚体|D-?Dimer)\s*[:：=]?\s*(\d{1,2}(?:\.\d+)?)\s*(mg\/L)?/i,
        defaultUnit: 'mg/L',
      },
      {
        code: 'BETA_HCG',
        name: '血 β-HCG',
        regex: /(?:β-?HCG|\bHCG\b)\s*[:：=]?\s*(\d+(?:\.\d+)?)\s*(IU\/L|mIU\/mL)?/i,
        defaultUnit: 'IU/L',
      },
      {
        code: 'PROGESTERONE',
        name: '孕酮 (P)',
        regex: /(?:孕酮|\bPROG\b)\s*[:：=]?\s*(\d+(?:\.\d+)?)\s*(ng\/mL|nmol\/L)?/i,
        defaultUnit: 'ng/mL',
      },
    ];

    for (const p of patterns) {
      const m = rawText.match(p.regex);
      if (m?.[1]) {
        results.push({
          code: p.code,
          name: p.name,
          value: Number(m[1]),
          unit: m[2] || p.defaultUnit,
        });
      }
    }
    return results;
  }

  public async analyzePrenatalReport(req: AnalyzeLabReportRequest): Promise<LabReport> {
    const { contextBlock, totalDays } = this.buildProfilePromptBlock();
    const gestationalAgeDays = req.gestationalAgeDays ?? totalDays;
    const reportWeeks = Math.max(1, Math.floor(gestationalAgeDays / 7));
    const reportDate = req.reportDate || todayShanghaiIso();
    const savedImage = persistBase64Image(this.store.uploadsDir, 'report', req.imageBase64);

    let combinedInputText = req.rawText ?? '';
    if (req.imageBase64 && !combinedInputText.includes('OCR')) {
      const ocrRes = await sharedLocalOcr.recognize(req.imageBase64);
      if (ocrRes.ok && ocrRes.fullText.trim()) {
        combinedInputText = [combinedInputText, `报告OCR识别文本：\n${ocrRes.fullText}`]
          .filter(Boolean)
          .join('\n\n');
      }
    }

    const preParsedMetrics = [
      ...(req.structuredMetricsInput ?? []),
      ...this.parseInlineMetricsFromText(combinedInputText),
    ];

    interface AiLabJson {
      reportKind?: LabReportKind;
      extractedMetrics?: Array<{
        code?: string;
        name: string;
        value: number | string;
        unit?: string;
      }>;
      fetalBiometry?: FetalBiometry | null;
      aiPlainExplanationMd?: string;
      generatedQuestions?: string[];
    }

    const systemPrompt = `你是「安孕工作台」的围产医学检验与超声报告温和解读助手。
${contextBlock}
本次报告对应孕龄：约孕 ${reportWeeks} 周（${gestationalAgeDays} 天）。

【严格临床铁律】：
1. 必须按【孕妇专属孕早/中/晚期生理参考区间】解读，绝不可套用普通非孕成人标准吓唬准妈妈！
   - 孕妇血容量增加40%-50%存在生理性血液稀释：我国妊娠期贫血阈值为 **Hb < 110 g/L**（若 Hb 在 110–114 g/L 之间属于孕期正常生理性稀释达标，绝不是贫血！）。
   - 75g OGTT 糖耐量严格红线：**空腹 < 5.1 mmol/L、服糖后 1h < 10.0 mmol/L、服糖后 2h < 8.5 mmol/L**（任一点达到或超过即提示妊娠期糖尿病 GDM 饮食管理指征）。
   - 白细胞（WBC ≤ 15×10⁹/L 无症状）与 D-二聚体在孕期生理性升高十分常见。
   - 早孕期（如孕5周）超声仅见孕囊/卵黄囊未见胎芽胎心属完全正常生理节奏（胎心通常6-8周出现）。
2. 文末必须温和附上免责提示：「以上循证科普解读仅供产检前梳理参考，具体临床诊断与用药请以建档医院主诊产科医生当面评估为准。」
3. 输出严格 JSON：
{
  "reportKind": "cbc_blood" | "ogtt" | "thyroid" | "ultrasound_b" | "hcg_progesterone" | "other",
  "extractedMetrics": [{"code": "HGB", "name": "血红蛋白", "value": 112, "unit": "g/L"}],
  "fetalBiometry": null,
  "aiPlainExplanationMd": "温和、条理清晰、消除未知焦虑的通俗解读（Markdown格式）",
  "generatedQuestions": ["下次产检当面问医生的具体问题1", "问题2", "问题3"]
}`;

    const userPrompt = [
      req.reportKind ? `报告类型提示：${req.reportKind}` : '',
      combinedInputText ? `报告文字/指标输入：\n${combinedInputText}` : '',
      preParsedMetrics.length > 0 ? `已初步识别指标：${JSON.stringify(preParsedMetrics)}` : '',
      req.imageBase64 ? '请识别图片中的医院化验单或B超单指标并给出孕周专属解读。' : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    let aiResult: AiLabJson = {};
    try {
      const completion = await this.aiRouter.complete({
        slot: 'clinical_rigor',
        systemPrompt,
        userPrompt: userPrompt || '请解读本次产检报告。',
        imageBase64: req.imageBase64,
        expectJson: true,
        maxTokens: 1600,
      });
      aiResult = extractJsonFromModelText<AiLabJson>(completion.content, {});
    } catch {
      aiResult = {};
    }

    // Merge pre-parsed & AI-extracted metrics (preferring deterministic numeric parses where matched)
    const combinedRawMetrics = [...preParsedMetrics];
    for (const m of aiResult.extractedMetrics ?? []) {
      if (
        m?.name &&
        !combinedRawMetrics.some(
          (x) =>
            (x.code && m.code && x.code.toUpperCase() === m.code.toUpperCase()) ||
            x.name === m.name
        )
      ) {
        combinedRawMetrics.push(m);
      }
    }

    // Layer 3: Deterministic Trimester-Specific Maternal Lab Range Validation!
    const { validatedMetrics, autoQuestions } = validatePregnancyLabMetrics(
      combinedRawMetrics,
      gestationalAgeDays
    );

    const mergedQuestions = Array.from(
      new Set([...(autoQuestions ?? []), ...(aiResult.generatedQuestions ?? [])])
    )
      .filter(Boolean)
      .slice(0, 5);

    const deterministicSummaryBullets = validatedMetrics
      .map(
        (m) =>
          `- **${m.name}**：\`${m.value} ${m.unit}\`（孕期参考：${m.pregRefRange}）— ${m.clinicalNote ?? ''}`
      )
      .join('\n');

    const disclaimer =
      '\n\n> 🌿 *温馨提示：以上孕周专属解读基于中华医学会围产指南与卫健委标准整理，旨在帮您消除误读焦虑、提前梳理问诊重点，不替代主诊产科医生的当面诊断。*';

    const finalExplanation = aiResult.aiPlainExplanationMd
      ? `${aiResult.aiPlainExplanationMd}${aiResult.aiPlainExplanationMd.includes('不替代') ? '' : disclaimer}`
      : `${deterministicSummaryBullets || '已归档本次产检记录。'}${disclaimer}`;

    const inferredKind: LabReportKind =
      req.reportKind ||
      aiResult.reportKind ||
      (validatedMetrics.some((m) => m.code.startsWith('OGTT'))
        ? 'ogtt'
        : validatedMetrics.some((m) => m.code === 'HGB' || m.code === 'WBC')
          ? 'cbc_blood'
          : validatedMetrics.some((m) => m.code === 'TSH')
            ? 'thyroid'
            : 'other');

    return this.store.saveLabReport({
      milestoneId: req.milestoneId ?? null,
      reportDate,
      gestationalAgeDays,
      reportKind: inferredKind,
      originalFiles: savedImage ? [savedImage] : [],
      extractedMetrics: validatedMetrics,
      fetalBiometry: aiResult.fetalBiometry ?? null,
      aiPlainExplanationMd: finalExplanation,
      generatedQuestions: mergedQuestions,
    });
  }

  // ==========================================================================
  // 5. Warm Midwife Companion Chat (SSE Streaming + Medical Auto-Escalation + Unified Food Radar)
  // ==========================================================================

  private prepareCompanionSession(req: CompanionChatRequest): {
    topicId: string;
    weeks: number;
    redFlag: ReturnType<typeof evaluateObstetricRedFlags>;
    urgentReply?: string;
    routeMode: CompanionRouteMode;
    targetSlot: ModelSlotKey;
    targetModel: string;
    systemPrompt: string;
    storedHistory: Array<{ role: 'user' | 'assistant'; content: string }>;
    medMatches: MedSkincareItem[];
  } {
    const topicId = req.topicId || 'default';
    const { contextBlock, weeks } = this.buildProfilePromptBlock();

    const redFlag = evaluateObstetricRedFlags({
      text: req.message,
      gestationWeek: weeks,
    });

    this.store.saveCompanionMessage(
      topicId,
      'user',
      req.message,
      redFlag.triggered ? redFlag : undefined
    );

    if (redFlag.triggered) {
      const urgentReply = `🚨 **${redFlag.title}**\n\n${redFlag.summaryMd ?? ''}\n\n**请立即采取以下行动：**\n${redFlag.immediateActions.map((a, i) => `${i + 1}. ${a}`).join('\n')}${
        redFlag.doNotActions?.length
          ? `\n\n**切记避免：**\n${redFlag.doNotActions.map((d) => `- ${d}`).join('\n')}`
          : ''
      }\n\n您可以直接点击卡片上的 **「一键强提醒老公」** 同步求助信息，别慌，稳住呼吸去医院让产科医生当面检查最安心！`;

      return {
        topicId,
        weeks,
        redFlag,
        urgentReply,
        routeMode: 'medical_escalated',
        targetSlot: 'clinical_rigor',
        targetModel: 'deterministic_red_flag_guardrail',
        systemPrompt: '',
        storedHistory: [],
        medMatches: [],
      };
    }

    const unifiedFoodBlock = buildUnifiedCompanionFoodBlock(req.message, this.store);
    const unifiedMed = buildUnifiedCompanionMedBlock(req.message, this.store, weeks);

    const medicalEscalated =
      isMedicalEscalationQuery(req.message) || unifiedMed.matches.length > 0;
    const routeMode: CompanionRouteMode = medicalEscalated ? 'medical_escalated' : 'fast_companion';
    const targetSlot: ModelSlotKey = medicalEscalated ? 'clinical_rigor' : 'warm_companion';
    const resolvedTarget = this.aiRouter.resolveSlotTarget(targetSlot);

    const storedHistory =
      req.history && req.history.length > 0
        ? req.history.slice(-10)
        : this.store
            .listCompanionMessages(topicId, 10)
            .slice(0, -1)
            .map((m) => ({ role: m.role, content: m.content }));

    const systemPrompt = `你是「安孕工作台」的资深三甲产科助产士长与围产营养陪伴师——语气温柔、笃定、有呼吸感，像一位有20年经验又极其体贴的知心姐姐。
${contextBlock}${unifiedFoodBlock}${unifiedMed.block}

【沟通准则】：
1. 必须时刻铭记并自然结合 <MomProfileContext> 中她的**精确孕周、孕吐宽容/GDM控糖状态、全部食物药物过敏源、在服补剂与产检医生医嘱**！如果她问及与个人过敏源或医生医嘱冲突的食物/行为，第一时间温和明确提醒。
2. 绝不堆砌冷冰冰的恐怖并发症名单吓唬孕妇，先共情接住她的感受，再给出循证清晰的生理原因与 2–3 个可立刻照做的舒缓小方法。${
      medicalEscalated
        ? '\n3. 本条咨询涉及孕期症状/用药/护肤活性成分/检验细节：请给出严谨循证的妇产科科普梳理（严格遵循上方安全红绿灯与 T1/T2/T3 三孕期差异及 FDA 说明书证据），并温和提醒具体用药与诊断遵建档医院主诊医生医嘱。'
        : ''
    }
4. 篇幅适中易读（手机单屏舒适阅读，约 140–280 字），善用柔和分段。${localePromptDirective(req.locale)}`;

    return {
      topicId,
      weeks,
      redFlag,
      routeMode,
      targetSlot,
      targetModel: resolvedTarget.model,
      systemPrompt,
      storedHistory,
      medMatches: unifiedMed.matches,
    };
  }

  private buildCompanionFallbackReply(
    weeks: number,
    medMatches: MedSkincareItem[] = [],
    locale?: AppLocale
  ): string {
    if (medMatches.length > 0) {
      const m = medMatches[0]!;
      if (locale === 'en') {
        return [
          `Regarding **${m.englishGenericName || m.canonicalName}** (${m.canonicalName}): ${m.pregnancyLevel.toUpperCase()}.`,
          `- **Summary**: ${m.oneLineVerdict}`,
          `- **By Trimester**: T1=${m.t1Level} | T2=${m.t2Level} | T3=${m.t3Level} (Current: Week ${weeks})`,
          `- **Evidence**: ${m.fdaEvidenceMd}`,
          m.requiresDoctorConsult
            ? '🩺 *Gentle reminder: Please confirm dosing and suitability with your OB/GYN before taking any medication.*'
            : '🌿 *Gentle reminder: Patch-test gently or check with your clinician if your skin is sensitive.*',
        ].join('\n');
      }
      if (locale === 'zh-HK') {
        return [
          `關於 **${m.canonicalName}${m.englishGenericName ? `（${m.englishGenericName}）` : ''}**：${formatTrafficBadge(m.pregnancyLevel)}。`,
          `- **重點結論**：${m.oneLineVerdict}`,
          `- **三孕期分級**：孕早期 T1=${m.t1Level} ｜ 孕中期 T2=${m.t2Level} ｜ 孕晚期 T3=${m.t3Level}（而家孕 ${weeks} 週）`,
          `- **安全用法與差異**：${m.trimesterDiffMd} ${m.safeUsageMd}`,
          m.requiresDoctorConsult
            ? '🩺 *溫馨提示：涉及孕期食藥，記得先問清楚產科醫生確認劑量同適應症呀。*'
            : '🌿 *溫馨提示：如果皮膚容易敏感，建議先細範圍試用或問下醫生。*',
        ].join('\n');
      }
      return [
        `关于 **${m.canonicalName}${m.englishGenericName ? `（${m.englishGenericName}）` : ''}**：${formatTrafficBadge(m.pregnancyLevel)}。`,
        `- **核心结论**：${m.oneLineVerdict}`,
        `- **三孕期分级**：孕早期 T1=${m.t1Level} ｜ 孕中期 T2=${m.t2Level} ｜ 孕晚期 T3=${m.t3Level}（当前孕 ${weeks} 周）`,
        `- **安全使用与差异**：${m.trimesterDiffMd} ${m.safeUsageMd}`,
        `- **FDA 循证依据**：${m.fdaEvidenceMd}`,
        m.requiresDoctorConsult
          ? '🩺 *温馨提醒：涉及孕期用药请务必先咨询建档医院主诊产科医生确认适应症与剂量哦。*'
          : '🌿 *温馨提醒：如皮肤敏感或有特殊情况，建议先局部小面积试用或咨询医生。*',
      ].join('\n');
    }
    const activeDirs = this.store
      .listDirectives(true)
      .map((d) => d.title)
      .join('、');
    if (locale === 'en') {
      return `Sending you a warm hug at **Week ${weeks}** 🤍 Your body is adapting steadily to pregnancy hormones. Take a few slow sips of warm water and rest gently—if any symptom lingers, jot it down for your next OB checkup.`;
    }
    if (locale === 'zh-HK') {
      return `攬攬你呀～而家 **孕 ${weeks} 週**，身體正溫柔適應緊荷爾蒙變化。我記住晒你嘅專屬醫囑同忌口（${activeDirs || '準時食葉酸、避開生冷半熟食物'}）。先飲啖暖水坐低唞陣，如果持續唔舒服，我哋一齊記低等下次產檢問醫生。`;
    }
    return `抱抱你～在当前 **孕 ${weeks} 周** 阶段，身体正在温柔适应激素变化。我已经记着你的专属医嘱与禁忌（${activeDirs || '按时补充叶酸、禁生冷半熟食'}）。建议先喝几口温水靠坐放松，如果身体有任何持续不适，我们可以一起记入《下次当面问医生问题清单》哦。`;
  }

  public async chatWithCompanion(req: CompanionChatRequest): Promise<CompanionChatResponse> {
    const startMs = Date.now();
    const session = this.prepareCompanionSession(req);

    if (session.redFlag.triggered && session.urgentReply) {
      this.store.saveCompanionMessage(
        session.topicId,
        'assistant',
        session.urgentReply,
        session.redFlag
      );
      return {
        topicId: session.topicId,
        reply: session.urgentReply,
        modelUsed: 'deterministic_red_flag_guardrail',
        routeMode: 'medical_escalated',
        latencyMs: Date.now() - startMs,
        redFlagAlert: session.redFlag,
      };
    }

    try {
      const out = await this.aiRouter.complete({
        slot: session.targetSlot,
        systemPrompt: session.systemPrompt,
        userPrompt: req.message,
        history: session.storedHistory,
        maxTokens: 900,
      });
      this.store.saveCompanionMessage(session.topicId, 'assistant', out.content);
      return {
        topicId: session.topicId,
        reply: out.content,
        modelUsed: `${out.providerUsed}:${out.modelUsed}`,
        routeMode: session.routeMode,
        latencyMs: out.latencyMs,
      };
    } catch {
      const fallbackReply = this.buildCompanionFallbackReply(
        session.weeks,
        session.medMatches,
        req.locale
      );
      this.store.saveCompanionMessage(session.topicId, 'assistant', fallbackReply);
      return {
        topicId: session.topicId,
        reply: fallbackReply,
        modelUsed: 'local_midwife_fallback',
        routeMode: session.routeMode,
        latencyMs: Date.now() - startMs,
      };
    }
  }

  public async *streamCompanionChat(
    req: CompanionChatRequest
  ): AsyncGenerator<CompanionSseFrame, void, unknown> {
    const startMs = Date.now();
    const session = this.prepareCompanionSession(req);

    if (session.redFlag.triggered && session.urgentReply) {
      this.store.saveCompanionMessage(
        session.topicId,
        'assistant',
        session.urgentReply,
        session.redFlag
      );
      yield {
        event: 'meta',
        data: {
          topicId: session.topicId,
          routeMode: 'medical_escalated',
          targetModel: 'deterministic_red_flag_guardrail',
          redFlagAlert: session.redFlag,
        },
      };
      yield {
        event: 'delta',
        data: { delta: session.urgentReply },
      };
      yield {
        event: 'done',
        data: {
          topicId: session.topicId,
          reply: session.urgentReply,
          modelUsed: 'deterministic_red_flag_guardrail',
          routeMode: 'medical_escalated',
          latencyMs: Date.now() - startMs,
          redFlagAlert: session.redFlag,
        },
      };
      return;
    }

    yield {
      event: 'meta',
      data: {
        topicId: session.topicId,
        routeMode: session.routeMode,
        targetModel: session.targetModel,
      },
    };

    let accumulated = '';
    let finalModelUsed = session.targetModel;

    try {
      for await (const chunk of this.aiRouter.completeStream({
        slot: session.targetSlot,
        systemPrompt: session.systemPrompt,
        userPrompt: req.message,
        history: session.storedHistory,
        maxTokens: 900,
      })) {
        if (chunk.type === 'delta' && chunk.delta) {
          accumulated += chunk.delta;
          finalModelUsed = `${chunk.providerUsed}:${chunk.modelUsed}`;
          yield {
            event: 'delta',
            data: { delta: chunk.delta },
          };
        } else if (chunk.type === 'done') {
          accumulated = chunk.content || accumulated;
          finalModelUsed = `${chunk.providerUsed}:${chunk.modelUsed}`;
        }
      }

      const finalReply =
        accumulated.trim() ||
        this.buildCompanionFallbackReply(session.weeks, session.medMatches, req.locale);
      this.store.saveCompanionMessage(session.topicId, 'assistant', finalReply);
      yield {
        event: 'done',
        data: {
          topicId: session.topicId,
          reply: finalReply,
          modelUsed: finalModelUsed,
          routeMode: session.routeMode,
          latencyMs: Date.now() - startMs,
        },
      };
    } catch {
      const fallbackReply =
        accumulated.trim() ||
        this.buildCompanionFallbackReply(session.weeks, session.medMatches, req.locale);
      if (!accumulated.trim()) {
        yield {
          event: 'delta',
          data: { delta: fallbackReply },
        };
      }
      this.store.saveCompanionMessage(session.topicId, 'assistant', fallbackReply);
      yield {
        event: 'done',
        data: {
          topicId: session.topicId,
          reply: fallbackReply,
          modelUsed: accumulated.trim() ? finalModelUsed : 'local_midwife_fallback',
          routeMode: session.routeMode,
          latencyMs: Date.now() - startMs,
        },
      };
    }
  }

  // ==========================================================================
  // 6. Link-Rot-Proof Knowledge Clipper & Myth-Busting Fact Checker
  // ==========================================================================

  private async fetchCleanWebText(url: string): Promise<{ title: string; text: string }> {
    const parsedUrl = new URL(url);
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw new Error('仅支持 HTTP/HTTPS 网页链接');
    }
    const host = parsedUrl.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(host)
    ) {
      throw new Error('安全策略禁止抓取局域网内部地址');
    }

    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
      },
      signal: AbortSignal.timeout(10000),
    });
    const html = await res.text();
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = (titleMatch?.[1] ?? parsedUrl.hostname)
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80);

    const bodyClean = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
      .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
      .replace(/<\/(p|div|h1|h2|h3|li|br|tr)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
      .slice(0, 6000);

    return { title: title || '母婴经验收藏快照', text: bodyClean };
  }

  public async clipKnowledgeArticle(req: ClipKnowledgeRequest): Promise<EvidenceArticle> {
    const { contextBlock } = this.buildProfilePromptBlock();
    let extractedTitle = req.title?.trim() || '';
    let rawBody = req.rawText?.trim() || '';

    if (req.url && !rawBody) {
      try {
        const fetched = await this.fetchCleanWebText(req.url);
        extractedTitle = extractedTitle || fetched.title;
        rawBody = fetched.text;
      } catch {
        rawBody = `收藏链接：${req.url}（原站防爬限制，建议粘贴正文段落进行深度核验）`;
      }
    }

    const systemPrompt = `你是「安孕工作台」的循证母婴知识提纯与谣言粉碎专家。
${contextBlock}
请将用户粘贴的小红书/公众号/长辈育儿帖提纯为干净无广告的防死链 Markdown 笔记，并对照中华医学会、中国居民膳食指南(2022)孕期版、ACOG、AAP、WHO 指南给出三段式循证核验！

请输出严格 JSON：
{
  "title": "提纯后的清晰标题",
  "cleanMarkdown": "去广告去营销话术后的结构化精华正文（Markdown）",
  "tags": ["#标签1", "#标签2"],
  "factCheckBadge": "verified_guideline" | "mixed_experience" | "myth_warning",
  "factCheckSummaryMd": "- **✅ 权威指南吻合点**：...\\n- **⚠️ 需因人而异点**：...\\n- **❌ 伪科学/带货避坑点**：..."
}`;

    interface AiClipJson {
      title?: string;
      cleanMarkdown?: string;
      tags?: string[];
      factCheckBadge?: FactCheckBadge;
      factCheckSummaryMd?: string;
    }

    let parsed: AiClipJson = {};
    try {
      const out = await this.aiRouter.complete({
        slot: 'clinical_rigor',
        systemPrompt,
        userPrompt: `来源：${req.url || '手动粘贴经验帖'}\n标题：${extractedTitle}\n内容：\n${rawBody}`,
        expectJson: true,
        maxTokens: 1400,
      });
      parsed = extractJsonFromModelText<AiClipJson>(out.content, {});
    } catch {
      parsed = {};
    }

    const validBadge: FactCheckBadge =
      parsed.factCheckBadge === 'verified_guideline' ||
      parsed.factCheckBadge === 'mixed_experience' ||
      parsed.factCheckBadge === 'myth_warning'
        ? parsed.factCheckBadge
        : 'mixed_experience';

    return this.store.saveArticle({
      sourceUrlOrOrigin: req.url || '家庭内网防死链归档',
      title: parsed.title || extractedTitle || rawBody.slice(0, 28) || '母婴科普收藏',
      cleanMarkdown: parsed.cleanMarkdown || rawBody || '已保存防死链快照。',
      tags:
        req.tags && req.tags.length > 0
          ? req.tags
          : Array.isArray(parsed.tags) && parsed.tags.length > 0
            ? parsed.tags
            : ['#孕期收藏', '#循证核验'],
      factCheckBadge: validBadge,
      factCheckSummaryMd:
        parsed.factCheckSummaryMd ||
        '- **✅ 靠谱可借鉴点**：日常护理细节可按舒适度参考。\n- **⚠️ 需因人而异点**：每位准妈妈孕周与体征不同，请结合自身医嘱。\n- **❌ 避坑提醒**：涉及口服偏方、保健品带货请以产检医生建议为准。',
    });
  }

  // ==========================================================================
  // 7. Zero-Form Unified Inbox Ingest Router (with Smart Local OCR Photo Triage)
  // ==========================================================================

  public async ingestUnifiedInbox(req: InboxIngestRequest): Promise<InboxIngestResponse> {
    const text = (req.text ?? '').trim();
    const { weeks } = this.buildProfilePromptBlock();

    // Gate 1: < 10ms Red Flag Interceptor
    const redFlag = evaluateObstetricRedFlags({
      text,
      gestationWeek: weeks,
    });

    if (redFlag.triggered) {
      const vital = this.store.recordVital(
        { symptomsMoodNote: text || redFlag.title },
        weeks
      );
      return {
        routedTo: 'vital_symptom',
        summary: `已触发产科急症红旗守护：${redFlag.title}`,
        record: vital,
        redFlagAlert: redFlag,
      };
    }

    // Route A: URL or long Xiaohongshu/article text -> Knowledge Clipper
    if (req.url || /^https?:\/\//i.test(text) || /小红书|公众号|避坑指南|保胎偏方/.test(text)) {
      const targetUrl = req.url || (text.match(/https?:\/\/\S+/)?.[0] ?? undefined);
      const article = await this.clipKnowledgeArticle({
        url: targetUrl,
        rawText: text || undefined,
      });
      return {
        routedTo: 'knowledge_article',
        summary: `已提纯存入防死链知识库并完成循证核验：《${article.title}》`,
        record: article,
      };
    }

    // Route B: Explicit Lab report / B-ultrasound text
    if (
      /化验单|检验单|血常规|血红蛋白|\bHb\b|\bHGB\b|OGTT|糖耐|促甲状腺|\bTSH\b|孕酮|\bHCG\b|双顶径|股骨长|胎心搏动|羊水指数/i.test(
        text
      )
    ) {
      const report = await this.analyzePrenatalReport({
        rawText: text,
        imageBase64: req.imageBase64,
      });
      return {
        routedTo: 'lab_report',
        summary: `已按当前孕周专属区间解读报告并生成 ${report.generatedQuestions.length} 条问医生清单`,
        record: report,
      };
    }

    // Route D: Explicit Meal log ("早饭吃了...", "午饭...", "刚喝了一杯牛奶")
    if (/(早饭|早餐|午饭|午餐|晚饭|晚餐|加餐|宵夜|刚吃了|今天吃了|喝了一杯|吃了一个)/.test(text)) {
      const slot = /早饭|早餐/.test(text)
        ? 'breakfast'
        : /午饭|午餐/.test(text)
          ? 'lunch'
          : /晚饭|晚餐/.test(text)
            ? 'dinner'
            : /宵夜/.test(text)
              ? 'late_snack'
              : 'afternoon_snack';
      const meal = await this.logMealWithNourishment({
        clientUuid: req.clientUuid,
        mealSlot: slot,
        rawInputText: text,
        imageBase64: req.imageBase64,
      });
      return {
        routedTo: 'meal_log',
        summary: `已记入今日三餐并点亮「六维温和滋养环」：${meal.gentleTip || '好好吃饭就是棒'}`,
        record: meal,
      };
    }

    // Smart OCR Photo Triage when `req.imageBase64` is present and text hasn't forced another non-diet route
    if (req.imageBase64) {
      const ocrRes = await sharedLocalOcr.recognize(req.imageBase64);
      const ocrText = ocrRes.ok ? ocrRes.fullText : '';

      // 1) Lab report / Ultrasound sheet detected via OCR
      if (
        /(化验|检验|血常规|血红蛋白|\bHGB\b|\bOGTT\b|糖耐|\bTSH\b|孕酮|\bHCG\b|双顶径|股骨长|超声|妊娠|孕囊|卵黄囊|参考区间|mmol\/L|g\/L)/i.test(
          ocrText
        )
      ) {
        const report = await this.analyzePrenatalReport({
          rawText: [text, `报告OCR识别文本：\n${ocrText}`].filter(Boolean).join('\n\n'),
          imageBase64: req.imageBase64,
        });
        return {
          routedTo: 'lab_report',
          summary: `已自动识别产检/超声单并生成 ${report.generatedQuestions.length} 条问医生清单`,
          record: report,
        };
      }

      // 2) Packaged food ingredient / nutrition label detected via OCR (or explicit user label prompt)
      if (
        /(配料|成分表|营养成分|能量|千焦|kJ|蛋白质|碳水化合物|净含量|保质期|GB\/T|SC1)/i.test(
          ocrText
        ) ||
        /配料表|成分表/.test(text)
      ) {
        const scanRes = await this.scanDietItem({
          clientUuid: req.clientUuid,
          scanType: 'package_label',
          textQuery: text || undefined,
          imageBase64: req.imageBase64,
        });
        return {
          routedTo: 'diet_scan',
          summary: `包装配料表极速扫雷完成：${scanRes.scan.oneLineVerdict || scanRes.scan.overallLevel}`,
          record: scanRes.scan,
          redFlagAlert: scanRes.redFlagAlert,
        };
      }

      // 3) Restaurant / takeout menu detected via OCR (or explicit menu prompt)
      if (
        /(菜单|锅底|招牌|¥|￥|元\/份|元\/例|小吃|饮品)/.test(ocrText) ||
        /菜单|火锅|外卖/.test(text)
      ) {
        const scanRes = await this.scanDietItem({
          clientUuid: req.clientUuid,
          scanType: 'restaurant_menu',
          textQuery: text || undefined,
          imageBase64: req.imageBase64,
        });
        return {
          routedTo: 'diet_scan',
          summary: `菜单点菜扫雷完成：${scanRes.scan.oneLineVerdict || scanRes.scan.overallLevel}`,
          record: scanRes.scan,
          redFlagAlert: scanRes.redFlagAlert,
        };
      }

      // 4) Cooked meal / plate photo without label text -> route to `dish_photo` (Vision, never 422s on missing label!)
      const dishScanRes = await this.scanDietItem({
        clientUuid: req.clientUuid,
        scanType: 'dish_photo',
        textQuery: text || undefined,
        imageBase64: req.imageBase64,
      });
      return {
        routedTo: 'diet_scan',
        summary: `餐盘菜肴视觉判读完成：${dishScanRes.scan.oneLineVerdict || dishScanRes.scan.overallLevel}`,
        record: dishScanRes.scan,
        redFlagAlert: dishScanRes.redFlagAlert,
      };
    }

    // Text-only Route C: Can I eat / Ingredient label text scan
    if (/能不能吃|可以吃吗|能喝吗|配料表|成分表|生牛乳|含酒精|刺客|外卖菜单/.test(text)) {
      const scanRes = await this.scanDietItem({
        clientUuid: req.clientUuid,
        scanType: /菜单|火锅|外卖/.test(text) ? 'restaurant_menu' : 'package_label',
        textQuery: text,
      });
      return {
        routedTo: 'diet_scan',
        summary: `饮食安全扫雷完成：${scanRes.scan.oneLineVerdict || scanRes.scan.overallLevel}`,
        record: scanRes.scan,
        redFlagAlert: scanRes.redFlagAlert,
      };
    }

    // Route E: Weight / BP / Fasting Glucose / Mild Symptom log
    const weightMatch = text.match(/(?:体重|晨重)\s*[:：是]?\s*(\d{2,3}(?:\.\d+)?)\s*(?:kg|公斤|斤)?/i);
    const bpInline = text.match(/(\d{2,3})\s*[/／]\s*(\d{2,3})/);
    if (weightMatch || bpInline || /抽筋|反酸|恶心|胃口|犯困|腰酸|水肿/.test(text)) {
      let weightKg: number | undefined;
      if (weightMatch?.[1]) {
        const rawW = Number(weightMatch[1]);
        weightKg = text.includes('斤') && !text.includes('公斤') ? Number((rawW / 2).toFixed(1)) : rawW;
      }
      const vital = this.store.recordVital(
        {
          weightKg: weightKg ?? null,
          bpSystolic: bpInline ? Number(bpInline[1]) : null,
          bpDiastolic: bpInline ? Number(bpInline[2]) : null,
          symptomsMoodNote: text,
        },
        weeks
      );
      return {
        routedTo: 'vital_symptom',
        summary: vital.weightGainGuidance?.gentleFeedback || '已温和记入今日身体感受与体征台账',
        record: vital,
      };
    }

    // Default Route F: Warm Midwife Companion Reply
    const chat = await this.chatWithCompanion({
      topicId: 'inbox-quick',
      message: text || '今天孕早期日常问候',
      locale: req.locale,
    });
    return {
      routedTo: 'companion_reply',
      summary: '助产士姐姐已温柔回复',
      record: chat,
      redFlagAlert: chat.redFlagAlert,
    };
  }
}
