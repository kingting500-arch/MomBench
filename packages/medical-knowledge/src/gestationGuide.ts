import type {
  CurrentGestation,
  GestationWeekGuide,
  Trimester,
} from '@mombench/shared-contract';

/**
 * Complete Weeks 1–40 Evidence-Based & Anti-Anxiety Gestation Weekly Guide
 * Extra-detailed clinical reassurance & partner guidance for Early Pregnancy (Weeks 4–12, especially Week 5).
 * References: 中华医学会围产医学分会《孕前和孕期保健指南》、ACOG Your Pregnancy and Childbirth、中国居民膳食指南(2022)孕期版.
 */
export const GESTATION_WEEK_GUIDES: GestationWeekGuide[] = [
  {
    week: 1,
    trimester: 1,
    babySizeComparison: '奇妙起点（卵泡萌发期）',
    babySizeEmoji: '✨',
    babyLengthMm: 0.1,
    babyWeightG: 0.01,
    fetalDevelopmentMd:
      '医学上孕周从**末次月经第一天（LMP）**开始计算。此时新生命还在等待精卵相遇的奇妙时刻，卵巢内优势卵泡正在温柔发育成熟。',
    momBodyChangesMd:
      '身体正处于月经周期，子宫内膜经历脱落与焕新修复，为两周后受精卵着床铺设松软温床。',
    reassuranceTipMd:
      '不用纠结“为什么还没同房就算孕 1 周”，这是全球产科统一的孕龄标尺（全长 280 天 / 40 周）。从现在起每天吃一粒 **400–800μg 叶酸**，保持轻松睡眠即可。',
    dadActionTipMd:
      '陪老婆一起开启规律作息，远离二手烟与酒精，家里常备叶酸片放在早餐桌最顺手的位置。',
    focusNutrients: ['叶酸 (400–800μg)', '铁储备', '温水补给'],
    keyCheckupNote: '记录本次末次月经首日日期，供后续核对预产期。',
  },
  {
    week: 2,
    trimester: 1,
    babySizeComparison: '晶莹露珠（排卵准备期）',
    babySizeEmoji: '💧',
    babyLengthMm: 0.12,
    babyWeightG: 0.01,
    fetalDevelopmentMd:
      '本周末前后即将迎来排卵，成熟卵子直径约 **0.12mm**（肉眼刚刚可见的一点微光），若与精子在输卵管壶腹部相遇，生命密码便正式合体。',
    momBodyChangesMd:
      '雌激素稳步上升，子宫内膜逐渐增厚充血，部分敏感妈妈会察觉清亮拉丝白带或轻微一侧排卵酸胀。',
    reassuranceTipMd:
      '排卵时间受心情与睡眠影响可能前后浮动几天，这也会决定未来早孕 B 超看到胎心的早晚，顺其自然最有利于好孕。',
    dadActionTipMd:
      '避免泡高温温泉或桑拿，保持轻松愉悦的二人世界，不做任务式压力打卡。',
    focusNutrients: ['叶酸 (400–800μg)', '优质蛋白', '抗氧化深色蔬果'],
    keyCheckupNote: '如有服药需求，优先告知医生正处于备孕/可能受孕期。',
  },
  {
    week: 3,
    trimester: 1,
    babySizeComparison: '微米桑椹胚（生命合体周）',
    babySizeEmoji: '🫧',
    babyLengthMm: 0.2,
    babyWeightG: 0.02,
    fetalDevelopmentMd:
      '受精卵一边沿着输卵管向子宫腔旅行，一边从单细胞分裂成 16 细胞的**桑椹胚**，再演化为约 **0.2mm** 的囊胚准备着床安家。',
    momBodyChangesMd:
      '绝大多数妈妈此时完全没有明显感觉；极少数在囊胚埋入子宫内膜时会有几滴淡粉/褐色**着床印记**，很快自行停止。',
    reassuranceTipMd:
      '如果这周不知情喝了一小口咖啡或做了普通运动，完全不必恐慌——受精后前两周遵循医学上的「全或无」规律，能稳稳留下的胚胎都拥有强大的自我修复力。',
    dadActionTipMd:
      '饮食开始避开生鱼片、生腌海鲜和半熟牛排，帮家里冰箱做一次清洁分区（生熟分开防李斯特菌）。',
    focusNutrients: ['叶酸 (400–800μg)', '维生素B12', '全熟洁净饮食'],
    keyCheckupNote: '尚无需过早抽血，静待预计月经日前后测早孕试纸即可。',
  },
  {
    week: 4,
    trimester: 1,
    babySizeComparison: '小罂粟籽',
    babySizeEmoji: '🌱',
    babyLengthMm: 1,
    babyWeightG: 0.05,
    fetalDevelopmentMd:
      '小囊胚已稳稳扎根子宫内膜，大小约 **1mm**（像一颗细小的罂粟籽）。内细胞团开始分化，外层滋养细胞正在努力编织未来的胎盘与羊膜囊，并开始分泌 **HCG（人绒毛膜促性腺激素）**。',
    momBodyChangesMd:
      '月经过期未至，早孕试纸出现令人惊喜的「双杠」！乳房开始变得柔软敏感，体温略微偏高（约 36.9–37.2°C），下午容易犯困。',
    reassuranceTipMd:
      '**恭喜开启准妈妈旅程！** 孕 4 周早孕试纸浅粉印（“意念灰/浅粉杠”）非常正常，因为 HCG 刚刚起步；此时 B 超尚看不到孕囊，无需急着去医院照超声，先安心吃叶酸、避开烟酒生冷即可。',
    dadActionTipMd:
      '给老婆一个大大的拥抱！从今天起主动接手提重物、清理猫砂、刷洗卫生间等家务，不在室内抽烟，一起把生活节奏放慢半拍。',
    focusNutrients: ['叶酸 (400–800μg/日)', '优质蛋白', '充足温水'],
    keyCheckupNote: '可自测晨尿早孕试纸；如无腹痛出血，建议等到孕 6–8 周再做首次早孕超声。',
  },
  {
    week: 5,
    trimester: 1,
    babySizeComparison: '小芝麻',
    babySizeEmoji: '🌾',
    babyLengthMm: 2,
    babyWeightG: 0.1,
    fetalDevelopmentMd:
      '孕 5 周的宝宝大约 **2mm** 长，就像一颗温润饱满的**小芝麻（或苹果籽）**！虽然迷你，本周却是生命蓝图最关键的时刻——外、中、内三胚层正在飞速分化，演化未来大脑与脊髓的**神经管正处于闭合黄金窗口**，原始心管也已悄然隆起，正在蓄力准备人生的第一次跳动。',
    momBodyChangesMd:
      '停经约 35 天左右，乳房胀感更明显，嗅觉突然变得敏锐（闻到油烟、冰箱味或香水可能微泛恶心），容易嗜睡乏力；子宫充血适应期偶有类似来月经前的轻微酸胀或一闪而过的牵拉感，只要不伴出血均属正常生理现象。',
    reassuranceTipMd:
      '**🌸 孕 5 周专属防焦虑定心丸（请放心收藏）：**\n' +
      '1. **B 超尚早未见胎心胎芽完全正常**：孕 5 周胚胎刚安家不久，此时若做超声通常只见小孕囊或卵黄囊，**绝大多数妈妈在孕 6–8 周才迎来清晰的胎芽与胎心搏动**，千万别因为 5 周没看到胎心自己吓自己。\n' +
      '2. **拒绝网帖比拼 HCG 与孕酮**：每位妈妈排卵着床早晚相差数天，同是孕 5 周 HCG 相差数倍很正常，孕酮更呈脉冲式波动（一天内高低可差一倍）。若无**阴道鲜红出血**或**单侧下腹剧烈疼痛**，关掉焦虑网帖、每天按时吃 **400–800μg 叶酸**、早点睡觉就是最科学的安胎。\n' +
      '3. **两个温柔提前量**：① 先摸清心仪医院的**建档时间窗口**（热门妇幼常在孕 6–7 周见胎心后就要预约建档与 NT）；② 在床头备一包原味苏打饼干和柠檬片，从容迎接孕 6 周前后可能到来的早孕胃口变化。',
    dadActionTipMd:
      '**🤝 孕 5 周准爸爸头号行动指南：**\n' +
      '- **千万别熬浓腻鸡汤、猪蹄汤或大补汤！** 孕前 3 个月宝宝自带“卵黄囊小便当”，根本不缺大鱼大肉，油腻汤水反而会瞬间引爆孕吐。做饭以清淡爽口、酸甜开胃、易消化碳水为主。\n' +
      '- **帮老婆做好三件小事**：① 每天早餐后提醒吃叶酸，床头放好苏打饼干与温水；② 厨房做饭开足油烟机并关紧厨房门；③ 本周帮老婆查好目标医院建档所需证件（身份证、医保卡、生育登记/母子健康手册要求），预约孕 6–8 周首次早孕超声。',
    focusNutrients: [
      '叶酸 (400–800μg/日 · 神经管闭合头号重点)',
      '清淡易消化碳水 (防晨起空腹酮体)',
      '维生素B6 (天然谷物/香蕉/瘦肉舒缓反胃)',
      '巴氏杀菌奶/豆制品',
    ],
    keyCheckupNote:
      '无出血腹痛者建议预约孕 6–8 周首次早孕 B 超（一次看清宫内孕+胎心胎芽）；提前了解目标医院 W6–9 建档预约规则。',
  },
  {
    week: 6,
    trimester: 1,
    babySizeComparison: '小扁豆 / 红石榴籽',
    babySizeEmoji: '🫘',
    babyLengthMm: 5,
    babyWeightG: 0.3,
    fetalDevelopmentMd:
      '宝宝长到约 **4–6mm**，像一颗晶莹的红石榴籽或小扁豆。最令人动容的是——**原始心管开始有规律地搏动（约 100–130 次/分）**！小小的眼杯、耳窝与四肢萌芽也已浮现。',
    momBodyChangesMd:
      '随着 HCG 快速攀升，约七成准妈妈在本周前后开启**晨吐/孕吐反应**（其实全天任何时段都可能反胃），胃排空变慢、容易胀气泛酸，尿频也开始出现。',
    reassuranceTipMd:
      '**孕吐越明显不代表你做错了什么，吃不下大餐更不会饿着宝宝！** 孕早期胚胎每日所需热量极少，此时饮食第一原则是**「吃得下、不反胃、少食多餐防空腹」**。起床前先在被窝里嚼两片苏打饼干或干烤馒头片，能显著减轻晨起胃酸翻涌。若这周 B 超只看到卵黄囊还没见胎芽（尤其月经周期偏长＞30 天的妈妈），排卵晚一周很常见，遵医嘱 7–10 天后复查即可。',
    dadActionTipMd:
      '家里切几片新鲜柠檬或鲜姜放在小碟里，老婆反胃时闻一闻天然止呕；包里常备原味苏打饼干、话梅（低钠少量）或烤馍片；老婆突然想吃某口清淡汤面时趁热气刚起送到手边，哪怕只吃两口也绝不催吃！',
    focusNutrients: ['叶酸 (400–800μg)', '少量多餐温和碳水', '电解质与柠檬温水', '维生素B6'],
    keyCheckupNote: '孕 6–8 周可择期完成首次早孕 B 超，确认宫内妊娠及胎芽胎心。',
  },
  {
    week: 7,
    trimester: 1,
    babySizeComparison: '饱满蓝莓',
    babySizeEmoji: '🫐',
    babyLengthMm: 10,
    babyWeightG: 0.8,
    fetalDevelopmentMd:
      '宝宝头臀长（CRL）约 **10mm**，像一颗圆润的蓝莓！大脑皮层每分钟都在诞生数以万计的神经元，小手小脚长出像小船桨一样的可爱蹼状芽，肝脏和肾脏雏形也开始就位。',
    momBodyChangesMd:
      '唾液分泌可能增多、嘴里发苦或有轻微金属味，情绪容易因激素波动变得敏感想哭，对气味挑剔达到小高峰。',
    reassuranceTipMd:
      '如果看到 B 超单上写着「宫腔内见少许液性暗区/绒毛膜下血肿」但胎心有力，请别慌张——这在早孕期发生率约 15%–20%，多数会随孕周推进自行吸收。遵医嘱减少奔波提重物、避免同房，温和观察即可。另外，看到胎心后记得**立即去社区医院领母子健康手册或抢约热门医院建档号**！',
    dadActionTipMd:
      '陪老婆去完成第一次胎心 B 超，听听那声像小火车一样有力的心跳！拿到胎心报告后第一时间协助办理社区《母子健康手册》及建档医院预登记，别让繁琐流程消耗老婆精力。',
    focusNutrients: ['叶酸 (400–800μg)', '优质清淡蛋白(蒸蛋/嫩豆腐)', '温和水分补充'],
    keyCheckupNote: '见胎心后及时办理《母子健康手册》并预约 W11–13+6 的 NT 超声号源！',
  },
  {
    week: 8,
    trimester: 1,
    babySizeComparison: '覆盆子 / 红芸豆',
    babySizeEmoji: '🍓',
    babyLengthMm: 16,
    babyWeightG: 1.5,
    fetalDevelopmentMd:
      '头臀长约 **16mm**，小尾巴正在悄悄退化，手指和脚趾开始分节，上嘴唇与小鼻尖轮廓初现；宝宝已经在羊水里偶尔轻轻抽动伸展啦（只是还太轻柔，妈妈暂时感觉不到）。',
    momBodyChangesMd:
      '子宫从鸡蛋大小长成拳头/网球大小，压迫前方膀胱引起白天和夜里尿频；孕吐与乏力感仍在持续，内衣可能觉得紧绷。',
    reassuranceTipMd:
      '**HCG 在孕 8–10 周将逐步迈向峰值平台期**，此后翻倍速度自然放缓甚至小幅回落属于完全正常的生理拐点！见到胎芽胎心后，产科指南明确**不再推荐反复抽血查 HCG 和孕酮自寻烦恼**，超声下的胚胎发育才是金标准。',
    dadActionTipMd:
      '帮老婆换购无钢圈纯棉宽松内衣；晚上睡前 1 小时提醒减少大量猛喝水减少起夜，走廊装一盏暖光小夜灯防夜里摸黑磕碰。',
    focusNutrients: ['叶酸', '易吸收蛋白(鱼片/虾仁/鸡蛋)', '膳食纤维防早孕便秘'],
    keyCheckupNote: '尚未做首次早孕 B 超的妈妈本周建议完成，确认胚胎头臀长（CRL）核准预产期。',
  },
  {
    week: 9,
    trimester: 1,
    babySizeComparison: '红樱桃',
    babySizeEmoji: '🍒',
    babyLengthMm: 23,
    babyWeightG: 2.5,
    fetalDevelopmentMd:
      '宝宝长到约 **23mm**，像一颗饱满的红樱桃！心脏四个腔室已基本分隔完毕，胎心率达到约 **140–170 次/分**；从医学定义上，他/她正从「胚胎期」迈向真正的「胎儿期」！',
    momBodyChangesMd:
      '血容量开始悄然扩张，久站或从沙发猛地起身时可能一阵头晕；孕激素让肠道蠕动减慢，胀气和便秘开始冒头。',
    reassuranceTipMd:
      '孕 8–10 周往往是早孕不适的“黎明前高峰”，挺过这两三周，随着胎盘接管激素分泌，恶心感就会慢慢退潮。如果体重比孕前轻了 1–2 公斤只要尿酮体正常、能正常喝水，也完全不必焦虑。',
    dadActionTipMd:
      '给家里买点西梅、猕猴桃或蓝莓（洗净现吃），帮老婆温和缓解孕激素带来的肠道慢蠕动；起身时伸手扶一把防体位性头晕。',
    focusNutrients: ['叶酸', '可溶性膳食纤维(西梅/燕麦)', 'B族维生素'],
    keyCheckupNote: '确认已成功预约孕 11–13+6 周 NT 超声与正式建档门诊。',
  },
  {
    week: 10,
    trimester: 1,
    babySizeComparison: '小金桔',
    babySizeEmoji: '🍊',
    babyLengthMm: 31,
    babyWeightG: 4,
    fetalDevelopmentMd:
      '身长约 **31mm**，各大核心器官（脑、心、肝、肾、胃肠）已完成基础构建，未来主要是体积长大与功能精细成熟！小小的牙蕾甚至已经在牙龈下悄悄埋好。',
    momBodyChangesMd:
      '手腕和乳房表浅静脉变得清晰可见（身体正在多造血液供给胎盘），腰围微微变圆润，情绪偶有起伏。',
    reassuranceTipMd:
      '度过第 10 周意味着**致畸最敏感的器官分化期已基本平安跨越**，胚胎稳固度大幅提升！给自己点个大大的赞，你已经陪宝宝走完了孕早期最不容易的一段路。',
    dadActionTipMd:
      '饭后陪老婆在小区树荫下散步 15–20 分钟呼吸新鲜空气；把即将到来的建档抽血日提前锁死在你的工作日程表里，那天一定要全程陪检跑腿。',
    focusNutrients: ['叶酸', '碘(加碘盐/每周1次紫菜海带助胎儿甲状腺发育)', '优质蛋白'],
    keyCheckupNote: '整理好夫妻双方身份证、医保卡、母子健康手册，为 NT 与建档做准备。',
  },
  {
    week: 11,
    trimester: 1,
    babySizeComparison: '无花果',
    babySizeEmoji: '🍈',
    babyLengthMm: 41,
    babyWeightG: 7,
    fetalDevelopmentMd:
      '头臀长约 **41mm**，小脑袋占了身长近一半（超级聪明的大脑正在扩容！），手指脚趾彻底分开，已经会在羊水里握拳、伸懒腰、打嗝练习呼吸动作。',
    momBodyChangesMd:
      '部分妈妈的恶心感开始松动减轻，指甲和头发因为血液循环加快长得比平时更快；偶有圆韧带牵拉带来的腹股沟轻微酸扯感。',
    reassuranceTipMd:
      '**本周进入 NT 检查黄金窗口（孕 11 周 ～ 13 周+6 天，CRL 45–84mm）！** NT 是超声测量宝宝颈后透明层厚度（通常 `< 2.5mm` 或 `< 3.0mm` 为正常），做 NT 本身不需要憋尿也不用空腹，但如果当天合并做**正式建档全套抽血（肝肾功、甲功、空腹血糖等）**，前一晚 22:00 后就要禁食啦，包里记得带好面包牛奶抽完血立刻垫肚子！',
    dadActionTipMd:
      '建档+NT 当天早上帮老婆带好早餐保温袋、折叠小板凳或靠垫和所有证件原件复印件：老婆抽完空腹血第一时间递上温牛奶和早餐，再去排队做 NT B 超！',
    focusNutrients: ['叶酸', '钙质食补(每日300–500ml巴氏奶/酸奶)', '优质蛋白'],
    keyCheckupNote: '核心节点：W11–13+6 NT 超声筛查 ＋ 正式建档空腹全套化验。',
  },
  {
    week: 12,
    trimester: 1,
    babySizeComparison: '清香青柠',
    babySizeEmoji: '🍋‍🟩',
    babyLengthMm: 54,
    babyWeightG: 14,
    fetalDevelopmentMd:
      '宝宝头臀长约 **54mm**，重约 **14g**。胎盘正式全面上岗接管激素与营养供给！宝宝具备了吸吮反射，肾脏已开始产生微量尿液排入羊水维持动态平衡。',
    momBodyChangesMd:
      '令妈妈松一口气的是，折磨人的晨吐和极度嗜睡正逐渐退去，食欲慢慢回暖；子宫底开始微微露出耻骨联合上方，尿频反而比前几周有所缓解。',
    reassuranceTipMd:
      '建档全套血检出结果后，如果看到**白细胞轻微偏高**或**TSH 处于早孕偏低水平（0.1–0.4 mIU/L）**，先别被化验单箭头吓到——早孕高水平 HCG 会生理性轻度抑制 TSH，白细胞也会在孕期生理性升高，用本工作台「孕周专属化验解读」核对并拿给产检医生确认即可。',
    dadActionTipMd:
      '庆祝老婆顺利通关孕早期前三月！胃口恢复期帮老婆准备色彩清爽的家常菜（如番茄炖牛腩、清蒸鲈鱼、蒜蓉西兰花），注意少油少盐循序渐进，避免报复性暴饮暴食引发胃胀。',
    focusNutrients: ['叶酸持续补充', '优质蛋白', '铁与维生素C搭配', 'DHA低汞海鱼(每周2次)'],
    keyCheckupNote: '完成 NT 与建档；注意口腔清洁，如有牙龈出血可在孕中期安全窗口洗牙护理。',
  },
  {
    week: 13,
    trimester: 1,
    babySizeComparison: '水嫩蜜桃',
    babySizeEmoji: '🍑',
    babyLengthMm: 74,
    babyWeightG: 23,
    fetalDevelopmentMd:
      '头臀长约 **74mm**，小指肚上已经长出全世界独一无二的指纹！声带开始发育，骨骼正在从软骨加速钙化成硬骨。',
    momBodyChangesMd:
      '即将迈入整个孕期最舒适黄金的**孕中期（Second Trimester）**！精力回升、心情明朗，小腹微微隆起温柔弧度。',
    reassuranceTipMd:
      '还没做 NT 的妈妈本周是最后窗口（截止 13 周+6 天）！进入第 14 周后，营养关注点将从单纯“吃得下”平稳过渡到**优质蛋白、钙、铁与 DHA** 的温和均衡。',
    dadActionTipMd:
      '可以开始每天晚上涂抹温和无香保湿霜/抚纹油帮老婆轻柔护理腹部与腰侧皮肤，既是防干痒也是超棒的准爸妈睡前聊天时光。',
    focusNutrients: ['钙+维生素D', '优质蛋白', '持续400μg叶酸'],
    keyCheckupNote: '确认 NT 报告已归档，了解下一阶段 W15–20 中唐筛查或无创 DNA（NIPT）安排。',
  },
  {
    week: 14,
    trimester: 2,
    babySizeComparison: '饱满黄柠檬',
    babySizeEmoji: '🍋',
    babyLengthMm: 87,
    babyWeightG: 43,
    fetalDevelopmentMd:
      '欢迎来到孕中期！宝宝长约 **8.7cm**，身上长出细密柔软的**胎毛**用来保温，还会皱眉、眯眼、做各种俏皮微表情。',
    momBodyChangesMd:
      '早孕反应大多消散，胃口明显变好，皮肤在雌激素滋润下甚至更有光泽；鼻黏膜充血偶尔会觉得轻微鼻塞或晨起鼻涕带血丝。',
    reassuranceTipMd:
      '无任何运动禁忌的准妈妈，从孕 14 周起非常适合每天 **20–30 分钟温和散步或孕妇瑜伽**，既能平缓血糖、控制合理增重，还能为未来分娩储备核心体力。',
    dadActionTipMd:
      '卧室湿度保持在 45%–55% 缓解老婆孕期鼻黏膜干燥；给老婆挑一双防滑软底一脚蹬健步鞋。',
    focusNutrients: ['优质蛋白(较孕前每日+15g)', '钙(每日800–1000mg)', '膳食纤维'],
    keyCheckupNote: '预约 W15–20 中期唐氏筛查或无创产前基因检测（NIPT）。',
  },
  {
    week: 15,
    trimester: 2,
    babySizeComparison: '脆甜红富士苹果',
    babySizeEmoji: '🍎',
    babyLengthMm: 101,
    babyWeightG: 70,
    fetalDevelopmentMd:
      '身长约 **10cm**，小腿已经比手臂更长，全身关节都能灵活弯曲，隔着紧闭的眼皮已经能感受到外界透过肚皮照进来的柔和光亮。',
    momBodyChangesMd:
      '肚脐下方能摸到圆润紧实的子宫轮廓；由于骨骼造血与胎儿骨骼钙化提速，夜间偶尔会出现牙龈敏感或轻微腿酸。',
    reassuranceTipMd:
      '关于**中唐 vs 无创 DNA（NIPT）**：中唐通过抽母血结合年龄孕周估算风险，假阳性率相对高一点；NIPT 对 21/18/13 三体检出率高达 99% 以上（无需空腹）。如果中唐报“临界风险”别慌张，遵医嘱进一步做无创或羊穿绝大多数结果都是健康宝宝。',
    dadActionTipMd:
      '开始注意睡姿辅助——给老婆准备一个 U 型或 J 型孕妇侧卧抱枕，垫在双膝和后腰之间超级解压。',
    focusNutrients: ['钙+维生素D', '血红素铁(红肉每周3–4次)', '低汞深海鱼DHA'],
    keyCheckupNote: 'W15–20 完成中期唐筛或无创 DNA（NIPT）抽血。',
  },
  {
    week: 16,
    trimester: 2,
    babySizeComparison: '牛油果',
    babySizeEmoji: '🥑',
    babyLengthMm: 116,
    babyWeightG: 100,
    fetalDevelopmentMd:
      '宝宝重达 **100g** 啦！听觉小骨正在硬化，已经能隐约听到妈妈的心跳声、肠鸣音和温柔说话声；小手还会抓住脐带当玩具玩耍。',
    momBodyChangesMd:
      '孕肚正式显怀，二胎妈妈或体型纤瘦的初产妈妈这周可能在安静平躺时感受到像**小鱼吐泡泡、蝴蝶轻扇翅膀**一样的最初胎动！',
    reassuranceTipMd:
      '**孕 16 周还没感觉到胎动完全正常！** 初产妇通常在 **孕 18–20 周**（甚至胎盘位于前壁的妈妈在 20–22 周）才会清晰捕捉到胎动，而且孕 28 周前胎动尚不规律，不需要计数打卡。',
    dadActionTipMd:
      '每天晚上贴近老婆肚皮跟宝宝打个招呼、读一小段故事，低沉温暖的男中音穿透羊水效果特别好！同时记得抢约 **W20–24 大排畸系统四维超声**。',
    focusNutrients: ['血红素铁(瘦牛肉/猪肉)', '钙片与铁剂错开2小时服用', '优质蛋白'],
    keyCheckupNote: '常规产检（宫高腹围血压胎心）；提前锁定 W20–24 大排畸超声预约号！',
  },
  {
    week: 17,
    trimester: 2,
    babySizeComparison: '秋月梨',
    babySizeEmoji: '🍐',
    babyLengthMm: 130,
    babyWeightG: 140,
    fetalDevelopmentMd:
      '身长约 **13cm**，皮下开始储存珍贵的**褐色脂肪**（帮出生后的宝宝调节体温），汗腺同步发育，脐带变得更粗壮结实。',
    momBodyChangesMd:
      '重心随腹部前移微变，起身转身时两侧下腹偶有短暂抽拉痛（子宫圆韧带牵拉痛），换个姿势休息几十秒即缓解。',
    reassuranceTipMd:
      '从孕中期起，妈妈体内血容量比孕前增加近 40%，铁需求量翻倍。平时每周安排 1–2 次每次 25–50g 猪肝/鸭血，搭配猕猴桃或彩椒里的维生素 C，能稳稳预防孕期缺铁性贫血。',
    dadActionTipMd:
      '浴室地面铺好防滑垫，把沐浴露洗发水放到不用弯腰踮脚的高度，杜绝任何湿滑摔倒隐患。',
    focusNutrients: ['血红素铁+维生素C', '钙(1000mg/日)', 'DHA(200mg/日)'],
    keyCheckupNote: '监测晨起体重，对照 WS/T 801-2022 增重区间温和匀速增长。',
  },
  {
    week: 18,
    trimester: 2,
    babySizeComparison: '甜彩椒 / 红薯',
    babySizeEmoji: '🫑',
    babyLengthMm: 142,
    babyWeightG: 190,
    fetalDevelopmentMd:
      '从头到脚约 **14–20cm**，神经纤维外正包裹起**髓鞘**加速信号传递；宝宝开始有了睡眠-觉醒小周期，醒着时翻身蹬腿更带劲了。',
    momBodyChangesMd:
      '越来越多初产妈妈感受到确切的胎动惊喜！平躺过久可能觉得胸闷，建议睡眠逐渐养成**左/右侧卧交替**（不必死板整夜左侧卧压麻肩膀，左右侧卧都很好，避免长时间纯仰卧即可）。',
    reassuranceTipMd:
      '很多妈妈担心“必须严格左侧卧，翻成右侧会不会压到宝宝”——其实除了孕晚期长时间纯平躺（仰卧位低血压综合征）需避免外，**左侧卧与右侧卧交替睡完全安全**，怎么舒服睡得香就怎么垫枕头！',
    dadActionTipMd:
      '老婆如果半夜翻身觉得腰酸，帮她在背后塞稳侧睡枕；做菜注意控糖控油，主食加 1/3 燕麦糙米杂粮饭。',
    focusNutrients: ['全谷物杂粮B族维生素', '钙与维D', '深海低汞鱼DHA'],
    keyCheckupNote: '核对 NIPT / 中唐报告结果，准备迎接大排畸。',
  },
  {
    week: 19,
    trimester: 2,
    babySizeComparison: '大芒果',
    babySizeEmoji: '🥭',
    babyLengthMm: 153,
    babyWeightG: 240,
    fetalDevelopmentMd:
      '宝宝皮肤表面分泌出一层乳白色的天然保护霜——**胎脂（Vernix caseosa）**，保护娇嫩皮肤在羊水浸泡下不皱裂。',
    momBodyChangesMd:
      '腹部、乳晕及腹中线色素轻微加深（妊娠中线），这是孕期激素引起的生理现象，产后数月会自然淡化；夜间偶发小腿肚抽筋。',
    reassuranceTipMd:
      '小腿抽筋不单是缺钙，也与**维生素 D 不足、白天久站疲劳或夜间脚尖绷直受凉**有关。睡前温水泡脚 10 分钟、拉伸小腿后侧时注意**“勾脚尖（脚背往膝盖方向勾）而非绷脚尖”**，能立竿见影舒缓抽筋！',
    dadActionTipMd:
      '学会「勾脚背救急法」：老婆半夜小腿抽筋时，轻轻托住脚掌帮她把脚尖往小腿方向柔和上推，再热敷揉按小腿肚，超管用！',
    focusNutrients: ['钙(1000mg)+维生素D(400–800IU)', '镁(深绿叶菜/坚果)', '优质蛋白'],
    keyCheckupNote: '确认下周起 W20–24 系统大排畸超声具体时段。',
  },
  {
    week: 20,
    trimester: 2,
    babySizeComparison: '香甜香蕉（孕程过半里程碑！）',
    babySizeEmoji: '🍌',
    babyLengthMm: 250,
    babyWeightG: 300,
    fetalDevelopmentMd:
      '**十月怀胎正式走过一半（50%）啦！** 从本周起医学测量从头臀长切换为**头顶到脚跟全长（约 25cm，重约 300g）**。宝宝吞咽羊水的本领越来越熟练，味蕾也能尝出羊水里妈妈刚吃过的食物风味。',
    momBodyChangesMd:
      '子宫底刚好升至肚脐水平，肚脐可能慢慢变平或微凸；食欲旺盛，胎动变得每天都能感知。',
    reassuranceTipMd:
      '**迎接 W20–24 大排畸超声小贴士**：大排畸**不需要空腹也不需要憋尿**！检查耗时约 20–40 分钟，若宝宝刚好趴着挡住小脸或心脏，医生会让你出去散散步、吃一小块黑巧克力或甜点唤醒宝宝翻身再看——被叫出去溜达重照非常普遍，完全不代表宝宝有问题！',
    dadActionTipMd:
      '陪老婆做大排畸时包里备两块独立包装黑巧克力、温水和纸巾；拍一张孕程过半纪念照存进工作台《时光纪念册》吧！',
    focusNutrients: ['铁(防中晚期贫血)', '钙+维D', 'DHA', '低GI水果一拳头原则'],
    keyCheckupNote: '核心节点开启：W20–24 系统胎儿结构筛查（大排畸三维/四维超声）。',
  },
  {
    week: 21,
    trimester: 2,
    babySizeComparison: '脆甜胡萝卜',
    babySizeEmoji: '🥕',
    babyLengthMm: 267,
    babyWeightG: 360,
    fetalDevelopmentMd:
      '全长约 **26.7cm**，眉毛和眼睑清晰分明，骨髓开始逐步接棒肝脏成为造血主力军，消化道正在练习蠕动吸收羊水中的微量糖分。',
    momBodyChangesMd:
      '胎动从轻吐泡泡升级成明显的“咚咚”轻踢；脚踝在傍晚久坐后可能有一点点生理性轻水肿，抬高双腿睡一觉次日早晨消退即属正常。',
    reassuranceTipMd:
      '看到大排畸报告上「双顶径偏大3天、股骨长偏短5天」千万别焦虑“宝宝是不是头大腿短”！超声切面角度相差 1–2 毫米就会换算出几天孕周差，只要在正常百分位区间（通常 ±2 周内）且结构无异常，都是匀称可爱的宝宝。',
    dadActionTipMd:
      '办公桌下和家里沙发前给老婆放一个脚踏小矮凳，坐着时把脚垫高促进下肢静脉回流。',
    focusNutrients: ['优质蛋白', '钾与膳食纤维(帮助控钠消水肿)', '血红素铁'],
    keyCheckupNote: '尚未完成大排畸的妈妈在 W24 前按期完成。',
  },
  {
    week: 22,
    trimester: 2,
    babySizeComparison: '木瓜 / 小椰子',
    babySizeEmoji: '🥥',
    babyLengthMm: 278,
    babyWeightG: 430,
    fetalDevelopmentMd:
      '全长约 **27.8cm**，重约 **430g**。宝宝握力惊人，内耳平衡觉发育成熟，能清楚感知妈妈是在走路、坐车还是躺着休息（难怪妈妈走路摇晃时宝宝睡得香，妈妈一躺下宝宝就开始开派对！）。',
    momBodyChangesMd:
      '乳房可能偶有几滴淡黄色清亮液体渗出（珍贵的初乳预演，用温水轻拭即可，切勿挤压刺激乳头以防诱发宫缩）。',
    reassuranceTipMd:
      '再过两周就要迎来 **W24–28 的 75g OGTT 糖耐量筛查** 啦！从现在起不必极端戒断主食（极端低碳反而会产生饥饿酮体并导致糖耐假性偏高），只需把精白米面换成「杂粮占 1/3」，水果控制在每天 200g（约一拳头）以内即可。',
    dadActionTipMd:
      '把手掌轻轻放在老婆肚皮上，这周你也能亲手摸到宝宝踢手心的神奇互动啦！晚饭后陪老婆散步 20 分钟稳稳控糖。',
    focusNutrients: ['复合低GI碳水(燕麦/糙米/荞麦)', '优质瘦肉鱼虾', '绿叶蔬菜'],
    keyCheckupNote: '大排畸收尾窗口；提前预约 W24–28 的 75g OGTT 糖耐量筛查。',
  },
  {
    week: 23,
    trimester: 2,
    babySizeComparison: '饱满西柚',
    babySizeEmoji: '🍊',
    babyLengthMm: 289,
    babyWeightG: 500,
    fetalDevelopmentMd:
      '宝宝突破 **1 斤（500g）** 大关！肺部血管网迅速发育并开始筹备分泌肺泡表面活性物质，听力更加敏锐，对低频音乐和熟悉嗓音会有胎动回应。',
    momBodyChangesMd:
      '偶发肚子突然局部发紧变硬十几秒、不痛且休息即散——这就是温和的**假性宫缩（Braxton Hicks）**，是子宫肌肉在做热身练习。',
    reassuranceTipMd:
      '区分假性宫缩与真宫缩很简单：**假性宫缩不规律、无痛或仅微紧、喝杯温水侧躺就消失**；若每小时超过 4 次规律紧缩伴腹痛腰酸或分泌物带血，才需及时去医院检查宫颈管长度。',
    dadActionTipMd:
      '提醒老婆随身带保温杯小口勤喝水（轻微脱水很容易诱发假性宫缩！），避免提超过 3 公斤的快递重物。',
    focusNutrients: ['足量饮水(1700–1900ml/日)', '铁与维生素C', '钙'],
    keyCheckupNote: '核对下周起 OGTT 糖耐检查日期，开启前一晚禁食提醒。',
  },
  {
    week: 24,
    trimester: 2,
    babySizeComparison: '金黄甜玉米棒',
    babySizeEmoji: '🌽',
    babyLengthMm: 300,
    babyWeightG: 600,
    fetalDevelopmentMd:
      '全长约 **30cm**，小脸五官几乎已与出生时一模一样，睫毛纤长，肺部分支细支气管和肺泡囊快速成型。',
    momBodyChangesMd:
      '子宫底升至肚脐上方约一横指，胃部开始感受到轻度上顶，吃太饱容易胃胀反酸。',
    reassuranceTipMd:
      '**本周迎来关键产检：W24–28「75g OGTT 糖耐量试验」通关攻略！**\n' +
      '- **检前 3 天正常吃碳水**（每天主食不少于 150g 生重），千万别提前突击饿肚子，否则胰岛素敏感性下降反而测不准；\n' +
      '- **检查前一晚 22:00 后禁食禁甜水**（可极少量抿一口白水润唇），次日清晨空腹抽第 1 管血 → **从喝第一口糖水计时，5 分钟内匀速喝完 300ml 葡萄糖水** → 静坐等待（别剧烈爬楼梯以防头晕呕吐）分别在 **1 小时、2 小时整点** 抽第 2、3 管血。\n' +
      '- 标准红线：**空腹 `< 5.1`、1h `< 10.0`、2h `< 8.5 mmol/L`**。万一某一项略超标（GDM），90% 以上的妈妈靠本工作台「控糖进餐顺序法（先菜→再肉→后杂粮饭）+ 餐后散步」就能稳稳控好，绝不是世界末日！',
    dadActionTipMd:
      '喝浓糖水空腹等两小时很容易恶心犯晕！请务必陪检帮老婆定好 1h / 2h 精准手机闹钟、准备一根吸管（用吸管喝糖水没那么腻嗓子！），抽完第 3 管血立刻奉上全麦三明治和无糖豆浆/牛奶。',
    focusNutrients: ['低GI杂粮主食', '深色绿叶菜垫底', '优质蛋白', '铁剂'],
    keyCheckupNote: '核心节点：W24–28 75g OGTT 妊娠期糖尿病筛查（前一晚 22:00 起严格禁食！）。',
  },
  {
    week: 25,
    trimester: 2,
    babySizeComparison: '花椰菜（菜花）',
    babySizeEmoji: '🥦',
    babyLengthMm: 346,
    babyWeightG: 680,
    fetalDevelopmentMd:
      '宝宝皮下毛细血管充盈，皮肤由透明渐渐变成粉润色泽，鼻孔已经打通，开始在羊水里规律练习“呼吸运动”。',
    momBodyChangesMd:
      '腰背部酸胀感渐增，由于胃贲门括约肌在孕激素作用下松弛，晚饭吃太晚或躺太快容易烧心反酸。',
    reassuranceTipMd:
      '缓解孕期胃反酸有三个零药物妙招：**① 三餐改五餐（每顿七分饱，汤水与干饭错开半小时）**；**② 晚饭后至少站立/慢走或半靠坐 1 小时再躺下**；**③ 睡觉时把上半身靠垫抬高 15°–20°**，胃酸就很难往上涌啦。',
    dadActionTipMd:
      '晚饭尽量在 19:00 前做好开饭，少做油炸、浓辣、糯米汤圆等难消化易泛酸食物。',
    focusNutrients: ['分餐温和饮食', '血红素铁(复查铁蛋白关注期)', '钙+维D'],
    keyCheckupNote: '如 OGTT 已出结果且任一点达标，一键开启工作台「GDM 控糖妈妈辅助模式」。',
  },
  {
    week: 26,
    trimester: 2,
    babySizeComparison: '脆嫩生菜球',
    babySizeEmoji: '🥬',
    babyLengthMm: 356,
    babyWeightG: 760,
    fetalDevelopmentMd:
      '紧闭了几个月的**小眼睛本周终于缓缓睁开啦**！视网膜开始感光，对突然的声响还会出现可爱的惊跳反射，胎动常常能让肚皮鼓起一个小包。',
    momBodyChangesMd:
      '肋骨下缘偶尔被小脚丫顶到；睡眠变浅、做梦变多（医学上称为“孕期多梦”，是大脑在潜意识预演做妈妈的角色）。',
    reassuranceTipMd:
      '每次产检记得关注血压与尿蛋白。如果出现**持续收缩压 ≥140 或舒张压 ≥90 mmHg**，或手脚脸部一夜间突然肿得戒指完全卡紧、伴头疼眼花，要第一时间测血压联系医生排查妊娠期高血压。',
    dadActionTipMd:
      '家里备一台上臂式电子血压计，每周帮老婆静坐测一两次血压记入工作台；可以从容开始浏览三袋式待产包清单啦！',
    focusNutrients: ['DHA(视网膜与大脑髓鞘发育冲刺)', '钾镁丰富蔬果', '低盐清淡烹饪(<5g盐/日)'],
    keyCheckupNote: '常规产检关注血压、体重、宫高腹围与血常规血红蛋白。',
  },
  {
    week: 27,
    trimester: 2,
    babySizeComparison: '圆紫甘蓝',
    babySizeEmoji: '🟣',
    babyLengthMm: 366,
    babyWeightG: 875,
    fetalDevelopmentMd:
      '身长约 **36.6cm**，重近 **900g**。大脑表面开始刻画出深浅不一的脑沟回，还会规律地“打嗝”（妈妈会觉得肚子里像秒针一样一跳一跳持续几分钟，超级可爱！）。',
    momBodyChangesMd:
      '孕中期最后一周！身体负重感逐渐明显，久坐起身耻骨或尾椎可能微酸。',
    reassuranceTipMd:
      '肚子里像心跳一样每秒或每两三秒规律跳动 5–15 分钟，**那是宝宝在吞咽羊水打嗝锻炼膈肌，完全不是缺氧抽搐**，可以笑着摸摸肚皮跟宝宝互动！另外，下周满 28 周就要正式解锁「每日数胎动」守护技能啦。',
    dadActionTipMd:
      '趁孕中期尾巴老婆体力尚好，一起把医院分娩参观课或孕期纪念照安排上，同时把待产包大件（待产护理垫、婴儿包被）慢慢加购。',
    focusNutrients: ['血红素铁+铁蛋白储备', '钙(1000–1200mg/日)', '优质蛋白'],
    keyCheckupNote: '预约 W28–32 小排畸超声及晚孕期血常规/铁蛋白/肝肾功复查。',
  },
  {
    week: 28,
    trimester: 3,
    babySizeComparison: '紫亮大茄子（正式迈入孕晚期！）',
    babySizeEmoji: '🍆',
    babyLengthMm: 376,
    babyWeightG: 1005,
    fetalDevelopmentMd:
      '**欢迎进入孕晚期（Third Trimester）！** 宝宝体重突破 **1 公斤（1000g）**，肺部已具备初步气体交换潜力，睡眠中甚至出现了快速眼动（REM）——小家伙已经在妈妈肚子里做美梦啦！',
    momBodyChangesMd:
      '产检频率从每 4 周一次加密为**每 2 周一次**；由于胎儿长个猛增，母体铁与钙消耗达到高峰。',
    reassuranceTipMd:
      '**👣 本周起正式开启「温和数胎动」习惯！** 不用整天盯着肚子紧张，每天选早、中、晚相对固定的安静时段（或晚饭后侧卧 1–2 小时）点击首页大圆钮：**5 分钟内的连续翻滚连踢本工作台会自动合并计为 1 次有效胎动**，通常 1 小时 ≥3 次或 2 小时累计满 10 次即说明宝宝供氧非常充沛！另外，Rh 阴性血型妈妈本周需遵医嘱评估抗 D 免疫球蛋白注射。',
    dadActionTipMd:
      '每天晚饭后陪老婆侧卧半小时一起玩“数胎动圆钮”；检查老婆在吃的铁剂和钙片有没有错开 2 小时（比如早午餐后吃铁剂配橙子/猕猴桃，睡前吃钙片助眠防抽筋）。',
    focusNutrients: ['血红素铁(晚孕期贫血高发重点)', '钙(1000–1200mg)', 'DHA', '优质蛋白(较孕前+30g/日)'],
    keyCheckupNote: '核心节点：产检改为每 2 周一次；W28–32 完成晚孕小排畸超声与血常规铁蛋白复查。',
  },
  {
    week: 29,
    trimester: 3,
    babySizeComparison: '奶油南瓜',
    babySizeEmoji: '🎃',
    babyLengthMm: 386,
    babyWeightG: 1150,
    fetalDevelopmentMd:
      '肌肉与皮下白色脂肪快速充盈，小家伙不再皱巴巴，力气变大，踢腿伸肘动作苍劲有力。',
    momBodyChangesMd:
      '增大的子宫压迫盆底静脉与直肠，便秘或痔疮可能加重；平躺换姿势略显笨重。',
    reassuranceTipMd:
      '孕晚期预防便秘与痔疮记住三件事：**每天吃够一斤绿叶菜+两颗西梅/猕猴桃、晨起一杯温水、如厕脚下踩个小脚凳不拿手机久蹲超过 5 分钟**。切勿自行使用含麝香或强刺激泻药的痔疮膏。',
    dadActionTipMd:
      '马桶边放一个 15cm 高的防滑踩脚凳；每晚帮老婆用温水泡脚并轻柔从脚踝向小腿方向顺推按摩 10 分钟（避开三阴交等重按穴位，轻柔舒缓即可）。',
    focusNutrients: ['膳食纤维(25–30g/日)', '足量温水', '优质蛋白与钙铁'],
    keyCheckupNote: '持续记录每日有效胎动规律，留意小排畸预约时间。',
  },
  {
    week: 30,
    trimester: 3,
    babySizeComparison: '大圆包菜（卷心菜）',
    babySizeEmoji: '🥬',
    babyLengthMm: 399,
    babyWeightG: 1320,
    fetalDevelopmentMd:
      '全长约 **40cm**，重约 **1.3kg**。全身红细胞现已完全由宝宝自己的骨髓独立制造，身上的细胎毛开始逐渐脱落，头发越来越浓密。',
    momBodyChangesMd:
      '膈肌被上推，爬两层楼梯就可能觉得微微气短喘气（这只是机械空间挤压，宝宝通过胎盘获得的氧气依然充足！）。',
    reassuranceTipMd:
      '小排畸若提示「臀位/横位」先别着急焦虑剖宫产——孕 30–32 周羊水空间尚宽裕，很多宝宝会在 32–34 周自己聪敏地转成头朝下的**头位**！切忌自己在家盲目做胸膝卧位（尤其有脐带绕颈或胎盘低置时必须由产检医生评估指导）。',
    dadActionTipMd:
      '**本周启动「三袋式入院待产包」采购装箱**！按工作台【百宝箱 → 待产包】把证件袋、妈妈产房包、宝宝护理包逐项备齐，并在备注里写明放在家里哪个柜子。',
    focusNutrients: ['优质蛋白', '低GI碳水防晚孕胎儿偏大', '铁与钙'],
    keyCheckupNote: '完成 W28–32 小排畸超声（评估胎儿生长发育、羊水、胎位与脐血流 S/D）。',
  },
  {
    week: 31,
    trimester: 3,
    babySizeComparison: '大青椰',
    babySizeEmoji: '🥥',
    babyLengthMm: 411,
    babyWeightG: 1500,
    fetalDevelopmentMd:
      '体重达到 **3 斤（1500g）**！大脑神经突触连接呈爆发式增长，瞳孔已经能像大人一样根据光线强弱自动收缩放大。',
    momBodyChangesMd:
      '耻骨联合在松弛素作用下间隙微增，翻身、单腿穿裤子或上下床时大腿根内侧可能酸痛。',
    reassuranceTipMd:
      '**缓解耻骨痛日常护身法**：① 穿裤子穿鞋**一定要坐着穿**，绝不单腿金鸡独立；② 上下床和上下车时**双膝并拢同时旋转**（像美人鱼一样合拢双腿转身）；③ 侧卧时双膝之间一定要夹一个厚实的枕头保持骨盆平行！',
    dadActionTipMd:
      '帮老婆系鞋带或换免弯腰船鞋；晚上睡前帮老婆调整好夹腿枕高度，分担所有弯腰捡东西的家务。',
    focusNutrients: ['钙+维生素D', 'DHA(脑突触冲刺期)', '优质蛋白'],
    keyCheckupNote: '满 30 周产检：关注胎位、血红蛋白与铁蛋白是否达标。',
  },
  {
    week: 32,
    trimester: 3,
    babySizeComparison: '饱满哈密瓜',
    babySizeEmoji: '🍈',
    babyLengthMm: 424,
    babyWeightG: 1700,
    fetalDevelopmentMd:
      '全长约 **42.4cm**，重约 **1.7kg**。手指甲和脚趾甲已经长满指尖，大多数宝宝开始优雅地把小脑袋朝下准备入盆方向。',
    momBodyChangesMd:
      '胃容量受压更明显，夜里可能醒来 1–2 次去洗手间，假性宫缩比孕中期略频繁一点。',
    reassuranceTipMd:
      '**本周起陆续迎来第一次「NST 胎心监护」啦！** 做胎监小窍门：别空腹去做，提前半小时吃点早餐或点心让宝宝醒着活跃起来；如果做的时候宝宝正好在睡午觉导致曲线平缓（“无反应型”），医生延时 20 分钟或轻轻晃醒宝宝重做通过即可，不用一听重做就吓出冷汗！',
    dadActionTipMd:
      '陪做胎监时帮老婆带靠垫和小零食；把建档医院产科急诊 24 小时电话和夜间住院部入口路线存进手机置顶收藏并实地认一次路。',
    focusNutrients: ['少食多餐高营养密度食物', '铁+维C', '钙'],
    keyCheckupNote: '核心节点：W32–34 开启首次 NST 电子胎心监护，每 2 周产检一次。',
  },
  {
    week: 33,
    trimester: 3,
    babySizeComparison: '金黄凤梨（菠萝）',
    babySizeEmoji: '🍍',
    babyLengthMm: 437,
    babyWeightG: 1920,
    fetalDevelopmentMd:
      '重约 **1.9kg**。妈妈体内的免疫抗体（IgG）正通过胎盘源源不断输送给宝宝，为宝宝出生后前 6 个月建立人生第一道天然免疫铠甲！同时宝宝头骨保持柔软骨缝未闭合，以便未来顺畅通过产道。',
    momBodyChangesMd:
      '由于子宫内空间越来越紧凑，胎动幅度从“拳打脚踢大翻身”慢慢变成“拱屁股、顶小脚、滑来滑去”的沉稳有力感。',
    reassuranceTipMd:
      '**胎动动作变温柔 ≠ 胎动次数可以减少！** 虽然空间变小幅度收敛，但每天有效胎动簇的频率仍应保持平日规律（2 小时 ≥10 次）。夜间起夜看手机记得开启工作台右上角「暖暗色护眼模式」，保护褪黑素好入睡。',
    dadActionTipMd:
      '检查婴儿安全提篮/安全座椅是否已准备好（出院接老婆宝宝回家的刚需守护），提前练习一次安装卡扣。',
    focusNutrients: ['优质蛋白(免疫球蛋白原料)', '维生素A/C蔬果', '低钠饮食'],
    keyCheckupNote: '关注血压、水肿与胎心监护基线变异。',
  },
  {
    week: 34,
    trimester: 3,
    babySizeComparison: '甜脆网纹瓜',
    babySizeEmoji: '🍈',
    babyLengthMm: 450,
    babyWeightG: 2150,
    fetalDevelopmentMd:
      '全长约 **45cm**，重逾 **4.3 斤（2.15kg）**！中枢神经系统与肺部成熟度跨越重要安全门槛，白色胎脂变厚，皮肤光滑粉嫩。',
    momBodyChangesMd:
      '下午更容易犯困，肚皮有时发紧发痒（皮肤拉伸干燥所致，勤涂保湿霜切勿抓挠；若手心脚心奇痒无比无皮疹，需抽血查总胆汁酸排查妊娠期肝内胆汁淤积症 ICP）。',
    reassuranceTipMd:
      '医学上满 **34 周** 是一个令人倍感踏实的安全里程碑——宝宝各器官发育已相当接近足月水平。本周请把打包好的三袋待产包放到玄关或卧室固定显眼处，准爸妈心里有底就零慌乱！',
    dadActionTipMd:
      '**本周完成三袋待产包最终装箱演练**：让老婆考考你“产检大本在哪袋、刀纸和产褥垫在哪袋、新生儿柔纸巾在哪袋”，做到闭着眼 10 秒拎包即走！',
    focusNutrients: ['清淡高蛋白', '控制精制糖与高糖热带水果(防巨大儿助顺产)', '钙铁'],
    keyCheckupNote: '满 34 周产检（NST 胎监 + 尿常规 + 血压）；若出现手掌脚底剧痒务必告知医生查肝功胆汁酸。',
  },
  {
    week: 35,
    trimester: 3,
    babySizeComparison: '饱满蜜露甜瓜',
    babySizeEmoji: '🍈',
    babyLengthMm: 462,
    babyWeightG: 2380,
    fetalDevelopmentMd:
      '重约 **2.4kg**，肾脏已完全发育成熟，肝脏也能处理代谢产物，接下来几周主要是每天长肉约 **25–30g** 积蓄体能。',
    momBodyChangesMd:
      '子宫底升至剑突下最高点，胃口小而饿得快，盆腔压迫感与尿频再次回归。',
    reassuranceTipMd:
      '**本周迎来 W35–37「GBS（B族链球菌）筛查」**：医生只是用细棉签在阴道下段和肛周轻轻拭取一点分泌物，**10 秒钟完成、几乎无痛**！我国约 10%–15% 妈妈携带 GBS（平时无症状），若阳性完全不用怕，分娩临产时挂上青霉素类抗生素就能 99% 保护宝宝免受新生儿感染。',
    dadActionTipMd:
      '和老婆温和沟通分娩镇痛（无痛分娩）意愿与产房陪产细节：坚定支持老婆打无痛的权利，提前准备好产房能量包（吸管杯、电解质饮料、巧克力/能量胶）。',
    focusNutrients: ['控糖均衡主食', '深海低汞鱼/鸡蛋', '铁储备冲刺(应对分娩失血)'],
    keyCheckupNote: '核心节点：W35–37 GBS B族链球菌筛查 ＋ 骨盆与分娩方式初步评估。',
  },
  {
    week: 36,
    trimester: 3,
    babySizeComparison: '长叶罗马生菜 / 大木瓜',
    babySizeEmoji: '🥬',
    babyLengthMm: 474,
    babyWeightG: 2620,
    fetalDevelopmentMd:
      '全长约 **47.4cm**，重约 **5.2 斤（2.6kg）**。许多初产妈妈的宝宝本周开始慢慢把小脑袋沉入骨盆入口——也就是大家常说的**「入盆」**！',
    momBodyChangesMd:
      '一旦宝宝开始入盆，你会惊喜地发现**胸口不闷了、呼吸顺畅了、胃也能吃下东西了**！随之而来的是下腹坠胀感和更勤的跑厕所次数。',
    reassuranceTipMd:
      '**从 36 周后起产检升级为「每周 1 次」！** 首页也为你置顶了「宫缩频率计时器」。牢记三大入院信号：**① 破水（温热液体不受控流出→立即平躺垫高臀部去医院）**；**② 规律宫缩达 5-1-1（每 5 分钟痛一次、每次持续约 1 分钟、持续 1 小时）**；**③ 出血量达到或超过平时月经量，或胎动明显异常**。如果只是少量粉红/褐色果冻状「见红」且无规律腹痛，不用半夜飞奔，天亮从容洗个澡拿包去医院即可！',
    dadActionTipMd:
      '手机从今天起 **24 小时取消静音**（把老婆设为紧急响铃白名单），车油箱保持半箱以上或存好专车呼叫，近期不出差不饮酒，随时待命护航！',
    focusNutrients: ['血红素铁(储备分娩体能)', '温和碳水与优质蛋白', '每日凯格尔/会阴柔护(遵医嘱)'],
    keyCheckupNote: '满 36 周产检（NST + 产前复查血常规/凝血/肝肾功/心电图）；此后每周产检 1 次。',
  },
  {
    week: 37,
    trimester: 3,
    babySizeComparison: '清香冬瓜段（正式足月啦！）',
    babySizeEmoji: '🎉',
    babyLengthMm: 486,
    babyWeightG: 2860,
    fetalDevelopmentMd:
      '**撒花祝贺：满 37 周，宝宝正式跨入「足月儿（Term）」行列啦！** 肺部、消化、吞咽与体温调节系统均已准备就绪，每天仍在练习吸吮拇指与眨眼。',
    momBodyChangesMd:
      '宫颈开始悄悄软化缩短（宫颈成熟准备），白带分泌物可能略增多或偶见透明黏液栓排出。',
    reassuranceTipMd:
      '足月意味着从今天到 41 周之间哪天发动都是瓜熟蒂落的好日子（早期足月 37–38+6 周，完全足月 39–40+6 周）。如果 B 超提示**脐带绕颈 1 周**请完全放宽心——约 25%–30% 的宝宝都有脐带绕颈，脐带富有弹性，绝大多数都能顺利自然分娩，按时数胎动、做胎监即可。',
    dadActionTipMd:
      '把新生儿小床、洗护台和月子房间通风收拾妥当，把家里未来两周常用的米面纸巾囤齐，让老婆只管安心吃睡等宝宝敲门。',
    focusNutrients: ['均衡易消化三餐', '优质蛋白', '预防便秘膳食纤维'],
    keyCheckupNote: '第 37 周足月产检：NST 胎心监护 ＋ 足月超声估算胎儿体重（EFW）与羊水指数，确定分娩计划。',
  },
  {
    week: 38,
    trimester: 3,
    babySizeComparison: '圆润小冬瓜',
    babySizeEmoji: '🍈',
    babyLengthMm: 498,
    babyWeightG: 3080,
    fetalDevelopmentMd:
      '身长接近 **50cm**，体重约 **6.1 斤（3.08kg）**！声带已发育完善，正准备在出生那一刻用洪亮哭声向爸爸妈妈问好；肠道里积攒了深绿色的首次胎便。',
    momBodyChangesMd:
      '盆骨酸胀、偶有大腿内侧闪电般短暂神经刺痛（胎头轻触盆腔神经，几秒即过），还可能突然涌现想把家里擦洗整理干净的**「筑巢本能（Nesting）」**。',
    reassuranceTipMd:
      '有“筑巢冲动”说明身体在为迎接宝宝做准备，但**千万别爬高擦窗户或蹲地猛刷地板**！把体力留给分娩，指挥老公动手就好。每天继续安静数好胎动，享受最后这段“合体独处”的珍贵时光。',
    dadActionTipMd:
      '主动响应老婆的“筑巢指挥”，清洗晾晒好宝宝贴身 A 类纯棉和尚服，充好相机/手机内存准备记录生命诞生的感人瞬间。',
    focusNutrients: ['温和好消化能量储备', '铁与维生素', '充足水分'],
    keyCheckupNote: '第 38 周足月产检：每周例行 NST 胎心监护、血压、尿蛋白与胎位宫高检查。',
  },
  {
    week: 39,
    trimester: 3,
    babySizeComparison: '饱满小西瓜',
    babySizeEmoji: '🍉',
    babyLengthMm: 507,
    babyWeightG: 3280,
    fetalDevelopmentMd:
      '进入 **39 周完全足月黄金周**！宝宝平均约 **50.7cm、6.5 斤**，大脑仍在飞速发育，皮下脂肪圆润饱满，随时准备发动。',
    momBodyChangesMd:
      '假性宫缩更频繁，下腹沉甸甸；身边亲戚朋友可能开始天天问“生了没”，容易让人心烦。',
    reassuranceTipMd:
      '**如果宝宝这周还没动静，请理直气壮屏蔽外界催问！** 只有约 5% 的宝宝刚好在预产期当天出生，第一胎在 39–41 周发动再正常不过。练习「拉玛泽慢呼吸（鼻吸气 4 秒、嘴像吹蜡烛一样缓缓呼气 6 秒）」，到时候第一产程宫缩来临时跟着宫缩计时器呼吸会镇定很多！',
    dadActionTipMd:
      '主动当好“家族群外交发言人”，统一温和回复长辈关心，不让任何人给老婆制造催生压力；陪老婆在小区平地散步、听轻音乐放松骨盆。',
    focusNutrients: ['易消化优质蛋白与复合碳水', '产房能量零食备齐'],
    keyCheckupNote: '第 39 周足月产检：NST 胎心监护 ＋ 宫颈成熟度/羊水评估。',
  },
  {
    week: 40,
    trimester: 3,
    babySizeComparison: '甜蜜大西瓜（预产期重逢周！）',
    babySizeEmoji: '👶',
    babyLengthMm: 512,
    babyWeightG: 3450,
    fetalDevelopmentMd:
      '**终于走到第 40 周预产期啦！** 宝宝身长约 **51cm**，重约 **6.8–7 斤**，全身器官蓄势待发，正挑一个最合心意的吉时来见全世界最爱他/她的爸爸妈妈。',
    momBodyChangesMd:
      '既期待又有一点点紧张。只要出现规律阵痛（5-1-1）、破水或见红伴宫缩，分娩序幕就温柔拉开啦！',
    reassuranceTipMd:
      '**到了预产期当天还没发动也完全安全！** 只要 NST 胎心监护、羊水（AFI/AFV）和每日胎动全部正常，医生通常会严密随访并在 **40+3～41 周** 科学评估引产催熟方案。你已经如此勇敢、温柔地守护了宝宝整整 280 天，请相信自己的身体与医护团队，去迎接那声最美妙的初啼吧！',
    dadActionTipMd:
      '检查身份证、医保卡、生育登记、充电宝、吸管杯全部就位！进待产室后握紧老婆的手，帮她递温水、擦汗、记录宫缩、坚定呼叫麻醉医生上无痛，对她说一句：**“老婆辛苦了，你和宝宝都是我最最重要的人！”**',
    focusNutrients: ['清淡高能量易消化餐(面条/粥/蒸蛋)', '产程电解质水与能量补给'],
    keyCheckupNote: '第 40 周足月产检：NST 胎心监护 ＋ 超声羊水复核；若超过预产期每 3 天复查并遵医嘱安排住院待产。',
  },
];

