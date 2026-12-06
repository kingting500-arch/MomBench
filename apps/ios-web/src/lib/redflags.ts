import type { RedFlagAlert } from '@mombench/shared-contract';
import { pick, type Locale } from '../i18n';

function activeLocale(locale?: Locale): Locale {
  if (locale) return locale;
  if (typeof document !== 'undefined') {
    const l = document.documentElement.lang;
    if (l === 'en' || l.startsWith('en-')) return 'en';
    if (l === 'zh-HK') return 'zh-HK';
  }
  return 'zh-CN';
}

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

export function checkRedFlagsLocal(text: string, gestationWeek: number, locale?: Locale): RedFlagAlert | null {
  const t = (text || '').replace(/\s+/g, '');
  const low = (text || '').toLowerCase();
  if (!t) return null;
  const loc = activeLocale(locale);
  for (const r of RULES) {
    if (r.test(t, gestationWeek)) {
      const built = r.build(gestationWeek);
      if (loc === 'zh-CN') return { triggered: true, code: r.code, category: r.category, ...built };
      return localizeAlert(r.code, r.category, gestationWeek, built, loc);
    }
  }
  if (/vaginal\s*bleed|heavy\s*bleed|bright\s*red\s*blood|見紅|流血|出血/i.test(low)) {
    const built = RULES[1]!.build(gestationWeek);
    return localizeAlert('VAGINAL_BLEEDING', 'vaginal_bleeding', gestationWeek, built, loc);
  }
  if (/water\s*broke|fluid\s*leak|amniotic|穿水|破水/i.test(low)) {
    const built = RULES[2]!.build(gestationWeek);
    return localizeAlert('PROM_FLUID_LEAK', 'prom_fluid_leak', gestationWeek, built, loc);
  }
  if (/severe\s*headache|blurred\s*vision|preeclampsia|劇烈頭痛|視物模糊/i.test(low)) {
    const built = RULES[3]!.build(gestationWeek);
    return localizeAlert('PREECLAMPSIA_SIGNS', 'preeclampsia_warning', gestationWeek, built, loc);
  }
  if (/high\s*fever|38\.[5-9]|39\.\d|發高燒|高燒/i.test(low)) {
    const built = RULES[4]!.build(gestationWeek);
    return localizeAlert('HIGH_FEVER', 'high_fever_or_hyperemesis', gestationWeek, built, loc);
  }
  if (gestationWeek >= 24 && /reduced\s*kick|fewer\s*kick|no\s*fetal\s*movement|胎動明顯減少|冇胎動/i.test(low)) {
    const built = RULES[5]!.build(gestationWeek);
    return localizeAlert('REDUCED_FETAL_MOVEMENT', 'reduced_fetal_movement', gestationWeek, built, loc);
  }
  if (gestationWeek <= 12 && /one[- ]?sided.*pain|sharp.*side.*pain|ectopic|單側.*劇痛/i.test(low)) {
    const built = RULES[0]!.build(gestationWeek);
    return localizeAlert('ECTOPIC_UNILATERAL_PAIN', 'ectopic_pregnancy_risk', gestationWeek, built, loc);
  }
  return null;
}

