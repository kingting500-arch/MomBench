import type { CurrentGestation, GestationWeekGuide, PregnancyProfile, Trimester } from '@mombench/shared-contract';
import type { Locale } from '../i18n';

const DAY = 86400000;

export function todayISO(d = new Date()): string {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}

export function parseISODate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y!, (m ?? 1) - 1, d ?? 1);
}

export function addDays(iso: string, n: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + n);
  return todayISO(d);
}

export function daysBetween(aIso: string, bIso: string): number {
  return Math.round((parseISODate(bIso).getTime() - parseISODate(aIso).getTime()) / DAY);
}

export function trimesterOf(weeks: number): Trimester {
  return weeks < 14 ? 1 : weeks < 28 ? 2 : 3;
}

export interface SizeInfo {
  week: number;
  name: string;
  emoji: string;
  lengthLabel: string;
  art: 'seed' | 'sesame' | 'bean' | 'berry' | 'fruit' | 'big';
  hue: string;
}

/** [zhCN, en, zhHK, emoji, zhLength, enLength, art, hue] */
const SIZES: Array<[string, string, string, string, string, string, SizeInfo['art'], string]> = [
  ['小小愿望', 'Little Wish', '小小願望', '✨', '准备中', 'Beginning', 'seed', '#F2B39F'], // 1
  ['小小愿望', 'Morning Dewdrop', '晶瑩露珠', '✨', '准备中', '~0.1 mm', 'seed', '#F2B39F'], // 2
  ['一粒罂粟籽', 'Tiny Seed', '一粒罌粟籽', '🌱', '约 0.1mm', '~0.2 mm', 'seed', '#E8B79B'], // 3
  ['一颗小米粒', 'Poppy Seed', '一粒罌粟籽', '🌾', '约 1mm', '~1 mm', 'seed', '#EBC08E'], // 4
  ['小芝麻', 'Sesame Seed', '小芝麻', '🌰', '约 2mm', '~2 mm', 'sesame', '#F2B39F'], // 5
  ['小扁豆', 'Pomegranate Seed', '紅石榴籽', '🫘', '约 4–6mm', '~5 mm', 'bean', '#D9A27F'], // 6
  ['小蓝莓', 'Blueberry', '小藍莓', '🫐', '约 1cm', '~1.0 cm', 'berry', '#9AA6C9'], // 7
  ['覆盆子', 'Raspberry', '覆盆子', '🍓', '约 1.6cm', '~1.6 cm', 'berry', '#E58A7B'], // 8
  ['红樱桃', 'Red Cherry', '紅車厘子', '🍒', '约 2.3cm', '~2.3 cm', 'berry', '#D96C6C'], // 9
  ['小金桔', 'Sweet Kumquat', '小柑桔', '🍊', '约 3cm', '~3.1 cm', 'fruit', '#F0A35E'], // 10
  ['无花果', 'Ripe Fig', '無花果', '🫒', '约 4cm', '~4.1 cm', 'fruit', '#B88AA0'], // 11
  ['青柠', 'Fresh Lime', '青檸', '🍋', '约 5.4cm', '~5.4 cm', 'fruit', '#A9C77A'], // 12
  ['蜜桃', 'Baby Peach', '小蜜桃', '🍑', '约 7.4cm', '~7.4 cm', 'fruit', '#8DBA7A'], // 13
  ['黄柠檬', 'Sunlit Lemon', '黃檸檬', '🍋', '约 8.7cm', '~8.7 cm', 'fruit', '#F2D16B'], // 14
  ['红苹果', 'Crisp Apple', '脆甜蘋果', '🍎', '约 10cm', '~10 cm', 'fruit', '#E07A6A'], // 15
  ['牛油果', 'Avocado', '牛油果', '🥑', '约 11.6cm', '~11.6 cm', 'fruit', '#8FB073'], // 16
  ['秋月梨', 'Sweet Pear', '秋月梨', '🍐', '约 13cm', '~13 cm', 'fruit', '#D9776A'], // 17
  ['甜彩椒', 'Bell Pepper', '甜彩椒', '🫑', '约 14cm', '~14 cm', 'fruit', '#C98466'], // 18
  ['大芒果', 'Golden Mango', '大芒果', '🥭', '约 15cm', '~15.3 cm', 'fruit', '#F2B05E'], // 19
  ['香甜香蕉', 'Sweet Banana', '香甜香蕉', '🍌', '约 25cm', '~25 cm', 'fruit', '#F2D16B'], // 20
  ['胡萝卜', 'Crisp Carrot', '紅蘿蔔', '🥕', '约 27cm', '~26.7 cm', 'fruit', '#F0965E'], // 21
  ['小木瓜', 'Ripe Papaya', '小木瓜', '🍈', '约 28cm', '~27.8 cm', 'fruit', '#F2B05E'], // 22
  ['红心西柚', 'Ruby Grapefruit', '紅心西柚', '🍊', '约 29cm', '~29 cm', 'fruit', '#F2C46B'], // 23
  ['甜玉米棒', 'Sweet Corn', '金黃甜粟米', '🌽', '约 30cm', '~30 cm', 'fruit', '#F2D16B'], // 24
  ['花椰菜', 'Cauliflower', '椰菜花', '🥦', '约 34cm', '~34.6 cm', 'fruit', '#8DBA7A'], // 25
  ['生菜球', 'Crisp Lettuce', '西生菜', '🥬', '约 35cm', '~35.6 cm', 'fruit', '#9CC48A'], // 26
  ['紫甘蓝', 'Red Cabbage', '紫椰菜', '🥬', '约 36cm', '~36.6 cm', 'big', '#A7C98F'], // 27
  ['大茄子', 'Eggplant', '大茄子', '🍆', '约 37cm', '~37.6 cm', 'big', '#9B7FB0'], // 28
  ['奶油南瓜', 'Honey Pumpkin', '奶油小南瓜', '🎃', '约 38cm', '~38.6 cm', 'big', '#F0A35E'], // 29
  ['大圆包菜', 'Garden Cabbage', '大圓椰菜', '🥬', '约 39cm', '~40 cm', 'big', '#9CC48A'], // 30
  ['大青椰', 'Young Coconut', '大青椰', '🥥', '约 41cm', '~41 cm', 'big', '#B89A7A'], // 31
  ['哈密瓜', 'Cantaloupe', '哈密瓜', '🍈', '约 42cm', '~42.4 cm', 'big', '#E9C98A'], // 32
  ['金黄菠萝', 'Golden Pineapple', '金黃菠蘿', '🍍', '约 43cm', '~43.7 cm', 'big', '#F2C46B'], // 33
  ['网纹甜瓜', 'Honeydew Melon', '網紋甜瓜', '🍈', '约 45cm', '~45 cm', 'big', '#8DBA7A'], // 34
  ['蜜露瓜', 'Dewy Melon', '蜜露甜瓜', '🍈', '约 46cm', '~46 cm', 'big', '#E9C98A'], // 35
  ['大木瓜', 'Large Papaya', '清爽大木瓜', '🥭', '约 47cm', '~47.4 cm', 'big', '#F2B05E'], // 36
  ['小冬瓜', 'Winter Melon', '清香小冬瓜', '🥒', '约 48cm', '~48.6 cm', 'big', '#8DBA7A'], // 37
  ['圆润冬瓜', 'Plump Squash', '圓潤小冬瓜', '🎃', '约 49cm', '~49.8 cm', 'big', '#F0A35E'], // 38
  ['小西瓜', 'Baby Watermelon', '飽滿小西瓜', '🍉', '约 50cm', '~50.7 cm', 'big', '#7FAE7A'], // 39
  ['大西瓜', 'Sweet Watermelon', '甜蜜大西瓜', '🍉', '约 51cm', '~51.2 cm', 'big', '#7FAE7A'], // 40
];