/**
 * Retrieve weekly gestation guide clamped safely into [1..40].
 */
export function getGestationWeekGuide(week: number): GestationWeekGuide {
  const clamped = Math.max(1, Math.min(40, Math.floor(Number.isFinite(week) ? week : 5)));
  return GESTATION_WEEK_GUIDES[clamped - 1] ?? GESTATION_WEEK_GUIDES[4]!;
}

/**
 * Format Date into local YYYY-MM-DD without UTC timezone drift.
 */
export function formatDateYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parse YYYY-MM-DD at local noon to prevent DST/UTC day-boundary shifts.
 */
function parseLocalNoon(ymd: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd.trim());
  if (!match) {
    const fallback = new Date(ymd);
    return Number.isNaN(fallback.getTime()) ? new Date() : fallback;
  }
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0, 0);
}

/**
 * Compute EDD = LMP + 280 days (Naegele's rule).
 */
export function computeEddFromLmp(lmpDate: string): string {
  const d = parseLocalNoon(lmpDate);
  d.setDate(d.getDate() + 280);
  return formatDateYmd(d);
}

/**
 * Compute LMP = EDD - 280 days.
 */
export function computeLmpFromEdd(eddDate: string): string {
  const d = parseLocalNoon(eddDate);
  d.setDate(d.getDate() - 280);
  return formatDateYmd(d);
}

