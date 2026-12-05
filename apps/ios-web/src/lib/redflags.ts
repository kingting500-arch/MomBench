import type { RedFlagAlert } from '@mombench/shared-contract';

/**
 * Client-side deterministic obstetric red-flag interceptor (< 1ms).
 * Mirrors the server guardrail so the urgent card appears instantly, even offline.
 * It never "diagnoses" — it only short-circuits to clear, calm action steps.
 */
interface Rule {
  code: string;
  category: NonNullable<RedFlagAlert['category']>;
  test: (t: string, w: number) => boolean;
  build: (w: number) => Omit<RedFlagAlert, 'triggered' | 'code' | 'category'>;
}

const has = (t: string, ...words: (string | RegExp)[]) => words.some((w) => (typeof w === 'string' ? t.includes(w) : w.test(t)));
const negated = (t: string, word: string) => new RegExp(`(没有|没|无|未|不)(出现)?${word}`).test(t);

const RULES: Rule[] = [
  {
    code: 'ECTOPIC_UNILATERAL_PAIN',
    category: 'ectopic_pregnancy_risk',
    test: (t, w) =>
      w <= 12 &&
      has(t, /(一侧|单侧|左侧|右侧|左下腹|右下腹|半边).{0,8}(剧痛|疼得厉害|撕裂|绞痛|刀割|很痛|特别痛|痛得)/, /(剧烈|撕裂样).{0,4}(一侧|单侧|左下腹|右下腹)/, '肛门坠胀', '肩膀痛伴腹痛'),
    build: (w) => ({
      severity: 'urgent_er',
      title: `孕 ${w} 周出现单侧剧烈腹痛，请立即排查宫外孕`,
      summaryMd: '孕 5–8 周的单侧剧烈下腹痛（可伴肛门坠胀、头晕、肩部放射痛）需要尽快由医生通过 B 超与 HCG 排除异位妊娠。这不是吓你，只是需要当天就近确认。',
      immediateActions: [
        '立刻停止活动，平躺或侧卧休息，不要独自开车',
        '立即前往最近医院妇产科急诊（或拨打 120），说明「怀孕约 ' + w + ' 周，单侧剧烈腹痛」',
        '带上身份证、医保卡和之前的 HCG / B 超单',
        '去医院前暂时不要进食饮水（可能需要检查或处理）',
      ],
      doNotActions: ['不要强忍观察到第二天', '不要自行服用止痛药掩盖症状'],
      notifyPartnerSuggested: true,
    }),
  },
  {
    code: 'VAGINAL_BLEEDING',
    category: 'vaginal_bleeding',
    test: (t) =>
      !negated(t, '出血') &&
      !negated(t, '流血') &&
      has(t, '阴道出血', '下面出血', '流血', '出血', '鲜红', '见红量多', '血块', '大出血', /出了?好多血/),
    build: (w) => ({
      severity: w <= 12 ? 'same_day_obstetrics' : 'urgent_er',
      title: '出现阴道出血，请尽快就医确认',
      summaryMd:
        w <= 12
          ? '孕早期少量褐色分泌物不一定有问题，但**鲜红出血、量增多或伴腹痛**需要当天由医生评估（排查先兆流产 / 宫外孕）。'
          : '孕中晚期出血需要立即评估胎盘情况，请尽快前往产科急诊。',
      immediateActions: [
        '先坐下或平躺休息，记下出血开始时间、颜色和大致量（用护垫观察）',
        w <= 12 ? '当天前往医院妇产科 / 急诊；若出血量≥月经量或伴剧烈腹痛、头晕，立即拨打 120' : '立即前往建档医院产科急诊，量多时拨打 120',
        '保留沾血护垫或拍照给医生参考',
        '带上身份证、医保卡与产检资料',
      ],
      doNotActions: ['不要阴道冲洗或使用卫生棉条', '不要自行服用止血或保胎偏方'],
      notifyPartnerSuggested: true,
    }),
  },
  {
    code: 'PROM_FLUID_LEAK',
    category: 'prom_fluid_leak',
    test: (t) => has(t, '破水', '羊水', /流出.{0,6}(水|液体)/, '控制不住地流水', '漏水', '湿了一片'),
    build: () => ({
      severity: 'urgent_er',
      title: '疑似破水（胎膜早破），请立即平躺就医',
      summaryMd: '不受控制的温热液体流出可能是胎膜破裂，需要尽快到医院确认，防止脐带脱垂与感染。',
      immediateActions: [
        '立即平躺，用枕头垫高臀部',
        '垫上干净护垫，留意液体颜色（清亮 / 发绿 / 带血）',
        '马上联系老公和医院，平躺转运前往产科急诊（必要时拨打 120）',
        '带上三袋待产包',
      ],
      doNotActions: ['不要站立走动或洗澡', '不要自行开车'],
      notifyPartnerSuggested: true,
    }),
  },
  {
    code: 'PREECLAMPSIA_SIGNS',
    category: 'preeclampsia_warning',
    test: (t) =>
      has(t, /(剧烈|严重|持续).{0,4}头痛/, '视物模糊', '眼前发黑', '眼前闪光', '看东西模糊', '右上腹痛', /(脸|面部|手|脚).{0,4}(突然|突发).{0,4}肿/) ||
      bpHigh(t),
    build: () => ({
      severity: 'urgent_er',
      title: '出现子痫前期相关信号，请尽快复测血压并就医',
      summaryMd: '血压≥140/90 mmHg，或持续头痛、视物模糊、右上腹痛、突发面部手足明显水肿，需要当天由产科评估。',
      immediateActions: [
        '安静坐 5 分钟后复测血压并记录',
        '若血压仍≥140/90 或症状持续，立即前往产科急诊',
        '头痛剧烈、视物模糊或抽搐征兆时，直接拨打 120',
      ],
      doNotActions: ['不要自行服用降压药或止痛药'],
      notifyPartnerSuggested: true,
    }),
  },
  {
    code: 'HIGH_FEVER',
    category: 'high_fever_or_hyperemesis',
    test: (t) => feverHigh(t) || has(t, /(吐|呕).{0,6}(喝不进|吃不进|一整天|24小时|一天)/, '喝水都吐', '尿很少', '尿是深色'),
    build: () => ({
      severity: 'same_day_obstetrics',
      title: '高热或严重呕吐无法进水，请当天就医',
      summaryMd: '体温≥38.5°C 或 24 小时几乎无法进食进水，可能导致脱水 / 酮症，需要医生评估补液与用药。',
      immediateActions: ['少量多次小口喝温水或口服补液', '温水擦浴物理降温，穿着透气', '当天前往医院产科或急诊，说明孕周与症状'],
      doNotActions: ['不要自行服用含布洛芬的退烧药（对乙酰氨基酚需遵医嘱）'],
      notifyPartnerSuggested: true,
    }),
  },
  {
    code: 'REDUCED_FETAL_MOVEMENT',
    category: 'reduced_fetal_movement',
    test: (t, w) => w >= 24 && has(t, '胎动少', '胎动减少', '胎动明显少', '不怎么动', '没有胎动', '胎动消失', '感觉不到胎动', '没感觉到动'),
    build: () => ({
      severity: 'urgent_er',
      title: '胎动明显减少，请尽快去医院做胎心监护',
      summaryMd: '孕 28 周后 2 小时有效胎动少于 10 次，或较平日骤减一半以上，需要及时做胎心监护确认宝宝状态。',
      immediateActions: ['左侧卧，安静专注数胎动 1 小时', '若仍明显减少，立即前往产科急诊做胎心监护（NST）', '无需等到第二天产检'],
      doNotActions: ['不要用拍打肚子的方式“叫醒”宝宝后就放心'],
      notifyPartnerSuggested: true,
    }),
  },
  {
    code: 'SEVERE_ABDOMINAL_PAIN',
    category: 'preterm_or_severe_pain',
    test: (t, w) =>
      has(t, '板状腹', /肚子.{0,4}(硬得像|一直硬)/, /(持续|剧烈|很严重的?).{0,4}(腹痛|肚子痛|肚子疼)/) ||
      (w >= 20 && w < 37 && has(t, '规律宫缩', /每.{0,4}分钟.{0,4}(发紧|宫缩)/)),
    build: (w) => ({
      severity: 'urgent_er',
      title: w < 37 && w >= 20 ? '未足月出现规律宫缩 / 持续腹痛，请尽快就医' : '持续剧烈腹痛，请尽快就医',
      summaryMd: '持续不缓解的剧烈腹痛、肚子发硬不放松，或 37 周前每小时≥4 次规律发紧，需要产科当面评估。',
      immediateActions: ['停止活动，左侧卧休息并记录疼痛 / 发紧时间', '尽快前往建档医院产科急诊', '剧痛伴出血、头晕时直接拨打 120'],
      notifyPartnerSuggested: true,
    }),
  },
];

