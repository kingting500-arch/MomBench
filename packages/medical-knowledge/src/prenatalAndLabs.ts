import type {
  BmiCategory,
  EvidenceArticle,
  ExtractedLabMetric,
  GeneratedRecipe,
  HospitalBagGroup,
  HospitalBagItem,
  LabMetricFlag,
  MedicalDirective,
  PrenatalMilestone,
  RedFlagAlert,
  Trimester,
  WeightGainGuidance,
} from '@mombench/shared-contract';
import { formatDateYmd, getTrimesterForWeek } from './gestationGuide.ts';
import { PUBMED_EVIDENCE_LIBRARY } from './pubmedLibrary.ts';

// ============================================================================
// 1. Full 40-Week Chinese Standard Prenatal Checkup Milestones
// ============================================================================

export const STANDARD_PRENATAL_MILESTONES: PrenatalMilestone[] = [
  {
    id: 'ms-w06-early-ultrasound',
    gestationalWeekMin: 6,
    gestationalWeekMax: 8,
    gestationalWindowLabel: 'W6–8',
    title: 'W6–8 早孕超声确认宫内孕与胎心胎芽',
    purposeSummary:
      '确认孕囊位于宫腔内（排除宫外孕）、观察卵黄囊、胎芽头臀长（CRL）及原始心管搏动，精准核对预产期。',
    isCoreMandatory: true,
    scheduledDate: null,
    requiresFasting: false,
    estimatedDuration: '约 30–60 分钟',
    prepChecklistMd:
      '- **无需空腹**：可正常吃完清淡早餐前往。\n' +
      '- **检查方式**：经腹部 B 超需适度憋尿；经阴道超声（早孕期安全且更清晰）检查前需排空膀胱。\n' +
      '- **携带材料**：身份证、医保卡、既往血 HCG/孕酮报告（如有）。\n' +
      '- **防焦虑提示**：若月经周期偏长、排卵较晚，6 周初仅见卵黄囊未见胎芽属常见现象，遵医嘱 1–2 周复查即可。',
    status: 'upcoming',
    doctorSummaryMd: null,
    caldavUid: 'mombench-ms-w06-early-ultrasound@mom.local',
    caldavEtag: 'v1-ms-w06',
  },
  {
    id: 'ms-w07-hospital-booking',
    gestationalWeekMin: 7,
    gestationalWeekMax: 9,
    gestationalWindowLabel: 'W7–9',
    title: 'W7–9 热门妇幼建档预约提醒',
    purposeSummary:
      '锁定心仪三甲/妇幼保健院产科建档名额，领取社区《母子健康手册》并提前预约 11–13+6 周 NT 超声号源。',
    isCoreMandatory: true,
    scheduledDate: null,
    requiresFasting: false,
    estimatedDuration: '约 1–2 小时',
    prepChecklistMd:
      '- **必备凭证**：见胎心胎芽的早孕 B 超单、夫妻双方身份证、医保卡、户口本/居住证（视本市政策办理《母子健康手册》或生育登记）。\n' +
      '- **关键动作**：完成预建档登记后，**务必当场预约 W11–13+6 的 NT 超声检查时间**（热门医院 NT 号源非常抢手！）。',
    status: 'upcoming',
    doctorSummaryMd: null,
    caldavUid: 'mombench-ms-w07-hospital-booking@mom.local',
    caldavEtag: 'v1-ms-w07',
  },
  {
    id: 'ms-w11-nt-and-archive',
    gestationalWeekMin: 11,
    gestationalWeekMax: 13,
    gestationalWindowLabel: 'W11–13+6',
    title: 'W11–13+6 NT超声与正式建档空腹全套抽血',
    purposeSummary:
      '早孕期超声测量胎儿颈项透明层厚度（NT < 2.5~3.0mm），同时完成正式建档空腹全套血液、甲功、传染病、血型、尿常规与心电图基线检查。',
    isCoreMandatory: true,
    scheduledDate: null,
    requiresFasting: true,
    estimatedDuration: '约 2–3.5 小时（抽血管数较多，建议老公全程陪检）',
    prepChecklistMd:
      '- **⚠️ 严格空腹**：前一晚 **22:00 后禁食禁甜水**（因需查空腹血糖、肝肾功、甲功等全套建档血）；NT 超声本身无需憋尿。\n' +
      '- **随身补给**：准爸爸包里备好温牛奶、全麦面包与小块巧克力，抽完空腹血第一时间给老婆垫肚子，再去排队做 NT！\n' +
      '- **携带证件**：夫妻双方身份证原件及复印件、《母子健康手册》、医保卡、早期 B 超单。',
    status: 'upcoming',
    doctorSummaryMd: null,
    caldavUid: 'mombench-ms-w11-nt-and-archive@mom.local',
    caldavEtag: 'v1-ms-w11',
  },
  {
    id: 'ms-w15-tang-or-nipt',
    gestationalWeekMin: 15,
    gestationalWeekMax: 20,
    gestationalWindowLabel: 'W15–20',
    title: 'W15–20 中唐/无创DNA(NIPT)',
    purposeSummary:
      '评估胎儿 21-三体、18-三体、13-三体及开放性神经管缺陷风险（中期血清学唐氏筛查或高准确度外周血游离 DNA 无创产前检测 NIPT）。',
    isCoreMandatory: true,
    scheduledDate: null,
    requiresFasting: false,
    estimatedDuration: '约 45–60 分钟',
    prepChecklistMd:
      '- **饮食要求**：无创 DNA（NIPT，W12–22+6 均可，常在 W15–18 进行）**无需空腹**，清淡饮食即可；若医院安排传统血清中唐合并肝功抽血，请按院方医嘱确认是否需空腹。\n' +
      '- **必带报告**：务必携带 **NT 超声报告单**（计算风险需核对精准 CRL 孕周与体重）。\n' +
      '- **提示**：预产期年龄 ≥35 岁或有遗传高危因素者，请与产检医生沟通无创 Plus 或羊水穿刺方案。',
    status: 'upcoming',
    doctorSummaryMd: null,
    caldavUid: 'mombench-ms-w15-tang-or-nipt@mom.local',
    caldavEtag: 'v1-ms-w15',
  },
  {
    id: 'ms-w20-systemic-anomaly-us',
    gestationalWeekMin: 20,
    gestationalWeekMax: 24,
    gestationalWindowLabel: 'W20–24',
    title: 'W20–24 大排畸系统四维超声',
    purposeSummary:
      '孕中期最核心的胎儿全身各器官结构系统超声大排查（颅脑、唇面部、四腔心及大血管、脊柱、四肢、腹壁与肾脏等）。',
    isCoreMandatory: true,
    scheduledDate: null,
    requiresFasting: false,
    estimatedDuration: '约 1–2 小时（视宝宝体位配合度）',
    prepChecklistMd:
      '- **无需空腹、无需憋尿**：吃饱早餐心情愉快前往，宝宝更有活力配合翻身！\n' +
      '- **通关法宝**：穿上下分体的宽松衣裤方便露肚皮；包里带 **1–2 小块黑巧克力或果汁**，若宝宝趴着遮挡脸部或心脏，散步 15 分钟吃一小口有助唤醒宝宝换姿势。',
    status: 'upcoming',
    doctorSummaryMd: null,
    caldavUid: 'mombench-ms-w20-systemic-anomaly-us@mom.local',
    caldavEtag: 'v1-ms-w20',
  },
  {
    id: 'ms-w24-ogtt-glucose',
    gestationalWeekMin: 24,
    gestationalWeekMax: 28,
    gestationalWindowLabel: 'W24–28',
    title: 'W24–28 75g OGTT糖耐量筛查[前一晚22:00禁食]',
    purposeSummary:
      '筛查妊娠期糖尿病（GDM），测定空腹、服糖后 1 小时、服糖后 2 小时三点静脉血糖（标准上限 < 5.1 / 10.0 / 8.5 mmol/L）。',
    isCoreMandatory: true,
    scheduledDate: null,
    requiresFasting: true,
    estimatedDuration: '约 2.5–3 小时（共抽 3 次静脉血）',
    prepChecklistMd:
      '- **⚠️ 前一晚 22:00 起严格禁食禁饮甜水**（至次日空腹抽血满 8–10 小时，切勿超过 14 小时过度饥饿；检前 3 天正常吃主食勿刻意节食）。\n' +
      '- **现场流程**：① 清晨先抽第 1 管空腹血 → ② 将 75g 无水葡萄糖溶于 300ml 温水中，**从喝第一口开始计时，5 分钟内匀速喝完**（带一根吸管喝更不易反胃！） → ③ 静坐休息勿剧烈运动，分别在 **第一口起满 1 小时、满 2 小时整** 抽第 2、3 管血。\n' +
      '- **抽完即补能量**：第 3 管血抽完后立即吃备好的无糖豆浆、煮鸡蛋和全麦三明治防低血糖手抖。',
    status: 'upcoming',
    doctorSummaryMd: null,
    caldavUid: 'mombench-ms-w24-ogtt-glucose@mom.local',
    caldavEtag: 'v1-ms-w24',
  },
  {
    id: 'ms-w28-growth-us-ferritin',
    gestationalWeekMin: 28,
    gestationalWeekMax: 32,
    gestationalWindowLabel: 'W28–32',
    title: 'W28–32 小排畸与晚孕血常规铁蛋白',
    purposeSummary:
      '正式进入孕晚期（每 2 周产检 1 次）：二次结构补筛与胎儿生长发育超声（小排畸）、羊水与脐血流评估，同时复查血常规、血清铁蛋白排查晚孕缺铁性贫血。',
    isCoreMandatory: true,
    scheduledDate: null,
    requiresFasting: true,
    estimatedDuration: '约 1.5–2 小时',
    prepChecklistMd:
      '- **是否空腹**：若本次合并复查肝肾功/铁蛋白/胆汁酸，请于前一晚 22:00 后空腹前往（仅做血常规与小排畸则无需空腹，以医院开单为准）。\n' +
      '- **居家联动**：满 28 周起解锁工作台首页「每日温和数胎动」圆钮，留意血压与下肢水肿情况；Rh 阴性血型妈妈需在此阶段确认抗 D 免疫球蛋白事宜。',
    status: 'upcoming',
    doctorSummaryMd: null,
    caldavUid: 'mombench-ms-w28-growth-us-ferritin@mom.local',
    caldavEtag: 'v1-ms-w28',
  },
  {
    id: 'ms-w32-first-nst',
    gestationalWeekMin: 32,
    gestationalWeekMax: 34,
    gestationalWindowLabel: 'W32–34',
    title: 'W32–34 首次NST胎心监护',
    purposeSummary:
      '通过 20 分钟无创电子胎心宫缩监护（NST）评估胎儿宫内氧合储备与胎动加速反应，常规检测血压、体重、宫高腹围与尿蛋白。',
    isCoreMandatory: true,
    scheduledDate: null,
    requiresFasting: false,
    estimatedDuration: '约 1–1.5 小时',
    prepChecklistMd:
      '- **切勿空腹做胎监**：检查前 30 分钟吃好早餐或小点心，先去一趟洗手间排空膀胱，选择半卧微侧舒适姿势。\n' +
      '- **防焦虑提示**：若做胎监时宝宝恰好处于 20–40 分钟睡眠周期导致曲线平缓，遵医嘱延时或轻唤宝宝复测即可。',
    status: 'upcoming',
    doctorSummaryMd: null,
    caldavUid: 'mombench-ms-w32-first-nst@mom.local',
    caldavEtag: 'v1-ms-w32',
  },
  {
    id: 'ms-w35-gbs-screening',
    gestationalWeekMin: 35,
    gestationalWeekMax: 37,
    gestationalWindowLabel: 'W35–37',
    title: 'W35–37 GBS筛查',
    purposeSummary:
      'B族链球菌（GBS）生殖道定植拭子筛查（预防新生儿早发型感染），复查分娩前血常规、凝血四项、肝肾功与心电图，初步评估骨盆与分娩方式。',
    isCoreMandatory: true,
    scheduledDate: null,
    requiresFasting: false,
    estimatedDuration: '约 1.5 小时',
    prepChecklistMd:
      '- **GBS 采样须知**：采样前 24 小时内避免阴道冲洗、上药或同房；医生用软棉签轻拭阴道下 1/3 与肛周，10 秒无痛完成。\n' +
      '- **阳性定心丸**：若 GBS 阳性无需孕期提前吃药，只需入院临产时静脉滴注青霉素类抗生素即可安全顺产。\n' +
      '- **待产核对**：回家确认「三袋式入院待产包」已全部装箱并放在玄关固定位置。',
    status: 'upcoming',
    doctorSummaryMd: null,
    caldavUid: 'mombench-ms-w35-gbs-screening@mom.local',
    caldavEtag: 'v1-ms-w35',
  },
  {
    id: 'ms-w37-term-weekly-checkups',
    gestationalWeekMin: 37,
    gestationalWeekMax: 40,
    gestationalWindowLabel: 'W37–40',
    title: 'W37–40 足月每周产检',
    purposeSummary:
      '满 37 周正式足月，产检加密为每周 1 次：常规 NST 胎心监护、足月超声估算胎儿体重（EFW）/胎位/羊水指数（AFI/AFV）、血压尿蛋白监测及临产入院时机指导。',
    isCoreMandatory: true,
    scheduledDate: null,
    requiresFasting: false,
    estimatedDuration: '每次约 1–1.5 小时（每周 1 次直至分娩）',
    prepChecklistMd:
      '- **每周必查**：NST 电子胎心监护 ＋ 血压 ＋ 尿常规 ＋ 宫高胎心（W37–38 及 W40 各含一次超声评估羊水与胎儿大小）。\n' +
      '- **熟记三大入院指征**：① **疑似破水**（温热液体不受控流出 → 立即平卧垫高臀部急诊就医）；② **规律真宫缩达 5-1-1**（每 5 分钟一次、每次持续约 60 秒、持续满 1 小时）；③ **阴道出血达月经量或胎动异常减少**。\n' +
      '- **无痛分娩确认**：与医生及麻醉门诊确认分娩镇痛（硬膜外无痛）流程与签字事宜。',
    status: 'upcoming',
    doctorSummaryMd: null,
    caldavUid: 'mombench-ms-w37-term-weekly@mom.local',
    caldavEtag: 'v1-ms-w37',
  },
];