/**
 * Compute default Week 5 + 0 days (35 days gestation, 245 days until EDD) dates relative to today.
 */
export function computeDefaultWeek5Dates(referenceDate: Date = new Date()): {
  lmpDate: string;
  eddDate: string;
} {
  const todayNoon = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    12,
    0,
    0,
    0
  );
  const lmp = new Date(todayNoon);
  lmp.setDate(lmp.getDate() - 35);
  const edd = new Date(todayNoon);
  edd.setDate(edd.getDate() + 245);
  return {
    lmpDate: formatDateYmd(lmp),
    eddDate: formatDateYmd(edd),
  };
}

/**
 * Determine trimester from gestational week:
 * - T1: Weeks 1–13 (up to 13w+6d)
 * - T2: Weeks 14–27 (up to 27w+6d)
 * - T3: Weeks 28–40+
 */
export function getTrimesterForWeek(weeks: number): Trimester {
  if (weeks <= 13) return 1;
  if (weeks <= 27) return 2;
  return 3;
}

/**
 * Compute exact CurrentGestation (`weeks`, `days`, `totalDays`, `daysUntilEdd`, `trimester`, `weekGuide`)
 * from `eddDate` (authoritative per clinical obstetrics; falls back to `lmpDate + 280d` if needed).
 */
