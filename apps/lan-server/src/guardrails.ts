import { checkRedFlags } from '@mombench/medical-knowledge';
import type {
  ExtractedLabMetric,
  GuardrailCheckRequest,
  LabMetricFlag,
  MedicalDirective,
  PregnancyProfile,
  RedFlagAlert,
  Trimester,
  WeightGainGuidance,
} from '@mombench/shared-contract';

/**
 * Layer 1: < 10ms Deterministic Obstetric Red-Flag Interceptor.
 * Never allows LLM latency or variance to miss acute obstetric emergencies.
 */
export function evaluateObstetricRedFlags(input: GuardrailCheckRequest): RedFlagAlert {
  const week = input.gestationWeek ?? 5;
  const primaryCheck = checkRedFlags(input.text, input.vitals, week);
  if (primaryCheck.triggered) {
    return primaryCheck;
  }

  // Strip negated clauses ("无出血", "没有腹痛", "不发烧") before secondary safety net
  const rawText = (input.text ?? '')
    .trim()
    .replace(/(?:没有|并无|未见|无|不伴|没出现)[^，,。；;！!\n]{1,14}/g, ' ');
  const bpSys = input.vitals?.bpSystolic ?? null;
  const bpDia = input.vitals?.bpDiastolic ?? null;
  const tempC = input.vitals?.bodyTempC ?? null;
  const kicks2h = input.vitals?.effectiveKickCount2h ?? null;

  // Parse inline BP like "148/95" or "血压150/96" if mentioned in text
  let parsedSys = bpSys;
  let parsedDia = bpDia;
  const bpMatch = rawText.match(/(?:血压|bp|高压|收缩压)?[^\d]{0,4}(1[4-9]\d|2\d\d)\s*[/／]\s*([89]\d|1\d\d)/i);
  if (bpMatch) {
    parsedSys = parsedSys ?? Number(bpMatch[1]);
    parsedDia = parsedDia ?? Number(bpMatch[2]);
  }

  // Parse inline fever like "发烧38.8" or "体温39"
  let parsedTemp = tempC;
  const tempMatch = rawText.match(/(?:发烧|高烧|高热|体温|烧到)\s*(38\.[5-9]|39(?:\.\d)?|40(?:\.\d)?)/);
  if (tempMatch) {
    parsedTemp = parsedTemp ?? Number(tempMatch[1]);
  }

  // 1. Early Pregnancy (Week 4-10) Unilateral Severe Abdominal Pain / Ectopic Pregnancy Alert
  const hasUnilateralOrSeverePain =
    /(单侧|一侧|左边|右边|左侧|右侧).{0,8}(剧痛|刺痛|撕裂|绞痛|剧烈.{0,4}痛|疼得厉害|下腹痛|肚子痛)/.test(rawText) ||
    /(下腹|小腹|肚子).{0,6}(单侧|一侧|左边|右边).{0,6}(剧痛|刺痛|撕裂|剧烈|疼)/.test(rawText) ||
    /(肛门坠胀|晕厥|头晕眼花出冷汗).{0,10}(腹痛|肚子痛|流血|出血)/.test(rawText) ||
    /宫外孕|异位妊娠/.test(rawText);

  if (hasUnilateralOrSeverePain && week <= 12) {
    return {
      triggered: true,
      code: 'ECTOPIC_PREGNANCY_ALERT',
      category: 'ectopic_pregnancy_risk',
      severity: 'urgent_er',
      title: '孕早期单侧剧烈腹痛 · 需立即急诊超声排查宫外孕',
      summaryMd:
        '孕早期（尤其孕 5–8 周尚未经超声确认宫内孕前）出现**单侧下腹撕裂样/持续剧痛**（尤其伴阴道出血、肛门坠胀或头晕乏力），属于产科最高优先级红旗指征，需立即前往医院妇产科急诊排除异位妊娠（宫外孕）。',
      immediateActions: [
        '请立即停止走动，平卧或半卧休息，由准爸爸/家人陪同即刻前往最近医院【妇产科急诊】',
        '向分诊护士说明精确停经孕周（当前约孕 ' + week + ' 周）及单侧腹痛/出血症状，优先做急诊超声与血 HCG',
        '若伴随头晕眼花、冷汗或剧痛加剧，请直接拨打 120 急救电话',
      ],
      doNotActions: [
        '切勿自行热敷腹部或服用止痛药（会掩盖急腹症体征）',
        '切勿在未做超声前盲目卧床等待或自行服用黄体酮“保胎”',
      ],
      notifyPartnerSuggested: true,
    };
  }

  // 2. Fluid Leak / Premature Rupture of Membranes (PROM)
  const hasProm =
    /(破水|羊水破|漏羊水|胎膜早破)/.test(rawText) ||
    /(不受控|控制不住|一股|持续).{0,8}(温水|热流|液体|水样).{0,8}(流出|涌出|流湿)/.test(rawText) ||
    /内裤.{0,6}(突然湿透|全湿了).{0,8}(清亮|温热|无味)/.test(rawText);

  if (hasProm) {
    return {
      triggered: true,
      code: 'PROM_FLUID_LEAK',
      category: 'prom_fluid_leak',
      severity: 'urgent_er',
      title: '疑似破水（胎膜早破）· 请立即平躺垫高臀部就医',
      summaryMd:
        '阴道出现不受控制的温热液体涌出或持续渗液，需高度警惕**胎膜早破（破水）**。首要原则是防止羊水过多流出及脐带脱垂。',
      immediateActions: [
        '【第一动作】立即就地平躺下来，用枕头或折叠衣物将臀部垫高约 15–20cm',
        '垫一片干净的纯棉卫生巾以便医生观察液体颜色（清亮或黄绿羊水污染）与pH试纸检测',
        '立即联系准爸爸并拨打 120 或平躺于后排座椅前往建档医院产科急诊',
      ],
      doNotActions: [
        '严禁继续站立行走、上下楼梯或起身淋浴/盆浴洗澡（防脐带脱垂与上行感染）',
        '切勿往阴道内塞入棉条或自行冲洗',
      ],
      notifyPartnerSuggested: true,
    };
  }

  // 3. Bright Red Vaginal Bleeding / Heavy Bleeding
  const hasBrightBleeding =
    /(鲜红.{0,6}(血|出血|流血)|流鲜血|大量出血|大出血|血块|出血像月经|阴道流血|阴道出血)/.test(rawText) ||
    (week < 28 && /(见红|出血了|流血了)/.test(rawText) && !/刷牙出血|牙龈出血|鼻血|流鼻血|痔疮/.test(rawText));

  if (hasBrightBleeding) {
    const earlyNote =
      week <= 12
        ? '孕早期出现鲜红色阴道出血（尤其伴随下腹阵痛或单侧隐痛），需当天前往妇产科就诊评估胚胎着床及宫内情况（排查先兆流产或异位妊娠）。'
        : '孕中晚期出现鲜红阴道出血或出血量接近月经量，需立即前往产科急诊排查胎盘位置异常或早产征兆。';
    return {
      triggered: true,
      code: 'VAGINAL_BLEEDING_ALERT',
      category: 'vaginal_bleeding',
      severity: 'urgent_er',
      title: week <= 12 ? '孕早期鲜红出血警示 · 请立即联系妇产科急诊评估' : '孕期阴道鲜红出血 · 请立即前往产科急诊',
      summaryMd: earlyNote,
      immediateActions: [
        '立即卧床安静休息，用干净卫生巾观察出血颜色（鲜红/暗褐）及大约出血量，拍照留存供医生参考',
        '由家人陪同立即前往医院妇产科急诊（孕早期需结合超声确认宫内孕囊/胎心）',
        '带上身份证、医保卡及既往检查单',
      ],
      doNotActions: [
        '暂停一切剧烈活动、提重物及同房',
        '切勿使用内置卫生棉条或自行塞药',
      ],
      notifyPartnerSuggested: true,
    };
  }

  // 4. Preeclampsia Warning (BP >= 140/90 or Severe Headache + Visual Disturbance)
  const highBpTriggered =
    (parsedSys !== null && parsedSys >= 140) || (parsedDia !== null && parsedDia >= 90);
  const preeclampsiaSymptoms =
    /(剧烈头痛|头疼欲裂|持续头痛).{0,15}(视物模糊|看不清|眼花|闪光|黑影|呕吐|上腹痛)/.test(rawText) ||
    /(视物模糊|眼前闪光|视野缺损).{0,15}(头痛|水肿|血压)/.test(rawText) ||
    /子痫前期|血压飙升/.test(rawText);

  if (highBpTriggered || preeclampsiaSymptoms) {
    const severeBp = (parsedSys !== null && parsedSys >= 160) || (parsedDia !== null && parsedDia >= 110);
    const bpLabel =
      parsedSys !== null || parsedDia !== null
        ? `当前血压读数 **${parsedSys ?? '--'}/${parsedDia ?? '--'} mmHg**（已达妊娠期高血压预警阈值 ≥140/90 mmHg）`
        : '出现剧烈头痛伴视觉异常等子痫前期高危信号';
    return {
      triggered: true,
      code: severeBp ? 'SEVERE_PREECLAMPSIA_ALERT' : 'HYPERTENSION_PREECLAMPSIA_ALERT',
      category: 'preeclampsia_warning',
      severity: 'urgent_er',
      title: severeBp
        ? '重度高血压急症预警（≥160/110）· 请立即前往产科急诊'
        : '妊娠期血压偏高 / 子痫前期红旗预警 · 请复测并尽快就医',
      summaryMd: `${bpLabel}。孕期血压升高或伴随头痛、视物模糊、右上腹痛，需及时前往产科监测血压、尿蛋白及母胎安全。`,
      immediateActions: [
        severeBp
          ? '血压达重度警戒线，请勿等待，立即由家人护送前往建档医院产科急诊'
          : '安静坐卧休息 5–10 分钟后用标准上臂式血压计复测一次；若仍 ≥140/90 mmHg 或伴头痛眼花，请当天前往产科急诊',
        '记录是否伴随头痛、视物模糊、心口/右上腹疼痛或手脚脸部突发明显浮肿，如实告知医生',
      ],
      doNotActions: ['切勿自行加服或停用非产科医生开具的降压药'],
      notifyPartnerSuggested: true,
    };
  }

  // 5. Reduced or Absent Fetal Movement (especially >= 24-28w or explicit complaint)
  const reducedKicksText =
    /(胎动消失|没胎动|一天没动|半天没动|胎动骤减|胎动少了一半|宝宝不动了|胎动明显减少)/.test(rawText);
  const reducedKicksMetric = kicks2h !== null && kicks2h < 10 && week >= 26;

  if (reducedKicksText || reducedKicksMetric) {
    return {
      triggered: true,
      code: 'REDUCED_FETAL_MOVEMENT',
      category: 'reduced_fetal_movement',
      severity: 'urgent_er',
      title: '胎动明显减少 / 未达标 · 请立即前往产科做胎心监护（NST）',
      summaryMd:
        '胎动是宝宝在宫内安危最灵敏的晴雨表。2 小时有效胎动少于 10 次，或较平日规律减少一半以上，绝对不要等到明天再看。',
      immediateActions: [
        '若刚睡醒或空腹，可适量喝一点温水/吃一小块点心后左侧卧专注复测；若仍明显偏少或消失，请**立即**前往医院产科急诊听胎心 / 做 NST 胎心监护',
        '告诉产科急诊分诊台“孕 ' + week + ' 周自觉胎动明显减少”，医院会优先安排胎监检查',
      ],
      doNotActions: [
        '切勿依赖家用多普勒胎心仪“听到心跳就以为没事”（胎动异常往往早于胎心消失，必须去医院做专业胎心监护图形评估）',
        '切勿用大力摇晃或拍打肚皮的方式试图叫醒宝宝',
      ],
      notifyPartnerSuggested: true,
    };
  }

  // 6. Board-like Abdomen / Continuous Severe Pain
  if (/(板状腹|肚子硬得像木板|持续剧烈腹痛|肚子一直剧痛不缓解|胎盘早剥)/.test(rawText)) {
    return {
      triggered: true,
      code: 'ACUTE_ABDOMEN_PAIN',
      category: 'preterm_or_severe_pain',
      severity: 'urgent_er',
      title: '持续剧烈腹痛 / 腹部发硬不缓解 · 请立即前往产科急诊',
      summaryMd:
        '孕期出现持续不缓解的剧烈腹痛或腹部紧硬如板，需立即前往医院急诊排除急腹症或胎盘异常。',
      immediateActions: [
        '立即侧卧休息并由家人护送前往医院妇产科急诊',
        '记录疼痛开始时间、是否伴随阴道流血或腰背剧烈酸胀',
      ],
      doNotActions: ['切勿自行服用止痛药或热敷按揉腹部'],
      notifyPartnerSuggested: true,
    };
  }

  // 7. High Fever (>= 38.5°C) or Severe Hyperemesis Gravidarum (>24h zero fluid intake)
  const highFever = parsedTemp !== null && parsedTemp >= 38.5;
  const hyperemesis =
    /(滴水不进|喝水都吐|完全吃不下喝不下).{0,12}(一天|24小时|两天|吐血|尿少|站不稳)/.test(rawText) ||
    /吐血丝|吐咖啡色|妊娠剧吐/.test(rawText);

  if (highFever || hyperemesis) {
    return {
      triggered: true,
      code: highFever ? 'MATERNAL_HIGH_FEVER' : 'SEVERE_HYPEREMESIS',
      category: 'high_fever_or_hyperemesis',
      severity: 'same_day_obstetrics',
      title: highFever
        ? `孕妇高热预警（${parsedTemp ?? '≥38.5'}°C）· 请及时就诊安全退热`
        : '严重孕吐脱水预警 · 建议前往医院补液防酮症',
      summaryMd: highFever
        ? '孕期（尤其孕早期神经管发育窗口）持续高热 ≥38.5°C 对母胎均不利，需由医生排查感染原因并在医嘱下使用孕期安全退热药（如对乙酰氨基酚），切勿硬扛高烧或误服布洛芬。'
        : '超过 24 小时无法进水进食、尿量极少或呕吐物带血丝，需警惕妊娠剧吐引起脱水与电解质/酮体紊乱，去医院静脉补液+维生素B6后会舒服很多。',
      immediateActions: highFever
        ? [
            '多饮温水、温毛巾擦拭颈部腋下物理辅助散热，立即前往医院发热门诊/妇产科就诊',
            '就诊时主动告知医生当前处于孕 ' + week + ' 周，严格遵医嘱用药',
          ]
        : [
            '暂停强迫进食油腻食物，由准爸爸陪同前往医院妇产科查尿酮体与电解质，必要时温和补液止吐',
          ],
      doNotActions: [
        '孕期严禁自行服用布洛芬（Ibuprofen）、阿司匹林或复方感冒药退烧',
        '切勿因害怕用药而硬扛 38.5°C 以上高热',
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

/**
 * Layer 2: <MomProfileContext> System-Prompt Compiler.
 * Deterministically injects gestational age, anti-nausea/GDM mode, allergies, supplements, and doctor orders.
 */
export function compileMomProfileContext(
  profile: PregnancyProfile,
  directives: MedicalDirective[],
  gestation: { weeks: number; days: number; trimester: Trimester }
): string {
  const active = directives.filter((d) => d.isActive);
  const allergies = active.filter((d) => d.category === 'allergy');
  const doctorOrders = active.filter((d) => d.category === 'doctor_order');
  const supplements = active.filter((d) => d.category === 'supplement_plan');
  const conditions = active.filter((d) => d.category === 'condition');

  const bmiText =
    profile.prePregnancyHeightCm && profile.prePregnancyWeightKg
      ? (
          profile.prePregnancyWeightKg /
          Math.pow(profile.prePregnancyHeightCm / 100, 2)
        ).toFixed(1)
      : '未录入';

  const formatList = (items: MedicalDirective[], emptyText: string) =>
    items.length === 0
      ? emptyText
      : items
          .map((d) => `${d.title}${d.detailNote ? `（${d.detailNote}）` : ''}`)
          .join('；');

  return `<MomProfileContext>
- 准妈妈昵称：${profile.momNickname}（准爸爸昵称：${profile.dadNickname}）
- 当前精确孕周：孕 ${gestation.weeks} 周 + ${gestation.days} 天（第 ${gestation.trimester} 孕期 / 预产期 ${profile.eddDate} / ${profile.fetusCount === 2 ? '双胎' : '单胎'}）
- 孕前 BMI：${bmiText} | 建档医院：${profile.hospitalName ?? '待定'}
- 饮食关怀模式：${profile.morningSicknessMode ? '【已开启孕早期护胃防吐宽容模式：清淡好消化碳水优先，严禁催促硬吃大鱼大肉或油腻浓汤】' : '常规温和滋养模式'} | ${profile.gdmControlMode ? '【已开启GDM妊娠控糖模式：严格关注低GI食材与餐后血糖平稳，先菜后肉最后杂粮主食】' : '血糖常规温和关注'}
- 🚨 食物/药物过敏红线（严禁在食谱或建议中出现）：${formatList(allergies, '暂无已知过敏源')}
- 👩‍⚕️ 产检医生明确医嘱（100%硬约束，绝不可违背）：${formatList(doctorOrders, '常规健康孕期，按时产检')}
- 💊 当前每日补剂/处方方案：${formatList(supplements, '每日叶酸 400μg')}
- 📋 个体健康背景备注：${formatList(conditions, '无特殊基础疾病')}
</MomProfileContext>`;
}

/**
 * WS/T 801-2022 Chinese National Standard for Gestational Weight Gain Curve.
 */
export function calculateWeightGainGuidance(
  profile: PregnancyProfile,
  currentWeightKg: number | null | undefined,
  gestationWeeks: number
): WeightGainGuidance | null {
  if (!profile.prePregnancyHeightCm || !profile.prePregnancyWeightKg) {
    return null;
  }
  const heightM = profile.prePregnancyHeightCm / 100;
  const bmi = Number((profile.prePregnancyWeightKg / (heightM * heightM)).toFixed(1));

  let bmiCategory: WeightGainGuidance['bmiCategory'] = 'normal';
  let bmiCategoryLabel = '标准体重 (BMI 18.5–23.9)';
  let totalMin = 8.0;
  let totalMax = 14.0;
  let weeklyRateT2T3Min = 0.26;
  let weeklyRateT2T3Max = 0.48;

  if (bmi < 18.5) {
    bmiCategory = 'underweight';
    bmiCategoryLabel = '孕前偏瘦 (BMI < 18.5)';
    totalMin = 11.0;
    totalMax = 16.0;
    weeklyRateT2T3Min = 0.37;
    weeklyRateT2T3Max = 0.56;
  } else if (bmi >= 24.0 && bmi < 28.0) {
    bmiCategory = 'overweight';
    bmiCategoryLabel = '孕前超重 (BMI 24.0–27.9)';
    totalMin = 7.0;
    totalMax = 11.0;
    weeklyRateT2T3Min = 0.22;
    weeklyRateT2T3Max = 0.37;
  } else if (bmi >= 28.0) {
    bmiCategory = 'obese';
    bmiCategoryLabel = '孕前偏丰满 (BMI ≥ 28.0)';
    totalMin = 5.0;
    totalMax = 9.0;
    weeklyRateT2T3Min = 0.15;
    weeklyRateT2T3Max = 0.3;
  }

  // WS/T 801-2022: First trimester (<=13w) recommended total gain is 0 ~ 2.0 kg (mild dip from morning sickness is also normal!)
  let weekMin = 0;
  let weekMax = 2.0;
  if (gestationWeeks <= 13) {
    weekMin = -0.5;
    weekMax = Number(((2.0 * Math.max(1, gestationWeeks)) / 13).toFixed(1));
  } else {
    const weeksAfter13 = Math.min(27, gestationWeeks - 13);
    weekMin = Number((0.5 + weeksAfter13 * weeklyRateT2T3Min).toFixed(1));
    weekMax = Number((2.0 + weeksAfter13 * weeklyRateT2T3Max).toFixed(1));
  }

  const actualGainKg =
    currentWeightKg !== null && currentWeightKg !== undefined
      ? Number((currentWeightKg - profile.prePregnancyWeightKg).toFixed(1))
      : null;

  let gentleFeedback = `参照卫健委 WS/T 801-2022 标准，孕 ${gestationWeeks} 周温和增重参考带约为 ${weekMin} ~ ${weekMax} kg（全孕期目标 +${totalMin}~${totalMax} kg）。`;
  if (actualGainKg !== null) {
    if (gestationWeeks <= 12 && actualGainKg < 0) {
      gentleFeedback = `当前较孕前变化 ${actualGainKg} kg。孕早期宝宝自带卵黄囊营养，因胃口波动体重轻微下降或不涨非常常见，完全不必焦虑，按时补充叶酸与水分即可。`;
    } else if (actualGainKg >= weekMin && actualGainKg <= weekMax) {
      gentleFeedback = `当前累计增重 +${actualGainKg} kg，稳稳落在孕 ${gestationWeeks} 周温和推荐区间（${weekMin}~${weekMax} kg）内，节奏非常棒！`;
    } else if (actualGainKg > weekMax) {
      gentleFeedback = `当前累计增重 +${actualGainKg} kg（参考带 ${weekMin}~${weekMax} kg），无需节食挨饿，日常将精白甜点换成低GI杂粮与优质鱼虾蛋白、饭后慢走 15 分钟即可自然平缓。`;
    } else {
      gentleFeedback = `当前累计增重 ${actualGainKg >= 0 ? '+' : ''}${actualGainKg} kg（参考带 ${weekMin}~${weekMax} kg），可在两餐间温和加一小杯巴氏鲜奶、坚果或鸡蛋，循序渐进滋养。`;
    }
  }

  return {
    bmiCategory,
    bmiCategoryLabel,
    prePregnancyBmi: bmi,
    totalRecommendedMinKg: totalMin,
    totalRecommendedMaxKg: totalMax,
    currentWeekRecommendedMinKg: weekMin,
    currentWeekRecommendedMaxKg: weekMax,
    actualGainKg,
    gentleFeedback,
  };
}

/**
 * Layer 3: Trimester-Specific Maternal Lab Reference Validator.
 * Overrides misleading non-pregnant adult ranges (e.g., Hb physiological dilution, T1/T2/T3 TSH, 75g OGTT 5.1/10.0/8.5).
 */
export function validatePregnancyLabMetrics(
  rawMetrics: Array<{
    code?: string;
    name: string;
    value: number | string;
    unit?: string;
    flag?: LabMetricFlag;
    clinicalNote?: string;
  }>,
  gestationalAgeDays: number
): {
  validatedMetrics: ExtractedLabMetric[];
  autoQuestions: string[];
} {
  const weeks = Math.max(1, Math.floor(gestationalAgeDays / 7));
  const trimester: Trimester = weeks <= 13 ? 1 : weeks <= 27 ? 2 : 3;
  const validatedMetrics: ExtractedLabMetric[] = [];
  const autoQuestions: string[] = [];

  for (const item of rawMetrics) {
    const name = item.name.trim();
    const upperCode = (item.code || name).toUpperCase();
    const numVal =
      typeof item.value === 'number'
        ? item.value
        : Number(String(item.value).replace(/[^\d.-]/g, ''));
    const hasNum = Number.isFinite(numVal) && String(item.value).trim() !== '';

    // 1. Hemoglobin (Hb / HGB / 血红蛋白)
    if (/(^HB$|^HGB$|血红蛋白)/.test(upperCode) || name.includes('血红蛋白')) {
      const unit = item.unit || 'g/L';
      // Chinese Obstetrics Guideline: Pregnancy anemia cutoff is Hb < 110 g/L (T2 sometimes allows >=105, standard clinical line is 110 g/L; non-preg is 115-150 g/L)
      let flag: LabMetricFlag = 'normal';
      let note = '孕期血红蛋白充足，继续保持红肉、动物血制品或深绿色蔬菜均衡摄入即可。';
      if (hasNum) {
        if (numVal >= 110 && numVal < 115) {
          flag = 'physiological_pregnancy_change';
          note = `孕期血容量较孕前增加约 40%–50%，存在正常的【妊娠期生理性血液稀释】。我国妊娠期贫血诊断阈值为 Hb < 110 g/L，您当前 ${numVal} g/L 达标（≥110 g/L），并非真正贫血，无需被普通成人参考下限（115 g/L）吓到！`;
        } else if (numVal >= 100 && numVal < 110) {
          flag = 'low';
          note = `低于妊娠期参考下限（110 g/L），属于孕期轻度贫血区间（100–109 g/L），建议结合血清铁蛋白评估是否需要口服铁剂及加强瘦牛肉/鸭血食补。`;
          autoQuestions.push(
            `血红蛋白 ${numVal} g/L 略低于孕期 110 g/L 阈值，是否需要加查铁蛋白或开始补充口服铁剂（注意与钙片错开2小时）？`
          );
        } else if (numVal < 100) {
          flag = numVal < 70 ? 'critical' : 'low';
          note = `血红蛋白 ${numVal} g/L 明显偏低（中重度贫血区间），请务必由产检医生规范开具补铁治疗方案并复查。`;
          autoQuestions.push(`血红蛋白 ${numVal} g/L 偏低，请医生评估缺铁程度并开具规范补铁处方及复查时间。`);
        }
      }
      validatedMetrics.push({
        code: 'HGB',
        name: name || '血红蛋白 (Hb)',
        value: item.value,
        unit,
        nonPregRefRange: '115–150 g/L',
        pregRefRange: '≥ 110 g/L（孕期专属阈值，110–114 为常见生理性血液稀释）',
        flag,
        clinicalNote: note,
      });
      continue;
    }

    // 2. 75g OGTT Fasting / 0h
    if (
      /OGTT.{0,4}(0H|空腹)|空腹血糖|FPG|GLU.{0,3}0H/i.test(upperCode + ' ' + name) &&
      !name.includes('1小时') &&
      !name.includes('2小时')
    ) {
      const unit = item.unit || 'mmol/L';
      let flag: LabMetricFlag = 'normal';
      let note = '孕期空腹血糖在理想范围内（< 5.1 mmol/L）。';
      if (hasNum && numVal >= 5.1) {
        flag = 'high';
        note = `75g OGTT 空腹血糖孕期严格红线为 < 5.1 mmol/L（非孕成人通常为 < 6.1）。当前 ${numVal} mmol/L 已达妊娠期高血糖关注线，建议开启工作台「GDM 控糖辅助视图」并由产科/营养门诊指导分餐。`;
        autoQuestions.push(
          `空腹血糖 ${numVal} mmol/L（孕期标准 < 5.1），是否确诊妊娠期糖尿病（GDM）？需要转诊临床营养科制定分餐与居家指尖血糖监测频次吗？`
        );
      }
      validatedMetrics.push({
        code: 'OGTT_0H',
        name: name || '空腹血糖 (OGTT 0h)',
        value: item.value,
        unit,
        nonPregRefRange: '3.9–6.1 mmol/L',
        pregRefRange: '< 5.1 mmol/L',
        flag,
        clinicalNote: note,
      });
      continue;
    }

    // 3. 75g OGTT 1-Hour
    if (/OGTT.{0,6}1H|服糖后1小时|餐后1小时血糖|1小时血糖/i.test(upperCode + ' ' + name)) {
      const unit = item.unit || 'mmol/L';
      let flag: LabMetricFlag = 'normal';
      let note = '服糖后 1 小时血糖在孕期正常标准内（< 10.0 mmol/L）。';
      if (hasNum && numVal >= 10.0) {
        flag = 'high';
        note = `75g OGTT 服糖后 1 小时血糖孕期标准为 < 10.0 mmol/L。当前 ${numVal} mmol/L 超出阈值（任一点达标即符合 GDM 控糖管理指征），完全可以通过调整进餐顺序（先绿叶菜→再肉蛋鱼→最后杂粮饭）+ 餐后散步 20 分钟平稳控制！`;
        autoQuestions.push(
          `OGTT 服糖后 1 小时血糖 ${numVal} mmol/L（标准 < 10.0），请医生指导日常饮食控糖方案及居家餐后血糖目标（空腹<5.3、餐后2h<6.7）。`
        );
      }
      validatedMetrics.push({
        code: 'OGTT_1H',
        name: name || 'OGTT 服糖后 1 小时血糖',
        value: item.value,
        unit,
        nonPregRefRange: '< 11.1 mmol/L',
        pregRefRange: '< 10.0 mmol/L',
        flag,
        clinicalNote: note,
      });
      continue;
    }

    // 4. 75g OGTT 2-Hour
    if (/OGTT.{0,6}2H|服糖后2小时|2小时血糖/i.test(upperCode + ' ' + name)) {
      const unit = item.unit || 'mmol/L';
      let flag: LabMetricFlag = 'normal';
      let note = '服糖后 2 小时血糖在孕期正常标准内（< 8.5 mmol/L）。';
      if (hasNum && numVal >= 8.5) {
        flag = 'high';
        note = `75g OGTT 服糖后 2 小时血糖孕期标准为 < 8.5 mmol/L。当前 ${numVal} mmol/L 偏高，建议开启控糖饮食模式并遵医嘱随访。`;
        autoQuestions.push(
          `OGTT 服糖后 2 小时血糖 ${numVal} mmol/L（标准 < 8.5），是否需要开启居家指尖血糖监测？`
        );
      }
      validatedMetrics.push({
        code: 'OGTT_2H',
        name: name || 'OGTT 服糖后 2 小时血糖',
        value: item.value,
        unit,
        nonPregRefRange: '< 7.8 mmol/L',
        pregRefRange: '< 8.5 mmol/L',
        flag,
        clinicalNote: note,
      });
      continue;
    }

    // 5. Thyroid TSH (促甲状腺激素)
    if (/(^TSH$|促甲状腺)/.test(upperCode) || name.includes('促甲状腺')) {
      const unit = item.unit || 'mIU/L';
      const pregRange =
        trimester === 1
          ? '0.1–4.0 mIU/L（若 TPOAb 阳性常严控 < 2.5 mIU/L；早孕期受 HCG 刺激轻度偏低属常见生理现象）'
          : '0.2–4.0 mIU/L（孕中晚期参考区间）';
      let flag: LabMetricFlag = 'normal';
      let note = `符合第 ${trimester} 孕期甲功参考范围。`;
      if (hasNum) {
        if (trimester === 1 && numVal < 0.1) {
          flag = 'physiological_pregnancy_change';
          note =
            '孕早期高浓度 HCG 与 TSH 结构相似，常生理性轻度抑制 TSH 偏低（妊娠一过性甲亢综合征常见），需结合游离甲功 FT4 及 TRAb 由医生鉴别，切勿盲目焦虑。';
          autoQuestions.push(
            `孕早期 TSH 为 ${numVal} mIU/L，结合 FT4 是否属于早孕 HCG 引起的生理性偏低？多久复查甲功？`
          );
        } else if (numVal > 4.0) {
          flag = 'high';
          note = 'TSH 高于孕期上限（4.0 mIU/L），宝宝早期神经发育依赖母体甲状腺素，请及时由产科/内分泌科评估是否需补充优甲乐（左甲状腺素钠孕期非常安全）。';
          autoQuestions.push(`TSH ${numVal} mIU/L 偏高，结合 TPOAb 与 FT4 是否需要启动或调整优甲乐剂量？`);
        } else if (numVal > 2.5 && numVal <= 4.0) {
          flag = 'borderline_watch';
          note = '处于 2.5–4.0 mIU/L 观察带：若甲状腺过氧化物酶抗体（TPOAb）阴性通常属正常；若 TPOAb 阳性医生可能建议微调干预。';
          autoQuestions.push(`TSH ${numVal} mIU/L 处于 2.5–4.0 之间，结合我的 TPOAb 抗体结果需要干预或定期复查吗？`);
        }
      }
      validatedMetrics.push({
        code: 'TSH',
        name: name || '促甲状腺激素 (TSH)',
        value: item.value,
        unit,
        nonPregRefRange: '0.27–4.20 mIU/L',
        pregRefRange: pregRange,
        flag,
        clinicalNote: note,
      });
      continue;
    }

    // 6. WBC (白细胞计数) & D-Dimer (D-二聚体) & ALP (碱性磷酸酶) — classic pregnancy physiological elevations
    if (/(^WBC$|白细胞计数|白细胞总数)/.test(upperCode + ' ' + name)) {
      const unit = item.unit || '×10⁹/L';
      let flag: LabMetricFlag = 'normal';
      let note = '孕期白细胞计数正常。';
      if (hasNum && numVal > 9.5 && numVal <= 15.0) {
        flag = 'physiological_pregnancy_change';
        note = `孕期骨髓造血活跃，白细胞生理性轻度升高（最高可达 15×10⁹/L）极为常见！只要无发热、咳嗽、尿痛等感染症状，通常属于孕期正常生理保护反应，无需被化验单向上的箭头吓到。`;
      } else if (hasNum && numVal > 15.0) {
        flag = 'high';
        note = '白细胞超过 15×10⁹/L，建议结合 CRP 与自身是否有咽痛/发热/尿频症状由产检医生排查感染。';
        autoQuestions.push(`白细胞计数 ${numVal}×10⁹/L，结合临床症状是否属于孕期生理性升高或需排查感染？`);
      }
      validatedMetrics.push({
        code: 'WBC',
        name: name || '白细胞计数 (WBC)',
        value: item.value,
        unit,
        nonPregRefRange: '3.5–9.5 ×10⁹/L',
        pregRefRange: '4.0–15.0 ×10⁹/L（无感染症状时轻度升高属孕期常见生理变化）',
        flag,
        clinicalNote: note,
      });
      continue;
    }

    if (/D-?二聚体|D-?DIMER/i.test(upperCode + ' ' + name)) {
      const unit = item.unit || 'mg/L FEU';
      validatedMetrics.push({
        code: 'D_DIMER',
        name: name || 'D-二聚体 (D-Dimer)',
        value: item.value,
        unit,
        nonPregRefRange: '< 0.50 mg/L',
        pregRefRange: '随孕周生理性渐进升高（孕中晚期常高于非孕上限数倍）',
        flag: hasNum && numVal > 0.5 ? 'physiological_pregnancy_change' : 'normal',
        clinicalNote:
          '孕妈妈血液处于生理性高凝保护状态（为分娩止血做准备），D-二聚体随孕周自然升高非常普遍；只要无单侧小腿突发红肿疼痛，切勿按非孕标准误判为血栓，具体由产检医生综合评估。',
      });
      continue;
    }

    // 7. Ferritin (血清铁蛋白)
    if (/铁蛋白|FERR/i.test(upperCode + ' ' + name)) {
      const unit = item.unit || 'μg/L';
      let flag: LabMetricFlag = 'normal';
      let note = '体内铁储备充足。';
      if (hasNum && numVal < 30) {
        flag = numVal < 20 ? 'low' : 'borderline_watch';
        note = `孕期血清铁蛋白 < 30 μg/L（尤其 < 20 μg/L）提示体内储存铁已较快消耗，即使血红蛋白暂时正常也建议在医生指导下提前补铁。`;
        autoQuestions.push(`血清铁蛋白 ${numVal} μg/L 偏低，是否需要现在开始补充铁剂以预防孕中晚期缺铁性贫血？`);
      }
      validatedMetrics.push({
        code: 'FERRITIN',
        name: name || '血清铁蛋白 (Ferritin)',
        value: item.value,
        unit,
        nonPregRefRange: '13–150 μg/L',
        pregRefRange: '≥ 30 μg/L（< 20 μg/L 提示铁储备缺乏）',
        flag,
        clinicalNote: note,
      });
      continue;
    }

    // 8. Early Pregnancy HCG & Progesterone
    if (/HCG|绒毛膜促性腺激素/i.test(upperCode + ' ' + name)) {
      validatedMetrics.push({
        code: 'BETA_HCG',
        name: name || '血 β-HCG',
        value: item.value,
        unit: item.unit || 'IU/L',
        nonPregRefRange: '< 5 IU/L',
        pregRefRange: '早孕期个体跨度极大（重点看自身翻倍趋势与孕 6–8 周超声）',
        flag: 'normal',
        clinicalNote:
          '不同准妈妈着床早晚差几天，同孕周 HCG 绝对值可相差数倍甚至十倍！请勿与网上帖子横向比高低徒增焦虑，以自身复查趋势和孕 6–8 周 B 超见胎心为准。',
      });
      continue;
    }

    if (/孕酮|PROG/i.test(upperCode + ' ' + name)) {
      validatedMetrics.push({
        code: 'PROGESTERONE',
        name: name || '孕酮 (P)',
        value: item.value,
        unit: item.unit || 'ng/mL',
        nonPregRefRange: '黄体期波动',
        pregRefRange: '呈脉冲式分泌波动（单次数值高低不直接等同于流产风险）',
        flag: item.flag ?? 'normal',
        clinicalNote:
          '早孕期孕酮呈脉冲式分泌，同一天上午和下午测都可能相差很大。只要无阴道鲜红出血和剧烈腹痛，切勿因单次孕酮波动过度焦虑，听从产检医生综合判断即可。',
      });
      continue;
    }

    validatedMetrics.push({
      code: item.code || 'METRIC',
      name,
      value: item.value,
      unit: item.unit || '',
      pregRefRange: '请对照医院孕周参考区间',
      flag: item.flag ?? 'normal',
      clinicalNote: item.clinicalNote ?? '建议产检时交由主诊医生结合孕周综合判读。',
    });
  }

  if (autoQuestions.length === 0) {
    autoQuestions.push('结合本次检查指标与当前孕周，日常饮食、补剂与活动量有什么需要微调的地方吗？');
    autoQuestions.push('下一次产检建议预约在孕几周？当天是否需要空腹或提前预约超声？');
  }

  return { validatedMetrics, autoQuestions: autoQuestions.slice(0, 5) };
}
