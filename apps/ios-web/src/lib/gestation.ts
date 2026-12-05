import type { CurrentGestation, GestationWeekGuide, PregnancyProfile, Trimester } from '@mombench/shared-contract';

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

/** Week → gentle size metaphors (Chinese household foods), used by the hero illustration. */
const SIZES: Array<[string, string, string, SizeInfo['art'], string]> = [
  ['小小愿望', '✨', '准备中', 'seed', '#F2B39F'], // 1
  ['小小愿望', '✨', '准备中', 'seed', '#F2B39F'], // 2
  ['一粒罂粟籽', '🌱', '约 0.1mm', 'seed', '#E8B79B'], // 3
  ['一颗小米粒', '🌾', '约 1mm', 'seed', '#EBC08E'], // 4
  ['小芝麻', '🌰', '约 2mm', 'sesame', '#F2B39F'], // 5
  ['小扁豆', '🫘', '约 4–6mm', 'bean', '#D9A27F'], // 6
  ['小蓝莓', '🫐', '约 1cm', 'berry', '#9AA6C9'], // 7
  ['覆盆子', '🍓', '约 1.6cm', 'berry', '#E58A7B'], // 8
  ['樱桃', '🍒', '约 2.3cm', 'berry', '#D96C6C'], // 9
  ['金桔', '🍊', '约 3cm', 'fruit', '#F0A35E'], // 10
  ['无花果', '🫒', '约 4cm', 'fruit', '#B88AA0'], // 11
  ['青柠', '🍋', '约 5.4cm', 'fruit', '#A9C77A'], // 12
  ['豌豆荚', '🫛', '约 7.4cm', 'fruit', '#8DBA7A'], // 13
  ['柠檬', '🍋', '约 8.7cm', 'fruit', '#F2D16B'], // 14
  ['苹果', '🍎', '约 10cm', 'fruit', '#E07A6A'], // 15
  ['牛油果', '🥑', '约 11.6cm', 'fruit', '#8FB073'], // 16
  ['石榴', '🍑', '约 13cm', 'fruit', '#D9776A'], // 17
  ['红薯', '🍠', '约 14cm', 'fruit', '#C98466'], // 18
  ['芒果', '🥭', '约 15cm', 'fruit', '#F2B05E'], // 19
  ['香蕉', '🍌', '约 25cm（头臀→头脚）', 'fruit', '#F2D16B'], // 20
  ['胡萝卜', '🥕', '约 27cm', 'fruit', '#F0965E'], // 21
  ['木瓜', '🍈', '约 28cm', 'fruit', '#F2B05E'], // 22
  ['大柚子', '🍊', '约 29cm', 'fruit', '#F2C46B'], // 23
  ['玉米棒', '🌽', '约 30cm', 'fruit', '#F2D16B'], // 24
  ['花椰菜', '🥦', '约 34cm', 'fruit', '#8DBA7A'], // 25
  ['生菜', '🥬', '约 35cm', 'fruit', '#9CC48A'], // 26
  ['大白菜', '🥬', '约 36cm', 'big', '#A7C98F'], // 27
  ['茄子', '🍆', '约 37cm', 'big', '#9B7FB0'], // 28
  ['小南瓜', '🎃', '约 38cm', 'big', '#F0A35E'], // 29
  ['大卷心菜', '🥬', '约 39cm', 'big', '#9CC48A'], // 30
  ['椰子', '🥥', '约 41cm', 'big', '#B89A7A'], // 31
  ['哈密瓜', '🍈', '约 42cm', 'big', '#E9C98A'], // 32
  ['菠萝', '🍍', '约 43cm', 'big', '#F2C46B'], // 33
  ['小西瓜', '🍉', '约 45cm', 'big', '#8DBA7A'], // 34
  ['蜜瓜', '🍈', '约 46cm', 'big', '#E9C98A'], // 35
  ['长木瓜', '🥭', '约 47cm', 'big', '#F2B05E'], // 36
  ['冬瓜', '🥒', '约 48cm', 'big', '#8DBA7A'], // 37
  ['南瓜', '🎃', '约 49cm', 'big', '#F0A35E'], // 38
  ['西瓜', '🍉', '约 50cm', 'big', '#7FAE7A'], // 39
  ['大西瓜', '🍉', '约 51cm', 'big', '#7FAE7A'], // 40
];

export function sizeForWeek(week: number): SizeInfo {
  const w = Math.min(40, Math.max(1, week || 1));
  const s = SIZES[w - 1]!;
  return { week: w, name: s[0], emoji: s[1], lengthLabel: s[2], art: s[3], hue: s[4] };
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

export function trimesterLabel(t: Trimester) {
  return t === 1 ? '孕早期' : t === 2 ? '孕中期' : '孕晚期';
}

export function greeting(name = '老婆'): string {
  const h = new Date().getHours();
  if (h < 5) return `夜深了，${name}，慢慢来`;
  if (h < 9) return `早安，${name} ☀️`;
  if (h < 12) return `上午好，${name}`;
  if (h < 14) return `午安，${name}，记得歇一歇`;
  if (h < 18) return `下午好，${name}`;
  if (h < 21.5) return `晚上好，${name} 🌙`;
  return `该休息啦，${name} 🌙`;
}
