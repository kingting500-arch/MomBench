import { DatabaseSync } from 'node:sqlite';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  unlinkSync,
} from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import path from 'node:path';
import {
  computeEffectiveKickClusters,
  evaluateContractionPattern,
  type BackupSnapshotInfo,
  type CompanionChatMessage,
  type ContractionLog,
  type CreateDirectivePayload,
  type CreatePartnerWishRequest,
  type CurrentGestation,
  type EvidenceArticle,
  type ExtractedLabMetric,
  type FetalBiometry,
  type FetalKickSession,
  type FoodCategory,
  type FoodDictionaryResponse,
  type FoodSafetyItem,
  type GestationWeekGuide,
  type HaleLactationCode,
  type HospitalBagItem,
  type IngredientScan,
  type LabReport,
  type LabReportKind,
  type MaternalVital,
  type MealLog,
  type MealSlot,
  type MedSkincareCategory,
  type MedSkincareDictionaryResponse,
  type MedSkincareItem,
  type MedSkincareKind,
  type MedicalDirective,
  type PartnerWish,
  type PregnancyProfile,
  type PrenatalMilestone,
  type RecordVitalRequest,
  type SaveContractionRequest,
  type SaveFetalKickRequest,
  type SixDimNourishment,
  type SupplementType,
  type SyncEntityType,
  type SyncEvent,
  type SyncOperation,
  type TodaySummary,
  type TrafficLightLevel,
  type Trimester,
  type UpdateDirectivePayload,
  type UpdateHospitalBagItemPayload,
  type UpdateMilestonePayload,
  type UpdatePartnerWishRequest,
  type UpdateProfilePayload,
} from '@mombench/shared-contract';
import { calculateWeightGainGuidance } from './guardrails.ts';