/**
 * Create a fresh copy of the 40-week milestones, optionally pre-populating suggested `scheduledDate`
 * around the midpoint/start of each window relative to `lmpDate` (YYYY-MM-DD).
 */
export function buildPrenatalMilestonesForLmp(lmpDate?: string | null): PrenatalMilestone[] {
  let baseLmp: Date | null = null;
  if (lmpDate) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(lmpDate.trim());
    if (m) {
      baseLmp = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0, 0);
    }
  }
  return STANDARD_PRENATAL_MILESTONES.map((ms) => {
    let scheduledDate = ms.scheduledDate ?? null;
    if (baseLmp && !scheduledDate) {
      const targetDays = ms.gestationalWeekMin * 7 + 2;
      const dt = new Date(baseLmp);
      dt.setDate(dt.getDate() + targetDays);
      scheduledDate = formatDateYmd(dt);
    }
    return {
      ...ms,
      scheduledDate,
    };
  });
}

// ============================================================================
// 2. Default Week-5 Starter Directives & Early Hormone Reassurance
// ============================================================================

export const DEFAULT_WEEK5_DIRECTIVES: Omit<MedicalDirective, 'createdAt'>[] = [
  {
    id: 'dir-folate-daily',
    category: 'supplement_plan',
    title: '每日补充叶酸 400–800μg（孕早期神经管闭合核心期）',
    detailNote:
      '建议固定在早餐或午餐后半小时温水送服；进入孕中晚期若同时补充铁剂与钙片，请将铁剂与钙片/牛奶错开至少 2 小时服用以避免吸收竞争。',
    sourceMilestoneId: null,
    isActive: true,
    resolvedAt: null,
  },
  {
    id: 'dir-food-safety-baseline',
    category: 'doctor_order',
    title: '孕期严禁生冷刺身、生腌、溏心蛋、半熟牛排、未巴氏杀菌乳制品及含酒精食物',
    detailNote:
      '防范李斯特菌、弓形虫与沙门氏菌感染及酒精发育毒性；剩饭菜需彻底加热至滚烫（中心 ≥75°C~100°C），孕早期反胃期以清淡全熟易消化碳水为主。',
    sourceMilestoneId: null,
    isActive: true,
    resolvedAt: null,
  },
];

export const EARLY_PREGNANCY_HCG_PROGESTERONE_GUIDE_MD = `### 🌸 早孕期 HCG 与孕酮防焦虑科学指南
1. **切勿拿自己的 HCG 绝对值与网帖“比大小”**：每位准妈妈实际排卵与受精卵着床时间可相差 3–10 天，同为停经 35 天（孕 5 周），健康宫内孕的血 β-HCG 从 **几百到上万 IU/L** 均属正常生理跨度！医生看的是**自身动态翻倍趋势**（HCG < 6000 IU/L 时约 48–72 小时翻倍；> 6000–10000 IU/L 后翻倍自然放缓至 72–96 小时以上，孕 8–10 周达峰值平台后还会自然回落）。
2. **单次孕酮“偏低一点”不等于先兆流产**：天然黄体分泌孕酮呈显著**脉冲式波动**，同一位健康孕妇早上与下午抽血孕酮可能从 **15 ng/mL 跳到 35 ng/mL**。中华医学会与 ACOG 指南均明确指出：若无阴道流血与剧烈腹痛，不建议仅凭单次孕酮数值盲目恐慌或过度用药。
3. **见到胎芽胎心后，超声才是金标准**：一般在 **孕 6–8 周** 超声确认宫内胎芽与胎心搏动后，便无需再频繁挨针复查血 HCG 与孕酮。`;

// ============================================================================
// 3. Trimester-Specific Maternal Lab Reference Ranges & Deterministic Validator
// ============================================================================

export interface MaternalLabRangeSpec {
  code: string;
  canonicalName: string;
  aliases: string[];
  unit: string;
  nonPregRefRange: string;
  byTrimester: Record<
    Trimester,
    {
      min?: number;
      max?: number;
      refLabel: string;
      physiologicalLowFloor?: number;
      physiologicalHighCeiling?: number;
    }
  >;
  physiologicalExplanation: string;
  abnormalHighAdvice: string;
  abnormalLowAdvice: string;
}

export const MATERNAL_LAB_REFERENCE_RANGES: MaternalLabRangeSpec[] = [
  {
    code: 'HB',
    canonicalName: '血红蛋白 (Hb)',
    aliases: ['hb', 'hgb', 'hemoglobin', '血红蛋白', '血红蛋白浓度'],
    unit: 'g/L',
    nonPregRefRange: '115–150 g/L',
    byTrimester: {
      1: { min: 110, max: 155, refLabel: '≥ 110 g/L（妊娠期标准）' },
      2: {
        min: 110,
        max: 150,
        refLabel: '≥ 110 g/L（孕中期生理性血液稀释标准）',
      },
      3: { min: 110, max: 150, refLabel: '≥ 110 g/L（妊娠晚期标准）' },
    },
    physiologicalExplanation:
      '孕期（尤孕中晚期）母体血浆容量增加约 40%–50%，大于红细胞增加幅度，形成正常的**妊娠期生理性血液稀释**。我国卫健委妊娠期贫血诊断阈值为 **Hb < 110 g/L**（非孕参考单常按 <115 g/L 误标下降箭头，只要 ≥110 g/L 即属孕期正常，无需焦虑！）。',
    abnormalLowAdvice:
      'Hb < 110 g/L 提示妊娠期贫血（100–109 为轻度，70–99 为中度）。建议同步核查血清铁蛋白（SF），日常增加瘦牛肉、鸭血、每周 1–2 次少量猪肝搭配猕猴桃/橙子促铁吸收，并遵医嘱规范口服铁剂（注意与钙片/牛奶错开 2 小时）。',
    abnormalHighAdvice:
      '血红蛋白轻度偏高多见于晨起空腹抽血轻微血液浓缩（如孕吐饮水较少），注意每日均衡饮水 1700–1900ml 即可。',
  },
  {
    code: 'FERRITIN',
    canonicalName: '血清铁蛋白 (SF)',
    aliases: ['ferritin', 'sf', '铁蛋白', '血清铁蛋白'],
    unit: 'μg/L',
    nonPregRefRange: '13–150 μg/L',
    byTrimester: {
      1: { min: 30, max: 150, refLabel: '≥ 30 μg/L（<20 μg/L 提示铁储备耗竭）' },
      2: { min: 20, max: 150, refLabel: '≥ 20 μg/L（理想储备 ≥30 μg/L）' },
      3: { min: 20, max: 150, refLabel: '≥ 20 μg/L（分娩铁储备标准）' },
    },
    physiologicalExplanation:
      '血清铁蛋白是反映体内“铁仓库”最灵敏的指标，往往比血红蛋白更早提示缺铁趋势。',
    abnormalLowAdvice:
      '铁蛋白偏低说明体内储存铁不足（即使当前 Hb 尚正常也建议提前干预），请遵医嘱补充铁剂并加强红肉食补，预防孕晚期贫血。',
    abnormalHighAdvice:
      '铁蛋白升高可能受近期轻微炎症或补铁影响，建议产检时由医生结合血常规综合评估。',
  },
  {
    code: 'TSH',
    canonicalName: '促甲状腺激素 (TSH)',
    aliases: ['tsh', '促甲状腺激素', '超敏促甲状腺激素'],
    unit: 'mIU/L',
    nonPregRefRange: '0.27–4.20 mIU/L',
    byTrimester: {
      1: {
        min: 0.1,
        max: 4.0,
        refLabel: '0.1–2.5 mIU/L（中国指南普通孕妇上限约 4.0 mIU/L，2.5–4.0 结合 TPOAb 评估）',
      },
      2: {
        min: 0.2,
        max: 4.0,
        refLabel: '0.2–3.0 mIU/L（中国指南上限参考 ≤ 4.0 mIU/L）',
      },
      3: {
        min: 0.3,
        max: 4.0,
        refLabel: '0.3–3.0 mIU/L（中国指南上限参考 ≤ 4.0 mIU/L）',
      },
    },
    physiologicalExplanation:
      '孕早期高浓度 HCG 与 TSH 结构相似，会温和刺激甲状腺导致 **TSH 生理性轻度下移（0.1–0.4 mIU/L 十分常见，多为妊娠一过性甲亢综合征而非真甲亢）**；同时胎儿脑发育依赖母体甲状腺素，孕期 TSH 上限严于非孕期。',
    abnormalLowAdvice:
      '孕早期 TSH 轻度偏低伴游离 T4（FT4）正常或轻度升高，常为 HCG 相关的生理性一过性波动，通常无需抗甲亢药物，请拿报告与产科/内分泌医生核对 FT4 与 TRAb。',
    abnormalHighAdvice:
      'TSH 超过孕期目标上限（尤其 >4.0 mIU/L，或 2.5–4.0 mIU/L 伴 TPOAb 阳性）提示妊娠期临床或亚临床甲减可能，遵医嘱每日清晨空腹补充左甲状腺素钠（优甲乐，安全妊娠 A 级！）即可非常稳妥地守护宝宝智力发育。',
  },
  {
    code: 'OGTT_0H',
    canonicalName: '75g OGTT 空腹血糖',
    aliases: [
      'ogtt_0h',
      'ogtt0h',
      'ogtt空腹',
      '空腹血糖',
      'fpg',
      'glu0',
      '葡萄糖(空腹)',
      '服糖前血糖',
    ],
    unit: 'mmol/L',
    nonPregRefRange: '3.9–6.1 mmol/L',
    byTrimester: {
      1: { min: 3.3, max: 5.09, refLabel: '< 5.1 mmol/L' },
      2: { min: 3.3, max: 5.09, refLabel: '< 5.1 mmol/L（75g OGTT 空腹红线）' },
      3: { min: 3.3, max: 5.09, refLabel: '< 5.1 mmol/L（GDM 控糖目标 < 5.3）' },
    },
    physiologicalExplanation:
      '妊娠期空腹血糖诊断标准（< 5.1 mmol/L）比普通成人（< 6.1 mmol/L）更严格，旨在避免高血糖通过胎盘导致巨大儿或羊水过多。',
    abnormalHighAdvice:
      '空腹血糖 ≥ 5.1 mmol/L 达到妊娠期糖尿病（GDM）关注标准（若 ≥7.0 需排查显性高血糖）。建议开启工作台「GDM 控糖妈妈模式」，调整晚间加餐与杂粮比例，并由产科营养门诊指导监测血糖。',
    abnormalLowAdvice:
      '空腹血糖偏低可能与禁食时间过长有关，建议少食多餐防低血糖头晕。',
  },
  {
    code: 'OGTT_1H',
    canonicalName: '75g OGTT 服糖后1小时血糖',
    aliases: [
      'ogtt_1h',
      'ogtt1h',
      'ogtt 1h',
      'ogtt1小时',
      '服糖后1小时',
      '餐后1小时血糖(ogtt)',
      '1h血糖',
      '糖耐1h',
      '糖耐1小时',
    ],
    unit: 'mmol/L',
    nonPregRefRange: '< 11.1 mmol/L',
    byTrimester: {
      1: { max: 9.99, refLabel: '< 10.0 mmol/L' },
      2: { max: 9.99, refLabel: '< 10.0 mmol/L（75g OGTT 1小时红线）' },
      3: { max: 9.99, refLabel: '< 10.0 mmol/L（日常餐后1h控糖目标 < 7.8）' },
    },
    physiologicalExplanation:
      '75g OGTT 三点标准为 **空腹 < 5.1、1小时 < 10.0、2小时 < 8.5 mmol/L**，任意一点达到或超过切点即诊断为妊娠期糖尿病（GDM）。',
    abnormalHighAdvice:
      '服糖后 1 小时血糖 ≥ 10.0 mmol/L 达到妊娠期糖尿病（GDM）诊断界值！请先深呼吸别焦虑——**约 85%–90% 的糖妈妈仅通过「进餐顺序调整（先吃一碗绿叶菜 → 再吃鱼虾肉蛋 → 最后吃杂粮主食）+ 餐后散步 20 分钟」即可将日常餐后 1h 血糖稳稳控制在 < 7.8 mmol/L**。建议一键开启本工作台「GDM 控糖模式」并预约医院营养科随访。',
    abnormalLowAdvice: '数值平稳达标。',
  },
  {
    code: 'OGTT_2H',
    canonicalName: '75g OGTT 服糖后2小时血糖',
    aliases: [
      'ogtt_2h',
      'ogtt2h',
      'ogtt 2h',
      'ogtt2小时',
      '服糖后2小时',
      '2h血糖',
      '糖耐2h',
      '糖耐2小时',
    ],
    unit: 'mmol/L',
    nonPregRefRange: '< 7.8 mmol/L',
    byTrimester: {
      1: { max: 8.49, refLabel: '< 8.5 mmol/L' },
      2: { max: 8.49, refLabel: '< 8.5 mmol/L（75g OGTT 2小时红线）' },
      3: { max: 8.49, refLabel: '< 8.5 mmol/L（日常餐后2h控糖目标 < 6.7）' },
    },
    physiologicalExplanation:
      '75g OGTT 服糖后 2 小时诊断切点为 < 8.5 mmol/L；确诊 GDM 后日常餐食监测目标为餐后 2h < 6.7 mmol/L。',
    abnormalHighAdvice:
      '服糖后 2 小时血糖 ≥ 8.5 mmol/L 达到妊娠期糖尿病（GDM）诊断界值。建议开启工作台「GDM 控糖妈妈模式」，减少精白米面粥与高 GI 热带水果，遵医嘱监测指尖血糖。',
    abnormalLowAdvice: '数值平稳达标。',
  },
  {
    code: 'WBC',
    canonicalName: '白细胞计数 (WBC)',
    aliases: ['wbc', '白细胞', '白细胞计数', '白细胞总数'],
    unit: '×10⁹/L',
    nonPregRefRange: '3.5–9.5 ×10⁹/L',
    byTrimester: {
      1: { min: 4.0, max: 13.5, refLabel: '4.0–13.5 ×10⁹/L（孕期生理性升高常见）' },
      2: { min: 5.0, max: 15.0, refLabel: '5.0–15.0 ×10⁹/L（孕中期生理性应激区间）' },
      3: { min: 5.0, max: 16.0, refLabel: '5.0–16.0 ×10⁹/L（孕晚期生理性升高区间）' },
    },
    physiologicalExplanation:
      '怀孕后母体骨髓造血活跃以建立免疫屏障，**白细胞计数常生理性升高至 10–15 ×10⁹/L**。只要没有发热、咽痛、咳嗽或尿频尿痛等感染症状，且无核左移，单看 `↑` 箭头多为孕期正常生理现象！',
    abnormalHighAdvice:
      '显著高于 16 ×10⁹/L 或伴有发热、嗓子痛、排尿灼痛等不适时，需请产检医生结合 CRP 及症状排查感染。',
    abnormalLowAdvice: '白细胞轻度偏低请结合中性粒细胞绝对值由产检医生复核。',
  },
  {
    code: 'D_DIMER',
    canonicalName: 'D-二聚体 (D-Dimer)',
    aliases: ['d-dimer', 'ddimer', 'd二聚体', 'd-二聚体'],
    unit: 'mg/L FEU',
    nonPregRefRange: '< 0.50 mg/L',
    byTrimester: {
      1: { max: 1.0, refLabel: '< 1.0 mg/L（孕早期生理性轻度上浮）' },
      2: { max: 2.0, refLabel: '< 2.0 mg/L（孕中期血液高凝保护态）' },
      3: { max: 3.5, refLabel: '< 3.0–3.5 mg/L（孕晚期为防分娩出血生理性升高）' },
    },
    physiologicalExplanation:
      '为预防分娩时产后出血，母体凝血系统会启动天然生理性高凝保护机制，**孕中晚期 D-二聚体超过非孕 0.5 上限几乎发生在绝大多数健康孕妇身上**！切勿看到升高就恐慌“血栓”。',
    abnormalHighAdvice:
      '明显成倍急剧升高或伴有单侧小腿肿胀疼痛时需做下肢静脉超声排查血栓；平时避免久坐不动，每坐 1 小时起身活动勾脚尖、多喝温水即可。',
    abnormalLowAdvice: '正常范围。',
  },
  {
    code: 'ALP',
    canonicalName: '碱性磷酸酶 (ALP)',
    aliases: ['alp', '碱性磷酸酶'],
    unit: 'U/L',
    nonPregRefRange: '35–100 U/L',
    byTrimester: {
      1: { min: 30, max: 110, refLabel: '30–110 U/L' },
      2: { min: 35, max: 180, refLabel: '35–180 U/L（胎盘源性分泌增加）' },
      3: { min: 40, max: 300, refLabel: '40–300 U/L（孕晚期可达非孕 2–3 倍属正常）' },
    },
    physiologicalExplanation:
      '孕中晚期胎盘与胎儿骨骼快速发育会大量释放胎盘型碱性磷酸酶，只要转氨酶（ALT/AST）和总胆汁酸（TBA）正常，单纯 ALP 升高属正常生理表现。',
    abnormalHighAdvice: '请结合 ALT、AST 及总胆汁酸（TBA）综合请医生评估肝胆功能。',
    abnormalLowAdvice: '无需特殊干预。',
  },
  {
    code: 'TBA',
    canonicalName: '总胆汁酸 (TBA)',
    aliases: ['tba', '总胆汁酸', '血清总胆汁酸'],
    unit: 'μmol/L',
    nonPregRefRange: '0–10 μmol/L',
    byTrimester: {
      1: { max: 10, refLabel: '< 10 μmol/L' },
      2: { max: 10, refLabel: '< 10 μmol/L' },
      3: { max: 10, refLabel: '< 10 μmol/L（排查妊娠期肝内胆汁淤积症 ICP）' },
    },
    physiologicalExplanation:
      '总胆汁酸用于评估孕中晚期肝胆排泄及妊娠期肝内胆汁淤积症（ICP，典型症状为无皮疹的手心脚心剧烈瘙痒）。',
    abnormalHighAdvice:
      'TBA ≥ 10 μmol/L（尤其 ≥40 μmol/L）需及时前往产科门诊由医生予以熊去氧胆酸干预并加密胎心监护。',
    abnormalLowAdvice: '正常。',
  },
  {
    code: 'PLT',
    canonicalName: '血小板计数 (PLT)',
    aliases: ['plt', '血小板', '血小板计数'],
    unit: '×10⁹/L',
    nonPregRefRange: '125–350 ×10⁹/L',
    byTrimester: {
      1: { min: 100, max: 350, refLabel: '100–350 ×10⁹/L' },
      2: { min: 100, max: 350, refLabel: '100–350 ×10⁹/L（妊娠期血液稀释可略低）' },
      3: { min: 100, max: 350, refLabel: '≥ 100 ×10⁹/L（硬膜外无痛分娩关注指标）' },
    },
    physiologicalExplanation:
      '孕期血液稀释及胎盘消耗可使血小板较孕前轻度下降（100–125 ×10⁹/L 常为良性妊娠期血小板减少症）。',
    abnormalLowAdvice:
      'PLT < 100 ×10⁹/L 建议由产科与血液科联合随访复查，评估分娩镇痛及凝血安全。',
    abnormalHighAdvice: '注意补充水分，结合血常规复查。',
  },
];