export function computeCurrentGestation(
  eddDate: string,
  referenceDate: Date | string = new Date(),
  lmpDateFallback?: string | null
): CurrentGestation {
  const refObj =
    typeof referenceDate === 'string' ? parseLocalNoon(referenceDate) : referenceDate;
  const refNoon = new Date(
    refObj.getFullYear(),
    refObj.getMonth(),
    refObj.getDate(),
    12,
    0,
    0,
    0
  );

  const effectiveEdd = eddDate
    ? parseLocalNoon(eddDate)
    : lmpDateFallback
    ? parseLocalNoon(computeEddFromLmp(lmpDateFallback))
    : parseLocalNoon(computeDefaultWeek5Dates(refNoon).eddDate);

  const msPerDay = 24 * 60 * 60 * 1000;
  const rawDaysUntilEdd = Math.round((effectiveEdd.getTime() - refNoon.getTime()) / msPerDay);
  const daysUntilEdd = Math.max(0, rawDaysUntilEdd);
  const totalDays = Math.max(0, Math.min(294, 280 - rawDaysUntilEdd));
  const weeks = Math.floor(totalDays / 7);
  const days = totalDays % 7;
  // Guide week: if weeks===0, show week 1; otherwise clamp 1..40 (note: 5w+0d -> week 5!)
  const guideWeek = Math.max(1, Math.min(40, weeks === 0 ? 1 : weeks));
  const trimester = getTrimesterForWeek(guideWeek);
  const progressPercent = Math.min(100, Math.max(1, Math.round((totalDays / 280) * 1000) / 10));

  return {
    weeks,
    days,
    totalDays,
    daysUntilEdd,
    progressPercent,
    trimester,
    weekGuide: getGestationWeekGuide(guideWeek),
  };
}