export function todayShanghaiIso(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function addDaysIso(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const [y1, m1, d1] = fromIso.split('-').map(Number);
  const [y2, m2, d2] = toIso.split('-').map(Number);
  const t1 = Date.UTC(y1 || 2026, (m1 || 1) - 1, d1 || 1);
  const t2 = Date.UTC(y2 || 2026, (m2 || 1) - 1, d2 || 1);
  return Math.round((t2 - t1) / (24 * 3600 * 1000));
}

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const FALLBACK_WEEK5_GUIDE: GestationWeekGuide = {
  week: 5,
  trimester: 1,
  babySizeComparison: '小芝麻 · 约 2mm',
  babySizeEmoji: '🌱',
  babyLengthMm: 2,
  babyWeightG: 0.1,
  fetalDevelopmentMd:
    '孕 5 周的宝宝刚刚像一颗 **约 2mm 的小芝麻/苹果籽**，三胚层迅速分化，**大脑与脊髓的原基——神经管正在紧锣密鼓闭合**，小小原始心管也即将开始第一次微弱跳动。',
  momBodyChangesMd:
    '体内 HCG 与孕激素快速攀升，你可能开始觉得容易犯困嗜睡、乳房微微胀痛敏感、嗅觉变灵或胃口微微挑剔，小腹偶有像来月经前一样的轻微牵拉适应感（生理性着床子宫增大）。',
  reassuranceTipMd:
    '💛 **孕 5 周专属防焦虑定心丸**：此时胚胎刚着床安家不久，如果过早做 B 超往往只能看到小小的孕囊或卵黄囊，**绝大多数妈妈在孕 6–8 周才会看到清晰的胎芽与胎心搏动**！请千万不要对照网帖天天比拼 HCG 数值吓自己；只要没有阴道鲜红出血或单侧剧烈腹痛，按时吃叶酸、早睡休息就是最好的安胎。建议提前了解心仪医院在 **孕 6–7 周见胎心后的建档预约与 NT 排期**。',
  dadActionTipMd:
    '孕早期前 3 个月宝宝自带“小便当（卵黄囊）”营养，**千万别熬浓腻鸡汤、猪蹄汤催吐**！床头帮老婆放一包无味苏打饼干（晨起先吃两片垫胃防恶心），主动包揽厨房油烟、倒垃圾与猫砂清理。',
  focusNutrients: ['叶酸 400–800μg', '清爽好消化碳水', '维生素B6天然食材', '足量温水'],
  keyCheckupNote: '如无不适，建议预约孕 6–8 周首次早孕 B 超确认宫内孕与胎心胎芽，随后抢约医院建档。',
};

const DEFAULT_MILESTONES_SEED: Array<Omit<PrenatalMilestone, 'scheduledDate' | 'caldavUid' | 'caldavEtag'>> = [
  {
    id: 'ms-w06-early-us',
    gestationalWeekMin: 6,
    gestationalWeekMax: 8,
    gestationalWindowLabel: '孕 6–8 周',
    title: '早孕期超声检查（确认宫内孕、胎芽与胎心搏动）',
    purposeSummary: '排除异位妊娠，核实孕囊位置、胚胎数，听见宝宝第一次有力心跳并校准预产期。',
    isCoreMandatory: true,
    requiresFasting: false,
    estimatedDuration: '约 1–1.5 小时',
    prepChecklistMd:
      '- 无需空腹，清淡早餐后前往即可\n- 穿方便穿脱的分体衣裤（早孕期常做经阴道超声无需憋尿，或经腹超声适度憋尿）\n- 带上身份证、医保卡，记下准确的末次月经首日日期',
    status: 'upcoming',
    doctorSummaryMd: null,
  },
  {
    id: 'ms-w07-booking-prep',
    gestationalWeekMin: 7,
    gestationalWeekMax: 9,
    gestationalWindowLabel: '孕 7–9 周',
    title: '热门妇幼/三甲医院预建档与 NT 超声提前锁号',
    purposeSummary: '见胎心后第一时间办理母子健康手册/社区登记并抢约 11–13⁺⁶ 周 NT 号源。',
    isCoreMandatory: true,
    requiresFasting: false,
    estimatedDuration: '线上/社区约 30 分钟',
    prepChecklistMd:
      '- 准备夫妻双方身份证、户口本/居住证、医保卡、见胎心 B 超单\n- 在社区卫生服务中心或政务小程序申领《母子健康档案》\n- 提前预约孕 11–13⁺⁶ 周的 NT 超声档期',
    status: 'upcoming',
    doctorSummaryMd: null,
  },
  {
    id: 'ms-w12-nt-blood',
    gestationalWeekMin: 11,
    gestationalWeekMax: 13,
    gestationalWindowLabel: '孕 11–13⁺⁶ 周',
    title: 'NT 颈项透明层超声筛查 & 正式建档全套空腹抽血',
    purposeSummary: '早孕期最重要的染色体风险软指标超声筛查，同时完成血常规、甲功、肝肾功、传染病、血型全套建档基线。',
    isCoreMandatory: true,
    requiresFasting: true,
    estimatedDuration: '约 2.5–3.5 小时（抽血管数较多，准爸爸务必陪检）',
    prepChecklistMd:
      '- ⚠️ **需严格空腹**：前一晚 22:00 后禁食禁甜水\n- 准爸爸务必随身携带温热早餐、牛奶与小面包，老婆一抽完空腹血立刻垫肚子后再去排 NT B 超\n- 带齐双方身份证、医保卡、结婚证、母子健康手册与既往化验单',
    status: 'upcoming',
    doctorSummaryMd: null,
  },
  {
    id: 'ms-w16-nipt-tang',
    gestationalWeekMin: 15,
    gestationalWeekMax: 20,
    gestationalWindowLabel: '孕 15–20 周',
    title: '中期血清学唐氏筛查 或 无创胎儿 DNA 检测（NIPT）',
    purposeSummary: '评估胎儿 21-三体、18-三体、13-三体等染色体非整倍体风险。',
    isCoreMandatory: true,
    requiresFasting: false,
    estimatedDuration: '约 1 小时',
    prepChecklistMd:
      '- 无创 DNA（NIPT）通常无需空腹（以建档医院通知为准）；传统中唐建议清淡饮食或空腹\n- 必须带上 12 周 NT B 超单（唐筛风险计算强依赖准确的头臀长 CRL 孕周）',
    status: 'upcoming',
    doctorSummaryMd: null,
  },
  {
    id: 'ms-w22-anomaly-4d',
    gestationalWeekMin: 20,
    gestationalWeekMax: 24,
    gestationalWindowLabel: '孕 20–24 周',
    title: '系统产前超声筛查（大排畸三维/四维彩超）',
    purposeSummary: '逐一排查宝宝颅脑、颜面唇腭、四腔心、脊柱、消化肾脏及四肢结构发育。',
    isCoreMandatory: true,
    requiresFasting: false,
    estimatedDuration: '约 1.5–3 小时（若宝宝趴着需散步等待翻身）',
    prepChecklistMd:
      '- **千万不要空腹**！吃饱早餐宝宝更有活力配合翻身\n- 包里备两小块纯黑巧或圣女果，若宝宝挡脸可在走廊慢走 15 分钟\n- 穿宽松上下分体衣裤',
    status: 'upcoming',
    doctorSummaryMd: null,
  },
  {
    id: 'ms-w24-ogtt',
    gestationalWeekMin: 24,
    gestationalWeekMax: 28,
    gestationalWindowLabel: '孕 24–28 周',
    title: '75g 口服葡萄糖耐量试验（OGTT 糖耐筛查）+ 血常规复查',
    purposeSummary: '筛查妊娠期糖尿病（空腹 <5.1 / 1h <10.0 / 2h <8.5 mmol/L）及孕中期生理性稀释贫血。',
    isCoreMandatory: true,
    requiresFasting: true,
    estimatedDuration: '约 2.5–3 小时（需空腹、1小时、2小时三次准点抽血）',
    prepChecklistMd:
      '- ⚠️ **严格空腹 8–10 小时**：前一晚 22:00 后禁食（检查前数日正常饮食，切勿刻意节食导致假性反弹）\n- 带一个带刻度的 300ml 保温杯与吸管，从喝第一口糖水起计时，5 分钟内匀速喝完\n- 等待抽血期间静坐休息，避免剧烈走动；抽完第 3 管血立即吃准爸爸准备的高蛋白早餐',
    status: 'upcoming',
    doctorSummaryMd: null,
  },
  {
    id: 'ms-w30-growth-us',
    gestationalWeekMin: 28,
    gestationalWeekMax: 32,
    gestationalWindowLabel: '孕 28–32 周',
    title: '晚孕期二次排畸超声（小排畸）+ 铁蛋白/肝胆酸复查',
    purposeSummary: '评估孕晚期胎儿生长发育速度、胎位、羊水与胎盘成熟度，开始规律每日数胎动。',
    isCoreMandatory: true,
    requiresFasting: true,
    estimatedDuration: '约 2 小时',
    prepChecklistMd:
      '- 若同日查肝肾功/甘胆酸需空腹前往\n- 从孕 28 周起正式启用工作台「呼吸涟漪数胎动」，记录最近一周血压与体重变化反馈医生',
    status: 'upcoming',
    doctorSummaryMd: null,
  },
  {
    id: 'ms-w34-nst-start',
    gestationalWeekMin: 32,
    gestationalWeekMax: 34,
    gestationalWindowLabel: '孕 32–34 周',
    title: '首次电子胎心监护（NST）与骨盆/胎位评估',
    purposeSummary: '通过 20 分钟宫缩与胎心率加速曲线评估胎儿宫内储备能力。',
    isCoreMandatory: true,
    requiresFasting: false,
    estimatedDuration: '约 1.5 小时',
    prepChecklistMd:
      '- 做胎心监护前 30 分钟记得吃饱饭，避免宝宝处于深睡眠周期导致图形平直需复测\n- 家中三袋待产包建议在本阶段打包完毕并标注存放位置',
    status: 'upcoming',
    doctorSummaryMd: null,
  },
  {
    id: 'ms-w36-gbs',
    gestationalWeekMin: 35,
    gestationalWeekMax: 37,
    gestationalWindowLabel: '孕 35–37 周',
    title: 'GBS（B族链球菌）筛查 + 分娩方式预评估超声',
    purposeSummary: '棉签轻柔采样筛查 GBS，若阳性临产时预防性使用抗生素即可有效保护新生儿。',
    isCoreMandatory: true,
    requiresFasting: false,
    estimatedDuration: '约 1.5 小时',
    prepChecklistMd:
      '- 检查前 24 小时避免阴道用药或冲洗\n- 与主诊医生沟通顺产条件、无痛分娩（分娩镇痛）流程及入院指征',
    status: 'upcoming',
    doctorSummaryMd: null,
  },
  {
    id: 'ms-w38-weekly-term',
    gestationalWeekMin: 37,
    gestationalWeekMax: 40,
    gestationalWindowLabel: '孕 37–40 周（足月每周 1 次）',
    title: '足月每周例行产检（NST 胎心监护 + 宫颈成熟度/羊水监测）',
    purposeSummary: '37 周宝宝正式足月！每周监测胎监与羊水，从容迎接见红、规律 5-1-1 宫缩或破水入院信号。',
    isCoreMandatory: true,
    requiresFasting: false,
    estimatedDuration: '每次约 1–1.5 小时',
    prepChecklistMd:
      '- 出门必带入院证件袋（以防产检发现临产指征直接留院）\n- 熟悉工作台「5-1-1 宫缩计时器」与破水即刻平躺动作',
    status: 'upcoming',
    doctorSummaryMd: null,
  },
];

const DEFAULT_HOSPITAL_BAG_SEED: HospitalBagItem[] = [
  {
    id: 'bag-doc-1',
    bagGroup: 'documents_bag',
    itemName: '夫妻双方身份证原件 + 复印件各2份',
    quantitySpec: '1套',
    recommendedByWeek: 30,
    storageLocationNote: '主卧床头柜第一层透明防水文件袋',
    whyNeededNote: '办理住院、分娩镇痛签字及新生儿出生医学证明必备',
    isPacked: false,
  },
  {
    id: 'bag-doc-2',
    bagGroup: 'documents_bag',
    itemName: '准妈妈医保卡/电子医保凭证 + 储蓄卡',
    quantitySpec: '1套',
    recommendedByWeek: 30,
    storageLocationNote: '主卧床头柜第一层透明防水文件袋',
    whyNeededNote: '生育险住院直接结算与押金办理',
    isPacked: false,
  },
  {
    id: 'bag-doc-3',
    bagGroup: 'documents_bag',
    itemName: '产检大本（母子健康手册）+ 历次重要超声与GBS/血型化验单',
    quantitySpec: '全套按孕周夹好',
    recommendedByWeek: 32,
    storageLocationNote: '主卧床头柜第一层透明防水文件袋',
    whyNeededNote: '急诊入院时值班医生 1 分钟掌握血型、GBS 与妊娠合并症全貌',
    isPacked: false,
  },
  {
    id: 'bag-doc-4',
    bagGroup: 'documents_bag',
    itemName: '结婚证原件 + 生育登记服务单（电子或纸质）',
    quantitySpec: '1份',
    recommendedByWeek: 32,
    storageLocationNote: '主卧床头柜第一层透明防水文件袋',
    whyNeededNote: '生育津贴报销与出生证明联网核验',
    isPacked: false,
  },
  {
    id: 'bag-mom-1',
    bagGroup: 'mom_bag',
    itemName: '产房能量补给包（弯头吸管杯、电解质水、独立小包装巧克力/能量胶）',
    quantitySpec: '吸管杯1个 + 饮品4瓶',
    recommendedByWeek: 34,
    storageLocationNote: '玄关 20 寸米白登机箱外侧拉链层（进产房先拿这袋！）',
    whyNeededNote: '躺在待产床上弯头吸管杯喝水最省力，第一产程及时补充体力',
    isPacked: false,
  },
  {
    id: 'bag-mom-2',
    bagGroup: 'mom_bag',
    itemName: '一次性产褥护理垫（60×90cm 大号）+ 安睡裤（裤型卫生巾）',
    quantitySpec: '护理垫2包 + 安睡裤12条',
    recommendedByWeek: 32,
    storageLocationNote: '玄关 20 寸米白登机箱左侧仓',
    whyNeededNote: '破水垫车座、产房内检及产后前3天大量恶露护理刚需',
    isPacked: false,
  },
  {
    id: 'bag-mom-3',
    bagGroup: 'mom_bag',
    itemName: '一次性纯棉内裤 + 纯棉前开扣月子服 + 防滑软底包跟拖鞋',
    quantitySpec: '内裤10条 + 月子服2套 + 拖鞋1双',
    recommendedByWeek: 33,
    storageLocationNote: '玄关 20 寸米白登机箱右侧仓',
    whyNeededNote: '产后出虚汗多，前开扣方便院内皮肤早接触与哺乳',
    isPacked: false,
  },
  {
    id: 'bag-mom-4',
    bagGroup: 'mom_bag',
    itemName: '会阴冲洗器 + 柔润云柔巾/棉柔巾 + 羊脂膏 + 超长手机充电线(2米)',
    quantitySpec: '各1件（纸巾3包）',
    recommendedByWeek: 34,
    storageLocationNote: '玄关 20 寸米白登机箱洗漱小包',
    whyNeededNote: '产后如厕温水冲洗防感染，病床插座通常离枕头较远需2米长线',
    isPacked: false,
  },
  {
    id: 'bag-baby-1',
    bagGroup: 'baby_bag',
    itemName: 'NB码新生儿纸尿裤 + 婴儿80抽纯水湿巾 + 棉柔巾',
    quantitySpec: 'NB尿裤1包(约40片) + 湿巾2包',
    recommendedByWeek: 34,
    storageLocationNote: '婴儿房收纳柜顶层帆布妈咪包',
    whyNeededNote: '新生儿前几天排胎便频繁，每日约需8–10片NB码纸尿裤',
    isPacked: false,
  },
  {
    id: 'bag-baby-2',
    bagGroup: 'baby_bag',
    itemName: 'A类纯棉52码和尚服/连体衣 + 纯棉包被（按季节薄厚）+ 胎帽2顶',
    quantitySpec: '衣服3件 + 包被2条',
    recommendedByWeek: 34,
    storageLocationNote: '婴儿房收纳柜顶层帆布妈咪包（已提前阳光洗晒）',
    whyNeededNote: '进产房第一件贴身衣与出院抱被',
    isPacked: false,
  },
  {
    id: 'bag-baby-3',
    bagGroup: 'baby_bag',
    itemName: '新生儿玻璃小奶瓶(80–120ml) + 硅胶软勺 + 小罐一段奶粉备荒',
    quantitySpec: '各1件',
    recommendedByWeek: 35,
    storageLocationNote: '婴儿房收纳柜顶层帆布妈咪包',
    whyNeededNote: '优先亲喂早开奶；若医学指征需临时补喂可用软勺或小奶瓶兜底',
    isPacked: false,
  },
  {
    id: 'bag-baby-4',
    bagGroup: 'baby_bag',
    itemName: '提篮式新生儿汽车安全座椅（提前安装在后排）',
    quantitySpec: '1台（0–15个月反向安装）',
    recommendedByWeek: 36,
    storageLocationNote: '准爸爸提前安装在自家车后排右侧座位练熟卡扣',
    whyNeededNote: '出院回家路上严禁怀抱乘车，反向安全提篮守护新生儿脆弱颈椎',
    isPacked: false,
  },
];

const STARTER_EVIDENCE_ARTICLES: Omit<EvidenceArticle, 'createdAt'>[] = [
  {
    id: 'art-w5-reassurance',
    sourceUrlOrOrigin: '中华医学会围产医学分会《孕前和孕期保健指南》/ ACOG 早孕指南汇编',
    title: '孕 5 周专属定心丸：为什么现在 B 超还没见胎心？千万别陷入“HCG 比拼焦虑”',
    cleanMarkdown: `### 1. 孕 5 周的宝宝正在做什么？
停经 35 天左右（孕 5 周），受精卵刚刚在温暖的子宫内膜扎根不久，胚胎长度只有 **约 2mm（像一粒小芝麻）**。此时最重要的发育任务是**神经管闭合**，所以你每天吃下的那一粒 **400–800μg 叶酸** 正在实实在在为宝宝搭建大脑和脊髓的保护盾！

### 2. 为什么孕 5 周不建议急着做 B 超找胎心？
正常胚胎发育有客观生理时间表：
- **孕 5 周左右**：超声下通常只能看到直径几毫米的**妊娠囊（孕囊）**或刚刚露头的**卵黄囊**；
- **孕 6–8 周**：绝大部分规律月经的准妈妈才会在这个窗口迎来**胎芽与原始心管搏动（胎心）**；若平时月经周期偏长（如 32–38 天排卵晚），见胎心时间还会相应顺延 1 周。

### 3. 为什么不要天天抽血跟网友比 HCG 高低？
同为孕 5 周，正常宫内孕的血 β-HCG 可以从几百到上万 IU/L 不等——因为着床早晚差 3 天，数值就能差出好几倍！只要**没有阴道鲜红出血、没有单侧下腹剧烈撕裂痛**，无需反复扎针抽血自己吓自己，安心睡好觉、等孕 6–7 周做首次超声即可。`,
    tags: ['#孕早期定心丸', '#孕5周', '#胎心胎芽', '#拒绝焦虑'],
    factCheckBadge: 'verified_guideline',
    factCheckSummaryMd:
      '- **✅ 权威指南吻合点**：ACOG 与中华医学会均明确早孕超声见胎心常规窗口为孕 6–8 周，无症状低风险孕妇无需常规高频监测血 HCG/孕酮。\n- **⚠️ 需因人而异点**：若既往有异位妊娠史，或本次出现**单侧下腹剧痛 / 鲜红出血**，则应立即就诊做早孕超声排除宫外孕。\n- **❌ 常见误区辟谣**：“孕酮低于20就一定会胎停必须打黄体酮”属于过度焦虑——天然孕酮呈脉冲式波动，上下午测都可相差一倍。',
    gestationStageTag: '孕早期护航',
  },
  {
    id: 'art-food-myths',
    sourceUrlOrOrigin: '《中国居民膳食指南（2022）孕期版》/ FDA & NHS 孕期食品安全共识',
    title: '螃蟹流产？酱油变黑？三甲临床营养科带你分清“真高危红线”与“民间假忌口”',
    cleanMarkdown: `### 真正需要零容忍避开的「科学红线」只有这三类：
1. **李斯特菌与弓形虫污染源**：刺身生鱼片、醉虾生腌、溏心蛋/生鸡蛋拌饭、七分熟带血丝牛排、未巴氏杀菌软奶酪与散装生鲜奶、冰箱冷藏切开隔夜未加热透的熟食冷切肉。
2. **酒精与高甲基汞掠食鱼**：任何度数果酒/米酒/酒心巧克力、未彻底久煮挥发的醪糟；鲨鱼、剑鱼、方头鱼、大眼金枪鱼（推荐改吃低汞高 DHA 的**全熟三文鱼、鳕鱼、鲈鱼、黄花鱼**）。
3. **不明药理活血草药**：益母草、藏红花、不明保胎偏方汤药。

### 可以放心摘掉帽子的「冤假错案」：
- **清蒸螃蟹/大闸蟹（🟡适量全熟吃）**：螃蟹是优质低脂高蛋白食材，根本不含所谓“滑胎毒素”！只要**鲜活螃蟹 100°C 彻底蒸熟 15–20 分钟以上**、确认自己对虾蟹不过敏，一顿吃 1 只解馋完全安全。
- **喝咖啡/奶茶（🟡控量 ≤200mg/天）**：ACOG 指南明确每日咖啡因摄入 **≤ 200mg**（约 1 小杯中杯美式或拿铁）不增加流产或早产风险。
- **吃酱油宝宝皮肤黑（❌纯属谣言）**：肤色 100% 由父母遗传基因决定，酱油里的色素在肠道就被分解了，只需注意控盐防孕晚期水肿即可。`,
    tags: ['#孕期能不能吃', '#李斯特菌防护', '#科学辟谣'],
    factCheckBadge: 'verified_guideline',
    factCheckSummaryMd:
      '- **✅ 权威指南吻合点**：严格区分微生物致病风险（100°C全熟即可灭活李斯特菌与弓形虫）与毫无依据的民间寒凉玄学。\n- **⚠️ 需因人而异点**：合并妊娠期糖尿病（GDM）妈妈喝奶茶需选无糖鲜奶底，高尿酸/过敏体质需避开虾蟹。\n- **❌ 伪科学避坑点**：切勿轻信“无菌蛋可以孕期生吃”——国内运输储存冷链一旦波动仍有沙门氏菌风险，孕期鸡蛋一律建议全熟。',
    gestationStageTag: '营养与控糖',
  },
  {
    id: 'art-morning-sickness-kit',
    sourceUrlOrOrigin: 'ACOG Practice Bulletin: Nausea and Vomiting of Pregnancy',
    title: '孕 5–10 周护胃防吐急救锦囊：为什么“空腹”反而更容易吐？准爸爸该怎么做饭？',
    cleanMarkdown: `### 1. 晨起第一招：床头「干性碳水垫胃法」
经过一整夜睡眠，胃酸积聚且血糖偏低，猛地起床刷牙最容易触发干呕。建议在床头放一小盒**原味苏打饼干、干烤馒头片或吐司干**，醒来先半靠在床头慢嚼 2 片，歇 10 分钟再起身。

### 2. 白天饮食原则：「干湿分离 + 少食多餐」
- 吃饭时尽量吃偏干爽的主食小菜，**喝水喝汤放在两餐之间小口慢抿**（胃被汤水撑满极易反流呕吐）；
- 准备一颗切开的**新鲜柠檬、青柠或鲜生姜片**放在手边，闻到电梯异味或油烟恶心时深闻两下天然柠檬烯香气；
- 孕早期前 12 周：**“吃得下清淡碳水 + 按时吃叶酸”就是满分**，完全不用逼自己喝油腻骨头汤！`,
    tags: ['#孕早期止吐', '#准爸爸必读', '#开胃轻食'],
    factCheckBadge: 'verified_guideline',
    factCheckSummaryMd:
      '- **✅ 权威指南吻合点**：少食多餐防空腹酮体、生姜嗅闻与维生素 B6 是 ACOG 一线推荐的非药物止吐措施。\n- **⚠️ 需因人而异点**：若连续 24 小时滴水不进、体重下降超孕前 5% 或尿色深黄极少，属妊娠剧吐，应及时去医院补液止吐。\n- **❌ 常见误区辟谣**：“孕早期不喝老母鸡汤宝宝没营养”是最大误区——浓肉汤高脂高嘌呤，极易诱发剧烈孕吐。',
    gestationStageTag: '孕早期护航',
  },
  {
    id: 'art-myth-bedrest',
    sourceUrlOrOrigin: '妇产科临床循证辟谣专栏',
    title: '网帖说“刚查出怀孕前三个月必须天天躺床上不动才能保胎”？当心适得其反！',
    cleanMarkdown: `不少社交平台帖子宣称“怀孕前三个月一步路都别多走，躺满 90 天最稳妥”。事实上，对于**无出血、无宫颈机能不全等特殊医嘱的健康准妈妈**，长期绝对卧床不仅**不能降低胚胎染色体自然淘汰的概率**，反而会带来三大隐患：
1. **下肢深静脉血栓风险显著升高**（孕期血液本就处于生理性高凝状态）；
2. **胃肠蠕动减慢加重胀气、反酸与孕期便秘**；
3. **整日盯着手机刷焦虑帖导致失眠与情绪低落**。

每天正常散步 20–30 分钟、避免提重物与剧烈跑跳，保持规律生活才是最科学的早孕节奏。`,
    tags: ['#谣言粉碎机', '#孕早期运动', '#科学安胎'],
    factCheckBadge: 'myth_warning',
    factCheckSummaryMd:
      '- **✅ 靠谱核心结论**：健康孕妇无需盲目绝对卧床，日常温和散步有益血液循环与情绪舒缓。\n- **⚠️ 需因人而异点**：若医生明确诊断先兆流产伴活动性出血、胎盘前置状态出血或宫颈管缩短，请严格遵从主诊医生的个体化休息医嘱。\n- **❌ 伪科学避坑点**：警惕网传“祖传保胎丸/保胎神水”，不明中草药可能含肝肾毒性或致畸成分。',
    gestationStageTag: '孕早期护航',
  },
];

export interface MomBenchInitialSeeds {
  foods?: FoodSafetyItem[];
  meds?: MedSkincareItem[];
  articles?: Omit<EvidenceArticle, 'createdAt'>[];
  milestones?: Array<Omit<PrenatalMilestone, 'scheduledDate' | 'caldavUid' | 'caldavEtag'>>;
  hospitalBag?: HospitalBagItem[];
}

export class MomBenchStore {
  public readonly db: DatabaseSync;
  public readonly dataDir: string;
  public readonly uploadsDir: string;
  public readonly backupsDir: string;
  private readonly listeners = new Set<(event: SyncEvent) => void>();
  private medSkincareCache: MedSkincareItem[] | null = null;

  constructor(dataDir: string, initialSeeds?: MomBenchInitialSeeds) {
    this.dataDir = dataDir;
    this.uploadsDir = path.join(dataDir, 'uploads');
    this.backupsDir = path.join(dataDir, 'backups');
    mkdirSync(this.dataDir, { recursive: true });
    mkdirSync(this.uploadsDir, { recursive: true });
    mkdirSync(this.backupsDir, { recursive: true });

    const dbPath = path.join(this.dataDir, 'mombench.sqlite');
    this.db = new DatabaseSync(dbPath);
    this.initSchema(initialSeeds);
  }

  private ensureColumn(tableName: string, columnName: string, columnDef: string): void {
    const cols = this.db.prepare(`PRAGMA table_info(${tableName})`).all() as Array<{ name?: string }>;
    if (!cols.some((c) => c.name === columnName)) {
      this.db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef}`);
    }
  }

  private runSafeSchemaMigrations(): void {
    this.ensureColumn('food_safety_dict', 'fda_recall_stats_md', 'TEXT');
    this.ensureColumn('evidence_articles', 'pmid', 'TEXT');
    this.ensureColumn('evidence_articles', 'doi', 'TEXT');
    this.ensureColumn('evidence_articles', 'evidence_level', 'TEXT');
    this.ensureColumn('evidence_articles', 'gestation_stage_tag', 'TEXT');
  }

  private initSchema(initialSeeds?: MomBenchInitialSeeds): void {
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA foreign_keys = ON;
      PRAGMA busy_timeout = 5000;

      CREATE TABLE IF NOT EXISTS pregnancy_profile (
        id                      TEXT PRIMARY KEY DEFAULT 'primary',
        mom_nickname            TEXT NOT NULL DEFAULT '老婆',
        dad_nickname            TEXT NOT NULL DEFAULT '老公',
        lmp_date                TEXT,
        edd_date                TEXT NOT NULL,
        fetus_count             INTEGER NOT NULL DEFAULT 1,
        pre_pregnancy_height_cm REAL,
        pre_pregnancy_weight_kg REAL,
        gdm_control_mode        INTEGER NOT NULL DEFAULT 0,
        morning_sickness_mode   INTEGER NOT NULL DEFAULT 1,
        hospital_name           TEXT,
        updated_at              TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS medical_directives (
        id                      TEXT PRIMARY KEY,
        category                TEXT NOT NULL,
        title                   TEXT NOT NULL,
        detail_note             TEXT,
        source_milestone_id     TEXT,
        is_active               INTEGER NOT NULL DEFAULT 1,
        created_at              TEXT NOT NULL,
        resolved_at             TEXT
      );

      CREATE TABLE IF NOT EXISTS food_safety_dict (
        id                      TEXT PRIMARY KEY,
        canonical_name          TEXT NOT NULL,
        aliases_pinyin          TEXT NOT NULL,
        category                TEXT NOT NULL,
        pregnancy_level         TEXT NOT NULL,
        postpartum_level        TEXT NOT NULL DEFAULT 'green',
        lactation_level         TEXT NOT NULL DEFAULT 'green',
        gi_level                TEXT,
        mercury_risk            TEXT DEFAULT 'low',
        key_nutrients_json      TEXT NOT NULL DEFAULT '[]',
        one_line_verdict        TEXT NOT NULL,
        safe_condition_md       TEXT NOT NULL,
        medical_rationale_md    TEXT NOT NULL,
        authority_refs          TEXT NOT NULL,
        fda_recall_stats_md     TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_food_category_level ON food_safety_dict(category, pregnancy_level);
      CREATE INDEX IF NOT EXISTS idx_food_canonical ON food_safety_dict(canonical_name);

      CREATE VIRTUAL TABLE IF NOT EXISTS food_safety_fts USING fts5(
        id UNINDEXED,
        canonical_name,
        aliases_pinyin,
        one_line_verdict,
        tokenize = 'trigram'
      );

      CREATE TABLE IF NOT EXISTS med_skincare_dict (
        id                      TEXT PRIMARY KEY,
        canonical_name          TEXT NOT NULL,
        english_generic_name    TEXT,
        aliases_pinyin          TEXT NOT NULL,
        kind                    TEXT NOT NULL,
        category                TEXT NOT NULL,
        pregnancy_level         TEXT NOT NULL,
        t1_level                TEXT NOT NULL,
        t2_level                TEXT NOT NULL,
        t3_level                TEXT NOT NULL,
        lactation_level         TEXT NOT NULL,
        hale_category           TEXT,
        requires_doctor_consult INTEGER NOT NULL DEFAULT 0,
        one_line_verdict        TEXT NOT NULL,
        trimester_diff_md       TEXT NOT NULL,
        safe_usage_md           TEXT NOT NULL,
        fda_evidence_md         TEXT NOT NULL,
        authority_refs          TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_med_kind_category ON med_skincare_dict(kind, category, pregnancy_level);
      CREATE INDEX IF NOT EXISTS idx_med_canonical ON med_skincare_dict(canonical_name);

      CREATE TABLE IF NOT EXISTS ingredient_scans (
        id                        TEXT PRIMARY KEY,
        client_uuid               TEXT UNIQUE NOT NULL,
        image_path                TEXT,
        product_or_shop_name      TEXT,
        scan_type                 TEXT NOT NULL,
        overall_level             TEXT NOT NULL,
        one_line_verdict          TEXT,
        flagged_ingredients_json  TEXT NOT NULL DEFAULT '[]',
        ai_advice_md              TEXT NOT NULL,
        takeout_note_suggestion   TEXT,
        recommended_dishes_json   TEXT NOT NULL DEFAULT '[]',
        created_at                TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS meal_logs (
        id                      TEXT PRIMARY KEY,
        client_uuid             TEXT UNIQUE NOT NULL,
        eaten_at                TEXT NOT NULL,
        meal_slot               TEXT NOT NULL,
        raw_input_text          TEXT,
        photo_path              TEXT,
        parsed_foods_json       TEXT NOT NULL DEFAULT '[]',
        dim_protein             REAL NOT NULL DEFAULT 0,
        dim_folate_vit          REAL NOT NULL DEFAULT 0,
        dim_heme_iron           REAL NOT NULL DEFAULT 0,
        dim_calcium_vd          REAL NOT NULL DEFAULT 0,
        dim_dha_fat             REAL NOT NULL DEFAULT 0,
        dim_fiber_water         REAL NOT NULL DEFAULT 0,
        gi_assessment           TEXT,
        post_meal_1h_glucose    REAL,
        post_meal_2h_glucose    REAL,
        gentle_tip              TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_meal_eaten_at ON meal_logs(eaten_at DESC);

      CREATE TABLE IF NOT EXISTS prenatal_milestones (
        id                      TEXT PRIMARY KEY,
        gestational_week_min    INTEGER NOT NULL,
        gestational_week_max    INTEGER NOT NULL,
        gestational_window_label TEXT,
        title                   TEXT NOT NULL,
        purpose_summary         TEXT,
        is_core_mandatory       INTEGER NOT NULL DEFAULT 1,
        scheduled_date          TEXT,
        requires_fasting        INTEGER NOT NULL DEFAULT 0,
        estimated_duration      TEXT,
        prep_checklist_md       TEXT NOT NULL,
        status                  TEXT NOT NULL DEFAULT 'upcoming',
        doctor_summary_md       TEXT,
        caldav_uid              TEXT UNIQUE NOT NULL,
        caldav_etag             TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS lab_reports (
        id                      TEXT PRIMARY KEY,
        milestone_id            TEXT REFERENCES prenatal_milestones(id),
        report_date             TEXT NOT NULL,
        gestational_age_days    INTEGER NOT NULL,
        report_kind             TEXT NOT NULL,
        original_files_json     TEXT NOT NULL,
        extracted_metrics_json  TEXT NOT NULL DEFAULT '[]',
        fetal_biometry_json     TEXT,
        ai_plain_explanation_md TEXT,
        generated_questions_json TEXT DEFAULT '[]',
        created_at              TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS maternal_vitals (
        id                      TEXT PRIMARY KEY,
        recorded_at             TEXT NOT NULL,
        weight_kg               REAL,
        bp_systolic             INTEGER,
        bp_diastolic            INTEGER,
        body_temp_c             REAL,
        fasting_glucose         REAL,
        water_cups              INTEGER,
        supplements_taken_json  TEXT DEFAULT '[]',
        symptoms_mood_note      TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_vitals_recorded_at ON maternal_vitals(recorded_at DESC);

      CREATE TABLE IF NOT EXISTS fetal_kick_sessions (
        id                      TEXT PRIMARY KEY,
        client_uuid             TEXT UNIQUE NOT NULL,
        started_at              TEXT NOT NULL,
        ended_at                TEXT,
        raw_tap_timestamps_json TEXT NOT NULL,
        effective_kick_count    INTEGER NOT NULL,
        duration_minutes        INTEGER NOT NULL,
        status_verdict          TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS contraction_logs (
        id                      TEXT PRIMARY KEY,
        client_uuid             TEXT UNIQUE NOT NULL,
        started_at              TEXT NOT NULL,
        ended_at                TEXT NOT NULL,
        duration_sec            INTEGER NOT NULL,
        interval_from_prev_sec  INTEGER,
        pain_level              INTEGER DEFAULT 1,
        alert_triggered         INTEGER NOT NULL DEFAULT 0,
        pattern_summary         TEXT
      );

      CREATE TABLE IF NOT EXISTS partner_wishes (
        id                      TEXT PRIMARY KEY,
        dish_name               TEXT NOT NULL,
        recipe_md               TEXT,
        shopping_items_json     TEXT NOT NULL DEFAULT '[]',
        cooking_safety_note     TEXT,
        status                  TEXT NOT NULL DEFAULT 'wished',
        created_at              TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS hospital_bag_items (
        id                      TEXT PRIMARY KEY,
        bag_group               TEXT NOT NULL,
        item_name               TEXT NOT NULL,
        quantity_spec           TEXT NOT NULL,
        recommended_by_week     INTEGER NOT NULL DEFAULT 32,
        storage_location_note   TEXT,
        why_needed_note         TEXT,
        is_packed               INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS evidence_articles (
        id                      TEXT PRIMARY KEY,
        source_url_or_origin    TEXT,
        title                   TEXT NOT NULL,
        clean_markdown          TEXT NOT NULL,
        tags_json               TEXT NOT NULL DEFAULT '[]',
        fact_check_badge        TEXT NOT NULL,
        fact_check_summary_md   TEXT NOT NULL,
        pmid                    TEXT,
        doi                     TEXT,
        evidence_level          TEXT,
        gestation_stage_tag     TEXT,
        created_at              TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS companion_messages (
        id                      TEXT PRIMARY KEY,
        topic_id                TEXT NOT NULL,
        role                    TEXT NOT NULL,
        content                 TEXT NOT NULL,
        red_flag_json           TEXT,
        created_at              TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_companion_topic ON companion_messages(topic_id, created_at ASC);

      CREATE TABLE IF NOT EXISTS sync_events (
        seq                     INTEGER PRIMARY KEY AUTOINCREMENT,
        entity_type             TEXT NOT NULL,
        entity_id               TEXT NOT NULL,
        op                      TEXT NOT NULL,
        payload_json            TEXT NOT NULL,
        created_at              TEXT NOT NULL
      );
    `);

    this.runSafeSchemaMigrations();
    this.ensureCoreSeeds(initialSeeds);
  }

  public onSyncEvent(listener: (event: SyncEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public emitSync<TPayload>(
    entityType: SyncEntityType,
    entityId: string,
    op: SyncOperation,
    payload: TPayload
  ): SyncEvent<TPayload> {
    const now = new Date().toISOString();
    const res = this.db
      .prepare(
        'INSERT INTO sync_events (entity_type, entity_id, op, payload_json, created_at) VALUES (?, ?, ?, ?, ?)'
      )
      .run(entityType, entityId, op, JSON.stringify(payload ?? {}), now);
    const event: SyncEvent<TPayload> = {
      seq: Number(res.lastInsertRowid),
      entityType,
      entityId,
      op,
      payload,
      createdAt: now,
    };
    queueMicrotask(() => {
      for (const fn of this.listeners) {
        try {
          fn(event);
        } catch {
          // Ignore listener error
        }
      }
    });
    return event;
  }

  public getCurrentSeq(): number {
    const row = this.db.prepare('SELECT COALESCE(MAX(seq), 0) AS max_seq FROM sync_events').get() as {
      max_seq: number;
    };
    return Number(row?.max_seq ?? 0);
  }

  public getSyncEventsSince(sinceSeq: number): SyncEvent[] {
    const rows = this.db
      .prepare('SELECT * FROM sync_events WHERE seq > ? ORDER BY seq ASC LIMIT 500')
      .all(sinceSeq) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      seq: Number(r.seq),
      entityType: String(r.entity_type) as SyncEntityType,
      entityId: String(r.entity_id),
      op: String(r.op) as SyncOperation,
      payload: safeJsonParse(r.payload_json, {}),
      createdAt: String(r.created_at),
    }));
  }

  private ensureCoreSeeds(initialSeeds?: MomBenchInitialSeeds): void {
    const today = todayShanghaiIso();
    const nowIso = new Date().toISOString();

    // 1. Default Week 5 + 0 days profile (lmpDate = today - 35d, eddDate = today + 245d, morningSicknessMode = true)
    const existingProfile = this.db
      .prepare("SELECT id FROM pregnancy_profile WHERE id = 'primary'")
      .get();
    if (!existingProfile) {
      const lmpDate = addDaysIso(today, -35);
      const eddDate = addDaysIso(today, 245);
      this.db
        .prepare(
          `INSERT INTO pregnancy_profile (
            id, mom_nickname, dad_nickname, lmp_date, edd_date, fetus_count,
            pre_pregnancy_height_cm, pre_pregnancy_weight_kg,
            gdm_control_mode, morning_sickness_mode, hospital_name, updated_at
          ) VALUES ('primary', '准妈妈', '准爸爸', ?, ?, 1, 164.0, 53.5, 0, 1, '示例妇幼保健院（可在设置中修改）', ?)`
        )
        .run(lmpDate, eddDate, nowIso);
    }

    // 2. Initial realistic Week-5 directives
    const dirCount = (
      this.db.prepare('SELECT COUNT(*) AS c FROM medical_directives').get() as { c: number }
    ).c;
    if (dirCount === 0) {
      const initialDirectives: Array<{
        id: string;
        category: MedicalDirective['category'];
        title: string;
        detailNote: string;
      }> = [
        {
          id: 'dir-folate-400',
          category: 'supplement_plan',
          title: '每日补充叶酸 400μg',
          detailNote:
            '孕早期（尤其孕 5–8 周胎儿神经管闭合关键窗口）每日随早餐后温水服用 1 片（400–800μg），预防神经管发育缺陷。',
        },
        {
          id: 'dir-raw-food-ban',
          category: 'doctor_order',
          title: '孕早期禁生冷刺身与半熟肉蛋',
          detailNote:
            '严防李斯特菌与弓形虫：禁食生鱼片刺身、生腌海鲜、溏心蛋、七分熟及以下牛排、未巴氏杀菌奶酪及含酒精甜酒酿；冰箱隔夜菜务必100°C彻底复热。',
        },
        {
          id: 'dir-early-care',
          category: 'doctor_order',
          title: '孕6–8周预约首超确认胎心，避免重物提举与二手烟',
          detailNote:
            '孕5周安心作息即可，无需频繁抽血比对HCG；若出现鲜红出血或单侧剧烈下腹痛需立即急诊排查。',
        },
      ];
      const insertDir = this.db.prepare(
        `INSERT INTO medical_directives (id, category, title, detail_note, source_milestone_id, is_active, created_at)
         VALUES (?, ?, ?, ?, NULL, 1, ?)`
      );
      for (const d of initialDirectives) {
        insertDir.run(d.id, d.category, d.title, d.detailNote, nowIso);
      }
    }

    // 3. Seed canonical 40-week milestones once (and self-heal any legacy double-seed)
    const msCount = (
      this.db.prepare('SELECT COUNT(*) AS c FROM prenatal_milestones').get() as { c: number }
    ).c;
    if (msCount === 0) {
      this.seedMilestonesList(
        initialSeeds?.milestones && initialSeeds.milestones.length > 0
          ? initialSeeds.milestones
          : DEFAULT_MILESTONES_SEED
      );
    } else if (msCount > 15) {
      // Remove duplicate fallback rows if canonical medical-knowledge rows also exist
      this.db.exec(`
        DELETE FROM prenatal_milestones
        WHERE id IN ('ms-w06-early-us','ms-w07-booking-prep','ms-w12-nt-blood','ms-w16-nipt-tang','ms-w22-anomaly-4d','ms-w24-ogtt','ms-w30-growth-us','ms-w34-nst-start','ms-w36-gbs','ms-w38-weekly-term')
          AND EXISTS (SELECT 1 FROM prenatal_milestones p2 WHERE p2.id NOT IN ('ms-w06-early-us','ms-w07-booking-prep','ms-w12-nt-blood','ms-w16-nipt-tang','ms-w22-anomaly-4d','ms-w24-ogtt','ms-w30-growth-us','ms-w34-nst-start','ms-w36-gbs','ms-w38-weekly-term'));
      `);
    }

    // 4. Seed canonical 3-bag hospital bag items once (and self-heal any legacy double-seed)
    const bagCount = (
      this.db.prepare('SELECT COUNT(*) AS c FROM hospital_bag_items').get() as { c: number }
    ).c;
    if (bagCount === 0) {
      this.seedHospitalBagList(
        initialSeeds?.hospitalBag && initialSeeds.hospitalBag.length > 0
          ? initialSeeds.hospitalBag
          : DEFAULT_HOSPITAL_BAG_SEED
      );
    } else {
      this.db.exec(`
        DELETE FROM hospital_bag_items
        WHERE id LIKE 'bag-%'
          AND EXISTS (SELECT 1 FROM hospital_bag_items b2 WHERE b2.id NOT LIKE 'bag-%');
      `);
    }

    if (initialSeeds?.foods && initialSeeds.foods.length > 0) {
      this.seedFoodsList(initialSeeds.foods);
    }

    if (initialSeeds?.meds && initialSeeds.meds.length > 0) {
      this.seedMedSkincareList(initialSeeds.meds);
    }

    // 5. Starter & PubMed evidence articles (preserves 100% of user-clipped articles!)
    const artCount = (
      this.db.prepare('SELECT COUNT(*) AS c FROM evidence_articles').get() as { c: number }
    ).c;
    if (artCount === 0) {
      this.seedPubMedEvidenceList(STARTER_EVIDENCE_ARTICLES);
    } else {
      // Backfill gestation_stage_tag on legacy starter rows if missing
      const backfillStage = this.db.prepare(
        'UPDATE evidence_articles SET gestation_stage_tag = ? WHERE id = ? AND gestation_stage_tag IS NULL'
      );
      for (const art of STARTER_EVIDENCE_ARTICLES) {
        if (art.gestationStageTag) {
          backfillStage.run(art.gestationStageTag, art.id);
        }
      }
    }

    if (initialSeeds?.articles && initialSeeds.articles.length > 0) {
      this.seedPubMedEvidenceList(initialSeeds.articles);
    }
  }

  public seedMilestonesList(
    items: Array<{
      id: string;
      gestationalWeekMin: number;
      gestationalWeekMax: number;
      gestationalWindowLabel?: string;
      title: string;
      purposeSummary?: string;
      isCoreMandatory?: boolean;
      requiresFasting?: boolean;
      estimatedDuration?: string;
      prepChecklistMd: string;
      status?: PrenatalMilestone['status'];
      doctorSummaryMd?: string | null;
    }>
  ): void {
    const existingCount = (
      this.db.prepare('SELECT COUNT(*) AS c FROM prenatal_milestones').get() as { c: number }
    ).c;
    if (existingCount > 0) return;
    const profile = this.getProfile();
    const baseLmp = profile.lmpDate || addDaysIso(profile.eddDate, -280);
    const stmt = this.db.prepare(
      `INSERT OR IGNORE INTO prenatal_milestones (
        id, gestational_week_min, gestational_week_max, gestational_window_label,
        title, purpose_summary, is_core_mandatory, scheduled_date,
        requires_fasting, estimated_duration, prep_checklist_md,
        status, doctor_summary_md, caldav_uid, caldav_etag
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    this.db.exec('BEGIN IMMEDIATE');
    try {
      for (const m of items) {
        const scheduledDate = addDaysIso(baseLmp, m.gestationalWeekMin * 7 + 2);
        const caldavUid = `mombench-${m.id}@mom.local`;
        const caldavEtag = `"${createHash('sha1').update(caldavUid + scheduledDate).digest('hex').slice(0, 16)}"`;
        stmt.run(
          m.id,
          m.gestationalWeekMin,
          m.gestationalWeekMax,
          m.gestationalWindowLabel ?? `孕 ${m.gestationalWeekMin}–${m.gestationalWeekMax} 周`,
          m.title,
          m.purposeSummary ?? null,
          m.isCoreMandatory !== false ? 1 : 0,
          scheduledDate,
          m.requiresFasting ? 1 : 0,
          m.estimatedDuration ?? null,
          m.prepChecklistMd,
          m.status ?? 'upcoming',
          m.doctorSummaryMd ?? null,
          caldavUid,
          caldavEtag
        );
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  public seedHospitalBagList(items: HospitalBagItem[]): void {
    const existingCount = (
      this.db.prepare('SELECT COUNT(*) AS c FROM hospital_bag_items').get() as { c: number }
    ).c;
    if (existingCount > 0) return;
    const stmt = this.db.prepare(
      `INSERT OR IGNORE INTO hospital_bag_items (
        id, bag_group, item_name, quantity_spec, recommended_by_week,
        storage_location_note, why_needed_note, is_packed
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    this.db.exec('BEGIN IMMEDIATE');
    try {
      for (const item of items) {
        stmt.run(
          item.id,
          item.bagGroup,
          item.itemName,
          item.quantitySpec,
          item.recommendedByWeek ?? 32,
          item.storageLocationNote ?? null,
          item.whyNeededNote ?? null,
          item.isPacked ? 1 : 0
        );
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  public seedFoodsList(foods: FoodSafetyItem[]): void {
    if (!foods || foods.length === 0) return;

    const upsertFood = this.db.prepare(
      `INSERT INTO food_safety_dict (
        id, canonical_name, aliases_pinyin, category,
        pregnancy_level, postpartum_level, lactation_level,
        gi_level, mercury_risk, key_nutrients_json,
        one_line_verdict, safe_condition_md, medical_rationale_md,
        authority_refs, fda_recall_stats_md
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        canonical_name = excluded.canonical_name,
        aliases_pinyin = excluded.aliases_pinyin,
        category = excluded.category,
        pregnancy_level = excluded.pregnancy_level,
        postpartum_level = excluded.postpartum_level,
        lactation_level = excluded.lactation_level,
        gi_level = excluded.gi_level,
        mercury_risk = excluded.mercury_risk,
        key_nutrients_json = excluded.key_nutrients_json,
        one_line_verdict = excluded.one_line_verdict,
        safe_condition_md = excluded.safe_condition_md,
        medical_rationale_md = excluded.medical_rationale_md,
        authority_refs = excluded.authority_refs,
        fda_recall_stats_md = excluded.fda_recall_stats_md`
    );

    const deleteFts = this.db.prepare('DELETE FROM food_safety_fts WHERE id = ?');
    const insertFts = this.db.prepare(
      'INSERT INTO food_safety_fts (id, canonical_name, aliases_pinyin, one_line_verdict) VALUES (?, ?, ?, ?)'
    );

    this.db.exec('BEGIN IMMEDIATE');
    try {
      for (const f of foods) {
        const mergedAliases = [
          f.aliasesPinyin || '',
          ...(Array.isArray(f.aliases) ? f.aliases : []),
        ]
          .join(' ')
          .trim();
        upsertFood.run(
          f.id,
          f.canonicalName,
          mergedAliases,
          f.category,
          f.pregnancyLevel,
          f.postpartumLevel ?? 'green',
          f.lactationLevel ?? 'green',
          f.giLevel ?? null,
          f.mercuryRisk ?? 'low',
          JSON.stringify(f.keyNutrients ?? []),
          f.oneLineVerdict,
          f.safeConditionMd,
          f.medicalRationaleMd,
          f.authorityRefs,
          f.fdaRecallStatsMd ?? null
        );
        deleteFts.run(f.id);
        insertFts.run(f.id, f.canonicalName, mergedAliases, f.oneLineVerdict);
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  public seedFoodDictionary(foods: FoodSafetyItem[]): void {
    this.seedFoodsList(foods);
  }

  public seedMedSkincareList(items: MedSkincareItem[]): void {
    if (!items || items.length === 0) return;

    const upsertMed = this.db.prepare(
      `INSERT INTO med_skincare_dict (
        id, canonical_name, english_generic_name, aliases_pinyin,
        kind, category, pregnancy_level,
        t1_level, t2_level, t3_level, lactation_level,
        hale_category, requires_doctor_consult,
        one_line_verdict, trimester_diff_md, safe_usage_md,
        fda_evidence_md, authority_refs
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        canonical_name = excluded.canonical_name,
        english_generic_name = excluded.english_generic_name,
        aliases_pinyin = excluded.aliases_pinyin,
        kind = excluded.kind,
        category = excluded.category,
        pregnancy_level = excluded.pregnancy_level,
        t1_level = excluded.t1_level,
        t2_level = excluded.t2_level,
        t3_level = excluded.t3_level,
        lactation_level = excluded.lactation_level,
        hale_category = excluded.hale_category,
        requires_doctor_consult = excluded.requires_doctor_consult,
        one_line_verdict = excluded.one_line_verdict,
        trimester_diff_md = excluded.trimester_diff_md,
        safe_usage_md = excluded.safe_usage_md,
        fda_evidence_md = excluded.fda_evidence_md,
        authority_refs = excluded.authority_refs`
    );

    this.db.exec('BEGIN IMMEDIATE');
    try {
      for (const item of items) {
        const mergedAliases = [
          item.aliasesPinyin || '',
          ...(Array.isArray(item.aliases) ? item.aliases : []),
        ]
          .join(' ')
          .trim();
        upsertMed.run(
          item.id,
          item.canonicalName,
          item.englishGenericName ?? null,
          mergedAliases,
          item.kind,
          item.category,
          item.pregnancyLevel,
          item.t1Level,
          item.t2Level,
          item.t3Level,
          item.lactationLevel,
          item.haleCategory ?? null,
          item.requiresDoctorConsult ? 1 : 0,
          item.oneLineVerdict,
          item.trimesterDiffMd,
          item.safeUsageMd,
          item.fdaEvidenceMd,
          item.authorityRefs
        );
      }
      this.db.exec('COMMIT');
      this.medSkincareCache = null;
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  public seedPubMedEvidenceList(articles: Omit<EvidenceArticle, 'createdAt'>[]): void {
    if (!articles || articles.length === 0) return;

    const upsertArt = this.db.prepare(
      `INSERT INTO evidence_articles (
        id, source_url_or_origin, title, clean_markdown, tags_json,
        fact_check_badge, fact_check_summary_md,
        pmid, doi, evidence_level, gestation_stage_tag, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        source_url_or_origin = excluded.source_url_or_origin,
        title = excluded.title,
        clean_markdown = excluded.clean_markdown,
        tags_json = excluded.tags_json,
        fact_check_badge = excluded.fact_check_badge,
        fact_check_summary_md = excluded.fact_check_summary_md,
        pmid = excluded.pmid,
        doi = excluded.doi,
        evidence_level = excluded.evidence_level,
        gestation_stage_tag = excluded.gestation_stage_tag`
    );

    const baseTimeMs = Date.parse('2026-11-26T00:00:00.000Z');
    this.db.exec('BEGIN IMMEDIATE');
    try {
      articles.forEach((art, idx) => {
        const createdIso = new Date(baseTimeMs - idx * 1000).toISOString();
        upsertArt.run(
          art.id,
          art.sourceUrlOrOrigin ?? null,
          art.title,
          art.cleanMarkdown,
          JSON.stringify(art.tags ?? []),
          art.factCheckBadge,
          art.factCheckSummaryMd,
          art.pmid ?? null,
          art.doi ?? null,
          art.evidenceLevel ?? null,
          art.gestationStageTag ?? null,
          createdIso
        );
      });
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  // ==========================================================================
  // Profile & Gestation Calculation
  // ==========================================================================

  public getProfile(): PregnancyProfile {
    const r = this.db
      .prepare("SELECT * FROM pregnancy_profile WHERE id = 'primary'")
      .get() as Record<string, unknown> | undefined;
    if (!r) {
      throw new Error('Primary pregnancy_profile missing');
    }
    const h = r.pre_pregnancy_height_cm !== null ? Number(r.pre_pregnancy_height_cm) : null;
    const w = r.pre_pregnancy_weight_kg !== null ? Number(r.pre_pregnancy_weight_kg) : null;
    const bmi = h && w ? Number((w / Math.pow(h / 100, 2)).toFixed(1)) : null;

    return {
      id: String(r.id),
      momNickname: String(r.mom_nickname),
      dadNickname: String(r.dad_nickname),
      lmpDate: r.lmp_date ? String(r.lmp_date) : null,
      eddDate: String(r.edd_date),
      fetusCount: Number(r.fetus_count ?? 1),
      prePregnancyHeightCm: h,
      prePregnancyWeightKg: w,
      prePregnancyBmi: bmi,
      gdmControlMode: Boolean(r.gdm_control_mode),
      morningSicknessMode: Boolean(r.morning_sickness_mode),
      hospitalName: r.hospital_name ? String(r.hospital_name) : null,
      updatedAt: String(r.updated_at),
    };
  }

  public updateProfile(patch: UpdateProfilePayload): PregnancyProfile {
    const current = this.getProfile();
    let lmpDate = patch.lmpDate !== undefined ? patch.lmpDate : current.lmpDate;
    let eddDate = patch.eddDate !== undefined ? patch.eddDate : current.eddDate;

    // Auto-compute EDD = LMP + 280d if user updated LMP without explicitly overriding EDD
    if (patch.lmpDate && !patch.eddDate) {
      eddDate = addDaysIso(patch.lmpDate, 280);
    } else if (patch.eddDate && patch.lmpDate === undefined && current.lmpDate) {
      lmpDate = addDaysIso(patch.eddDate, -280);
    }

    const updatedAt = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE pregnancy_profile SET
          mom_nickname = ?,
          dad_nickname = ?,
          lmp_date = ?,
          edd_date = ?,
          fetus_count = ?,
          pre_pregnancy_height_cm = ?,
          pre_pregnancy_weight_kg = ?,
          gdm_control_mode = ?,
          morning_sickness_mode = ?,
          hospital_name = ?,
          updated_at = ?
        WHERE id = 'primary'`
      )
      .run(
        patch.momNickname ?? current.momNickname,
        patch.dadNickname ?? current.dadNickname,
        lmpDate ?? null,
        eddDate,
        patch.fetusCount ?? current.fetusCount,
        patch.prePregnancyHeightCm !== undefined ? patch.prePregnancyHeightCm : current.prePregnancyHeightCm,
        patch.prePregnancyWeightKg !== undefined ? patch.prePregnancyWeightKg : current.prePregnancyWeightKg,
        (patch.gdmControlMode ?? current.gdmControlMode) ? 1 : 0,
        (patch.morningSicknessMode ?? current.morningSicknessMode) ? 1 : 0,
        patch.hospitalName !== undefined ? patch.hospitalName : current.hospitalName,
        updatedAt
      );

    const updated = this.getProfile();
    this.emitSync('profile', 'primary', 'update', updated);
    return updated;
  }

  public computeCurrentGestation(weekGuides: GestationWeekGuide[]): CurrentGestation {
    const profile = this.getProfile();
    const today = todayShanghaiIso();
    const daysUntilEdd = diffDaysIso(today, profile.eddDate);
    const rawTotalDays = 280 - daysUntilEdd;
    const totalDays = Math.max(7, Math.min(294, rawTotalDays));
    const weeks = Math.max(1, Math.min(42, Math.floor(totalDays / 7)));
    const days = Math.max(0, totalDays % 7);
    const trimester: Trimester = weeks <= 13 ? 1 : weeks <= 27 ? 2 : 3;
    const clampedGuideWeek = Math.max(1, Math.min(40, weeks));
    const weekGuide =
      weekGuides.find((g) => g.week === clampedGuideWeek) ??
      ({ ...FALLBACK_WEEK5_GUIDE, week: clampedGuideWeek, trimester } as GestationWeekGuide);

    return {
      weeks,
      days,
      totalDays,
      daysUntilEdd: Math.max(0, daysUntilEdd),
      progressPercent: Math.min(100, Math.max(1, Math.round((totalDays / 280) * 100))),
      trimester,
      weekGuide,
    };
  }

  // ==========================================================================
  // Medical Directives
  // ==========================================================================

  private mapDirectiveRow(r: Record<string, unknown>): MedicalDirective {
    return {
      id: String(r.id),
      category: String(r.category) as MedicalDirective['category'],
      title: String(r.title),
      detailNote: r.detail_note ? String(r.detail_note) : null,
      sourceMilestoneId: r.source_milestone_id ? String(r.source_milestone_id) : null,
      isActive: Boolean(r.is_active),
      createdAt: String(r.created_at),
      resolvedAt: r.resolved_at ? String(r.resolved_at) : null,
    };
  }

  public listDirectives(activeOnly = false): MedicalDirective[] {
    const sql = activeOnly
      ? 'SELECT * FROM medical_directives WHERE is_active = 1 ORDER BY created_at DESC'
      : 'SELECT * FROM medical_directives ORDER BY is_active DESC, created_at DESC';
    return (this.db.prepare(sql).all() as Array<Record<string, unknown>>).map((r) =>
      this.mapDirectiveRow(r)
    );
  }

  public createDirective(payload: CreateDirectivePayload): MedicalDirective {
    const id = `dir-${randomUUID().slice(0, 12)}`;
    const now = new Date().toISOString();
    const isActive = payload.isActive !== false ? 1 : 0;
    this.db
      .prepare(
        `INSERT INTO medical_directives (id, category, title, detail_note, source_milestone_id, is_active, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        payload.category,
        payload.title.trim(),
        payload.detailNote ?? null,
        payload.sourceMilestoneId ?? null,
        isActive,
        now
      );
    const created = this.mapDirectiveRow(
      this.db.prepare('SELECT * FROM medical_directives WHERE id = ?').get(id) as Record<
        string,
        unknown
      >
    );
    this.emitSync('directive', id, 'create', created);
    return created;
  }

  public updateDirective(id: string, patch: UpdateDirectivePayload): MedicalDirective | null {
    const existingRow = this.db
      .prepare('SELECT * FROM medical_directives WHERE id = ?')
      .get(id) as Record<string, unknown> | undefined;
    if (!existingRow) return null;
    const current = this.mapDirectiveRow(existingRow);
    const nextActive = patch.isActive !== undefined ? patch.isActive : current.isActive;
    const resolvedAt =
      patch.resolvedAt !== undefined
        ? patch.resolvedAt
        : !nextActive && current.isActive
          ? new Date().toISOString()
          : nextActive
            ? null
            : current.resolvedAt;

    this.db
      .prepare(
        `UPDATE medical_directives SET
          category = ?,
          title = ?,
          detail_note = ?,
          is_active = ?,
          resolved_at = ?
         WHERE id = ?`
      )
      .run(
        patch.category ?? current.category,
        patch.title?.trim() ?? current.title,
        (patch.detailNote !== undefined ? patch.detailNote : current.detailNote) ?? null,
        nextActive ? 1 : 0,
        resolvedAt ?? null,
        id
      );

    const updated = this.mapDirectiveRow(
      this.db.prepare('SELECT * FROM medical_directives WHERE id = ?').get(id) as Record<
        string,
        unknown
      >
    );
    this.emitSync('directive', id, 'update', updated);
    return updated;
  }

  // ==========================================================================
  // Food Safety Dictionary & Fast Search
  // ==========================================================================

  private mapFoodRow(r: Record<string, unknown>): FoodSafetyItem {
    return {
      id: String(r.id),
      canonicalName: String(r.canonical_name),
      aliasesPinyin: String(r.aliases_pinyin),
      category: String(r.category) as FoodCategory,
      pregnancyLevel: String(r.pregnancy_level) as TrafficLightLevel,
      postpartumLevel: String(r.postpartum_level || 'green') as TrafficLightLevel,
      lactationLevel: String(r.lactation_level || 'green') as TrafficLightLevel,
      giLevel: (r.gi_level ? String(r.gi_level) : null) as FoodSafetyItem['giLevel'],
      mercuryRisk: String(r.mercury_risk || 'low') as FoodSafetyItem['mercuryRisk'],
      keyNutrients: safeJsonParse<string[]>(r.key_nutrients_json, []),
      oneLineVerdict: String(r.one_line_verdict),
      safeConditionMd: String(r.safe_condition_md),
      medicalRationaleMd: String(r.medical_rationale_md),
      authorityRefs: String(r.authority_refs),
      fdaRecallStatsMd: r.fda_recall_stats_md ? String(r.fda_recall_stats_md) : undefined,
    };
  }

  public getFoodDictionaryResponse(): FoodDictionaryResponse {
    const rows = this.db
      .prepare('SELECT * FROM food_safety_dict ORDER BY category ASC, canonical_name ASC')
      .all() as Array<Record<string, unknown>>;
    const items = rows.map((r) => this.mapFoodRow(r));
    let aliasCount = 0;
    const hash = createHash('sha1');
    for (const item of items) {
      const tokens = item.aliasesPinyin.split(/[\s,，、/]+/).filter(Boolean);
      aliasCount += Math.max(1, tokens.length);
      hash.update(`${item.id}:${item.pregnancyLevel}:${item.fdaRecallStatsMd ? '1' : '0'};`);
    }
    return {
      versionHash: `mb-foods-v1.4-${items.length}-${hash.digest('hex').slice(0, 10)}`,
      totalCount: items.length,
      aliasCount,
      items,
    };
  }

  public searchFoods(params: {
    q?: string;
    category?: string;
    level?: string;
    limit?: number;
  }): FoodSafetyItem[] {
    const query = (params.q ?? '').trim().toLowerCase();
    const category = params.category && params.category !== '全部' ? params.category : '';
    const level = params.level && params.level !== 'all' ? params.level : '';
    const limit = Math.min(200, Math.max(1, params.limit ?? 60));

    let sql = 'SELECT * FROM food_safety_dict WHERE 1=1';
    const args: Array<string | number> = [];
    if (category) {
      sql += ' AND category = ?';
      args.push(category);
    }
    if (level) {
      sql += ' AND pregnancy_level = ?';
      args.push(level);
    }

    const rows = this.db.prepare(sql).all(...args) as Array<Record<string, unknown>>;
    const items = rows.map((r) => this.mapFoodRow(r));
    if (!query) {
      return items.slice(0, limit);
    }

    const scored: Array<{ score: number; item: FoodSafetyItem }> = [];
    for (const item of items) {
      const nameLower = item.canonicalName.toLowerCase();
      const aliasesLower = item.aliasesPinyin.toLowerCase();
      const tokens = aliasesLower.split(/[\s,，、/|]+/).filter(Boolean);
      let score = 0;
      if (nameLower === query) score = 120;
      else if (tokens.includes(query)) score = 105;
      else if (nameLower.startsWith(query)) score = 95;
      else if (tokens.some((t) => t.startsWith(query))) score = 85;
      else if (nameLower.includes(query)) score = 75;
      else if (aliasesLower.includes(query)) score = 65;
      else if (item.oneLineVerdict.toLowerCase().includes(query)) score = 40;

      if (score > 0) {
        if (item.pregnancyLevel === 'red') score += 2;
        scored.push({ score, item });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map((s) => s.item);
  }

  // ==========================================================================
  // Offline Medication & Skincare Safety Dictionary (FDA PLLR + Hale L1–L5)
  // ==========================================================================

  private mapMedSkincareRow(r: Record<string, unknown>): MedSkincareItem {
    return {
      id: String(r.id),
      canonicalName: String(r.canonical_name),
      englishGenericName: r.english_generic_name ? String(r.english_generic_name) : undefined,
      aliasesPinyin: String(r.aliases_pinyin),
      kind: String(r.kind) as MedSkincareKind,
      category: String(r.category) as MedSkincareCategory,
      pregnancyLevel: String(r.pregnancy_level) as TrafficLightLevel,
      t1Level: String(r.t1_level) as TrafficLightLevel,
      t2Level: String(r.t2_level) as TrafficLightLevel,
      t3Level: String(r.t3_level) as TrafficLightLevel,
      lactationLevel: String(r.lactation_level) as TrafficLightLevel,
      haleCategory: r.hale_category ? (String(r.hale_category) as HaleLactationCode) : undefined,
      requiresDoctorConsult: Boolean(r.requires_doctor_consult),
      oneLineVerdict: String(r.one_line_verdict),
      trimesterDiffMd: String(r.trimester_diff_md),
      safeUsageMd: String(r.safe_usage_md),
      fdaEvidenceMd: String(r.fda_evidence_md),
      authorityRefs: String(r.authority_refs),
    };
  }

  public listAllMedSkincare(): MedSkincareItem[] {
    if (this.medSkincareCache) {
      return this.medSkincareCache;
    }
    const rows = this.db
      .prepare('SELECT * FROM med_skincare_dict ORDER BY kind ASC, category ASC, canonical_name ASC')
      .all() as Array<Record<string, unknown>>;
    const items = rows.map((r) => this.mapMedSkincareRow(r));
    this.medSkincareCache = items;
    return items;
  }

  public getMedSkincareDictionaryResponse(): MedSkincareDictionaryResponse {
    const items = this.listAllMedSkincare();
    const hash = createHash('sha1');
    for (const item of items) {
      hash.update(
        `${item.id}:${item.pregnancyLevel}:${item.t1Level}:${item.t2Level}:${item.t3Level}:${item.lactationLevel};`
      );
    }
    return {
      versionHash: `mb-meds-v1.4-${items.length}-${hash.digest('hex').slice(0, 10)}`,
      total: items.length,
      items,
    };
  }

  public searchMedSkincare(params: {
    q?: string;
    kind?: string;
    category?: string;
    level?: string;
    limit?: number;
  }): MedSkincareItem[] {
    const query = (params.q ?? '').trim().toLowerCase();
    const kind = params.kind && params.kind !== 'all' && params.kind !== '全部' ? params.kind : '';
    const category =
      params.category && params.category !== 'all' && params.category !== '全部'
        ? params.category
        : '';
    const level =
      params.level && params.level !== 'all' && params.level !== '全部' ? params.level : '';
    const limit = Math.min(300, Math.max(1, params.limit ?? 120));

    let items = this.listAllMedSkincare();
    if (kind) {
      items = items.filter((item) => item.kind === kind);
    }
    if (category) {
      items = items.filter((item) => item.category === category);
    }
    if (level) {
      items = items.filter((item) => item.pregnancyLevel === level);
    }

    if (!query) {
      return items.slice(0, limit);
    }

    const scored: Array<{ score: number; item: MedSkincareItem }> = [];
    for (const item of items) {
      const nameLower = item.canonicalName.toLowerCase();
      const engLower = (item.englishGenericName ?? '').toLowerCase();
      const aliasesLower = item.aliasesPinyin.toLowerCase();
      const tokens = [
        ...nameLower.split(/[\s,，、/|()（）·-]+/),
        ...engLower.split(/[\s,，、/|()（）·-]+/),
        ...aliasesLower.split(/[\s,，、/|()（）·-]+/),
      ].filter(Boolean);

      let score = 0;
      if (nameLower === query || (engLower && engLower === query)) score = 130;
      else if (tokens.includes(query)) score = 115;
      else if (nameLower.startsWith(query) || (engLower && engLower.startsWith(query))) score = 100;
      else if (tokens.some((t) => t.startsWith(query))) score = 90;
      else if (nameLower.includes(query) || (engLower && engLower.includes(query))) score = 80;
      else if (aliasesLower.includes(query)) score = 65;
      else if (item.oneLineVerdict.toLowerCase().includes(query)) score = 40;
      else if (item.category.toLowerCase().includes(query)) score = 30;

      if (score > 0) {
        if (item.pregnancyLevel === 'red') score += 2;
        else if (item.pregnancyLevel === 'yellow') score += 1;
        scored.push({ score, item });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map((s) => s.item);
  }

  // ==========================================================================
  // Ingredient Scans & Meal Logs
  // ==========================================================================

  private mapScanRow(r: Record<string, unknown>): IngredientScan {
    return {
      id: String(r.id),
      clientUuid: String(r.client_uuid),
      imagePath: r.image_path ? String(r.image_path) : null,
      productOrShopName: r.product_or_shop_name ? String(r.product_or_shop_name) : null,
      scanType: String(r.scan_type) as IngredientScan['scanType'],
      overallLevel: String(r.overall_level) as TrafficLightLevel,
      oneLineVerdict: r.one_line_verdict ? String(r.one_line_verdict) : undefined,
      flaggedIngredients: safeJsonParse(r.flagged_ingredients_json, []),
      aiAdviceMd: String(r.ai_advice_md),
      takeoutNoteSuggestion: r.takeout_note_suggestion ? String(r.takeout_note_suggestion) : null,
      recommendedDishes: safeJsonParse<string[]>(r.recommended_dishes_json, []),
      createdAt: String(r.created_at),
    };
  }

  public saveIngredientScan(scan: Omit<IngredientScan, 'id' | 'createdAt'>): IngredientScan {
    const existing = this.db
      .prepare('SELECT * FROM ingredient_scans WHERE client_uuid = ?')
      .get(scan.clientUuid) as Record<string, unknown> | undefined;
    if (existing) {
      return this.mapScanRow(existing);
    }
    const id = `scan-${randomUUID().slice(0, 12)}`;
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO ingredient_scans (
          id, client_uuid, image_path, product_or_shop_name, scan_type,
          overall_level, one_line_verdict, flagged_ingredients_json,
          ai_advice_md, takeout_note_suggestion, recommended_dishes_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        scan.clientUuid,
        scan.imagePath ?? null,
        scan.productOrShopName ?? null,
        scan.scanType,
        scan.overallLevel,
        scan.oneLineVerdict ?? null,
        JSON.stringify(scan.flaggedIngredients ?? []),
        scan.aiAdviceMd,
        scan.takeoutNoteSuggestion ?? null,
        JSON.stringify(scan.recommendedDishes ?? []),
        now
      );

    const saved = this.mapScanRow(
      this.db.prepare('SELECT * FROM ingredient_scans WHERE id = ?').get(id) as Record<
        string,
        unknown
      >
    );
    this.emitSync('ingredient_scan', id, 'create', saved);
    return saved;
  }

  private mapMealRow(r: Record<string, unknown>): MealLog {
    return {
      id: String(r.id),
      clientUuid: String(r.client_uuid),
      eatenAt: String(r.eaten_at),
      mealSlot: String(r.meal_slot) as MealSlot,
      rawInputText: r.raw_input_text ? String(r.raw_input_text) : null,
      photoPath: r.photo_path ? String(r.photo_path) : null,
      parsedFoods: safeJsonParse(r.parsed_foods_json, []),
      dimProtein: Number(r.dim_protein ?? 0),
      dimFolateVit: Number(r.dim_folate_vit ?? 0),
      dimHemeIron: Number(r.dim_heme_iron ?? 0),
      dimCalciumVd: Number(r.dim_calcium_vd ?? 0),
      dimDhaFat: Number(r.dim_dha_fat ?? 0),
      dimFiberWater: Number(r.dim_fiber_water ?? 0),
      giAssessment: r.gi_assessment ? String(r.gi_assessment) : null,
      postMeal1hGlucose: r.post_meal_1h_glucose !== null ? Number(r.post_meal_1h_glucose) : null,
      postMeal2hGlucose: r.post_meal_2h_glucose !== null ? Number(r.post_meal_2h_glucose) : null,
      gentleTip: r.gentle_tip ? String(r.gentle_tip) : null,
    };
  }

  public listMealLogsByDate(dateIso?: string): MealLog[] {
    if (!dateIso) {
      return (
        this.db.prepare('SELECT * FROM meal_logs ORDER BY eaten_at DESC LIMIT 60').all() as Array<
          Record<string, unknown>
        >
      ).map((r) => this.mapMealRow(r));
    }
    return (
      this.db
        .prepare('SELECT * FROM meal_logs WHERE substr(eaten_at, 1, 10) = ? ORDER BY eaten_at ASC')
        .all(dateIso) as Array<Record<string, unknown>>
    ).map((r) => this.mapMealRow(r));
  }

  public saveMealLog(meal: Omit<MealLog, 'id'>): MealLog {
    const existing = this.db
      .prepare('SELECT * FROM meal_logs WHERE client_uuid = ?')
      .get(meal.clientUuid) as Record<string, unknown> | undefined;
    if (existing) {
      return this.mapMealRow(existing);
    }
    const id = `meal-${randomUUID().slice(0, 12)}`;
    this.db
      .prepare(
        `INSERT INTO meal_logs (
          id, client_uuid, eaten_at, meal_slot, raw_input_text, photo_path,
          parsed_foods_json, dim_protein, dim_folate_vit, dim_heme_iron,
          dim_calcium_vd, dim_dha_fat, dim_fiber_water,
          gi_assessment, post_meal_1h_glucose, post_meal_2h_glucose, gentle_tip
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        meal.clientUuid,
        meal.eatenAt,
        meal.mealSlot,
        meal.rawInputText ?? null,
        meal.photoPath ?? null,
        JSON.stringify(meal.parsedFoods ?? []),
        meal.dimProtein,
        meal.dimFolateVit,
        meal.dimHemeIron,
        meal.dimCalciumVd,
        meal.dimDhaFat,
        meal.dimFiberWater,
        meal.giAssessment ?? null,
        meal.postMeal1hGlucose ?? null,
        meal.postMeal2hGlucose ?? null,
        meal.gentleTip ?? null
      );

    const saved = this.mapMealRow(
      this.db.prepare('SELECT * FROM meal_logs WHERE id = ?').get(id) as Record<string, unknown>
    );
    this.emitSync('meal_log', id, 'create', saved);
    return saved;
  }

  public aggregateDailyNourishment(meals: MealLog[], waterCups = 0): SixDimNourishment {
    const sum = {
      dimProtein: 0,
      dimFolateVit: 0,
      dimHemeIron: 0,
      dimCalciumVd: 0,
      dimDhaFat: 0,
      dimFiberWater: Math.min(0.45, waterCups * 0.06),
    };
    for (const m of meals) {
      sum.dimProtein += m.dimProtein;
      sum.dimFolateVit += m.dimFolateVit;
      sum.dimHemeIron += m.dimHemeIron;
      sum.dimCalciumVd += m.dimCalciumVd;
      sum.dimDhaFat += m.dimDhaFat;
      sum.dimFiberWater += m.dimFiberWater;
    }
    const round = (n: number) => Math.min(1.2, Number(n.toFixed(2)));
    return {
      dimProtein: round(sum.dimProtein),
      dimFolateVit: round(sum.dimFolateVit),
      dimHemeIron: round(sum.dimHemeIron),
      dimCalciumVd: round(sum.dimCalciumVd),
      dimDhaFat: round(sum.dimDhaFat),
      dimFiberWater: round(sum.dimFiberWater),
    };
  }

  // ==========================================================================
  // Partner Wishes (Mom -> Dad Real-Time)
  // ==========================================================================

  private mapWishRow(r: Record<string, unknown>): PartnerWish {
    return {
      id: String(r.id),
      dishName: String(r.dish_name),
      recipeMd: r.recipe_md ? String(r.recipe_md) : null,
      shoppingItems: safeJsonParse<string[]>(r.shopping_items_json, []),
      cookingSafetyNote: r.cooking_safety_note ? String(r.cooking_safety_note) : null,
      status: String(r.status) as PartnerWish['status'],
      createdAt: String(r.created_at),
    };
  }

  public listWishes(): PartnerWish[] {
    return (
      this.db
        .prepare('SELECT * FROM partner_wishes ORDER BY created_at DESC LIMIT 50')
        .all() as Array<Record<string, unknown>>
    ).map((r) => this.mapWishRow(r));
  }

  public createWish(req: CreatePartnerWishRequest): PartnerWish {
    const id = `wish-${randomUUID().slice(0, 12)}`;
    const now = new Date().toISOString();
    const safetyNote =
      req.cookingSafetyNote ||
      '孕期下厨温馨提醒：肉禽海鲜务必100°C全熟，少油少盐防浮肿，孕早期避免重油烟爆炒与浓腻荤汤。';
    this.db
      .prepare(
        `INSERT INTO partner_wishes (id, dish_name, recipe_md, shopping_items_json, cooking_safety_note, status, created_at)
         VALUES (?, ?, ?, ?, ?, 'wished', ?)`
      )
      .run(
        id,
        req.dishName.trim(),
        req.recipeMd ?? null,
        JSON.stringify(req.shoppingItems ?? []),
        safetyNote,
        now
      );
    const created = this.mapWishRow(
      this.db.prepare('SELECT * FROM partner_wishes WHERE id = ?').get(id) as Record<
        string,
        unknown
      >
    );
    this.emitSync('partner_wish', id, 'create', created);
    return created;
  }

  public updateWish(id: string, patch: UpdatePartnerWishRequest): PartnerWish | null {
    const row = this.db.prepare('SELECT * FROM partner_wishes WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!row) return null;
    const current = this.mapWishRow(row);
    this.db
      .prepare(
        `UPDATE partner_wishes SET
          status = ?,
          shopping_items_json = ?,
          cooking_safety_note = ?
         WHERE id = ?`
      )
      .run(
        patch.status ?? current.status,
        JSON.stringify(patch.shoppingItems ?? current.shoppingItems),
        (patch.cookingSafetyNote !== undefined ? patch.cookingSafetyNote : current.cookingSafetyNote) ?? null,
        id
      );
    const updated = this.mapWishRow(
      this.db.prepare('SELECT * FROM partner_wishes WHERE id = ?').get(id) as Record<
        string,
        unknown
      >
    );
    this.emitSync('partner_wish', id, 'update', updated);
    return updated;
  }

  // ==========================================================================
  // 40-Week Prenatal PLM Milestones & Lab Reports
  // ==========================================================================

  private mapMilestoneRow(r: Record<string, unknown>): PrenatalMilestone {
    return {
      id: String(r.id),
      gestationalWeekMin: Number(r.gestational_week_min),
      gestationalWeekMax: Number(r.gestational_week_max),
      gestationalWindowLabel: r.gestational_window_label
        ? String(r.gestational_window_label)
        : `孕 ${r.gestational_week_min}–${r.gestational_week_max} 周`,
      title: String(r.title),
      purposeSummary: r.purpose_summary ? String(r.purpose_summary) : undefined,
      isCoreMandatory: Boolean(r.is_core_mandatory),
      scheduledDate: r.scheduled_date ? String(r.scheduled_date) : null,
      requiresFasting: Boolean(r.requires_fasting),
      estimatedDuration: r.estimated_duration ? String(r.estimated_duration) : undefined,
      prepChecklistMd: String(r.prep_checklist_md),
      status: String(r.status) as PrenatalMilestone['status'],
      doctorSummaryMd: r.doctor_summary_md ? String(r.doctor_summary_md) : null,
      caldavUid: String(r.caldav_uid),
      caldavEtag: String(r.caldav_etag),
    };
  }

  public listMilestones(): PrenatalMilestone[] {
    return (
      this.db
        .prepare('SELECT * FROM prenatal_milestones ORDER BY gestational_week_min ASC, id ASC')
        .all() as Array<Record<string, unknown>>
    ).map((r) => this.mapMilestoneRow(r));
  }

  public updateMilestone(id: string, patch: UpdateMilestonePayload): PrenatalMilestone | null {
    const row = this.db.prepare('SELECT * FROM prenatal_milestones WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!row) return null;
    const current = this.mapMilestoneRow(row);
    const nextScheduled =
      patch.scheduledDate !== undefined ? patch.scheduledDate : current.scheduledDate;
    const nextStatus = patch.status ?? current.status;
    const nextFasting =
      patch.requiresFasting !== undefined ? patch.requiresFasting : current.requiresFasting;
    const nextDoctorSummary =
      patch.doctorSummaryMd !== undefined ? patch.doctorSummaryMd : current.doctorSummaryMd;
    const nextEtag = `"${createHash('sha1')
      .update(`${current.caldavUid}:${nextScheduled}:${nextStatus}:${nextFasting}:${Date.now()}`)
      .digest('hex')
      .slice(0, 18)}"`;

    this.db
      .prepare(
        `UPDATE prenatal_milestones SET
          scheduled_date = ?,
          requires_fasting = ?,
          status = ?,
          doctor_summary_md = ?,
          caldav_etag = ?
         WHERE id = ?`
      )
      .run(
        nextScheduled ?? null,
        nextFasting ? 1 : 0,
        nextStatus,
        nextDoctorSummary ?? null,
        nextEtag,
        id
      );

    const updated = this.mapMilestoneRow(
      this.db.prepare('SELECT * FROM prenatal_milestones WHERE id = ?').get(id) as Record<
        string,
        unknown
      >
    );
    this.emitSync('prenatal_milestone', id, 'update', updated);
    return updated;
  }

  private mapLabReportRow(r: Record<string, unknown>): LabReport {
    return {
      id: String(r.id),
      milestoneId: r.milestone_id ? String(r.milestone_id) : null,
      reportDate: String(r.report_date),
      gestationalAgeDays: Number(r.gestational_age_days),
      reportKind: String(r.report_kind) as LabReportKind,
      originalFiles: safeJsonParse<string[]>(r.original_files_json, []),
      extractedMetrics: safeJsonParse<ExtractedLabMetric[]>(r.extracted_metrics_json, []),
      fetalBiometry: safeJsonParse<FetalBiometry | null>(r.fetal_biometry_json, null),
      aiPlainExplanationMd: r.ai_plain_explanation_md ? String(r.ai_plain_explanation_md) : null,
      generatedQuestions: safeJsonParse<string[]>(r.generated_questions_json, []),
      createdAt: String(r.created_at),
    };
  }

  public listLabReports(): LabReport[] {
    return (
      this.db
        .prepare('SELECT * FROM lab_reports ORDER BY report_date DESC, created_at DESC')
        .all() as Array<Record<string, unknown>>
    ).map((r) => this.mapLabReportRow(r));
  }

  public saveLabReport(report: Omit<LabReport, 'id' | 'createdAt'>): LabReport {
    const id = `lab-${randomUUID().slice(0, 12)}`;
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO lab_reports (
          id, milestone_id, report_date, gestational_age_days, report_kind,
          original_files_json, extracted_metrics_json, fetal_biometry_json,
          ai_plain_explanation_md, generated_questions_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        report.milestoneId ?? null,
        report.reportDate,
        report.gestationalAgeDays,
        report.reportKind,
        JSON.stringify(report.originalFiles ?? []),
        JSON.stringify(report.extractedMetrics ?? []),
        report.fetalBiometry ? JSON.stringify(report.fetalBiometry) : null,
        report.aiPlainExplanationMd ?? null,
        JSON.stringify(report.generatedQuestions ?? []),
        now
      );
    const saved = this.mapLabReportRow(
      this.db.prepare('SELECT * FROM lab_reports WHERE id = ?').get(id) as Record<string, unknown>
    );
    this.emitSync('lab_report', id, 'create', saved);
    return saved;
  }

  // ==========================================================================
  // Vitals, Fetal Kick Sessions (5-min Cluster Rule) & Contractions (5-1-1)
  // ==========================================================================

  private mapVitalRow(r: Record<string, unknown>, gestationWeeks: number): MaternalVital {
    const profile = this.getProfile();
    const weightKg = r.weight_kg !== null ? Number(r.weight_kg) : null;
    return {
      id: String(r.id),
      recordedAt: String(r.recorded_at),
      weightKg,
      bpSystolic: r.bp_systolic !== null ? Number(r.bp_systolic) : null,
      bpDiastolic: r.bp_diastolic !== null ? Number(r.bp_diastolic) : null,
      bodyTempC: r.body_temp_c !== null && r.body_temp_c !== undefined ? Number(r.body_temp_c) : null,
      fastingGlucose: r.fasting_glucose !== null ? Number(r.fasting_glucose) : null,
      waterCups: r.water_cups !== null ? Number(r.water_cups) : null,
      supplementsTaken: safeJsonParse<SupplementType[]>(r.supplements_taken_json, []),
      symptomsMoodNote: r.symptoms_mood_note ? String(r.symptoms_mood_note) : null,
      weightGainGuidance: calculateWeightGainGuidance(profile, weightKg, gestationWeeks),
    };
  }

  public listVitals(gestationWeeks: number, limit = 60): MaternalVital[] {
    return (
      this.db
        .prepare('SELECT * FROM maternal_vitals ORDER BY recorded_at DESC LIMIT ?')
        .all(limit) as Array<Record<string, unknown>>
    ).map((r) => this.mapVitalRow(r, gestationWeeks));
  }

  public getLatestVitalForDate(dateIso: string, gestationWeeks: number): MaternalVital | null {
    const row = this.db
      .prepare(
        'SELECT * FROM maternal_vitals WHERE substr(recorded_at, 1, 10) = ? ORDER BY recorded_at DESC LIMIT 1'
      )
      .get(dateIso) as Record<string, unknown> | undefined;
    return row ? this.mapVitalRow(row, gestationWeeks) : null;
  }

  public recordVital(req: RecordVitalRequest, gestationWeeks: number): MaternalVital {
    const recordedAt = req.recordedAt || new Date().toISOString();
    const datePrefix = recordedAt.slice(0, 10);
    // Merge daily supplements/water cleanly if another entry exists today and user only tapped habits
    const todayPrev = this.getLatestVitalForDate(datePrefix, gestationWeeks);
    const id = `vital-${randomUUID().slice(0, 12)}`;

    const mergedSupplements =
      req.supplementsTaken !== undefined
        ? req.supplementsTaken
        : (todayPrev?.supplementsTaken ?? []);
    const mergedWater =
      req.waterCups !== undefined ? req.waterCups : (todayPrev?.waterCups ?? null);
    const mergedWeight =
      req.weightKg !== undefined ? req.weightKg : (todayPrev?.weightKg ?? null);

    this.db
      .prepare(
        `INSERT INTO maternal_vitals (
          id, recorded_at, weight_kg, bp_systolic, bp_diastolic, body_temp_c,
          fasting_glucose, water_cups, supplements_taken_json, symptoms_mood_note
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        recordedAt,
        mergedWeight ?? null,
        req.bpSystolic ?? null,
        req.bpDiastolic ?? null,
        req.bodyTempC ?? null,
        req.fastingGlucose ?? null,
        mergedWater ?? null,
        JSON.stringify(mergedSupplements),
        req.symptomsMoodNote ?? null
      );

    const saved = this.mapVitalRow(
      this.db.prepare('SELECT * FROM maternal_vitals WHERE id = ?').get(id) as Record<
        string,
        unknown
      >,
      gestationWeeks
    );
    this.emitSync('maternal_vital', id, 'create', saved);
    return saved;
  }

  private mapKickRow(r: Record<string, unknown>): FetalKickSession {
    return {
      id: String(r.id),
      clientUuid: String(r.client_uuid),
      startedAt: String(r.started_at),
      endedAt: r.ended_at ? String(r.ended_at) : null,
      rawTapTimestamps: safeJsonParse<number[]>(r.raw_tap_timestamps_json, []),
      effectiveKickCount: Number(r.effective_kick_count),
      durationMinutes: Number(r.duration_minutes),
      statusVerdict: String(r.status_verdict) as FetalKickSession['statusVerdict'],
    };
  }

  public listKickSessions(limit = 40): FetalKickSession[] {
    return (
      this.db
        .prepare('SELECT * FROM fetal_kick_sessions ORDER BY started_at DESC LIMIT ?')
        .all(limit) as Array<Record<string, unknown>>
    ).map((r) => this.mapKickRow(r));
  }

  public saveKickSession(req: SaveFetalKickRequest): FetalKickSession {
    const { effectiveKickCount } = computeEffectiveKickClusters(req.rawTapTimestamps);
    const startMs = Date.parse(req.startedAt) || Date.now();
    const endMs = req.endedAt
      ? Date.parse(req.endedAt)
      : req.rawTapTimestamps.length > 0
        ? Math.max(...req.rawTapTimestamps)
        : Date.now();
    const computedDurationMin =
      req.durationMinutes !== undefined
        ? req.durationMinutes
        : Math.max(1, Math.round((endMs - startMs) / 60000));

    let statusVerdict: FetalKickSession['statusVerdict'] = 'in_progress';
    if (effectiveKickCount >= 10 || (computedDurationMin <= 65 && effectiveKickCount >= 3)) {
      statusVerdict = 'reassuring';
    } else if (computedDurationMin >= 115 && effectiveKickCount < 10) {
      statusVerdict = 'needs_attention_recheck';
    } else if (req.endedAt) {
      statusVerdict = effectiveKickCount >= 3 ? 'reassuring' : 'needs_attention_recheck';
    }

    const existing = this.db
      .prepare('SELECT * FROM fetal_kick_sessions WHERE client_uuid = ?')
      .get(req.clientUuid) as Record<string, unknown> | undefined;

    if (existing) {
      const id = String(existing.id);
      this.db
        .prepare(
          `UPDATE fetal_kick_sessions SET
            ended_at = ?,
            raw_tap_timestamps_json = ?,
            effective_kick_count = ?,
            duration_minutes = ?,
            status_verdict = ?
           WHERE id = ?`
        )
        .run(
          req.endedAt ?? null,
          JSON.stringify(req.rawTapTimestamps),
          effectiveKickCount,
          computedDurationMin,
          statusVerdict,
          id
        );
      const updated = this.mapKickRow(
        this.db.prepare('SELECT * FROM fetal_kick_sessions WHERE id = ?').get(id) as Record<
          string,
          unknown
        >
      );
      this.emitSync('fetal_kick', id, 'update', updated);
      return updated;
    }

    const id = `kick-${randomUUID().slice(0, 12)}`;
    this.db
      .prepare(
        `INSERT INTO fetal_kick_sessions (
          id, client_uuid, started_at, ended_at, raw_tap_timestamps_json,
          effective_kick_count, duration_minutes, status_verdict
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        req.clientUuid,
        req.startedAt,
        req.endedAt ?? null,
        JSON.stringify(req.rawTapTimestamps),
        effectiveKickCount,
        computedDurationMin,
        statusVerdict
      );
    const saved = this.mapKickRow(
      this.db.prepare('SELECT * FROM fetal_kick_sessions WHERE id = ?').get(id) as Record<
        string,
        unknown
      >
    );
    this.emitSync('fetal_kick', id, 'create', saved);
    return saved;
  }

  private mapContractionRow(r: Record<string, unknown>): ContractionLog {
    return {
      id: String(r.id),
      clientUuid: String(r.client_uuid),
      startedAt: String(r.started_at),
      endedAt: String(r.ended_at),
      durationSec: Number(r.duration_sec),
      intervalFromPrevSec:
        r.interval_from_prev_sec !== null ? Number(r.interval_from_prev_sec) : null,
      painLevel: Number(r.pain_level ?? 1),
      alertTriggered: Boolean(r.alert_triggered),
      patternSummary: r.pattern_summary ? String(r.pattern_summary) : null,
    };
  }

  public listContractions(limit = 50): ContractionLog[] {
    return (
      this.db
        .prepare('SELECT * FROM contraction_logs ORDER BY started_at DESC LIMIT ?')
        .all(limit) as Array<Record<string, unknown>>
    ).map((r) => this.mapContractionRow(r));
  }

  public saveContraction(
    req: SaveContractionRequest,
    gestationWeeks: number
  ): {
    contraction: ContractionLog;
    fiveOneOneReached: boolean;
    hospitalActionAdvice: string | null;
  } {
    const existing = this.db
      .prepare('SELECT * FROM contraction_logs WHERE client_uuid = ?')
      .get(req.clientUuid) as Record<string, unknown> | undefined;
    if (existing) {
      const mapped = this.mapContractionRow(existing);
      return {
        contraction: mapped,
        fiveOneOneReached: mapped.alertTriggered && gestationWeeks >= 37,
        hospitalActionAdvice: mapped.alertTriggered ? mapped.patternSummary ?? null : null,
      };
    }

    const startMs = Date.parse(req.startedAt);
    const endMs = Date.parse(req.endedAt);
    const durationSec = Math.max(1, Math.round((endMs - startMs) / 1000));

    const prevRow = this.db
      .prepare('SELECT * FROM contraction_logs WHERE started_at < ? ORDER BY started_at DESC LIMIT 1')
      .get(req.startedAt) as Record<string, unknown> | undefined;
    const intervalFromPrevSec = prevRow
      ? Math.max(1, Math.round((startMs - Date.parse(String(prevRow.started_at))) / 1000))
      : null;

    const recentChronological = (
      this.db
        .prepare('SELECT * FROM contraction_logs ORDER BY started_at DESC LIMIT 5')
        .all() as Array<Record<string, unknown>>
    )
      .reverse()
      .map((r) => ({
        startedAt: String(r.started_at),
        endedAt: String(r.ended_at),
        durationSec: Number(r.duration_sec),
      }));

    recentChronological.push({
      startedAt: req.startedAt,
      endedAt: req.endedAt,
      durationSec,
    });

    const evalResult = evaluateContractionPattern(recentChronological, gestationWeeks);
    const id = `ctx-${randomUUID().slice(0, 12)}`;
    this.db
      .prepare(
        `INSERT INTO contraction_logs (
          id, client_uuid, started_at, ended_at, duration_sec,
          interval_from_prev_sec, pain_level, alert_triggered, pattern_summary
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        req.clientUuid,
        req.startedAt,
        req.endedAt,
        durationSec,
        intervalFromPrevSec,
        req.painLevel ?? 2,
        evalResult.alertTriggered ? 1 : 0,
        evalResult.patternSummary
      );

    const saved = this.mapContractionRow(
      this.db.prepare('SELECT * FROM contraction_logs WHERE id = ?').get(id) as Record<
        string,
        unknown
      >
    );
    this.emitSync('contraction', id, 'create', saved);
    return {
      contraction: saved,
      fiveOneOneReached: evalResult.fiveOneOneReached,
      hospitalActionAdvice: evalResult.alertTriggered ? evalResult.patternSummary : null,
    };
  }

  // ==========================================================================
  // Knowledge Base, Hospital Bag & Companion Chat History
  // ==========================================================================

  private mapArticleRow(r: Record<string, unknown>): EvidenceArticle {
    return {
      id: String(r.id),
      sourceUrlOrOrigin: r.source_url_or_origin ? String(r.source_url_or_origin) : null,
      title: String(r.title),
      cleanMarkdown: String(r.clean_markdown),
      tags: safeJsonParse<string[]>(r.tags_json, []),
      factCheckBadge: String(r.fact_check_badge) as EvidenceArticle['factCheckBadge'],
      factCheckSummaryMd: String(r.fact_check_summary_md),
      pmid: r.pmid ? String(r.pmid) : undefined,
      doi: r.doi ? String(r.doi) : undefined,
      evidenceLevel: r.evidence_level ? String(r.evidence_level) : undefined,
      gestationStageTag: r.gestation_stage_tag ? String(r.gestation_stage_tag) : undefined,
      createdAt: String(r.created_at),
    };
  }

  public listArticles(): EvidenceArticle[] {
    return (
      this.db
        .prepare('SELECT * FROM evidence_articles ORDER BY created_at DESC LIMIT 200')
        .all() as Array<Record<string, unknown>>
    ).map((r) => this.mapArticleRow(r));
  }

  public saveArticle(article: Omit<EvidenceArticle, 'id' | 'createdAt'>): EvidenceArticle {
    const id = `art-${randomUUID().slice(0, 12)}`;
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO evidence_articles (
          id, source_url_or_origin, title, clean_markdown, tags_json,
          fact_check_badge, fact_check_summary_md,
          pmid, doi, evidence_level, gestation_stage_tag, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        article.sourceUrlOrOrigin ?? null,
        article.title,
        article.cleanMarkdown,
        JSON.stringify(article.tags ?? []),
        article.factCheckBadge,
        article.factCheckSummaryMd,
        article.pmid ?? null,
        article.doi ?? null,
        article.evidenceLevel ?? null,
        article.gestationStageTag ?? null,
        now
      );
    const saved = this.mapArticleRow(
      this.db.prepare('SELECT * FROM evidence_articles WHERE id = ?').get(id) as Record<
        string,
        unknown
      >
    );
    this.emitSync('evidence_article', id, 'create', saved);
    return saved;
  }

  private mapBagRow(r: Record<string, unknown>): HospitalBagItem {
    return {
      id: String(r.id),
      bagGroup: String(r.bag_group) as HospitalBagItem['bagGroup'],
      itemName: String(r.item_name),
      quantitySpec: String(r.quantity_spec),
      recommendedByWeek: Number(r.recommended_by_week ?? 32),
      storageLocationNote: r.storage_location_note ? String(r.storage_location_note) : null,
      whyNeededNote: r.why_needed_note ? String(r.why_needed_note) : null,
      isPacked: Boolean(r.is_packed),
    };
  }

  public listHospitalBagItems(): HospitalBagItem[] {
    return (
      this.db
        .prepare('SELECT * FROM hospital_bag_items ORDER BY bag_group ASC, recommended_by_week ASC, id ASC')
        .all() as Array<Record<string, unknown>>
    ).map((r) => this.mapBagRow(r));
  }

  public createHospitalBagItem(input: {
    bagGroup: HospitalBagItem['bagGroup'];
    itemName: string;
    quantitySpec?: string;
    recommendedByWeek?: number;
    storageLocationNote?: string | null;
    whyNeededNote?: string | null;
    isPacked?: boolean;
  }): HospitalBagItem {
    const id = `bag-${randomUUID().slice(0, 12)}`;
    this.db
      .prepare(
        `INSERT INTO hospital_bag_items (
          id, bag_group, item_name, quantity_spec, recommended_by_week,
          storage_location_note, why_needed_note, is_packed
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        input.bagGroup,
        input.itemName.trim(),
        input.quantitySpec || '1件',
        input.recommendedByWeek ?? 34,
        input.storageLocationNote ?? null,
        input.whyNeededNote ?? null,
        input.isPacked ? 1 : 0
      );
    const saved = this.mapBagRow(
      this.db.prepare('SELECT * FROM hospital_bag_items WHERE id = ?').get(id) as Record<
        string,
        unknown
      >
    );
    this.emitSync('hospital_bag_item', id, 'create', saved);
    return saved;
  }

  public updateHospitalBagItem(
    id: string,
    patch: UpdateHospitalBagItemPayload
  ): HospitalBagItem | null {
    const row = this.db.prepare('SELECT * FROM hospital_bag_items WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!row) return null;
    const current = this.mapBagRow(row);
    this.db
      .prepare(
        `UPDATE hospital_bag_items SET
          item_name = ?,
          quantity_spec = ?,
          storage_location_note = ?,
          is_packed = ?
         WHERE id = ?`
      )
      .run(
        patch.itemName?.trim() ?? current.itemName,
        patch.quantitySpec ?? current.quantitySpec,
        (patch.storageLocationNote !== undefined
          ? patch.storageLocationNote
          : current.storageLocationNote) ?? null,
        (patch.isPacked !== undefined ? patch.isPacked : current.isPacked) ? 1 : 0,
        id
      );
    const updated = this.mapBagRow(
      this.db.prepare('SELECT * FROM hospital_bag_items WHERE id = ?').get(id) as Record<
        string,
        unknown
      >
    );
    this.emitSync('hospital_bag_item', id, 'update', updated);
    return updated;
  }

  public listCompanionMessages(topicId = 'default', limit = 30): CompanionChatMessage[] {
    return (
      this.db
        .prepare(
          'SELECT * FROM companion_messages WHERE topic_id = ? ORDER BY created_at DESC LIMIT ?'
        )
        .all(topicId, limit) as Array<Record<string, unknown>>
    )
      .reverse()
      .map((r) => ({
        id: String(r.id),
        role: String(r.role) as 'user' | 'assistant',
        content: String(r.content),
        createdAt: String(r.created_at),
        redFlagAlert: safeJsonParse(r.red_flag_json, undefined),
      }));
  }

  public saveCompanionMessage(
    topicId: string,
    role: 'user' | 'assistant',
    content: string,
    redFlagAlert?: unknown
  ): CompanionChatMessage {
    const id = `msg-${randomUUID().slice(0, 12)}`;
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO companion_messages (id, topic_id, role, content, red_flag_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(id, topicId, role, content, redFlagAlert ? JSON.stringify(redFlagAlert) : null, now);
    return {
      id,
      role,
      content,
      createdAt: now,
    };
  }

  // ==========================================================================
  // Today Summary & Atomic VACUUM INTO Backups
  // ==========================================================================

  public getTodaySummary(gestationWeeks: number): TodaySummary {
    const today = todayShanghaiIso();
    const mealLogs = this.listMealLogsByDate(today);
    const vitals = this.getLatestVitalForDate(today, gestationWeeks);
    const nourishment = this.aggregateDailyNourishment(mealLogs, vitals?.waterCups ?? 0);

    const kicksRow = this.db
      .prepare(
        'SELECT COALESCE(SUM(effective_kick_count), 0) AS total FROM fetal_kick_sessions WHERE substr(started_at, 1, 10) = ?'
      )
      .get(today) as { total: number };

    const milestones = this.listMilestones();
    const nextMilestone =
      milestones.find((m) => m.status === 'upcoming' && m.gestationalWeekMax >= gestationWeeks) ??
      milestones.find((m) => m.status === 'upcoming') ??
      null;

    return {
      date: today,
      mealLogs,
      nourishment,
      vitals,
      effectiveKicksToday: Number(kicksRow?.total ?? 0),
      nextMilestone,
    };
  }

  public listBackups(): BackupSnapshotInfo[] {
    if (!existsSync(this.backupsDir)) return [];
    const files = readdirSync(this.backupsDir)
      .filter((f) => f.endsWith('.sqlite'))
      .map((filename) => {
        const fullPath = path.join(this.backupsDir, filename);
        const st = statSync(fullPath);
        return {
          filename,
          filePath: fullPath,
          sizeBytes: st.size,
          createdAt: st.mtime.toISOString(),
          mirroredToWindows: process.platform === 'win32',
        };
      });
    files.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return files;
  }

  public createBackupSnapshot(): BackupSnapshotInfo {
    mkdirSync(this.backupsDir, { recursive: true });
    const stamp = new Date()
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');
    const filename = `mombench-backup-${stamp}.sqlite`;
    const destPath = path.join(this.backupsDir, filename);
    const sqlEscapedPath = destPath.replace(/'/g, "''");

    // Atomic consistent online snapshot via SQLite VACUUM INTO
    this.db.exec(`VACUUM INTO '${sqlEscapedPath}'`);

    let mirroredToWindows = false;
    const winMirrorDir = process.env.MOMBENCH_MIRROR_BACKUP_DIR || '';

    if (winMirrorDir) {
      try {
        mkdirSync(winMirrorDir, { recursive: true });
        copyFileSync(destPath, path.join(winMirrorDir, filename));
        mirroredToWindows = true;
      } catch {
        mirroredToWindows = false;
      }
    }

    // Prune local snapshots older than 30 days (keep at least latest 10)
    try {
      const all = this.listBackups();
      const thirtyDaysAgo = Date.now() - 30 * 24 * 3600 * 1000;
      for (let i = 10; i < all.length; i++) {
        const item = all[i]!;
        if (Date.parse(item.createdAt) < thirtyDaysAgo) {
          unlinkSync(item.filePath);
        }
      }
    } catch {
      // Ignore prune errors
    }

    const st = statSync(destPath);
    return {
      filename,
      filePath: destPath,
      sizeBytes: st.size,
      createdAt: st.mtime.toISOString(),
      mirroredToWindows,
    };
  }

  public close(): void {
    this.db.close();
  }
}