function normalizeMetricKey(raw: string): string {
  return raw.trim().toLowerCase().replace(/[\s_（）()-]+/g, '');
}

/**
 * Deterministically evaluate a single maternal lab metric against trimester-specific obstetric ranges.
 */
export function evaluateMaternalLabMetric(input: {
  code?: string;
  name: string;
  value: number | string;
  unit?: string;
  gestationalAgeDays?: number;
  gestationWeek?: number;
}): ExtractedLabMetric {
  const week =
    input.gestationWeek ??
    (typeof input.gestationalAgeDays === 'number'
      ? Math.max(1, Math.floor(input.gestationalAgeDays / 7))
      : 16);
  const trimester = getTrimesterForWeek(week);

  const keyCandidates = [input.code ?? '', input.name].map(normalizeMetricKey).filter(Boolean);
  const matchedSpec = MATERNAL_LAB_REFERENCE_RANGES.find((spec) => {
    const specKeys = [spec.code, spec.canonicalName, ...spec.aliases].map(normalizeMetricKey);
    return keyCandidates.some((k) =>
      specKeys.some((sk) => k === sk || k.includes(sk) || sk.includes(k))
    );
  });

  // Handle HCG / Progesterone specially with non-anxiety clinical reassurance
  const rawCombined = `${input.code ?? ''} ${input.name}`.toLowerCase();
  if (!matchedSpec && (rawCombined.includes('hcg') || rawCombined.includes('绒毛膜'))) {
    return {
      code: 'HCG',
      name: input.name || '人绒毛膜促性腺激素 (β-HCG)',
      value: input.value,
      unit: input.unit || 'IU/L',
      pregRefRange: '同孕周个体基数跨度极大，重在观察自身 48–72h 动态变化与孕 6–8 周超声',
      flag: 'normal',
      clinicalNote:
        '早孕期排卵早晚不同导致同孕周 HCG 相差数倍完全正常！切勿与网帖比拼绝对值；若已满 6–8 周见胎心胎芽，以超声发育为准即可。',
    };
  }
  if (!matchedSpec && (rawCombined.includes('孕酮') || rawCombined.includes('prog'))) {
    return {
      code: 'PROG',
      name: input.name || '孕酮 (Progesterone)',
      value: input.value,
      unit: input.unit || 'ng/mL',
      pregRefRange: '早孕期呈脉冲式波动（常见 15–40+ ng/mL，注意 ng/mL 与 nmol/L 单位换算 ×3.18）',
      flag: 'normal',
      clinicalNote:
        '天然黄体孕酮呈脉冲式分泌，一天内不同时刻抽血高低可差一倍。若无阴道出血与腹痛，无需因单次波动焦虑，遵产检医生综合判断即可。',
    };
  }

  if (!matchedSpec) {
    return {
      code: input.code || 'OTHER',
      name: input.name,
      value: input.value,
      unit: input.unit || '',
      pregRefRange: '请结合本院孕期参考区间由产检医生核对',
      flag: 'normal',
      clinicalNote: '已归档记录，产检时可一并出示给主诊医生参考。',
    };
  }

  const triRange = matchedSpec.byTrimester[trimester];
  const numericVal =
    typeof input.value === 'number'
      ? input.value
      : Number(String(input.value).replace(/[^\d.-]/g, ''));

  if (!Number.isFinite(numericVal)) {
    return {
      code: matchedSpec.code,
      name: matchedSpec.canonicalName,
      value: input.value,
      unit: input.unit || matchedSpec.unit,
      nonPregRefRange: matchedSpec.nonPregRefRange,
      pregRefRange: triRange.refLabel,
      flag: 'normal',
      clinicalNote: matchedSpec.physiologicalExplanation,
    };
  }

  let flag: LabMetricFlag = 'normal';
  let clinicalNote = matchedSpec.physiologicalExplanation;

  if (typeof triRange.min === 'number' && numericVal < triRange.min) {
    flag = matchedSpec.code === 'HB' && numericVal < 70 ? 'critical' : 'low';
    clinicalNote = matchedSpec.abnormalLowAdvice;
  } else if (typeof triRange.max === 'number' && numericVal > triRange.max) {
    flag =
      (matchedSpec.code.startsWith('OGTT') && numericVal >= 11.1) ||
      (matchedSpec.code === 'TBA' && numericVal >= 40)
        ? 'critical'
        : 'high';
    clinicalNote = matchedSpec.abnormalHighAdvice;
  } else if (matchedSpec.code === 'TSH' && trimester === 1 && numericVal > 2.5 && numericVal <= 4.0) {
    flag = 'borderline_watch';
    clinicalNote =
      'TSH 处于 2.5–4.0 mIU/L 灰区：我国指南普通 TPOAb 阴性孕妇上限约 4.0 mIU/L，建议请产检医生结合甲状腺过氧化物酶抗体（TPOAb）与 FT4 评估是否需要微调。';
  } else if (matchedSpec.code === 'HB' && numericVal >= 110 && numericVal < 115) {
    // Explicitly reassure when non-pregnant lab sheet might mark 110-114 with ↓ arrow!
    flag = 'normal';
    clinicalNote =
      `当前 Hb = ${numericVal} g/L **符合孕${trimester === 1 ? '早' : trimester === 2 ? '中' : '晚'}期正常标准（≥ 110 g/L）**！属于正常的妊娠期生理性血液稀释，即使医院化验单按非孕女性（115–150 g/L）印了向下箭头也无需担心贫血，日常均衡摄入红肉即可。`;
  }

  return {
    code: matchedSpec.code,
    name: matchedSpec.canonicalName,
    value: numericVal,
    unit: input.unit || matchedSpec.unit,
    nonPregRefRange: matchedSpec.nonPregRefRange,
    pregRefRange: triRange.refLabel,
    flag,
    clinicalNote,
  };
}

/**
 * Generate calm, actionable 《下次当面问医生问题清单》 from evaluated lab metrics.
 */
export function generateDoctorQuestionsFromLab(
  metrics: ExtractedLabMetric[],
  gestationWeek: number
): string[] {
  const questions: string[] = [];
  for (const m of metrics) {
    if (m.flag === 'high' || m.flag === 'low' || m.flag === 'critical' || m.flag === 'borderline_watch') {
      if (m.code.startsWith('OGTT')) {
        questions.push(
          `本次 75g 糖耐量中「${m.name}」为 ${m.value} ${m.unit}，是否需要先进行 1–2 周饮食运动分餐控糖并居家测空腹及餐后 2 小时指尖血糖？`
        );
      } else if (m.code === 'HB' || m.code === 'FERRITIN') {
        questions.push(
          `当前「${m.name}」为 ${m.value} ${m.unit}，结合孕 ${gestationWeek} 周需求，建议每日口服补充哪种铁剂及具体剂量、几周后复查？`
        );
      } else if (m.code === 'TSH') {
        questions.push(
          `孕 ${gestationWeek} 周甲功 TSH 为 ${m.value} ${m.unit}，结合我的 FT4 和 TPOAb 抗体状态，是否需要调整优甲乐或 4 周后复查？`
        );
      } else {
        questions.push(
          `化验单中「${m.name}（${m.value} ${m.unit}）」超出孕期常规参考范围，结合当前孕 ${gestationWeek} 周是否需要饮食调整或进一步复查？`
        );
      }
    }
  }
  if (questions.length === 0) {
    questions.push(
      `目前孕 ${gestationWeek} 周各项核心指标平稳，下一阶段产检需要重点关注哪些营养补充（如叶酸/铁/钙/DHA剂量）与检前准备？`
    );
  }
  return questions.slice(0, 5);
}

// ============================================================================
// 4. WS/T 801-2022 Maternal Weight-Gain Recommendation Curve Calculator
// ============================================================================

export interface Wst801CategoryRule {
  category: BmiCategory;
  label: string;
  bmiMin: number;
  bmiMax: number;
  totalMinKg: number;
  totalMaxKg: number;
  t1MinKg: number;
  t1MaxKg: number;
  t2t3WeeklyMeanKg: number;
  t2t3WeeklyMinKg: number;
  t2t3WeeklyMaxKg: number;
}

/**
 * Official National Health Commission Standard of China:
 * 《妊娠期妇女体重增长推荐值标准》(WS/T 801—2022) singleton standards.
 */
export const WST_801_2022_RULES: Wst801CategoryRule[] = [
  {
    category: 'underweight',
    label: '孕前低体重 (BMI < 18.5)',
    bmiMin: 0,
    bmiMax: 18.49,
    totalMinKg: 11.0,
    totalMaxKg: 16.0,
    t1MinKg: 0.5,
    t1MaxKg: 2.0,
    t2t3WeeklyMeanKg: 0.46,
    t2t3WeeklyMinKg: 0.37,
    t2t3WeeklyMaxKg: 0.56,
  },
  {
    category: 'normal',
    label: '孕前正常体重 (18.5 ≤ BMI < 24.0)',
    bmiMin: 18.5,
    bmiMax: 23.99,
    totalMinKg: 8.0,
    totalMaxKg: 14.0,
    t1MinKg: 0.0,
    t1MaxKg: 2.0,
    t2t3WeeklyMeanKg: 0.37,
    t2t3WeeklyMinKg: 0.26,
    t2t3WeeklyMaxKg: 0.48,
  },
  {
    category: 'overweight',
    label: '孕前超重 (24.0 ≤ BMI < 28.0)',
    bmiMin: 24.0,
    bmiMax: 27.99,
    totalMinKg: 7.0,
    totalMaxKg: 11.0,
    t1MinKg: 0.0,
    t1MaxKg: 2.0,
    t2t3WeeklyMeanKg: 0.3,
    t2t3WeeklyMinKg: 0.22,
    t2t3WeeklyMaxKg: 0.37,
  },
  {
    category: 'obese',
    label: '孕前肥胖 (BMI ≥ 28.0)',
    bmiMin: 28.0,
    bmiMax: 999,
    totalMinKg: 5.0,
    totalMaxKg: 9.0,
    t1MinKg: 0.0,
    t1MaxKg: 2.0,
    t2t3WeeklyMeanKg: 0.22,
    t2t3WeeklyMinKg: 0.15,
    t2t3WeeklyMaxKg: 0.3,
  },
];