export function sizeForWeek(week: number, locale: Locale = 'zh-CN'): SizeInfo {
  const w = Math.min(40, Math.max(1, week || 1));
  const s = SIZES[w - 1]!;
  const name = locale === 'en' ? s[1] : locale === 'zh-HK' ? s[2] : s[0];
  const lengthLabel =
    locale === 'en' ? s[5] : locale === 'zh-HK' ? s[4].replace('约', '約').replace('准备中', '準備中') : s[4];
  return { week: w, name, emoji: s[3], lengthLabel, art: s[6], hue: s[7] };
}

export function formatBabyLength(locale: Locale, mm: number | undefined, fallbackLabel: string): string {
  if (!mm || mm <= 0) return fallbackLabel;
  if (locale === 'en') {
    return mm >= 10 ? `~${(mm / 10).toFixed(1)} cm` : `~${mm} mm`;
  }
  const approx = locale === 'zh-HK' ? '約' : '约';
  return mm >= 10 ? `${approx} ${(mm / 10).toFixed(1)}cm` : `${approx} ${mm}mm`;
}

/** Minimal offline week guide so the home screen is never empty (server guide wins when present). */
export function fallbackGuide(week: number): GestationWeekGuide {
  const s = sizeForWeek(week);
  const t = trimesterOf(week);
  const isW5 = week === 5;
  return {
    week,
    trimester: t,
    babySizeComparison: s.name,
    babySizeEmoji: s.emoji,
    babyLengthMm: isW5 ? 2 : 0,
    babyWeightG: 0,
    fetalDevelopmentMd: isW5
      ? '胚胎像一颗**约 2mm 的小芝麻**，正处于**神经管闭合**的关键窗口，原始心管开始形成，未来的大脑与脊髓正在悄悄搭建。'
      : `宝宝现在大约像${s.name}（${s.lengthLabel}），每一天都在稳稳长大。`,
    momBodyChangesMd: isW5
      ? '可能出现乳房胀痛、容易疲倦、尿频或轻微下腹牵拉感，这些都是孕激素升高带来的正常变化。'
      : '身体在温柔地适应新生命，累了就休息，不必和任何人比较。',
    reassuranceTipMd: isW5
      ? '孕 5 周超声常常**只看到孕囊或卵黄囊**，胎芽胎心大多在 **孕 6–8 周**才出现，这是完全正常的节奏。请不要对照网帖比拼 HCG 数值；若没有阴道鲜红出血或单侧剧烈腹痛，按时吃叶酸、早睡休息就是最好的安胎。'
      : '每个宝宝都有自己的节奏，产检医生会帮你们一起把关。',
    dadActionTipMd: isW5
      ? '孕早期宝宝靠卵黄囊供能，**千万别熬浓腻鸡汤猪蹄汤**；备好床头苏打饼干、鲜切柠檬，承包倒垃圾和厨房油烟，帮老婆每天提醒叶酸。孕 6–7 周见胎心后记得一起抢约心仪医院建档。'
      : '多一点陪伴和倾听，记得一起看看本周产检与家务分工。',
    focusNutrients: t === 1 ? ['叶酸 400–800μg', '维生素 B6', '碘'] : t === 2 ? ['铁', '钙', 'DHA', '优质蛋白'] : ['铁', '钙', 'DHA', '膳食纤维'],
  };
}

