import type { FlaggedIngredient, IngredientScan, MedicalDirective, ScanType, TrafficLightLevel } from '@mombench/shared-contract';
import { pick, type Locale } from '../i18n';
import { searchFoods } from '../offline/foodSearch';

function curLoc(locale?: Locale): Locale {
  if (locale) return locale;
  if (typeof document !== 'undefined') {
    const l = document.documentElement.lang;
    if (l === 'en' || l.startsWith('en-')) return 'en';
    if (l === 'zh-HK') return 'zh-HK';
  }
  return 'zh-CN';
}

export function getTakeoutNote(locale?: Locale): string {
  const loc = curLoc(locale);
  return pick(
    loc,
    '孕妇餐：请务必彻底全熟，少盐少油，不放料酒、生腌和桂皮八角等重香料，不要生鸡蛋蘸料，谢谢！',
    'Pregnancy meal note: Please cook all meat, seafood, and eggs thoroughly well-done (no runny yolks), light salt/oil, no cooking wine or raw marinated garnishes. Thank you!',
    '孕婦餐備註：請務必徹底全熟，少鹽少油，唔好落料酒、生醃、桂皮八角等濃烈香料，唔要生蛋蘸汁，唔該晒！',
  );
}

/** Deterministic offline ingredient-label pre-screen (used when the LAN AI is unreachable). */
const RULES: Array<{ re: RegExp; name: string; level: TrafficLightLevel; category: FlaggedIngredient['category']; reason: string; alt?: string }> = [
  { re: /生牛乳|生乳|未经?巴氏|生羊奶|鲜羊奶散装/, name: '生乳 / 未巴氏杀菌乳', level: 'red', category: 'dairy_quality', reason: '可能含李斯特菌，孕期感染风险高', alt: '选巴氏杀菌或超高温灭菌（UHT）奶' },
  { re: /酒精|白酒|黄酒|米酒|料酒|酒酿|醪糟|朗姆|啤酒|葡萄酒|威士忌|乙醇/, name: '酒精 / 含酒成分', level: 'red', category: 'alcohol', reason: '孕期没有安全饮酒量，隐形酒精同样需要避开', alt: '无酒精版本，或彻底长时间煮沸' },
  { re: /糖精|甜蜜素|环己基氨基磺酸/, name: '糖精 / 甜蜜素', level: 'red', category: 'sweetener', reason: '孕期建议避开的人工甜味剂', alt: '赤藓糖醇、三氯蔗糖相对更安心' },
  { re: /阿斯巴甜|安赛蜜|乙酰磺胺酸钾/, name: '阿斯巴甜 / 安赛蜜', level: 'yellow', category: 'sweetener', reason: '偶尔少量可接受，不建议天天喝' },
  { re: /三氯蔗糖|赤藓糖醇|甜菊/, name: '三氯蔗糖 / 赤藓糖醇', level: 'green', category: 'sweetener', reason: '孕期相对安全的代糖，适量即可' },
  { re: /咖啡|茶粉|茶多酚|咖啡因|瓜拉纳|能量饮料|牛磺酸/, name: '咖啡因', level: 'yellow', category: 'caffeine', reason: '每日咖啡因总量 ≤200mg（约 1 小杯美式）' },
  { re: /植脂末|氢化植物油|代可可脂|起酥油|人造奶油|反式脂肪/, name: '植脂末 / 氢化油（反式脂肪）', level: 'yellow', category: 'sugar_sodium_transfat', reason: '可能含反式脂肪，偶尔解馋就好' },
  { re: /果葡糖浆|麦芽糊精|白砂糖|葡萄糖浆|结晶果糖/, name: '隐形糖', level: 'yellow', category: 'sugar_sodium_transfat', reason: '升糖快，控糖期尤其注意份量' },
  { re: /钠\s*[:：]?\s*([1-9]\d{3}|[6-9]\d{2})\s*mg/, name: '高钠', level: 'yellow', category: 'sugar_sodium_transfat', reason: '每 100g 钠偏高，容易水肿口渴' },
  { re: /益母草|藏红花|红花|当归|麝香|芦荟|山楂/, name: '活血 / 促宫缩类草本', level: 'red', category: 'herb_pharmacological', reason: '可能刺激子宫收缩，孕期避免', alt: '咨询产科医生后再用' },
  { re: /刺身|生鱼片|生腌|醉蟹|醉虾|溏心|半熟|三分熟|五分熟|七分熟|生蚝/, name: '生冷 / 半熟', level: 'red', category: 'microbial', reason: '李斯特菌、弓形虫、寄生虫风险', alt: '要求彻底全熟' },
  { re: /剑鱼|旗鱼|鲨鱼|方头鱼|马林鱼|大眼金枪鱼|蓝鳍金枪鱼/, name: '高汞鱼', level: 'red', category: 'mercury', reason: '甲基汞影响宝宝神经发育', alt: '三文鱼、鳕鱼、鲈鱼、黄花鱼' },
];