export function getWst801RuleForBmi(bmi: number): Wst801CategoryRule {
  if (bmi < 18.5) return WST_801_2022_RULES[0]!;
  if (bmi < 24.0) return WST_801_2022_RULES[1]!;
  if (bmi < 28.0) return WST_801_2022_RULES[2]!;
  return WST_801_2022_RULES[3]!;
}

/**
 * Calculate recommended cumulative weight gain range at a specific gestation week per WS/T 801-2022.
 */
export function calculateWeightGainGuidance(params: {
  prePregnancyWeightKg: number;
  prePregnancyHeightCm: number;
  gestationWeek: number;
  currentWeightKg?: number | null;
  fetusCount?: number;
}): WeightGainGuidance {
  const heightM = Math.max(1.3, Math.min(2.1, params.prePregnancyHeightCm / 100));
  const preWeight = Math.max(32, Math.min(160, params.prePregnancyWeightKg));
  const bmi = Math.round((preWeight / (heightM * heightM)) * 10) / 10;
  const rule = getWst801RuleForBmi(bmi);
  const twinMultiplier = (params.fetusCount ?? 1) >= 2 ? 1.35 : 1.0;

  const w = Math.max(0, Math.min(40, params.gestationWeek));
  let weekMin: number;
  let weekMax: number;

  if (w <= 13) {
    const ratio = w / 13;
    // Allow up to -1.5kg physiological morning-sickness dip in T1 without shaming
    weekMin = Math.round(rule.t1MinKg * ratio * 10) / 10;
    weekMax = Math.round(rule.t1MaxKg * ratio * twinMultiplier * 10) / 10;
  } else {
    const postT1Weeks = w - 13;
    weekMin =
      Math.round((rule.t1MinKg + postT1Weeks * rule.t2t3WeeklyMinKg) * twinMultiplier * 10) / 10;
    weekMax =
      Math.round((rule.t1MaxKg + postT1Weeks * rule.t2t3WeeklyMaxKg) * twinMultiplier * 10) / 10;
  }

  const totalMin = Math.round(rule.totalMinKg * twinMultiplier * 10) / 10;
  const totalMax = Math.round(rule.totalMaxKg * twinMultiplier * 10) / 10;
  weekMin = Math.min(weekMin, totalMin);
  weekMax = Math.min(weekMax, totalMax);

  const actualGainKg =
    typeof params.currentWeightKg === 'number' && Number.isFinite(params.currentWeightKg)
      ? Math.round((params.currentWeightKg - preWeight) * 10) / 10
      : null;

  let gentleFeedback = `依据卫健委 WS/T 801-2022 标准（${rule.label}），全孕期推荐温和增重 **${totalMin}–${totalMax} kg**，孕 ${w} 周参考区间为 **+${weekMin} ～ +${weekMax} kg**。`;
  if (actualGainKg !== null) {
    if (w <= 13 && actualGainKg < weekMin) {
      gentleFeedback = `当前较孕前变化 **${actualGainKg >= 0 ? '+' : ''}${actualGainKg} kg**。孕早期受胃口波动影响体重不涨甚至轻度下降 1–2 kg 十分常见，优先吃下清淡碳水、预防脱水即可，进入孕中期会自然追上！`;
    } else if (actualGainKg >= weekMin && actualGainKg <= weekMax) {
      gentleFeedback = `太棒了！当前累计增重 **+${actualGainKg} kg**，稳稳落在孕 ${w} 周理想温柔带（+${weekMin}～+${weekMax} kg）内，继续保持从容节奏就好。`;
    } else if (actualGainKg < weekMin) {
      gentleFeedback = `当前累计增重 **+${actualGainKg} kg**，略低于孕 ${w} 周参考下限（+${weekMin} kg）。可在三餐间温和加一杯巴氏鲜奶、一小把原味坚果或水煮蛋，循序渐进补足优质蛋白与好脂肪。`;
    } else {
      gentleFeedback = `当前累计增重 **+${actualGainKg} kg**，略高于孕 ${w} 周参考上限（+${weekMax} kg）。无需节食挨饿，把白米饭换成 1/3 燕麦糙米杂粮饭、水果控制在每日一拳头并坚持餐后散步 20 分钟即可平缓节奏。`;
    }
  }

  return {
    bmiCategory: rule.category,
    bmiCategoryLabel: rule.label,
    prePregnancyBmi: bmi,
    totalRecommendedMinKg: totalMin,
    totalRecommendedMaxKg: totalMax,
    currentWeekRecommendedMinKg: weekMin,
    currentWeekRecommendedMaxKg: weekMax,
    actualGainKg,
    gentleFeedback,
  };
}

export interface WeightGainBandPoint {
  week: number;
  minGainKg: number;
  maxGainKg: number;
  minWeightKg: number;
  maxWeightKg: number;
}

/**
 * Generate full W0–W40 WS/T 801-2022 weight-gain band coordinates for SVG charting.
 */
export function generateWeightGainBandCurve(params: {
  prePregnancyWeightKg: number;
  prePregnancyHeightCm: number;
  fetusCount?: number;
}): WeightGainBandPoint[] {
  const points: WeightGainBandPoint[] = [];
  for (let week = 0; week <= 40; week++) {
    const g = calculateWeightGainGuidance({
      prePregnancyWeightKg: params.prePregnancyWeightKg,
      prePregnancyHeightCm: params.prePregnancyHeightCm,
      gestationWeek: week,
      fetusCount: params.fetusCount,
    });
    points.push({
      week,
      minGainKg: g.currentWeekRecommendedMinKg,
      maxGainKg: g.currentWeekRecommendedMaxKg,
      minWeightKg:
        Math.round((params.prePregnancyWeightKg + g.currentWeekRecommendedMinKg) * 10) / 10,
      maxWeightKg:
        Math.round((params.prePregnancyWeightKg + g.currentWeekRecommendedMaxKg) * 10) / 10,
    });
  }
  return points;
}

// ============================================================================
// 5. Three-Bag Hospital Bag Checklist (三袋式入院待产包模板)
// ============================================================================

export const HOSPITAL_BAG_GROUP_META: Record<
  HospitalBagGroup,
  { title: string; subtitle: string; badgeEmoji: string }
> = {
  documents_bag: {
    title: '证件资料袋',
    subtitle: '办理急诊入院、分娩签字、医保直结与出生医学证明刚需',
    badgeEmoji: '🗂️',
  },
  mom_bag: {
    title: '妈妈产房住院包',
    subtitle: '第一产程能量补给、无痛待产舒适护理与产后病房恢复',
    badgeEmoji: '🌸',
  },
  baby_bag: {
    title: '宝宝院内护理包',
    subtitle: '出生第一件贴身纯棉衣、产房抱被与住院期洗护耗材',
    badgeEmoji: '👶',
  },
};

export const DEFAULT_HOSPITAL_BAG_ITEMS: HospitalBagItem[] = [
  // ① 证件资料袋 (documents_bag)
  {
    id: 'bag-doc-01',
    bagGroup: 'documents_bag',
    itemName: '夫妻双方身份证原件 ＋ 正反面复印件 3 份',
    quantitySpec: '原件2张 + 复印件3份',
    recommendedByWeek: 30,
    storageLocationNote: '玄关透明拉链文件袋第 1 格',
    whyNeededNote: '入院登记、无痛分娩签字及办理《出生医学证明》必验。',
    isPacked: false,
  },
  {
    id: 'bag-doc-02',
    bagGroup: 'documents_bag',
    itemName: '准妈妈医保卡（及电子医保凭证）＋ 储蓄卡',
    quantitySpec: '各 1 张',
    recommendedByWeek: 30,
    storageLocationNote: '玄关透明拉链文件袋第 1 格',
    whyNeededNote: '生育医疗费住院直接结算与押金办理。',
    isPacked: false,
  },
  {
    id: 'bag-doc-03',
    bagGroup: 'documents_bag',
    itemName: '产检大本（母子健康手册）＋ 全孕期关键化验/B超单',
    quantitySpec: '1 整套按周排序',
    recommendedByWeek: 32,
    storageLocationNote: '玄关透明拉链文件袋主仓',
    whyNeededNote: '急诊值班医生 1 分钟掌握血型、GBS、凝血、糖耐及合并症情况！',
    isPacked: false,
  },
  {
    id: 'bag-doc-04',
    bagGroup: 'documents_bag',
    itemName: '结婚证原件 ＋ 户口本 ＋ 生育登记服务单（电子或纸质）',
    quantitySpec: '1 套',
    recommendedByWeek: 32,
    storageLocationNote: '玄关透明拉链文件袋第 2 格',
    whyNeededNote: '生育险报销备案与出院前申领出生证明、新生儿落户联办。',
    isPacked: false,
  },
  {
    id: 'bag-doc-05',
    bagGroup: 'documents_bag',
    itemName: '提前想好的宝宝大名备选（男女通用或各一）＋ 中性笔',
    quantitySpec: '备忘卡 1 张 + 笔 1 支',
    recommendedByWeek: 35,
    storageLocationNote: '玄关透明拉链文件袋外侧袋',
    whyNeededNote: '《出生医学证明》一旦打印签发改名极繁琐，出院前定好名字最省心！',
    isPacked: false,
  },

  // ② 妈妈产房住院包 (mom_bag)
  {
    id: 'bag-mom-01',
    bagGroup: 'mom_bag',
    itemName: '带弯头长吸管的保温杯（躺着待产喝水神器）',
    quantitySpec: '1 个 (500ml)',
    recommendedByWeek: 32,
    storageLocationNote: '卧室待产行李箱顶层产房小包',
    whyNeededNote: '宫缩上胎监或剖宫产术后平躺完全没法仰头拿敞口杯，吸管杯是头号刚需！',
    isPacked: false,
  },
  {
    id: 'bag-mom-02',
    bagGroup: 'mom_bag',
    itemName: '产房能量补给（电解质运动饮料、能量胶/液体巧克力、全麦小面包）',
    quantitySpec: '饮料3瓶 + 能量零食1袋',
    recommendedByWeek: 34,
    storageLocationNote: '卧室待产行李箱顶层产房小包',
    whyNeededNote: '生孩子堪比跑马拉松（避免红牛功能饮料过量咖啡因，选温和电解质水补体力）。',
    isPacked: false,
  },
  {
    id: 'bag-mom-03',
    bagGroup: 'mom_bag',
    itemName: '大号产褥护理垫（60×90cm，进产房内检与恶露垫床）',
    quantitySpec: '2 包（约 20 片）',
    recommendedByWeek: 30,
    storageLocationNote: '卧室待产行李箱左侧仓',
    whyNeededNote: '产房待产破水、内检及产后前 3 天垫床单防弄脏。',
    isPacked: false,
  },
  {
    id: 'bag-mom-04',
    bagGroup: 'mom_bag',
    itemName: '安睡裤（裤型卫生巾，按孕晚期臀围买大一码 XL/XXL）',
    quantitySpec: '2–3 包（约 12–16 条）',
    recommendedByWeek: 30,
    storageLocationNote: '卧室待产行李箱左侧仓',
    whyNeededNote: '比传统刀纸+计量卫生巾防侧漏舒服太多（若医院产房指定要 1 包计量卫生巾测出血量可另备 1 包）。',
    isPacked: false,
  },
  {
    id: 'bag-mom-05',
    bagGroup: 'mom_bag',
    itemName: '一次性纯棉内裤（大码高腰，不勒剖宫产刀口）',
    quantitySpec: '2 盒（10–15 条）',
    recommendedByWeek: 30,
    storageLocationNote: '卧室待产行李箱左侧仓',
    whyNeededNote: '住院恶露期每天一换直接丢弃，免洗卫生。',
    isPacked: false,
  },
  {
    id: 'bag-mom-06',
    bagGroup: 'mom_bag',
    itemName: '私处温水冲洗器（会阴冲洗壶）',
    quantitySpec: '1 个 (350–500ml)',
    recommendedByWeek: 32,
    storageLocationNote: '卧室待产行李箱洗漱袋',
    whyNeededNote: '顺产侧切/轻度撕裂或恶露期每次如厕后装温开水冲洗，清爽防感染。',
    isPacked: false,
  },
  {
    id: 'bag-mom-07',
    bagGroup: 'mom_bag',
    itemName: '前开扣纯棉月子服套装 ＋ 哺乳内衣 ＋ 防溢乳垫',
    quantitySpec: '月子服2套 + 内衣2件 + 乳垫20片',
    recommendedByWeek: 32,
    storageLocationNote: '卧室待产行李箱右侧衣物袋',
    whyNeededNote: '住院大量出虚汗方便更换，前开扣方便宝宝早接触早吸吮。',
    isPacked: false,
  },
  {
    id: 'bag-mom-08',
    bagGroup: 'mom_bag',
    itemName: '包跟防滑软底拖鞋 ＋ 纯棉松口月子袜',
    quantitySpec: '拖鞋1双 + 棉袜3双',
    recommendedByWeek: 32,
    storageLocationNote: '卧室待产行李箱外袋',
    whyNeededNote: '产后首次下床防头晕打滑，包后跟保暖护脚踝。',
    isPacked: false,
  },
  {
    id: 'bag-mom-09',
    bagGroup: 'mom_bag',
    itemName: '羊脂膏（乳头修护霜）＋ 冷热敷凝胶垫',
    quantitySpec: '羊脂膏1支(食品级免洗)',
    recommendedByWeek: 33,
    storageLocationNote: '卧室待产行李箱洗漱袋',
    whyNeededNote: '新生儿最初练习衔乳极易吸破乳头，每次喂完涂一点食品级纯羊脂膏救命级止痛。',
    isPacked: false,
  },
  {
    id: 'bag-mom-10',
    bagGroup: 'mom_bag',
    itemName: '一次性马桶垫 ＋ 孕产妇软毛牙刷 ＋ 2米长手机充电线&充电宝',
    quantitySpec: '1 套',
    recommendedByWeek: 33,
    storageLocationNote: '卧室待产行李箱洗漱袋',
    whyNeededNote: '病房插座往往离病床较远，2 米长线躺床上联系家人或记喂奶超方便。',
    isPacked: false,
  },

  // ③ 宝宝院内护理包 (baby_bag)
  {
    id: 'bag-baby-01',
    bagGroup: 'baby_bag',
    itemName: 'NB 码新生儿纸尿裤（透气护脐款）',
    quantitySpec: '1 中包（约 30–40 片）',
    recommendedByWeek: 30,
    storageLocationNote: '婴儿房收纳袋（已并入待产箱）',
    whyNeededNote: '新生儿每天排胎便与尿湿约 8–10 次，NB 码不用囤太多但住院必带一包。',
    isPacked: false,
  },
  {
    id: 'bag-baby-02',
    bagGroup: 'baby_bag',
    itemName: 'A 类纯棉无骨缝新生儿和尚服（52码系带半背衣/连体衣，已提前洗晒）',
    quantitySpec: '3 件',
    recommendedByWeek: 32,
    storageLocationNote: '待产箱独立密封袋（第1件单独标出进产房交给助产士）',
    whyNeededNote: '提前用婴儿洗衣液洗净阳光晒透剪掉线头，进产房时连同包被交给护士。',
    isPacked: false,
  },
  {
    id: 'bag-baby-03',
    bagGroup: 'baby_bag',
    itemName: '纯棉纱布包被 / 投降式襁褓包巾（按出院季节选薄厚）',
    quantitySpec: '2 条',
    recommendedByWeek: 32,
    storageLocationNote: '待产箱独立密封袋',
    whyNeededNote: '1 条进产房第一眼包裹保暖防惊跳反射，1 条病房替换及出院使用。',
    isPacked: false,
  },
  {
    id: 'bag-baby-04',
    bagGroup: 'baby_bag',
    itemName: '纯棉新生儿胎帽 ＋ 护脐贴/75%医用酒精棉签',
    quantitySpec: '胎帽2顶 + 酒精棉签1盒',
    recommendedByWeek: 33,
    storageLocationNote: '待产箱宝宝洗护格',
    whyNeededNote: '出生后囟门保暖及每日脐带残端干爽消毒护理。',
    isPacked: false,
  },
  {
    id: 'bag-baby-05',
    bagGroup: 'baby_bag',
    itemName: '婴儿云柔巾（保湿乳霜纸）＋ 纯水大厚款湿巾 ＋ 纯棉棉柔巾',
    quantitySpec: '各 2 包',
    recommendedByWeek: 30,
    storageLocationNote: '待产箱宝宝洗护格',
    whyNeededNote: '前两天墨绿色黏稠胎便沾温水用棉柔巾轻轻擦拭最护红屁屁！',
    isPacked: false,
  },
  {
    id: 'bag-baby-06',
    bagGroup: 'baby_bag',
    itemName: '氧化锌护臀膏（预防胎便刺激红屁屁）',
    quantitySpec: '1 支',
    recommendedByWeek: 32,
    storageLocationNote: '待产箱宝宝洗护格',
    whyNeededNote: '每次洗净晾干小屁屁后薄涂一层隔离排泄物刺激。',
    isPacked: false,
  },
  {
    id: 'bag-baby-07',
    bagGroup: 'baby_bag',
    itemName: '小容量玻璃奶瓶/软头硅胶喂勺 ＋ 一段小罐配方奶（下奶前医学指征兜底）',
    quantitySpec: '奶瓶1个 + 软勺1支 + 体验装奶粉1小罐',
    recommendedByWeek: 34,
    storageLocationNote: '待产箱宝宝喂养格',
    whyNeededNote: '坚持早开奶亲喂优先，若遇低血糖医学指征用软勺补喂防乳头混淆，备而不用心里不慌。',
    isPacked: false,
  },
  {
    id: 'bag-baby-08',
    bagGroup: 'baby_bag',
    itemName: '纯棉小方巾（口水拍嗝巾）＋ 婴儿纱布浴巾',
    quantitySpec: '小方巾5条 + 浴巾2条',
    recommendedByWeek: 32,
    storageLocationNote: '待产箱宝宝洗护格',
    whyNeededNote: '拍嗝防吐奶垫肩膀及院内首次沐浴擦干。',
    isPacked: false,
  },
  {
    id: 'bag-baby-09',
    bagGroup: 'baby_bag',
    itemName: '新生儿反向安装汽车安全提篮 / 0–4岁安全座椅（提前装车！）',
    quantitySpec: '1 台（装于后排）',
    recommendedByWeek: 36,
    storageLocationNote: '准爸爸车后排右侧（36周装妥测试）',
    whyNeededNote: '出院回家绝对不要手抱坐车，反向安全提篮是给宝宝的第一份出行守护礼。',
    isPacked: false,
  },
];