function bpHigh(t: string): boolean {
  const m = t.match(/(\d{2,3})\s*[/／]\s*(\d{2,3})/);
  if (!m) return false;
  const s = Number(m[1]);
  const d = Number(m[2]);
  return (s >= 140 && s < 260) || (d >= 90 && d < 180);
}

function feverHigh(t: string): boolean {
  const m = t.match(/(3[89]|4[0-2])(\.\d)?\s*(度|°|℃)/);
  if (m) return parseFloat(m[1]! + (m[2] ?? '')) >= 38.5;
  return has(t, '高烧', '高热');
}

export function checkRedFlagsLocal(text: string, gestationWeek: number): RedFlagAlert | null {
  const t = (text || '').replace(/\s+/g, '');
  if (!t) return null;
  for (const r of RULES) {
    if (r.test(t, gestationWeek)) {
      return { triggered: true, code: r.code, category: r.category, ...r.build(gestationWeek) };
    }
  }
  return null;
}

export function checkVitalsLocal(v: { bpSystolic?: number | null; bpDiastolic?: number | null; bodyTempC?: number | null }, w: number): RedFlagAlert | null {
  if ((v.bpSystolic ?? 0) >= 140 || (v.bpDiastolic ?? 0) >= 90) {
    return checkRedFlagsLocal(`${v.bpSystolic ?? 0}/${v.bpDiastolic ?? 0}`, w);
  }
  if ((v.bodyTempC ?? 0) >= 38.5) return checkRedFlagsLocal(`${v.bodyTempC}度`, w);
  return null;
}

/** Quick tappable symptom chips for the capture sheet. */
export const SYMPTOM_CHIPS: Array<{ label: string; text: string; danger?: boolean }> = [
  { label: '🩸 阴道出血', text: '阴道出血，颜色鲜红', danger: true },
  { label: '⚡ 单侧下腹剧痛', text: '一侧下腹剧痛', danger: true },
  { label: '💧 不受控流水', text: '下面控制不住地流水，怀疑破水', danger: true },
  { label: '🤕 剧烈头痛/视物模糊', text: '剧烈头痛，视物模糊', danger: true },
  { label: '🌡️ 发烧≥38.5°C', text: '发烧 38.6度', danger: true },
  { label: '👣 胎动明显减少', text: '胎动明显减少', danger: true },
  { label: '🤢 有点恶心', text: '今天有点恶心反胃' },
  { label: '😴 特别困', text: '今天特别困，想睡觉' },
  { label: '🌷 心情不错', text: '今天心情不错' },
];