export function localScan(text: string, scanType: ScanType, directives: MedicalDirective[] = []): IngredientScan {
  const t = text || '';
  const flagged: FlaggedIngredient[] = [];
  for (const r of RULES) if (r.re.test(t)) flagged.push({ name: r.name, level: r.level, category: r.category, reason: r.reason, safeAlternative: r.alt });

  // personal allergens / directives
  directives
    .filter((d) => d.isActive && (d.category === 'allergy' || d.category === 'doctor_order'))
    .forEach((d) => {
      const kws = d.title.replace(/过敏|不耐受|禁食|避免|对/g, ' ').split(/[、,，\s/]+/).filter((k) => k.length >= 2);
      const hit = kws.find((k) => t.includes(k));
      if (hit) flagged.push({ name: hit, level: d.category === 'allergy' ? 'red' : 'yellow', category: d.category === 'allergy' ? 'personal_allergy' : 'doctor_directive', reason: `命中个人基线：${d.title}` });
    });

  // dictionary words inside menu / dish text
  const words = t.split(/[\s,，、。；;:：()（）\n/]+/).filter((w) => w.length >= 2 && w.length <= 10);
  const seen = new Set(flagged.map((f) => f.name));
  for (const w of words.slice(0, 80)) {
    const hit = searchFoods({ q: w, limit: 1 }).results[0];
    if (hit && hit.pregnancyLevel !== 'green' && !seen.has(hit.canonicalName) && (hit.canonicalName.includes(w) || w.includes(hit.canonicalName.slice(0, 2)))) {
      seen.add(hit.canonicalName);
      flagged.push({ name: hit.canonicalName, level: hit.pregnancyLevel, category: 'other', reason: hit.oneLineVerdict });
    }
  }

  const loc = curLoc();
  const overall: TrafficLightLevel = flagged.some((f) => f.level === 'red') ? 'red' : flagged.some((f) => f.level === 'yellow') ? 'yellow' : 'green';
  const verdict =
    overall === 'red'
      ? pick(loc, '发现孕期需要避开的成分，建议换一款 / 换一道', 'Pregnancy-restricted ingredient detected — choose a safer alternative', '發現孕期需要避開嘅成分，建議換另一款／另一道')
      : overall === 'yellow'
        ? pick(loc, '可以吃，但注意份量与频率', 'Safe in moderation — mind portion & frequency', '可以食，但留意份量同頻率')
        : t.trim()
          ? pick(loc, '本地字典没发现明显风险成分，可以安心', 'No obvious risk flags found in local dictionary', '本地字典未發現明顯風險成分，可以安心')
          : pick(loc, '离家中：已记下，回家连上 Wi-Fi 后可补跑 AI 扫雷', 'Offline — saved locally; reconnect to home Wi-Fi for full AI scan', '離線中：已記低，返屋企連 Wi-Fi 可補跑 AI 掃雷');
  return {
    id: `local-${Date.now()}`,
    clientUuid: '',
    scanType,
    overallLevel: overall,
    oneLineVerdict: verdict,
    flaggedIngredients: flagged.filter((f) => f.level !== 'green' || f.category === 'sweetener'),
    aiAdviceMd: pick(
      loc,
      '本结果由**手机本地离线字典**初筛（未调用 AI）。回到家庭 Wi-Fi 后可重新拍照，获得更完整的 AI 扫雷与搭配建议。',
      'Pre-screened by the **offline local dictionary** (no AI called). Reconnect to home Wi-Fi for a full AI label & dish review.',
      '此結果由**手機本地離線字典**初篩（未呼叫 AI）。返屋企連上 Wi-Fi 後可再影相，獲得更完整嘅 AI 掃雷與配搭建議。',
    ),
    takeoutNoteSuggestion: scanType !== 'package_label' ? getTakeoutNote(loc) : null,
    createdAt: new Date().toISOString(),
  };
}

export const TAKEOUT_NOTE = '孕妇餐：请务必彻底全熟，少盐少油，不放料酒、生腌和桂皮八角等重香料，不要生鸡蛋蘸料，谢谢！';