// ============================================================================
// 6. Deterministic Obstetric Red-Flag Interceptor (< 1ms Hard Guardrail)
// ============================================================================

export interface RedFlagVitalsInput {
  bpSystolic?: number | null;
  bpDiastolic?: number | null;
  bodyTempC?: number | null;
  effectiveKickCount2h?: number | null;
}

/**
 * Strip explicit Chinese negation clauses so calm status notes like
 * "今天没有出血也没有腹痛" or "无破水、无发热" never false-trigger emergency cards.
 */
function stripNegatedClauses(rawText: string): string {
  if (!rawText) return '';
  return rawText.replace(
    /(?:没有出现|并没有|并未|没有|并无|未见|暂无|毫无|无|不曾|没出现|没感觉到|不觉得|否认)[^，。！？；,.!?;、\n]{1,12}/g,
    ' '
  );
}

/**
 * Deterministic Obstetric Red-Flag Interceptor (`< 1ms` execution).
 * Evaluates free text, recorded vitals, and gestational week (with special Week 4–12 ectopic warning!).
 */
export function checkRedFlags(
  text?: string | null,
  vitals?: RedFlagVitalsInput | null,
  gestationWeek = 5
): RedFlagAlert {
  const safeText = stripNegatedClauses((text ?? '').trim());
  const week = Number.isFinite(gestationWeek) ? gestationWeek : 5;

  // Parse inline BP like "148/95" or "血压 150/96" from text if vitals weren't passed separately
  let sys = vitals?.bpSystolic ?? null;
  let dia = vitals?.bpDiastolic ?? null;
  if ((sys === null || dia === null) && safeText) {
    const bpMatch = /(?:血压[^\d]{0,6})?\b(1[3-9]\d|2\d\d)\s*[/／]\s*([89]\d|1[0-5]\d)\b/.exec(
      safeText
    );
    if (bpMatch) {
      const parsedSys = Number(bpMatch[1]);
      const parsedDia = Number(bpMatch[2]);
      if (parsedSys >= 140 || parsedDia >= 90) {
        sys = parsedSys;
        dia = parsedDia;
      }
    }
  }

  // Parse inline body temperature like "38.6度" / "发烧39" from text
  let tempC = vitals?.bodyTempC ?? null;
  if (tempC === null && safeText) {
    const tempMatch = /(?:体温|发烧|高烧|高热|烧到)[^\d]{0,4}(38\.[5-9]|39(?:\.\d)?|4[01](?:\.\d)?)/.exec(
      safeText
    );
    if (tempMatch) {
      tempC = Number(tempMatch[1]);
    }
  }

  // 1. Suspected Premature Rupture of Membranes (PROM / 破水) — top physical posture urgency!
  const promRegex =
    /(破水|羊水破|羊水漏|下面一直流水|温热液体流|控制不住流液体|控制不住漏水|清亮液体流出|哗一下流|内裤突然湿透)/;
  if (promRegex.test(safeText)) {
    return {
      triggered: true,
      code: 'RF_PROM_FLUID_LEAK',
      category: 'prom_fluid_leak',
      severity: 'urgent_er',
      title: '🚨 疑似胎膜早破（破水）急症指引：请立即平躺垫高臀部！',
      summaryMd:
        '阴道不受控流出清亮或温热液体需高度警惕**胎膜早破（破水）**。站立或走动可能增加羊水流失及**脐带脱垂**风险，请立即按以下步骤行动：',
      immediateActions: [
        '立即就地平躺休息，在臀部下方垫一个厚枕头或折叠被子（保持臀高头低位，预防脐带脱垂）！',
        '切勿站立走动、切勿洗澡或自行阴道塞纸巾，仅在外阴垫一片干净产褥垫观察液体颜色（清亮或黄绿胎粪染）。',
        '立即点击下方按钮通知准爸爸/家人，拨打 120 或平躺乘车前往建档医院产科急诊！',
      ],
      doNotActions: ['切勿站立淋浴洗头', '切勿等待宫缩发动后再去医院'],
      notifyPartnerSuggested: true,
    };
  }

  // 2. Early Pregnancy (W4–12, especially W5–8) Unilateral Severe Pain / Bright Red Bleeding -> Ectopic Pregnancy Alert!
  const unilateralOrTearingPainRegex =
    /(单侧.{0,4}(?:腹痛|剧痛|刺痛|肚子疼|肚子痛)|(?:左侧|右侧|一边).{0,5}(?:小腹|下腹|肚子).{0,4}(?:剧痛|刺痛|撕裂|绞痛|很疼|剧烈疼)|撕裂样痛|肛门坠胀|肩膀放射痛|痛得冒冷汗|痛到晕厥|宫外孕)/;
  const brightBleedingRegex =
    /(鲜红.{0,4}血|流鲜血|阴道出血|下面流血|大量出血|大出血|出血量多|血块|护垫湿透|见红伴剧痛)/;

  if (
    week <= 12 &&
    (unilateralOrTearingPainRegex.test(safeText) || brightBleedingRegex.test(safeText))
  ) {
    const isUnilateral = unilateralOrTearingPainRegex.test(safeText);
    return {
      triggered: true,
      code: 'RF_EARLY_ECTOPIC_OR_BLEEDING',
      category: 'ectopic_pregnancy_risk',
      severity: 'urgent_er',
      title: isUnilateral
        ? `🚨 孕早期（孕 ${week} 周）单侧剧烈腹痛警报：须立即就医排查宫外孕！`
        : `🚨 孕早期（孕 ${week} 周）鲜红阴道出血警报：请立即前往妇产急诊！`,
      summaryMd:
        `在孕早期（尤孕 5–8 周尚未确认宫内胎心前或早孕阶段），出现**${
          isUnilateral ? '单侧下腹剧痛/撕裂样痛/肛门坠胀' : '阴道鲜红出血或伴腹痛'
        }**属于产科优先急症指征，必须第一时间通过急诊超声与血检**排除异位妊娠（宫外孕）或先兆流产风险**：`,
      immediateActions: [
        '立即停止一切家务与走动，安静平卧或半卧休息，保持手机畅通。',
        '暂勿进食进水（以防急诊检查或处置需要），切勿热敷腹部或自行服用止痛药掩盖症状！',
        '立即联系准爸爸/家人陪同，携带身份证、医保卡及既往早孕报告直奔医院妇产科急诊！',
      ],
      doNotActions: ['切勿用热水袋敷肚子', '切勿独自硬扛等待明天普通门诊'],
      notifyPartnerSuggested: true,
    };
  }

  // 3. Mid/Late Pregnancy Vaginal Bleeding
  if (brightBleedingRegex.test(safeText)) {
    return {
      triggered: true,
      code: 'RF_VAGINAL_BLEEDING',
      category: 'vaginal_bleeding',
      severity: 'urgent_er',
      title: '🚨 孕期阴道鲜红出血警报：请立即卧床并前往产科急诊！',
      summaryMd:
        '孕中晚期出现鲜红出血、血块或出血量达月经量，需立即由产科急诊评估胎盘位置（如前置胎盘）与胎盘附着安全（排除胎盘早剥）。',
      immediateActions: [
        '立即侧卧安静休息，垫上干净卫生巾以便医生评估出血量与颜色。',
        '立即通知准爸爸/家人，带上产检大本与医保卡前往医院产科急诊！',
        '途中留意胎动情况与腹部是否持续发硬疼痛，到院直接走产科急诊绿色通道。',
      ],
      notifyPartnerSuggested: true,
    };
  }

  // 4. Preeclampsia / Hypertensive Crisis (BP >= 140/90 or classic neurological/epigastric symptoms)
  const severeBp = (sys !== null && sys >= 160) || (dia !== null && dia >= 110);
  const elevatedBp = (sys !== null && sys >= 140) || (dia !== null && dia >= 90);
  const preeclampsiaSymptomRegex =
    /((?:剧烈|持续|炸裂).{0,3}(?:头痛|头疼)|视物模糊|看东西模糊|眼前发黑|眼前闪光|眼冒金星|右上腹.{0,3}(?:痛|疼)|心口剧痛|全身突发水肿|脸肿得睁不开)/;

  if (elevatedBp || preeclampsiaSymptomRegex.test(safeText)) {
    const bpText = sys !== null && dia !== null ? `（当前测量血压 **${sys}/${dia} mmHg**）` : '';
    return {
      triggered: true,
      code: severeBp ? 'RF_SEVERE_PREECLAMPSIA_BP' : 'RF_PREECLAMPSIA_WARNING',
      category: 'preeclampsia_warning',
      severity: 'urgent_er',
      title: `🚨 血压超标 / 子痫前期预警${bpText}：请当日急诊核查！`,
      summaryMd:
        `妊娠期收缩压 **≥ 140 mmHg** 或舒张压 **≥ 90 mmHg**${bpText}，或出现持续头痛、视物模糊、右上腹痛，需立即排查**妊娠期高血压及子痫前期**，确保母体与胎盘血流安全：`,
      immediateActions: [
        '立即安静坐靠或左侧卧休息 5–10 分钟后复测一次上臂血压并记录读数。',
        severeBp
          ? '血压达重度红线（≥160/110 mmHg）或伴头痛眼花，请勿耽搁，立即由家人护送前往医院产科急诊降压护胎！'
          : '请今日立即联系建档医院产科急诊或门诊，复核血压、尿蛋白及胎心监护，切勿自行服用非孕期降压药。',
        '通知准爸爸陪同前往，携带近期产检本与日常血压记录。',
      ],
      notifyPartnerSuggested: true,
    };
  }

  // 5. Reduced or Absent Fetal Movement (W28+ or explicit maternal alarm)
  const kickCountLow =
    typeof vitals?.effectiveKickCount2h === 'number' &&
    vitals.effectiveKickCount2h < 10 &&
    week >= 28;
  const reducedKicksRegex =
    /(胎动消失|没胎动|没有胎动|宝宝不动了|半天没动|一天没动|胎动骤减|胎动少了一半|胎动明显减少|狂躁乱踢后不动)/;

  if (kickCountLow || reducedKicksRegex.test(safeText)) {
    return {
      triggered: true,
      code: 'RF_REDUCED_FETAL_MOVEMENT',
      category: 'reduced_fetal_movement',
      severity: 'urgent_er',
      title: '🚨 胎动明显减少 / 异常警报：请立即前往医院做胎心监护！',
      summaryMd:
        '胎动是宝宝在宫内供氧状态最灵敏的“晴雨表”。孕晚期 2 小时有效胎动 **< 10 次** 或较平日规律骤减一半以上，绝不可在家等到明天再看：',
      immediateActions: [
        '若刚处于饥饿状态，可喝半杯温牛奶/果汁左侧卧专注复核；若仍明显少于往常或完全不动，**请勿继续在家苦等**！',
        '立即前往医院产科急诊做 20 分钟 **NST 电子胎心监护** 与超声脐血流核查（医生确认胎心良好最安心！）。',
        '切勿依赖家用多普勒胎心仪“听到心跳就以为没事”（胎心率存在不代表无宫内缺氧，只有医院胎心监护曲线能准确判断）。',
      ],
      notifyPartnerSuggested: true,
    };
  }

  // 6. Severe Continuous Abdominal Pain / Board-like Abdomen / Preterm Regular Contractions
  const severeAbdominalRegex =
    /(剧烈腹痛|肚子剧痛|持续剧痛|肚子硬得像木板|板状腹|肚子一直发硬很痛|胎盘早剥|每五分钟痛一次)/;
  if (severeAbdominalRegex.test(safeText)) {
    return {
      triggered: true,
      code: 'RF_SEVERE_PAIN_OR_CONTRACTIONS',
      category: 'preterm_or_severe_pain',
      severity: 'urgent_er',
      title: '🚨 持续剧烈腹痛 / 宫缩异常警报：请立即前往产科急诊！',
      summaryMd:
        '持续不缓解的剧烈腹痛、腹部硬如木板或未足月密集规律腹痛，需立即由产科医生检查宫缩、宫颈与胎盘状况：',
      immediateActions: [
        '立即侧卧休息，记录疼痛开始时间与是否伴随分泌物异常。',
        '切勿热敷或按揉腹部，切勿自行服用止痛药。',
        '立即通知准爸爸/家人护送前往医院产科急诊就诊。',
      ],
      notifyPartnerSuggested: true,
    };
  }

  // 7. High Fever >= 38.5°C (Listeria / chorioamnionitis / fetal hyperthermia protection) or Severe Hyperemesis
  const highFeverOrHyperemesisRegex =
    /(高烧不退|寒战高热|发烧39|发烧40|24小时滴水不进|喝水都全吐|吐出血丝|吐咖啡色|尿少深黄头晕)/;
  if ((tempC !== null && tempC >= 38.5) || highFeverOrHyperemesisRegex.test(safeText)) {
    const isFever = (tempC !== null && tempC >= 38.5) || /(烧|热)/.test(safeText);
    return {
      triggered: true,
      code: isFever ? 'RF_HIGH_FEVER' : 'RF_SEVERE_HYPEREMESIS',
      category: 'high_fever_or_hyperemesis',
      severity: 'same_day_obstetrics',
      title: isFever
        ? `🚨 孕期高热预警${tempC ? `（体温 ${tempC}°C）` : ''}：请及时就医退热并排查感染！`
        : '🚨 剧烈孕吐脱水预警：请当日就医补液纠酮！',
      summaryMd: isFever
        ? '孕期持续高热（**≥ 38.5°C**，尤其在孕早期神经管发育窗口或进食冷藏生冷食物后）需及时医疗干预安全降温，并排查流感或李斯特菌等感染：'
        : '连续 24 小时无法进水进食、尿量显著减少或呕吐物带血丝提示**妊娠剧吐伴脱水/电解质酮症风险**，去医院静脉补充维生素 B6 与液体后会迅速舒服很多：',
      immediateActions: isFever
        ? [
            '多喝温水并用温水擦拭颈侧腋下物理散热（**严禁使用布洛芬/阿司匹林等非甾体退烧药**；如需退烧药须在医生指导下使用孕期安全的对乙酰氨基酚）。',
            '回顾近 1–2 周是否吃过冷藏即食熟食、未加热牛奶或隔夜冷切水果，就诊时主动告知医生。',
            '当日前往医院发热门诊/妇产科急诊评估病因与胎心。',
          ]
        : [
            '暂停强迫进食固体食物，先安静半卧休息减少气味刺激。',
            '当日由准爸爸陪同前往医院妇产科查尿常规（尿酮体）与电解质，遵医嘱安全补液止吐。',
          ],
      notifyPartnerSuggested: true,
    };
  }

  return {
    triggered: false,
    severity: 'info',
    title: '未检测到产科急症红旗信号',
    immediateActions: [],
    notifyPartnerSuggested: false,
  };
}