/** Computes W+D locally from EDD so the badge ticks over at midnight even when offline. */
export function computeGestation(profile: Pick<PregnancyProfile, 'eddDate' | 'lmpDate'> | null, guide?: GestationWeekGuide | null): CurrentGestation {
  const today = todayISO();
  let edd = profile?.eddDate;
  if (!edd && profile?.lmpDate) edd = addDays(profile.lmpDate, 280);
  if (!edd) edd = addDays(today, 245); // default: W5+0
  const daysUntilEdd = daysBetween(today, edd);
  const totalDays = Math.max(0, 280 - daysUntilEdd);
  const weeks = Math.floor(totalDays / 7);
  const days = totalDays % 7;
  const trimester = trimesterOf(weeks);
  const weekGuide = guide && guide.week === weeks ? guide : fallbackGuide(weeks);
  return {
    weeks,
    days,
    totalDays,
    daysUntilEdd,
    progressPercent: Math.min(100, Math.round((totalDays / 280) * 1000) / 10),
    trimester,
    weekGuide,
  };
}

export function trimesterLabel(t: Trimester, locale: Locale = 'zh-CN') {
  if (locale === 'en') return t === 1 ? '1st Trimester' : t === 2 ? '2nd Trimester' : '3rd Trimester';
  return t === 1 ? '孕早期' : t === 2 ? '孕中期' : '孕晚期';
}

export function greeting(name = '老婆', locale: Locale = 'zh-CN'): string {
  const h = new Date().getHours();
  if (locale === 'en') {
    const who = !name || name === '老婆' ? 'Mama' : name;
    if (h < 5) return `Late night, ${who} — take it gently`;
    if (h < 9) return `Good morning, ${who} ☀️`;
    if (h < 12) return `Bright morning, ${who}`;
    if (h < 14) return `Good noon, ${who} — rest a little`;
    if (h < 18) return `Good afternoon, ${who}`;
    if (h < 21.5) return `Good evening, ${who} 🌙`;
    return `Time to wind down, ${who} 🌙`;
  }
  if (locale === 'zh-HK') {
    const who = name || '老婆';
    if (h < 5) return `夜深喇，${who}，慢慢嚟`;
    if (h < 9) return `早晨，${who} ☀️`;
    if (h < 12) return `上晝好，${who}`;
    if (h < 14) return `午安，${who}，記得唞一唞`;
    if (h < 18) return `下晝好，${who}`;
    if (h < 21.5) return `晚安，${who} 🌙`;
    return `夠鐘休息喇，${who} 🌙`;
  }
  if (h < 5) return `夜深了，${name}，慢慢来`;
  if (h < 9) return `早安，${name} ☀️`;
  if (h < 12) return `上午好，${name}`;
  if (h < 14) return `午安，${name}，记得歇一歇`;
  if (h < 18) return `下午好，${name}`;
  if (h < 21.5) return `晚上好，${name} 🌙`;
  return `该休息啦，${name} 🌙`;
}