function localizeAlert(
  code: string,
  category: NonNullable<RedFlagAlert['category']>,
  w: number,
  zh: Omit<RedFlagAlert, 'triggered' | 'code' | 'category'>,
  loc: Locale,
): RedFlagAlert {
  if (loc === 'zh-CN') return { triggered: true, code, category, ...zh };
  const map: Record<string, { en: [string, string, string[]]; hk: [string, string, string[]] }> = {
    ECTOPIC_UNILATERAL_PAIN: {
      en: [
        `Week ${w} sharp one-sided pelvic pain — rule out ectopic pregnancy urgently`,
        'Severe unilateral lower abdominal pain in early pregnancy needs same-day ultrasound & HCG evaluation.',
        ['Stop activity, lie down calmly, do not drive yourself', 'Go to the nearest OB emergency department right away', 'Bring ID, insurance card, and prior lab/ultrasound slips'],
      ],
      hk: [
        `孕 ${w} 週出現單側劇烈腹痛，請即刻求醫排查宮外孕`,
        '懷孕早期單側下腹劇痛（或伴頭暈、肩痛）需要當日照超聲波同驗血排除宮外孕。',
        ['即刻停低活動平躺休息，切勿自己揸車', '立即前往最近醫院急症室或產科（必要時打 999）', '帶齊身份證及過往產檢／超聲波單'],
      ],
    },
    VAGINAL_BLEEDING: {
      en: [
        'Vaginal bleeding detected — seek prompt OB evaluation',
        'Bright red bleeding, clots, or bleeding with cramping needs same-day medical assessment.',
        ['Rest calmly and note the start time, color, and pad flow', 'Contact your OB or go to maternity ER today', 'Bring ID and prenatal records'],
      ],
      hk: [
        '出現陰道出血／見紅，請盡快求醫確認',
        '鮮紅出血、量增多或伴隨腹痛需要當日由產科醫生評估。',
        ['先坐低或平躺休息，記低出血時間、顏色同份量', '當日前往醫院產科或急症室；若量多或劇痛即打 999', '帶齊身份證同產檢資料'],
      ],
    },
    PROM_FLUID_LEAK: {
      en: [
        'Possible water breaking (PROM) — lie flat and head to OB ER',
        'Uncontrolled warm fluid leakage may indicate ruptured membranes and needs immediate hospital confirmation.',
        ['Lie flat immediately and elevate your hips with a pillow', 'Place a clean pad and note fluid color (clear / green / bloody)', 'Notify your partner and head to maternity ER lying down'],
      ],
      hk: [
        '疑似穿水（胎膜早破），請即刻平躺求醫',
        '不受控嘅溫熱液體流出可能係穿水，需盡快到醫院確認以防臍帶脫垂及感染。',
        ['即刻平躺，用枕頭墊高臀部', '墊上乾淨護墊並留意液體顏色', '即刻聯絡老公同醫院，平躺前往產科急症室'],
      ],
    },
    PREECLAMPSIA_SIGNS: {
      en: [
        'Possible preeclampsia warning signs — check blood pressure & seek care',
        'BP ≥140/90 mmHg or severe headache, blurred vision, upper-right belly pain, or sudden swelling needs prompt OB care.',
        ['Sit quietly for 5 minutes and recheck blood pressure', 'If BP stays ≥140/90 or symptoms persist, head to OB ER today'],
      ],
      hk: [
        '出現妊娠毒血症相關訊號，請盡快複測血壓並求醫',
        '血壓 ≥140/90 mmHg 或持續劇烈頭痛、視物模糊、右上腹痛或突發水腫，需當日由產科評估。',
        ['靜坐 5 分鐘後複測血壓並記錄', '若血壓仍高或症狀持續，即刻前往產科急症室'],
      ],
    },
    HIGH_FEVER: {
      en: [
        'High fever (≥38.5°C) or severe vomiting — seek same-day OB care',
        'High fever or inability to keep fluids down for 24h risks dehydration and needs medical care.',
        ['Take small sips of warm water or oral rehydration solution', 'Use lukewarm sponge cooling and visit OB/ER today'],
      ],
      hk: [
        '高燒（≥38.5°C）或嚴重嘔吐飲唔到水，請當日求醫',
        '體溫 ≥38.5°C 或 24 小時無法進食飲水可能導致脫水，需由醫生評估補液同用藥。',
        ['少量多次小口飲暖水或補液鹽', '溫水抹身物理降溫，當日前往產科或急症室'],
      ],
    },
    REDUCED_FETAL_MOVEMENT: {
      en: [
        'Noticeably reduced fetal movement — go for fetal monitoring (NST)',
        'Fewer than 10 kicks in 2 hours after week 28 or a sharp drop from usual pattern needs prompt NST monitoring.',
        ['Lie on your left side and count kicks calmly for 1 hour', 'If movement remains low, go straight to maternity triage for NST'],
      ],
      hk: [
        '胎動明顯減少，請盡快去醫院做胎心監護',
        '孕 28 週後 2 小時有效胎動少於 10 次，或較平日驟減，需盡快做胎心監護確認 BB 狀況。',
        ['左側躺靜心數胎動 1 小時', '若仍然明顯偏少，即刻前往產科急症室做胎心監護（NST）'],
      ],
    },
    SEVERE_ABDOMINAL_PAIN: {
      en: [
        'Persistent severe abdominal pain or preterm contractions — seek OB care',
        'Unrelenting abdominal pain, rigid belly, or regular contractions before 37 weeks need in-person OB evaluation.',
        ['Stop activity, lie on your left side, and time any tightenings', 'Go promptly to your maternity hospital ER'],
      ],
      hk: [
        '持續劇烈腹痛或未足月規律宮縮，請盡快求醫',
        '持續唔緩解嘅劇痛、肚皮發硬唔放鬆，或 37 週前規律宮縮，需產科當面評估。',
        ['停低活動左側臥休息並記錄宮縮時間', '盡快前往產檢醫院產科急症室'],
      ],
    },
  };
  const entry = map[code];
  if (!entry) return { triggered: true, code, category, ...zh };
  const picked = loc === 'en' ? entry.en : entry.hk;
  return {
    triggered: true,
    code,
    category,
    severity: zh.severity,
    title: picked[0],
    summaryMd: picked[1],
    immediateActions: picked[2],
    notifyPartnerSuggested: zh.notifyPartnerSuggested,
  };
}