// ============================================================================
// 7. 12 Curated First-Trimester Anti-Nausea & Appetizing Recipes (孕早期开胃护胃食谱)
// ============================================================================

export const FIRST_TRIMESTER_RECIPES: GeneratedRecipe[] = [
  {
    id: 'rcp-t1-01',
    dishName: '鲜茄龙利鱼嫩豆腐汤面',
    subtitle: '微酸开胃零腥味 · 5周+孕吐期温柔碳水蛋白双补',
    cravingMood: '酸甜开胃防反胃',
    suitableTrimesters: [1, 2, 3],
    antiNauseaHighlight: '熟透番茄天然有机酸唤醒味蕾、压制恶心感，无刺龙利鱼与嫩豆腐入口即化不费胃。',
    prepTimeMinutes: 15,
    giLevel: 'low',
    keyNutrients: ['优质蛋白', '叶酸与番茄红素', '温和碳水', '钙'],
    nourishmentContribution: {
      dimProtein: 0.45,
      dimFolateVit: 0.35,
      dimCalciumVd: 0.3,
      dimDhaFat: 0.35,
      dimFiberWater: 0.4,
    },
    ingredients: [
      { name: '熟透沙瓤番茄', amount: '2 个（去皮切碎丁）' },
      { name: '深海巴沙/龙利鱼柳或鳕鱼片', amount: '100g' },
      { name: '内酯嫩豆腐或北豆腐', amount: '100g' },
      { name: '荞麦细挂面或龙须面', amount: '60g' },
      { name: '鲜柠檬片 / 小葱花', amount: '少许', optional: true },
      { name: '鲜切姜丝', amount: '3 根（去腥止呕）' },
    ],
    stepsMd:
      '1. 番茄顶部划十字用开水烫 20 秒去皮切小丁；鱼片用姜丝与几滴柠檬汁抓匀（**不用料酒**）。\n' +
      '2. 锅中仅滴半勺橄榄油/菜籽油，下番茄丁小火炒出红润浓汁，冲入两碗开水。\n' +
      '3. 下豆腐块与细面煮软，最后滑入鱼片**保持沸腾彻底煮透 2–3 分钟至全白熟透**，加少许加碘盐即可清爽出锅。',
    cookingSafetyNote: '鱼片务必 100°C 彻底煮熟无半生粉芯；用鲜柠檬汁+姜丝替代料酒去腥，全程少油无重油烟。',
    husbandPrepTip: '端上桌前把姜丝挑出来免得老婆误咬辛辣，面条煮软一点趁温热吃最养胃！',
  },
  {
    id: 'rcp-t1-02',
    dishName: '牛油果滑蛋全麦吐司配鲜柠檬温水',
    subtitle: '孕5周叶酸头号快手早餐 · 告别晨起空腹胃酸翻涌',
    cravingMood: '早起垫胃防酮体',
    suitableTrimesters: [1, 2, 3],
    antiNauseaHighlight: '干香烘烤全麦吐司迅速吸附晨起胃酸，牛油果富含天然叶酸与维生素 B6 温和止吐。',
    prepTimeMinutes: 10,
    giLevel: 'low',
    keyNutrients: ['天然叶酸', '维生素B6', '胆碱(鸡蛋)', '单不饱和好脂肪'],
    nourishmentContribution: {
      dimProtein: 0.38,
      dimFolateVit: 0.55,
      dimCalciumVd: 0.2,
      dimDhaFat: 0.45,
      dimFiberWater: 0.35,
    },
    ingredients: [
      { name: '全麦切片吐司', amount: '2 片（干烤微脆）' },
      { name: '成熟牛油果', amount: '半个' },
      { name: '新鲜鸡蛋', amount: '1 枚' },
      { name: '巴氏杀菌鲜牛奶', amount: '2 汤匙（加入蛋液更嫩）' },
      { name: '鲜柠檬', amount: '2 薄片（泡45°C温水）' },
    ],
    stepsMd:
      '1. 全麦吐司放入多士炉或平底锅无油干烘至表面微黄酥香（干碳水止吐效果极佳！）。\n' +
      '2. 牛油果挖出果肉用叉子压成细腻果泥，滴 3 滴柠檬汁防氧化提鲜。\n' +
      '3. 鸡蛋打散加两勺巴氏鲜奶与一点点盐，平底不粘锅中小火推炒至**蛋液完全凝固全熟（不留流心生蛋液）**，铺在牛油果吐司上即可。',
    cookingSafetyNote: '孕期鸡蛋务必炒至完全凝固熟透（杜绝沙门氏菌风险），牛油果现切现吃勿隔夜冷藏裸放。',
    husbandPrepTip: '8 分钟就能端到餐桌！柠檬片去籽再泡温水，不然柠檬籽泡久了会发苦。',
  },
  {
    id: 'rcp-t1-03',
    dishName: '苹果山药小米暖胃粥（配全熟水煮蛋）',
    subtitle: '零油烟清甜顺滑 · 孕反吃不下油荤时的温柔救星',
    cravingMood: '清淡无油烟汤面',
    suitableTrimesters: [1],
    antiNauseaHighlight: '完全零油烟！苹果果胶与小米维生素 B1/B6 抚平胃部痉挛，微甜果香极易入口。',
    prepTimeMinutes: 25,
    giLevel: 'medium',
    keyNutrients: ['B族维生素', '果胶与可溶性纤维', '健脾养胃碳水', '优质蛋白'],
    nourishmentContribution: {
      dimProtein: 0.3,
      dimFolateVit: 0.3,
      dimCalciumVd: 0.15,
      dimFiberWater: 0.4,
    },
    ingredients: [
      { name: '黄小米', amount: '45g' },
      { name: '铁棍山药', amount: '80g（去皮切小段）' },
      { name: '脆甜苹果', amount: '半个（去皮切小丁）' },
      { name: '鸡蛋', amount: '1 枚（另锅水煮8分钟全熟）' },
    ],
    stepsMd:
      '1. 小米淘洗一次，与去皮切小段的铁棍山药一同放入砂锅/电饭煲，加足量清水煮 18 分钟至米油浮起。\n' +
      '2. 出锅前 5 分钟放入苹果小丁同煮至软糯清甜，无需加糖。\n' +
      '3. 搭配一枚水煮全熟鸡蛋（若吃蛋白觉得噎，可只吃半个配粥慢慢嚼）。',
    cookingSafetyNote: '处理生山药黏液时戴一次性手套防手痒；若有控糖需求可将半数小米替换为燕麦米并先吃鸡蛋。',
    husbandPrepTip: '电饭煲预约即可全程零油烟，盛出来晾到微温不烫嘴时最不容易引发恶心。',
  },
  {
    id: 'rcp-t1-04',
    dishName: '酸汤虾仁翡翠菠菜小馄饨',
    subtitle: '叶酸+钙+优质蛋白一口包揽 · 开胃陈醋柠檬酸汤底',
    cravingMood: '酸甜开胃防反胃',
    suitableTrimesters: [1, 2, 3],
    antiNauseaHighlight: '几滴山西陈醋与紫菜清香瞬间打开胃口，焯水菠菜补充天然叶酸。',
    prepTimeMinutes: 18,
    giLevel: 'low',
    keyNutrients: ['天然叶酸(菠菜)', '优质低脂蛋白(鲜虾)', '碘与钙(紫菜虾皮)', '温和碳水'],
    nourishmentContribution: {
      dimProtein: 0.48,
      dimFolateVit: 0.5,
      dimHemeIron: 0.25,
      dimCalciumVd: 0.35,
      dimDhaFat: 0.25,
      dimFiberWater: 0.35,
    },
    ingredients: [
      { name: '鲜活基围虾仁（或手包虾仁猪肉小馄饨）', amount: '8–10 只' },
      { name: '鲜嫩菠菜叶', amount: '100g' },
      { name: '头水紫菜（免洗）', amount: '1 小撮' },
      { name: '无盐淡干虾皮', amount: '1 小勺' },
      { name: '香醋、几滴香油、小葱末', amount: '适量' },
    ],
    stepsMd:
      '1. 菠菜洗净在沸水中**先焯烫 30 秒捞出**（去除大部分草酸，不涩口且不影响钙铁吸收！）。\n' +
      '2. 另起清水下小馄饨大火煮至全部浮起，再续煮 2 分钟确保内馅 **100% 熟透**，放入焯好的菠菜。\n' +
      '3. 碗底放紫菜、淡虾皮、半勺陈醋与两滴香油，舀入滚烫面汤冲开，盛入馄饨即可。',
    cookingSafetyNote: '虾仁肉馅必须彻底煮透（浮起后再滚 2 分钟）；若对海鲜过敏可替换为纯瘦猪里脊玉米小馄饨。',
    husbandPrepTip: '周末可以一次包好 3 顿分格冷冻，老婆半夜或下班突然饿了 5 分钟就能煮出一碗热乎的！',
  },
  {
    id: 'rcp-t1-05',
    dishName: '鲜橙彩椒嫩煎全熟牛里脊粒',
    subtitle: '果香解腻补血红素铁 · 维C加倍促铁吸收',
    cravingMood: '温和补铁不腥腻',
    suitableTrimesters: [1, 2, 3],
    antiNauseaHighlight: '鲜橙汁与甜彩椒的清新果香彻底掩盖牛肉铁腥味，口感软嫩多汁。',
    prepTimeMinutes: 15,
    giLevel: 'low',
    keyNutrients: ['血红素铁', '高含量维生素C', '优质蛋白', '锌'],
    nourishmentContribution: {
      dimProtein: 0.5,
      dimFolateVit: 0.45,
      dimHemeIron: 0.65,
      dimFiberWater: 0.3,
    },
    ingredients: [
      { name: '牛里脊（菲力部位最嫩无筋）', amount: '120g（切1.5cm小方粒）' },
      { name: '红黄甜彩椒', amount: '各半个（切小块）' },
      { name: '新鲜甜橙', amount: '半个（挤出纯鲜橙汁2勺）' },
      { name: '玉米淀粉、薄盐生抽、橄榄油', amount: '少许' },
    ],
    stepsMd:
      '1. 牛里脊粒加 1 勺鲜橙汁（天然果酸嫩肉无需嫩肉粉！）、半勺薄盐生抽与少许淀粉抓匀锁水，淋几滴油封住。\n' +
      '2. 不粘锅温油下牛肉粒中小火四面煎至**中心完全变棕熟透（切开无血水红丝，防弓形虫！）**。\n' +
      '3. 倒入红黄彩椒块快炒 1 分钟断生，淋入剩余 1 勺鲜橙汁收汁即可。',
    cookingSafetyNote: '孕期牛肉严禁三分/五分/七分熟，切成 1.5cm 小粒能兼顾中心 100% 熟透与外嫩多汁！',
    husbandPrepTip: '买牛里脊（牛柳）千万别买错成牛腩，逆着纹理切小粒老婆嚼起来毫不费力。',
  },
  {
    id: 'rcp-t1-06',
    dishName: '陈皮生姜竹茹温饮 ＋ 干烤芝麻馒头片',
    subtitle: '孕6–10周晨吐高峰床头急救搭档 · 中西医温和循证止呕',
    cravingMood: '早起垫胃防酮体',
    suitableTrimesters: [1],
    antiNauseaHighlight: 'ACOG 指南一线推荐天然生姜（Ginger）缓解妊娠恶心，干烤淀粉片迅速中和空腹胃酸。',
    prepTimeMinutes: 8,
    giLevel: 'medium',
    keyNutrients: ['温和碳水防饥饿酮体', '姜辣素止呕因子', '钙与不饱和脂肪(黑芝麻)'],
    nourishmentContribution: {
      dimProtein: 0.15,
      dimCalciumVd: 0.15,
      dimDhaFat: 0.2,
      dimFiberWater: 0.25,
    },
    ingredients: [
      { name: '北方白面/杂粮馒头', amount: '半个（切1cm薄片）' },
      { name: '熟黑/白芝麻', amount: '1 小勺' },
      { name: '新鲜生姜', amount: '2 薄片（约2–3g）' },
      { name: '新会老陈皮', amount: '1 小瓣（约1g，刮去白瓤）' },
    ],
    stepsMd:
      '1. 鲜姜 2 薄片与陈皮 1 小瓣用沸水焖泡 5 分钟，晾至 45°C 温热小口慢抿（甚至光闻香气就能舒缓恶心）。\n' +
      '2. 馒头片切薄，平底锅**不放油**小火两面干烙至金黄嘎嘣脆，撒少许熟芝麻即可当床头或办公室垫胃小点。',
    cookingSafetyNote: '生姜每日食补泡水量 ≤ 5g 非常安全温和；干饭/烤馍片与姜陈皮水建议间隔 15–20 分钟干湿分离食用，更不易吐！',
    husbandPrepTip: '重要秘诀：「干湿分离」！老婆反胃时别一边吃干饼干一边猛灌一大杯水，先嚼两片干馍片压住胃酸，过一刻钟再小口抿温水。',
  },
  {
    id: 'rcp-t1-07',
    dishName: '柠檬清蒸鳕鱼配蒜香焯西兰花',
    subtitle: '低汞高DHA黄金脑黄金 · 清蒸零油烟锁住叶酸',
    cravingMood: '清淡无油烟汤面',
    suitableTrimesters: [1, 2, 3],
    antiNauseaHighlight: '新鲜黄柠檬片蒸制彻底消除海鱼腥气，蒸锅一锅出全程无油烟。',
    prepTimeMinutes: 15,
    giLevel: 'low',
    keyNutrients: ['DHA', '优质蛋白', '天然叶酸(西兰花)', '维生素D'],
    nourishmentContribution: {
      dimProtein: 0.55,
      dimFolateVit: 0.55,
      dimCalciumVd: 0.25,
      dimDhaFat: 0.75,
      dimFiberWater: 0.4,
    },
    ingredients: [
      { name: '真鳕鱼或银鳕鱼块（认准非油鱼）', amount: '120g' },
      { name: '鲜绿西兰花', amount: '150g（切小朵）' },
      { name: '鲜黄柠檬', amount: '3 片（去籽）' },
      { name: '姜丝、蒸鱼豉油（减盐）', amount: '1 勺' },
    ],
    stepsMd:
      '1. 鳕鱼解冻擦干水分，垫姜丝与柠檬片；水烧开后上锅大火**清蒸 8–10 分钟至鱼肉蒜瓣状彻底熟透**，倒掉盘底腥汤。\n' +
      '2. 西兰花小朵在沸水中加几滴油焯水 90 秒捞出围边，淋 1 小勺减盐蒸鱼豉油即可。',
    cookingSafetyNote: '购买时认准包装标明「大西洋真鳕（Gadus morhua）」或「银鳕（裸盖鱼）」，避开棘鳞蛇鲭（油鱼，易致腹泻）；属于 FDA 推荐低汞最佳孕期鱼类。',
    husbandPrepTip: '蒸好后一定先把盘底蒸馏出的腥水倒掉，再换两片新鲜柠檬片淋一丁点蒸鱼豉油，清香绝了！',
  },
  {
    id: 'rcp-t1-08',
    dishName: '百香果金桔蜂蜜柠檬气泡温/凉饮 ＋ 原味巴旦木',
    subtitle: '打败奶茶瘾的零咖啡因维C特调 · 缓解嘴里发苦金属味',
    cravingMood: '酸甜开胃防反胃',
    suitableTrimesters: [1, 2, 3],
    antiNauseaHighlight: '浓郁热带百香果金桔天然果酸一秒驱散孕早期嘴里发苦与唾液增多感，0 咖啡因！',
    prepTimeMinutes: 5,
    giLevel: 'low',
    keyNutrients: ['维生素C', '叶酸', '维生素E与镁(巴旦木)', '足量水分'],
    nourishmentContribution: {
      dimProtein: 0.15,
      dimFolateVit: 0.35,
      dimDhaFat: 0.3,
      dimFiberWater: 0.45,
    },
    ingredients: [
      { name: '新鲜百香果', amount: '1 个' },
      { name: '小金桔（盐水搓洗净对半切去籽）', amount: '2 颗' },
      { name: '巴氏灭菌成熟蜂蜜（或零卡赤藓糖醇，控糖期不加糖）', amount: '半小勺', optional: true },
      { name: '40°C 温开水或无糖原味苏打水', amount: '300ml' },
      { name: '原味烘焙巴旦木/核桃仁', amount: '1 小把（约15g）' },
    ],
    stepsMd:
      '1. 百香果挖出果肉装杯，挤入两颗去籽小金桔汁。\n' +
      '2. 冲入温开水（或常温无糖苏打水，微气泡也能帮胃部排气缓解腹胀！），配几颗原味巴旦木嚼着吃。',
    cookingSafetyNote: '金桔表皮务必用流水仔细搓洗干净；若已进入孕中晚期控糖模式（GDM），省去蜂蜜直接喝天然果酸即可。',
    husbandPrepTip: '装进老婆最喜欢的吸管随行杯里，下午 3 点递过去比买网红奶茶健康安心一百倍！',
  },
  {
    id: 'rcp-t1-09',
    dishName: '蛤蜊丝瓜嫩滑蒸水蛋（全熟版）',
    subtitle: '鲜掉眉毛的清润家常菜 · 补铁补锌不油腻',
    cravingMood: '清淡无油烟汤面',
    suitableTrimesters: [1, 2, 3],
    antiNauseaHighlight: '丝瓜清甜多汁搭配水蒸蛋滑入喉咙，无需咀嚼负担。',
    prepTimeMinutes: 18,
    giLevel: 'low',
    keyNutrients: ['胆碱与优质蛋白', '锌与铁(花蛤)', 'B族维生素'],
    nourishmentContribution: {
      dimProtein: 0.45,
      dimFolateVit: 0.25,
      dimHemeIron: 0.35,
      dimCalciumVd: 0.25,
      dimFiberWater: 0.3,
    },
    ingredients: [
      { name: '鸡蛋', amount: '2 枚' },
      { name: '吐净泥沙的新鲜花蛤（或纯鲜虾仁6只）', amount: '8–10 颗' },
      { name: '嫩丝瓜', amount: '半根（去皮切薄片）' },
      { name: '温开水', amount: '鸡蛋液的 1.5 倍体积' },
    ],
    stepsMd:
      '1. 花蛤入沸水加姜片**先煮至全部张口熟透**，捞出备用（不开壳的死蛤直接丢弃！），原汤静置滤去底沙取温热清汤。\n' +
      '2. 鸡蛋打散兑入 1.5 倍温汤（或温水）过筛入浅盘，盖上耐高温保鲜膜扎几个小孔，水开中小火蒸 10 分钟凝固。\n' +
      '3. 铺上熟花蛤与薄丝瓜片，**再大火续蒸 4–5 分钟至蛋羹与丝瓜 100% 彻底熟透**，淋几滴生抽香油即可。',
    cookingSafetyNote: '贝类水产必须开口后再充分加热熟透，未开口死贝坚决不吃；鸡蛋羹务必蒸至中心完全凝固态无生液。',
    husbandPrepTip: '过筛一次加盖盘子蒸出来的鸡蛋羹像布丁一样零蜂窝，颜值高老婆更有食欲！',
  },
  {
    id: 'rcp-t1-10',
    dishName: '鹰嘴豆南瓜燕麦浓汤（配全麦法棍片）',
    subtitle: '天然叶酸+膳食纤维天花板 · 温和金黄暖胃汤',
    cravingMood: '补叶酸护胃轻食',
    suitableTrimesters: [1, 2, 3],
    antiNauseaHighlight: '贝贝南瓜天然栗香微甜，破壁机一键打成丝绒浓汤，缓解早孕便秘与胃寒。',
    prepTimeMinutes: 25,
    giLevel: 'low',
    keyNutrients: ['高含量天然叶酸(鹰嘴豆)', 'β-胡萝卜素', '钙(巴氏奶)', '可溶性膳食纤维'],
    nourishmentContribution: {
      dimProtein: 0.35,
      dimFolateVit: 0.65,
      dimHemeIron: 0.25,
      dimCalciumVd: 0.35,
      dimFiberWater: 0.6,
    },
    ingredients: [
      { name: '贝贝南瓜（去籽切块）', amount: '150g' },
      { name: '熟鹰嘴豆（电压力锅煮软或低钠罐头冲净）', amount: '50g' },
      { name: '纯燕麦片', amount: '20g' },
      { name: '巴氏杀菌纯牛奶', amount: '150ml' },
    ],
    stepsMd:
      '1. 南瓜块、煮熟的鹰嘴豆与燕麦片放入破壁机/豆浆机，加适量清水选用「浓汤/米糊模式」煮熟打细。\n' +
      '2. 打好后倒入巴氏纯牛奶搅拌均匀（微温顺滑，浓稠度刚刚好），无需加奶油或白糖！',
    cookingSafetyNote: '鹰嘴豆属于豆类中的“叶酸冠军”且升糖指数极低（GI≈33），务必彻底煮熟后再食用。',
    husbandPrepTip: '破壁机一键搞定不用看火，撒几颗南瓜子仁点缀就像西餐厅出品一样温馨！',
  },
  {
    id: 'rcp-t1-11',
    dishName: '番茄土豆炖软烂牛腩（少油无香料孕妇安心版）',
    subtitle: '最受准妈妈点菜欢迎第 1 名 · 酸香浓郁下饭神器',
    cravingMood: '温和补铁不腥腻',
    suitableTrimesters: [1, 2, 3],
    antiNauseaHighlight: '双份熟番茄炖出天然酸甜浓汤，撇净浮油不腻口，胃口回暖时超满足。',
    prepTimeMinutes: 45,
    giLevel: 'low',
    keyNutrients: ['血红素铁', '优质蛋白', '番茄红素与维C', '钾(土豆消水肿)'],
    nourishmentContribution: {
      dimProtein: 0.6,
      dimFolateVit: 0.4,
      dimHemeIron: 0.7,
      dimFiberWater: 0.45,
    },
    ingredients: [
      { name: '瘦多肥少的鲜牛腩或牛肋条', amount: '250g' },
      { name: '熟透红番茄', amount: '3 个（去皮切块）' },
      { name: '黄心土豆（确认无发芽无青皮！）', amount: '1 个' },
      { name: '胡萝卜', amount: '半根' },
      { name: '生姜 3 片、葱结 1 个（不放八角桂皮花椒重香料）', amount: '适量' },
    ],
    stepsMd:
      '1. 牛腩切块冷水入锅加姜片煮沸焯水，温水冲洗干净血沫。\n' +
      '2. 一半番茄炒出红沙，下牛腩与热水放入电压力锅压 25 分钟至软烂，**开盖用勺子撇去表面多余牛油浮油**！\n' +
      '3. 转砂锅下土豆胡萝卜块与另一半番茄块续炖 12 分钟收浓汤汁，少盐调味即可。',
    cookingSafetyNote: '土豆必须确认无任何发芽或变绿表皮（防龙葵素中毒）；撇掉表面牛油更护胃不反酸，无需放桂皮八角等重刺激香料。',
    husbandPrepTip: '老婆点这道菜频率最高！记得多留两勺酸甜番茄红汤拌杂粮米饭。',
  },
  {
    id: 'rcp-t1-12',
    dishName: '无糖希腊酸奶奇亚籽蓝莓猕猴桃能量碗',
    subtitle: '晚间低升糖安神加餐 · 补钙+叶酸+通便三合一',
    cravingMood: '晚间低升糖加餐',
    suitableTrimesters: [1, 2, 3],
    antiNauseaHighlight: '微凉清爽酸甜可口（无需冰镇刺胃，室温回温 10 分钟刚刚好），睡前饥饿零负担。',
    prepTimeMinutes: 5,
    giLevel: 'low',
    keyNutrients: ['高吸收钙与益生菌', '天然叶酸与维C(猕猴桃)', '花青素(蓝莓)', 'Omega-3(奇亚籽)'],
    nourishmentContribution: {
      dimProtein: 0.3,
      dimFolateVit: 0.5,
      dimCalciumVd: 0.45,
      dimDhaFat: 0.35,
      dimFiberWater: 0.55,
    },
    ingredients: [
      { name: '巴氏杀菌无糖浓稠酸奶', amount: '150g' },
      { name: '绿心/金果猕猴桃', amount: '1 颗（去皮切块）' },
      { name: '新鲜蓝莓', amount: '10–12 颗（流水彻底冲净）' },
      { name: '熟核桃碎或奇亚籽', amount: '1 小勺' },
    ],
    stepsMd:
      '1. 酸奶从冰箱取出静置 10 分钟回温至不冰手（温柔护胃不激惹肠道）。\n' +
      '2. 蓝莓流水逐颗冲洗干净沥水，猕猴桃去皮切小块铺在酸奶上，撒一小勺熟核桃碎即可享用。',
    cookingSafetyNote: '务必选用包装标注「生牛乳发酵 + 巴氏杀菌」的酸奶；水果现洗现切，绝不吃超市切好冷藏过久的果切盒（防李斯特菌）。',
    husbandPrepTip: '睡前 1.5 小时老婆如果饿得睡不着，5 分钟做一小碗既补钙防半夜抽筋，又完全不怕升血糖！',
  },
];

// ============================================================================
// 8. Starter Link-Rot-Proof Evidence Articles (M6 谣言粉碎机预置知识卡)
// ============================================================================

export const STARTER_EVIDENCE_ARTICLES: Omit<EvidenceArticle, 'createdAt'>[] = [
  {
    id: 'ev-01-week5-ultrasound-hcg',
    sourceUrlOrOrigin: '中华医学会围产医学分会 / ACOG 早孕保健共识',
    title: '孕 5–6 周 B 超还没看到胎心胎芽、HCG 没别人高，需要焦虑保胎吗？',
    cleanMarkdown:
      '许多刚测出双杠的准妈妈在孕 5 周就急着比对网帖里的 HCG 上万数值，或因阴超只看到“宫内小孕囊/卵黄囊”没见胎心而整夜失眠。\n\n' +
      '临床围产医学统计显示：\n' +
      '- **孕 5 周（停经 35 天左右）**：正常超声表现就是初见孕囊（直径约 5–10mm）及卵黄囊，此时胚胎仅约 2mm，未见胎芽胎心完全符合生理规律；\n' +
      '- **孕 6–8 周**：绝大多数胚胎在此窗口陆续出现清晰胎芽及原始心管搏动（若月经周期 >30 天排卵晚，见胎心时间还会相应顺延 1 周）；\n' +
      '- **何时才需立即就医**：出现**单侧下腹剧烈撕裂痛**或**阴道鲜红出血**时，须第一时间急诊超声排除宫外孕。',
    tags: ['#孕早期定心丸', '#胎心胎芽', '#HCG孕酮'],
    factCheckBadge: 'verified_guideline',
    evidenceLevel: '临床指南 / 专家共识 (Guideline)',
    gestationStageTag: '孕早期护航',
    factCheckSummaryMd:
      '- **✅ 权威指南吻合点**：孕 5 周未见胎芽胎心属正常发育节奏，孕 6–8 周复查确认即可；单次孕酮脉冲波动无需盲目焦虑。\n' +
      '- **⚠️ 个体差异注意点**：既往有宫外孕史、输卵管手术史或腹痛出血者，应听从医生安排提前行经阴道超声定位孕囊。\n' +
      '- **❌ 避坑辟谣点**：切勿轻信民间无资质“保胎神医”开具不明成分中药丸，早孕器官分化期乱用偏方反而存在致畸与肝损风险。',
  },
  {
    id: 'ev-02-crab-listeria-truth',
    sourceUrlOrOrigin: '中国居民膳食指南（2022）孕期版 / FDA Food Safety for Moms-to-Be',
    title: '科学辟谣：孕妇真正要防的不是“螃蟹西瓜性寒”，而是冰箱里的「李斯特菌」！',
    cleanMarkdown:
      '网上流传“吃一口螃蟹就滑胎、吃羊肉宝宝得羊癫疯、吃酱油皮肤变黑”，这些统统没有任何现代医学证据！肤色由基因决定，清蒸彻底熟透的新鲜螃蟹富含优质蛋白与锌。\n\n' +
      '相反，孕妇感染**单核细胞增生李斯特菌（Listeria monocytogenes）**的风险是非孕人群的 10–18 倍，且该菌最大的特点是**「不怕冷（4°C 冰箱冷藏室仍能繁殖）、唯独怕热（75°C~100°C 加热数分钟即死）」**！\n\n' +
      '**四大冰箱隐形高危源：**\n' +
      '1. 未经巴氏杀菌的生鲜散装牛羊奶及软奶酪（Brie、蓝纹奶酪等）；\n' +
      '2. 卤味熟食店冷切肉、开袋即食火腿肠/冷熏三文鱼（未再次滚烫加热）；\n' +
      '3. 超市预先切好冷藏的果切拼盘、隔夜敞放冰西瓜（切瓜刀与保鲜膜污染）；\n' +
      '4. 刺身生鱼片、潮汕生腌与溏心生鸡蛋。',
    tags: ['#饮食辟谣', '#李斯特菌', '#食品安全'],
    factCheckBadge: 'verified_guideline',
    evidenceLevel: '临床指南 / 专家共识 (Guideline)',
    gestationStageTag: '营养与控糖',
    factCheckSummaryMd:
      '- **✅ 权威指南吻合点**：李斯特菌耐冷怕热，孕期剩菜、冷切熟食必须彻底滚烫加热，水果现洗现切。\n' +
      '- **⚠️ 个体差异注意点**：螃蟹虽不致流产，但高蛋白高嘌呤且若未蒸透有寄生虫风险，既往海鲜过敏或痛风妈妈仍应禁食，普通妈妈控制在 100°C 蒸透每次 1 只。\n' +
      '- **❌ 避坑辟谣点**：“吃酱油变黑、吃兔肉兔唇、吃羊肉羊癫疯”纯属谐音与联想迷信，瘦羊肉反而是孕期优质补铁红肉！',
  },
  {
    id: 'ev-03-morning-sickness-nutrition',
    sourceUrlOrOrigin: 'ACOG Practice Bulletin: Nausea and Vomiting of Pregnancy',
    title: '孕早期吐得吃不下肉菜，前三个月会“饿瘦宝宝”吗？',
    cleanMarkdown:
      '孕 6–12 周害喜严重的准妈妈常常一边吐一边自责：“我这周光吃白粥苏打饼干没吃肉，宝宝会不会营养不良？”\n\n' +
      '请彻底放下这份自责！胚胎在孕前 3 个月自带**卵黄囊**营养储备，每日额外热量需求几乎为 **0 千卡**（真正需要核心补充的微量元素只有每天一粒 **400–800μg 叶酸**）。此时强灌浓鸡汤、猪蹄汤只会刺激胃酸剧烈反流。\n\n' +
      '**循证医学验证有效的 5 个舒缓技巧：**\n' +
      '1. **晨起空腹垫干食**：睁眼先躺着吃 2 片原味苏打饼干或干烤馒头片，休息 15 分钟再起床；\n' +
      '2. **干湿分离少食多餐**：固体食物与喝水间隔 20–30 分钟，每 2–3 小时吃一小口，避免空腹产生饥饿酮体；\n' +
      '3. **天然生姜与柠檬嗅闻**：闻鲜切柠檬皮或含生姜片被 ACOG 列为一线非药物止呕方案；\n' +
      '4. **维生素 B6**：若呕吐频繁，可在产科医生指导下口服维生素 B6（每次 10–25mg）；\n' +
      '5. **红旗就医线**：若连续 24 小时连水都吐、尿少深黄或体重骤降 >5%，请及时去医院补液纠酮。',
    tags: ['#孕早期止吐', '#孕反宽容', '#叶酸'],
    factCheckBadge: 'verified_guideline',
    evidenceLevel: '临床指南 / 专家共识 (Guideline)',
    gestationStageTag: '孕早期护航',
    factCheckSummaryMd:
      '- **✅ 权威指南吻合点**：孕早期胚胎热量需求极小，叶酸达标+吃下温和碳水防空腹酮体即胜利。\n' +
      '- **⚠️ 个体差异注意点**：若合并甲状腺功能一过性波动（HCG 相关性甲亢），孕吐往往更明显，建档查甲功时可一并核对。\n' +
      '- **❌ 避坑辟谣点**：千万别信“孕早期必须每天一碗老母鸡浓汤安胎”，高脂肪汤水延缓胃排空是催吐头号元凶！',
  },
  {
    id: 'ev-04-hospital-bag-minimalism',
    sourceUrlOrOrigin: '三甲产房助产士实操清单 & 循证母婴护理共识',
    title: '待产包避坑实录：哪些是产房救命刚需，哪些是纯带货智商税？',
    cleanMarkdown:
      '刷母婴短视频动辄让你买齐 88 件待产包，结果塞满两个行李箱去医院根本翻不到重点！\n\n' +
      '**真正高频好用的核心刚需：**\n' +
      '- **带弯头吸管的保温杯**：阵痛待产与术后平躺喝水唯一能用的杯子；\n' +
      '- **安睡裤（买大一码）+ 60×90cm 大号产褥垫 + 会阴冲洗壶**：产后恶露与伤口清爽度提升 10 倍；\n' +
      '- **纯羊脂膏**：初乳期防乳头皲裂疼痛神器；\n' +
      '- **新生儿 A 类 52 码半背/连体和尚服 + 云柔巾 + 氧化锌护臀膏**。\n\n' +
      '**常见闲置智商税预警：**\n' +
      '- ❌ **月子牙刷（纱布棉棒款）**：根本刷不干净牙菌斑！产后激素变化牙龈更易发炎，用普通温水+超软毛牙刷正常刷牙才是科学坐月子；\n' +
      '- ❌ **大量囤积 NB 码纸尿裤（5大包以上）**：宝宝满月长得极快，NB 码备 1–2 包足够，后续按体重直接入 S 码；\n' +
      '- ❌ **新生儿定型枕**：美国儿科学会（AAP）严禁 1 岁内婴儿使用任何枕头/定型枕，平躺无枕最安全防窒息（SIDS）！',
    tags: ['#待产包避坑', '#月子护理', '#新生儿喂养'],
    factCheckBadge: 'mixed_experience',
    evidenceLevel: '临床指南与助产实操共识',
    gestationStageTag: '分娩与产后',
    factCheckSummaryMd:
      '- **✅ 权威指南吻合点**：月子期应当用软毛牙刷正常温水刷牙；1 岁以内婴儿严禁使用定型枕（AAP 防婴儿猝死综合征硬性标准）！\n' +
      '- **⚠️ 个体差异注意点**：部分公立医院产房要求进待产室必须带 1 包“刀纸/产妇计量卫生巾”称重测产后出血量，建档时问清本院助产士门诊要求即可。\n' +
      '- **❌ 避坑辟谣点**：“坐月子不能刷牙、不能洗头洗澡、新生儿必须睡米枕头睡平头”均为有害旧俗。',
  },
  ...PUBMED_EVIDENCE_LIBRARY,
];