export function checkVitalsLocal(v: { bpSystolic?: number | null; bpDiastolic?: number | null; bodyTempC?: number | null }, w: number, locale?: Locale): RedFlagAlert | null {
  if ((v.bpSystolic ?? 0) >= 140 || (v.bpDiastolic ?? 0) >= 90) {
    return checkRedFlagsLocal(`${v.bpSystolic ?? 0}/${v.bpDiastolic ?? 0}`, w, locale);
  }
  if ((v.bodyTempC ?? 0) >= 38.5) return checkRedFlagsLocal(`${v.bodyTempC}度`, w, locale);
  return null;
}

/** Quick tappable symptom chips for the capture sheet (trilingual). */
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

export function getSymptomChips(locale: Locale): Array<{ label: string; text: string; danger?: boolean }> {
  return [
    {
      label: pick(locale, '🩸 阴道出血', '🩸 Vaginal Bleeding', '🩸 陰道出血 / 見紅'),
      text: pick(locale, '阴道出血，颜色鲜红', 'Bright red vaginal bleeding', '陰道出血，顏色鮮紅'),
      danger: true,
    },
    {
      label: pick(locale, '⚡ 单侧下腹剧痛', '⚡ One-Sided Sharp Pain', '⚡ 單側下腹劇痛'),
      text: pick(locale, '一侧下腹剧痛', 'Sharp one-sided lower abdominal pain', '單側下腹劇痛'),
      danger: true,
    },
    {
      label: pick(locale, '💧 不受控流水', '💧 Fluid Leak / Water Broke', '💧 不受控流水 / 穿水'),
      text: pick(locale, '下面控制不住地流水，怀疑破水', 'Uncontrolled fluid leakage, possible water breaking', '下面控制唔住咁流水，懷疑穿水'),
      danger: true,
    },
    {
      label: pick(locale, '🤕 剧烈头痛/视物模糊', '🤕 Severe Headache / Blur', '🤕 劇烈頭痛 / 視物模糊'),
      text: pick(locale, '剧烈头痛，视物模糊', 'Severe headache with blurred vision', '劇烈頭痛，視物模糊'),
      danger: true,
    },
    {
      label: pick(locale, '🌡️ 发烧≥38.5°C', '🌡️ Fever ≥38.5°C', '🌡️ 發燒 ≥38.5°C'),
      text: pick(locale, '发烧 38.6度', 'High fever 38.6°C', '發高燒 38.6 度'),
      danger: true,
    },
    {
      label: pick(locale, '👣 胎动明显减少', '👣 Reduced Kicks', '👣 胎動明顯減少'),
      text: pick(locale, '胎动明显减少', 'Noticeably fewer fetal kicks today', '今日胎動明顯減少'),
      danger: true,
    },
    {
      label: pick(locale, '🤢 有点恶心', '🤢 Mild Nausea', '🤢 有少少反胃'),
      text: pick(locale, '今天有点恶心反胃', 'Feeling mild nausea today', '今日有少少作嘔反胃'),
    },
    {
      label: pick(locale, '😴 特别困', '😴 Very Sleepy', '😴 好眼瞓'),
      text: pick(locale, '今天特别困，想睡觉', 'Feeling extra fatigued and sleepy today', '今日好攰好眼瞓'),
    },
    {
      label: pick(locale, '🌷 心情不错', '🌷 Feeling Good', '🌷 心情唔錯'),
      text: pick(locale, '今天心情不错', 'Feeling calm and good today', '今日心情唔錯'),
    },
  ];
}