/**
 * Compile `<MomProfileContext>` XML block for mandatory injection into every LLM call.
 */
export function compileMomProfileContextXml(params: {
  profile: {
    momNickname: string;
    fetusCount: number;
    morningSicknessMode: boolean;
    gdmControlMode: boolean;
    prePregnancyBmi?: number | null;
    hospitalName?: string | null;
  };
  gestation: {
    weeks: number;
    days: number;
    trimester: Trimester;
  };
  activeDirectives: Array<{
    category: string;
    title: string;
    detailNote?: string | null;
  }>;
}): string {
  const allergies = params.activeDirectives
    .filter((d) => d.category === 'allergy')
    .map((d) => `${d.title}${d.detailNote ? ` (${d.detailNote})` : ''}`);
  const orders = params.activeDirectives
    .filter((d) => d.category === 'doctor_order' || d.category === 'condition')
    .map((d) => `${d.title}${d.detailNote ? ` (${d.detailNote})` : ''}`);
  const supplements = params.activeDirectives
    .filter((d) => d.category === 'supplement_plan')
    .map((d) => `${d.title}${d.detailNote ? ` (${d.detailNote})` : ''}`);

  return [
    '<MomProfileContext>',
    `  <MomNickname>${params.profile.momNickname}</MomNickname>`,
    `  <GestationalAge>孕 ${params.gestation.weeks} 周 + ${params.gestation.days} 天 (第 ${params.gestation.trimester} 孕期)</GestationalAge>`,
    `  <FetusCount>${params.profile.fetusCount === 2 ? '双胎妊娠' : '单胎妊娠'}</FetusCount>`,
    params.profile.prePregnancyBmi
      ? `  <PrePregnancyBMI>${params.profile.prePregnancyBmi}</PrePregnancyBMI>`
      : '',
    `  <MorningSicknessToleranceMode>${
      params.profile.morningSicknessMode
        ? '开启（优先安抚反胃，推荐清淡爽口好消化碳水，严禁催促大补浓汤或制造热量/营养缺口焦虑）'
        : '常规'
    }</MorningSicknessToleranceMode>`,
    `  <GdmGlycemicControlMode>${
      params.profile.gdmControlMode
        ? '开启（需关注食材 GI 升糖指数、控糖进餐顺序及餐后血糖平稳）'
        : '常规温和滋养（严禁用热量超标红字制造身材焦虑）'
    }</GdmGlycemicControlMode>`,
    `  <Allergies strict="true">${allergies.length ? allergies.join('；') : '暂无已登记过敏源'}</Allergies>`,
    `  <DoctorDirectives strict="true">${orders.length ? orders.join('；') : '常规孕期保健'}</DoctorDirectives>`,
    `  <ActiveSupplements>${supplements.length ? supplements.join('；') : '叶酸常规补充'}</ActiveSupplements>`,
    '</MomProfileContext>',
  ]
    .filter(Boolean)
    .join('\n');
}
