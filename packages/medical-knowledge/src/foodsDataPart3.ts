import type { FoodSafetyItem } from '@mombench/shared-contract';

/**
 * Evidence-Based Chinese Pregnancy Food Traffic-Light Dataset — Part 3 (82 v1.4 expansion items)
 * Expands total offline dictionary to 364 high-frequency foods, snacks, drinks, and herbs.
 */
export const FOOD_ITEMS_PART3: FoodSafetyItem[] = [
  {
    "id": "grain-sourdough-bagel",
    "canonicalName": "碱水贝果 / 欧包 / 恰巴塔（少油无糖硬欧）",
    "aliases": [
      "贝果",
      "碱水面包",
      "欧包",
      "恰巴塔",
      "法棍"
    ],
    "aliasesPinyin": "碱水贝果 / 欧包 / 恰巴塔（少油无糖硬欧） 贝果 碱水面包 欧包 恰巴塔 法棍 jianshuibeiguo jsbg beiguo bg oubao ob qiabata qbt fagun fg bagel sourdough",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 62,
    "mercuryRisk": "low",
    "keyNutrients": [
      "复合碳水",
      "低饱和脂肪",
      "植物蛋白"
    ],
    "oneLineVerdict": "🟢 少油少糖的烘焙主食，比高糖黄油面包更稳血糖，配煎熟鸡蛋和蔬菜超赞！",
    "safeConditionMd": "优先选**全麦碱水贝果或原味恰巴塔**，避开厚重奶油奶酪夹心或高糖麻薯流心款；每次半个至 1 个搭配优质蛋白同吃可压平餐后血糖。",
    "medicalRationaleMd": "硬欧包与碱水面包几乎不添加反式脂肪与人造黄油，咀嚼感强、饱腹持久，非常适合孕早中期当早餐或加餐。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG"
  },
  {
    "id": "grain-soba-udon",
    "canonicalName": "乌冬面 / 日式荞麦汤面（全熟热汤版）",
    "aliases": [
      "乌冬面",
      "日式拉面",
      "荞麦汤面",
      "寿喜乌冬"
    ],
    "aliasesPinyin": "乌冬面 / 日式荞麦汤面（全熟热汤版） 乌冬面 日式拉面 荞麦汤面 寿喜乌冬 wudongmian wdm rishilamian rslm qiaomaitangmian qmtm udon soba",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 58,
    "mercuryRisk": "low",
    "keyNutrients": [
      "易消化碳水",
      "B族维生素",
      "温和养胃"
    ],
    "oneLineVerdict": "🟢 爽滑好消化，孕早期反胃吃不下油腻菜时来一碗热乎清汤乌冬非常舒服！",
    "safeConditionMd": "点单务必嘱咐**不要温泉溏心蛋、不要生鱼片/半熟肥牛**，且少喝高盐拉面浓汤；GDM 控糖期优先选高比例荞麦面并加一份青菜和瘦肉。",
    "medicalRationaleMd": "热煮面条经高温沸水彻底杀菌，清淡温和不激惹胃酸；注意外食豚骨拉面汤底钠含量极高，吃面少喝汤防孕期水肿。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / NHS"
  },
  {
    "id": "grain-rice-noodle-mixian",
    "canonicalName": "过桥米线 / 桂林米粉（滚烫现煮全熟清汤版）",
    "aliases": [
      "过桥米线",
      "米线",
      "桂林米粉",
      "土豆粉",
      "云南米线"
    ],
    "aliasesPinyin": "过桥米线 / 桂林米粉（滚烫现煮全熟清汤版） 过桥米线 米线 桂林米粉 土豆粉 云南米线 guoqiaomixian gqmx mixian mx guilinmifen glmf tudoufen tdf",
    "category": "主食杂粮",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 76,
    "mercuryRisk": "low",
    "keyNutrients": [
      "碳水化合物",
      "热汤暖胃"
    ],
    "oneLineVerdict": "🟡 传统「滚油生烫」过桥米线极易肉片鱼片烫不熟！必须请后厨大火煮透全熟，并控量防升糖。",
    "safeConditionMd": "1. 吃过桥米线**不要端上桌靠余温自己涮生肉片/鹌鹑蛋**，务必请后厨直接明火滚煮至 100% 熟透！\n2. 纯大米粉升糖偏快（GI 偏高），糖妈妈建议减半米线、多加青菜、豆腐皮和熟鸡丝。",
    "medicalRationaleMd": "传统过桥米线靠热汤余温烫生肉/生蛋难以保证中心温度 ≥75°C 杀灭弓形虫与沙门氏菌；全熟现煮则安全放心。",
    "authorityRefs": "FDA Food Safety / 中国居民膳食指南(2022)"
  },
  {
    "id": "grain-pasta-durum",
    "canonicalName": "意大利面（硬粒杜兰小麦 · 番茄牛肉全熟版）",
    "aliases": [
      "意面",
      "意大利面",
      "通心粉",
      "螺旋转意面",
      "番茄肉酱意面"
    ],
    "aliasesPinyin": "意大利面（硬粒杜兰小麦 · 番茄牛肉全熟版） 意面 意大利面 通心粉 螺旋转意面 番茄肉酱意面 yidalimian ydlm yimian ym tongxinfen txf pasta spaghetti",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 49,
    "mercuryRisk": "low",
    "keyNutrients": [
      "低GI慢释放碳水",
      "植物蛋白",
      "膳食纤维"
    ],
    "oneLineVerdict": "🟢 惊艳控糖神器！硬粒杜兰小麦意面 GI 仅约 49，比白米饭慢升糖得多，糖妈妈也能安心吃！",
    "safeConditionMd": "煮至筋道弹牙（Al Dente，切勿煮得过烂升 GI），配**全熟番茄瘦牛肉酱**或虾仁西兰花；避开加生蛋黄拌制的传统培根蛋酱（Carbonara）和未加热生帕尔马火腿！",
    "medicalRationaleMd": "硬粒小麦蛋白质网络紧密包裹淀粉颗粒，消化吸收极平稳，是国际 GDM 控糖饮食高频推荐的西式低 GI 主食。",
    "authorityRefs": "International GI Database / ADA GDM Nutrition"
  },
  {
    "id": "grain-steamed-buns-baozi",
    "canonicalName": "鲜肉包子 / 素三鲜包 / 灌汤包 / 烧卖（热透全熟）",
    "aliases": [
      "包子",
      "鲜肉包",
      "素菜包",
      "小笼包",
      "烧卖",
      "花卷"
    ],
    "aliasesPinyin": "鲜肉包子 / 素三鲜包 / 灌汤包 / 烧卖（热透全熟） 包子 鲜肉包 素菜包 小笼包 烧卖 花卷 baozi bz xianroubao xrb xiaolongbao xlb shaomai sm huajuan hj",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 65,
    "mercuryRisk": "low",
    "keyNutrients": [
      "碳水化合物",
      "蛋白质",
      "B族维生素"
    ],
    "oneLineVerdict": "🟢 现蒸滚烫的包子烧卖营养均衡方便暖胃，避开肥肉过多汤油款，控糖期配牛奶或豆浆同吃！",
    "safeConditionMd": "优先选香菇青菜包、虾仁冬瓜包或瘦肉玉米包，买回家冷藏隔夜的包子必须重新上锅**沸水蒸透 ≥10 分钟**彻底杀灭李斯特菌。",
    "medicalRationaleMd": "发酵面食比死面更易消化、减少早孕胃胀；注意部分市售肉包肥肉比例高且偏咸，搭配水煮蛋和清烫时蔬更均衡。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版"
  },
  {
    "id": "grain-dumpling-potsticker",
    "canonicalName": "锅贴 / 水煎包 / 煎饺 / 韭菜盒子",
    "aliases": [
      "锅贴",
      "煎饺",
      "水煎包",
      "馅饼",
      "肉饼"
    ],
    "aliasesPinyin": "锅贴 / 水煎包 / 煎饺 / 韭菜盒子 锅贴 煎饺 水煎包 馅饼 肉饼 guotie gt jianjiao jj shuijianbao sjb xianbing xb",
    "category": "主食杂粮",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 72,
    "mercuryRisk": "low",
    "keyNutrients": [
      "碳水化合物",
      "动物蛋白"
    ],
    "oneLineVerdict": "🟡 必须煎至内馅 100% 熟透，因底部煎油偏多易触发早孕反酸烧心，偶尔解馋控量 3–5 个！",
    "safeConditionMd": "切勿吃半生不熟的厚馅生煎；配一碗清爽紫菜蛋花汤或拍黄瓜解腻，孕中晚期烧心或控糖妈妈优选水煮饺子/蒸饺替代煎饺。",
    "medicalRationaleMd": "油脂叠加精白面皮延长胃排空时间，孕早期易诱发反胃、孕中晚期易致血糖持续高位。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版"
  },
  {
    "id": "grain-roujiamo",
    "canonicalName": "肉夹馍 / 驴肉火烧（全熟纯瘦热吃版）",
    "aliases": [
      "肉夹馍",
      "腊汁肉夹馍",
      "驴肉火烧",
      "白吉馍"
    ],
    "aliasesPinyin": "肉夹馍 / 驴肉火烧（全熟纯瘦热吃版） 肉夹馍 腊汁肉夹馍 驴肉火烧 白吉馍 roujiamo rjm lvrouhuoshao lrhs baijimo bjm",
    "category": "主食杂粮",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 68,
    "mercuryRisk": "low",
    "keyNutrients": [
      "血红素铁",
      "蛋白质",
      "碳水"
    ],
    "oneLineVerdict": "🟡 选现卤滚烫的「纯瘦肉」肉夹馍解馋安全补铁，但卤汁偏咸且少蔬菜，务必搭配一份鲜蔬沙拉/水果！",
    "safeConditionMd": "嘱咐老板**全瘦肉、少浇咸卤汁、趁滚烫现吃**；切勿买冷柜里冷切凉夹肉夹馍（防李斯特菌），也少吃过多肥肉与重八角桂皮卤汤。",
    "medicalRationaleMd": "彻底炖烂的瘦猪/牛肉提供丰富血红素铁与优质蛋白，注意平衡钠摄入与膳食纤维。",
    "authorityRefs": "中国居民膳食指南(2022) / FDA Food Safety"
  },
  {
    "id": "grain-sweet-corn-cake",
    "canonicalName": "玉米面窝头 / 贴饼子 / 杂粮馒头",
    "aliases": [
      "窝头",
      "玉米窝头",
      "杂粮馒头",
      "高粱面馍",
      "玉米饼"
    ],
    "aliasesPinyin": "玉米面窝头 / 贴饼子 / 杂粮馒头 窝头 玉米窝头 杂粮馒头 高粱面馍 玉米饼 wotou wt yumiwotou ymwt zaliangmantou zlmt yumibing ymb",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 54,
    "mercuryRisk": "low",
    "keyNutrients": [
      "膳食纤维",
      "玉米黄素",
      "叶酸",
      "低GI碳水"
    ],
    "oneLineVerdict": "🟢 粗细搭配模范主食！比纯白馒头升糖慢、通便给力，孕中晚期控糖强推！",
    "safeConditionMd": "每次吃 1–2 个小窝头（约 60–80g）配豆腐炖鱼或瘦肉青菜；选购配料表无大量白砂糖、无添加甜味剂的原味杂粮款。",
    "medicalRationaleMd": "粗粮玉米粉富含不可溶性膳食纤维与类胡萝卜素，促进孕期肠蠕动、预防便秘和妊娠期血糖剧烈波动。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版"
  },
  {
    "id": "grain-mung-bean-vermicelli",
    "canonicalName": "红薯粉条 / 龙口绿豆粉丝 / 酸辣粉",
    "aliases": [
      "粉丝",
      "红薯粉",
      "粉条",
      "酸辣粉",
      "宽粉",
      "土豆粉条"
    ],
    "aliasesPinyin": "红薯粉条 / 龙口绿豆粉丝 / 酸辣粉 粉丝 红薯粉 粉条 酸辣粉 宽粉 土豆粉条 fensi fs hongshufen hsf fentiao ft suanlafen slf kuanfen kf",
    "category": "主食杂粮",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 35,
    "mercuryRisk": "low",
    "keyNutrients": [
      "抗性淀粉",
      "低GI碳水"
    ],
    "oneLineVerdict": "🟡 纯绿豆/红薯粉丝其实 GI 很低！但外卖酸辣粉普遍「超高钠 + 猛辣 + 缺蛋白」，偶尔解馋请 DIY 清淡版！",
    "safeConditionMd": "认准正规大牌「**无明矾（无硫酸铝钾）**」纯红薯/绿豆粉丝！家里自煮放微辣陈醋、一把菠菜、一个全熟荷包蛋和几颗牛肉丸，解馋又安心！",
    "medicalRationaleMd": "传统散装劣质粉条可能违规添加含铝明矾（过量铝不利胎儿神经发育），务必认准包装注明「无铝/零明矾」。",
    "authorityRefs": "国家食品安全标准 GB 2760 / 中国居民膳食指南(2022)"
  },
  {
    "id": "grain-chia-flax-oatmeal",
    "canonicalName": "隔夜燕麦杯 / 奇亚籽牛奶燕麦碗（自制巴氏奶防久置）",
    "aliases": [
      "隔夜燕麦",
      "奇亚籽燕麦",
      "燕麦碗",
      "冷泡燕麦"
    ],
    "aliasesPinyin": "隔夜燕麦杯 / 奇亚籽牛奶燕麦碗（自制巴氏奶防久置） 隔夜燕麦 奇亚籽燕麦 燕麦碗 冷泡燕麦 geyeyanmai gyym qiyaziyanmai qyzym yanmaiwan ymw overnight oats",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 46,
    "mercuryRisk": "low",
    "keyNutrients": [
      "β-葡聚糖",
      "Omega-3(ALA)",
      "钙",
      "膳食纤维"
    ],
    "oneLineVerdict": "🟢 营养满分的低 GI 控糖早餐！用巴氏纯牛奶/无糖酸奶密封冷藏 ≤12 小时现做现吃，吃前切忌用超市隔夜切盒水果！",
    "safeConditionMd": "1. 家庭洁净密封罐 4°C 冷藏泡一夜（≤12小时）即食安全；若孕早期胃寒怕凉，可微波炉叮 45 秒变温热燕麦粥！\n2. 水果（蓝莓/香蕉/猕猴桃）**早晨吃之前再现洗现切**放上去，远离超市冷柜预切果盒防李斯特菌。",
    "medicalRationaleMd": "燕麦 + 奇亚籽 + 巴氏奶一次性覆盖膳食纤维、植物 Omega-3、钙与优质蛋白，血糖曲线极稳。",
    "authorityRefs": "中国居民膳食指南(2022) / FDA Food Safety"
  },
  {
    "id": "grain-red-quinoa-sorghum",
    "canonicalName": "高粱米 / 燕麦米 / 麦仁（杂粮饭黄金搭档）",
    "aliases": [
      "高粱米",
      "燕麦米",
      "小麦仁",
      "杂粮米",
      "五谷杂粮"
    ],
    "aliasesPinyin": "高粱米 / 燕麦米 / 麦仁（杂粮饭黄金搭档） 高粱米 燕麦米 小麦仁 杂粮米 五谷杂粮 gaoliangmi glm yanmaimi ymm mairen mr zaliangmi zlm",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 48,
    "mercuryRisk": "low",
    "keyNutrients": [
      "全谷物膳食纤维",
      "B族维生素",
      "钾",
      "镁"
    ],
    "oneLineVerdict": "🟢 孕中晚期稳糖长胎不长肉的全谷物宝藏！与大米按 1:2 同焖香糯弹牙。",
    "safeConditionMd": "提前冷水浸泡 2 小时再与白米同煮，口感软弹不刮胃；孕早期严重胀气孕吐时可暂减小杂粮比例，等 12 周后逐步增加。",
    "medicalRationaleMd": "全谷物保留完整糊粉层与胚芽，每日占主食 1/3 以上可显著降低 GDM 发病率与孕期便秘。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG"
  },
  {
    "id": "grain-raw-cookie-dough",
    "canonicalName": "生面团 / 未烤熟曲奇面糊 / 生蛋蛋糕糊（Cookie Dough）",
    "aliases": [
      "生面团",
      "曲奇面糊",
      "生蛋糕糊",
      "未烤熟面糊",
      "生面粉"
    ],
    "aliasesPinyin": "生面团 / 未烤熟曲奇面糊 / 生蛋蛋糕糊（Cookie Dough） 生面团 曲奇面糊 生蛋糕糊 未烤熟面糊 生面粉 shengmiantuan smt quqimianhu qqmh shengmianfen smf raw dough cookie dough",
    "category": "主食杂粮",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "high",
    "giValue": 75,
    "mercuryRisk": "low",
    "keyNutrients": [
      "未熟淀粉风险"
    ],
    "oneLineVerdict": "🔴 烘焙爱好妈妈千万别舔勺尝生面糊！CDC 与 FDA 明确警告：生面粉含致病性大肠杆菌 + 生蛋含沙门氏菌！",
    "safeConditionMd": "1. 在家做曲奇、松饼、披萨或包饺子时，**绝不可品尝任何未烤熟/未煮熟的生面团或蛋液糊**！\n2. 揉完生面粉与敲完生鸡蛋后立即用流动肥皂水洗净双手，所有面点彻底烤熟煮透后再放心品尝。",
    "medicalRationaleMd": "许多人以为生面团只有生鸡蛋危险，其实**未经高温烘焙的生小麦面粉本身就是产志贺毒素大肠杆菌（STEC）和沙门氏菌的常见爆发源**！",
    "authorityRefs": "CDC Say No to Raw Dough / FDA Food Safety for Moms-to-Be"
  },
  {
    "id": "meat-beef-tendon-shank",
    "canonicalName": "清炖牛腱子 / 牛蹄筋（高蛋白低脂全熟热吃）",
    "aliases": [
      "牛腱子",
      "牛蹄筋",
      "酱牛腱",
      "牛筋",
      "高蛋白牛肉"
    ],
    "aliasesPinyin": "清炖牛腱子 / 牛蹄筋（高蛋白低脂全熟热吃） 牛腱子 牛蹄筋 酱牛腱 牛筋 高蛋白牛肉 niujianzi njz niutijin ntj jiangniujian jnj",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "血红素铁",
      "高纯度优质蛋白",
      "锌",
      "维生素B12"
    ],
    "oneLineVerdict": "🟢 孕期补铁又长胎不长肉的顶级低脂红肉！自己现炖热吃或彻底复热至滚烫安心常吃。",
    "safeConditionMd": "优先家里姜葱少盐清炖热吃；若买熟食店切好的**冷藏酱牛腱**，回家务必微波高火/上锅蒸至**中心滚烫冒热气（≥75°C）**再吃，绝不冷切直接入口！",
    "medicalRationaleMd": "牛腱子脂肪含量低至 ~3%，同时血红素铁吸收率高达 20%–30%，孕中晚期每周吃 2–3 次有效预防缺铁性贫血。",
    "authorityRefs": "中国居民膳食指南(2022) / FDA Listeria Guidance"
  },
  {
    "id": "meat-pork-tenderloin-soup",
    "canonicalName": "福建肉燕 / 瘦肉丸汤 / 滑肉汤（彻底煮透）",
    "aliases": [
      "肉燕",
      "瘦肉丸",
      "滑肉汤",
      "福鼎肉片",
      "瘦肉羹"
    ],
    "aliasesPinyin": "福建肉燕 / 瘦肉丸汤 / 滑肉汤（彻底煮透） 肉燕 瘦肉丸 滑肉汤 福鼎肉片 瘦肉羹 rouyan ry shourouwan srw huaroutang hrt fudingroupian fdrp",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 30,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质动物蛋白",
      "维生素B1",
      "血红素铁"
    ],
    "oneLineVerdict": "🟢 滑嫩爽口不油腻，加点紫菜青菜与几滴米醋，孕早期反胃期超开胃的温热汤食！",
    "safeConditionMd": "务必大火煮至全部浮起后再续煮 2–3 分钟确保肉馅中心完全变白无粉红血丝；外食少放味精盐，尽量少喝过咸汤底。",
    "medicalRationaleMd": "猪里脊瘦肉富含维生素 B1（缓解疲劳与反胃）和易吸收蛋白，切碎捶打成肉丸/肉燕极大降低咀嚼腻感。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版"
  },
  {
    "id": "meat-salted-duck-egg",
    "canonicalName": "咸鸭蛋 / 咸蛋黄（高钠定量 · 防真空变质）",
    "aliases": [
      "咸鸭蛋",
      "咸蛋黄",
      "流油咸蛋",
      "蛋黄酥蛋黄"
    ],
    "aliasesPinyin": "咸鸭蛋 / 咸蛋黄（高钠定量 · 防真空变质） 咸鸭蛋 咸蛋黄 流油咸蛋 蛋黄酥蛋黄 xianyadan xyd xiandanhuang xdh",
    "category": "肉禽蛋",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "蛋白质",
      "磷脂",
      "高钠提醒"
    ],
    "oneLineVerdict": "🟡 彻底煮熟的咸鸭蛋偶尔吃半颗解馋安全，但**单颗钠含量高达 ~1000–1500mg**，水肿和高血压孕妈务必浅尝辄止！",
    "safeConditionMd": "1. 每次最多吃 **半颗**（配白粥或清淡蔬菜平衡盐分），合并妊娠高血压、蛋白尿或严重下肢水肿者建议忌口。\n2. 认准正规灭菌包装，发现真空漏气、发臭、异味立刻整颗丢弃（防厌氧肉毒梭菌！）",
    "medicalRationaleMd": "咸蛋虽含胆碱与蛋白，但高盐负荷易加重孕中晚期水钠潴留与血压升高，不可当日常补蛋白鸡蛋吃。",
    "authorityRefs": "中国居民膳食指南(2022) / FDA Food Enforcement"
  },
  {
    "id": "meat-century-egg-pidan",
    "canonicalName": "皮蛋 / 松花蛋（无铅工艺偶吃 · 并非铅毒谣言但仍偏碱高钠）",
    "aliases": [
      "皮蛋",
      "松花蛋",
      "变蛋",
      "皮蛋瘦肉粥"
    ],
    "aliasesPinyin": "皮蛋 / 松花蛋（无铅工艺偶吃 · 并非铅毒谣言但仍偏碱高钠） 皮蛋 松花蛋 变蛋 皮蛋瘦肉粥 pidan pd songhuadan shd pidanshourouzhou pdsrz",
    "category": "肉禽蛋",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "蛋白质",
      "偏高钠提醒"
    ],
    "oneLineVerdict": "🟡 现代国标正规「无铅工艺」皮蛋铅含量极低（并非剧毒），但高钠偏碱且凉拌易染菌，**加热煮进皮蛋瘦肉粥里偶尔解馋少量吃安全**！",
    "safeConditionMd": "1. 认准正规超市包装标明「**无铅工艺**」的产品，严禁买路边散装土法腌制皮蛋！\n2. 优先热煮（如煮透的皮蛋瘦肉粥）替代直接凉拌生皮蛋，每月偶吃 1–2 次、每次半颗解馋足矣。",
    "medicalRationaleMd": "国标 GB 2749 已严格限制皮蛋铅残留 ≤0.5mg/kg（用硫酸铜/锌替代氧化铅），但加工过程中 B 族维生素流失且含钠高，不宜常吃。",
    "authorityRefs": "国家食品安全标准 GB 2749 / 中国营养学会科普"
  },
  {
    "id": "meat-tea-egg-braised-egg",
    "canonicalName": "茶叶蛋 / 乡巴佬卤蛋 / 虎皮鸡蛋（现煮全熟热吃）",
    "aliases": [
      "茶叶蛋",
      "卤蛋",
      "五香蛋",
      "乡巴佬鸡蛋"
    ],
    "aliasesPinyin": "茶叶蛋 / 乡巴佬卤蛋 / 虎皮鸡蛋（现煮全熟热吃） 茶叶蛋 卤蛋 五香蛋 乡巴佬鸡蛋 chayedan cyd ludan ld wuxiangdan wxd",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "胆碱",
      "铁"
    ],
    "oneLineVerdict": "🟢 彻底煮熟滚热的茶叶蛋/卤蛋完全安全（茶叶渗透极微，咖啡因几乎可忽略！），出差产检饿了随时垫肚子很方便。",
    "safeConditionMd": "避开便利店反复熬煮过久发黑发咸的陈年老茶叶蛋，优先选刚煮好、蛋黄完全凝固不流心、口味清淡的；日常在家还是白水煮蛋营养最纯！",
    "medicalRationaleMd": "茶叶渗入蛋白中的茶多酚与咖啡因量微乎其微，不会造成咖啡因超标；重点在于确认全熟及控制盐分。",
    "authorityRefs": "中国居民膳食指南(2022) / 食品安全科普"
  },
  {
    "id": "meat-beef-jerky-pork-floss",
    "canonicalName": "牛肉干 / 猪肉脯 / 儿童无添加肉松",
    "aliases": [
      "牛肉干",
      "风干牛肉",
      "猪肉脯",
      "肉松",
      "猪肉松"
    ],
    "aliasesPinyin": "牛肉干 / 猪肉脯 / 儿童无添加肉松 牛肉干 风干牛肉 猪肉脯 肉松 猪肉松 niurougan nrg zhuroupu zrp rousong rs",
    "category": "肉禽蛋",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "浓缩蛋白",
      "铁",
      "高钠亚硝酸盐提醒"
    ],
    "oneLineVerdict": "🟡 正规大厂彻底烤干灭菌的牛肉干/无添加肉松少量解馋安全，但普遍高盐高糖且部分含亚硝酸盐，**严禁吃自制风干半生牛肉干**！",
    "safeConditionMd": "1. 选购配料干净、无亚硝酸钠、低钠（优选婴幼儿标准肉松）的密封小包，每次 15–20g 解馋。\n2. 牧区/手工生晒未高温烘透的风干生牛肉干存在弓形虫与李斯特菌高风险，孕期严禁！",
    "medicalRationaleMd": "高温商业烘烤肉干可杀灭寄生虫，但属于高钠加工肉类，控钠防肿需控制份量。",
    "authorityRefs": "FDA Food Safety / 中国居民膳食指南(2022)"
  },
  {
    "id": "meat-hot-dog-unheated",
    "canonicalName": "未彻底加热热狗肠 / 火山石烤肠 / 便利店关东煮肉肠",
    "aliases": [
      "热狗",
      "烤肠",
      "淀粉肠",
      "火腿热狗",
      "关东煮肉肠"
    ],
    "aliasesPinyin": "未彻底加热热狗肠 / 火山石烤肠 / 便利店关东煮肉肠 热狗 烤肠 淀粉肠 火腿热狗 关东煮肉肠 regou rg kaochang kc dianfenchang dfc",
    "category": "肉禽蛋",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "medium",
    "giValue": 60,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高钠加工肉提醒"
    ],
    "oneLineVerdict": "🔴 美国 CDC 与 FDA 明确把「未蒸煮至滚烫冒烟的热狗香肠」列为孕期李斯特菌高危食品！想解馋必须家里彻底煮沸 ≥75°C！",
    "safeConditionMd": "1. 便利店保温箱温温吞吞摆了几小时的烤肠切忌直接吃！\n2. 如实在馋纯肉肠，回家拆袋上锅水煮滚沸或煎烤至**中心烫嘴冒蒸汽（≥75°C）**，每周不超过 1 根且配高维 C 蔬果！",
    "medicalRationaleMd": "冷链熟肉肠加工后切片包装环节极易沾染耐冷李斯特菌，FDA 明确警告孕妇绝不吃未重新加热至冒热气的热狗与冷切肠。",
    "authorityRefs": "FDA Listeria Prevention for Pregnant Women / CDC"
  },
  {
    "id": "meat-cured-ham-prosciutto",
    "canonicalName": "西班牙生火腿 / 帕尔马火腿 / 金华火腿生切（未高温烹煮）",
    "aliases": [
      "西班牙火腿",
      "帕尔马火腿",
      "伊比利亚火腿",
      "生火腿",
      "火腿蜜瓜"
    ],
    "aliasesPinyin": "西班牙生火腿 / 帕尔马火腿 / 金华火腿生切（未高温烹煮） 西班牙火腿 帕尔马火腿 伊比利亚火腿 生火腿 火腿蜜瓜 xibanyahuotui xbyht paermahuotui pemht shenghuotui sht prosciutto jamon",
    "category": "肉禽蛋",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "腌制生肉高危"
    ],
    "oneLineVerdict": "🔴 属于未经高温烹煮的「干腌生猪肉」！孕期严禁直接冷吃（如火腿蜜瓜拼盘），极高弓形虫与李斯特菌风险！",
    "safeConditionMd": "唯一安全吃法：切丁放进披萨烤箱高温烘烤至焦脆冒泡，或像金华火腿那样放进冬瓜老鸭汤里**沸水久炖 ≥30 分钟**彻底熟透！",
    "medicalRationaleMd": "盐渍风干工艺无法可靠杀灭猪肉中的刚地弓形虫包囊及李斯特菌，欧美所有产科指南（ACOG/NHS/FDA）均明令孕期禁生食帕尔马/萨拉米火腿！",
    "authorityRefs": "NHS / ACOG / FDA Food Safety for Moms-to-Be"
  },
  {
    "id": "meat-goose-braised",
    "canonicalName": "潮汕卤鹅 / 广式烧鹅（热吃去皮版）",
    "aliases": [
      "卤鹅",
      "烧鹅",
      "鹅肉",
      "狮头鹅"
    ],
    "aliasesPinyin": "潮汕卤鹅 / 广式烧鹅（热吃去皮版） 卤鹅 烧鹅 鹅肉 狮头鹅 lue le shaoe se erou er",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "不饱和脂肪酸",
      "铁"
    ],
    "oneLineVerdict": "🟢 鹅肉完全无“发物害胎”一说！彻底卤熟热透、去掉厚油脂鹅皮并少蘸过咸卤汁，安心吃！",
    "safeConditionMd": "1. 熟食店冷斩卤鹅外带回家后，务必**上锅蒸热或微波高火彻底复热滚烫**再吃（防案板刀具李斯特菌交叉污染）！\n2. 鹅皮脂肪高，去皮吃瘦鹅肉既补铁又清爽不腻。",
    "medicalRationaleMd": "民间“吃鹅肉发物/长鹅口疮”纯属无稽之谈，鹅肉是营养优异的优质禽肉，唯需做好彻底热透食安防护。",
    "authorityRefs": "中国居民膳食指南(2022) / FDA Food Safety"
  },
  {
    "id": "meat-bone-marrow-broth",
    "canonicalName": "浓白大骨汤 / 猪蹄浓汤 / 瓦罐老火汤（辟谣：喝汤不补钙！）",
    "aliases": [
      "骨头汤",
      "大骨汤",
      "猪骨汤",
      "老火靓汤",
      "浓白鱼汤"
    ],
    "aliasesPinyin": "浓白大骨汤 / 猪蹄浓汤 / 瓦罐老火汤（辟谣：喝汤不补钙！） 骨头汤 大骨汤 猪骨汤 老火靓汤 浓白鱼汤 gutoutang gtt dagutang dgt laohuotang lht",
    "category": "肉禽蛋",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [
      "脂肪乳化",
      "少量游离氨基酸",
      "极低钙提醒"
    ],
    "oneLineVerdict": "🟡 科学辟谣！浓白大骨汤的白色 99% 是**乳化油脂而非钙**（1 碗骨汤含钙不到 1/20 杯牛奶），撇净浮油、连汤带肉吃才不长胖不堵奶！",
    "safeConditionMd": "1. 孕期补钙请认准**纯牛奶、无糖酸奶、卤水豆腐、绿叶菜和钙片**！\n2. 炖肉汤想喝鲜味，炖好后放凉撇掉表面那层厚厚白油、**重点吃汤里的瘦肉和蔬菜**，只喝小半碗清汤最舒服！",
    "medicalRationaleMd": "实验测定每 100ml 骨头汤仅含钙约 2–4mg（而纯牛奶高达 104–120mg），过量喝油腻老火汤反而是孕期体重狂飙、高血脂及产后堵奶头号元凶。",
    "authorityRefs": "中国营养学会科学辟谣 / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-silver-pomfret-turbot",
    "canonicalName": "多宝鱼（大菱鲆）/ 石斑鱼 / 东星斑（全熟清蒸）",
    "aliases": [
      "多宝鱼",
      "石斑鱼",
      "东星斑",
      "老虎斑",
      "清蒸海鱼"
    ],
    "aliasesPinyin": "多宝鱼（大菱鲆）/ 石斑鱼 / 东星斑（全熟清蒸） 多宝鱼 石斑鱼 东星斑 老虎斑 清蒸海鱼 duobaoyu dby shibanyu sby dongxingban dxb",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质鱼肉蛋白",
      "DHA",
      "少刺易食"
    ],
    "oneLineVerdict": "🟢 肉质洁白蒜瓣状、几乎无乱刺且属低汞海鱼，清蒸彻底熟透全孕期超级友好！",
    "safeConditionMd": "选购鲜活检疫合格渠道，姜葱清蒸至鱼眼泛白鼓出、最厚鱼背用筷子一戳即透无粉红血丝，每周吃海鱼 2–3 次（合计 200–350g）完美补 DHA！",
    "medicalRationaleMd": "低汞白肉海鱼提供高生物价蛋白与不饱和脂肪酸，且清蒸零油烟非常适合孕早期。",
    "authorityRefs": "FDA/EPA Fish Advice / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-tilapia-catfish",
    "canonicalName": "罗非鱼 / 黄辣丁（昂刺鱼/黄颡鱼 · 全熟）",
    "aliases": [
      "罗非鱼",
      "黄辣丁",
      "昂刺鱼",
      "黄颡鱼",
      "嘎鱼"
    ],
    "aliasesPinyin": "罗非鱼 / 黄辣丁（昂刺鱼/黄颡鱼 · 全熟） 罗非鱼 黄辣丁 昂刺鱼 黄颡鱼 嘎鱼 luofeiyu lfy huangladin hld angciyu acy huangsangyu hsy tilapia",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "低甲基汞",
      "磷与硒"
    ],
    "oneLineVerdict": "🟢 FDA 列为「最佳低汞鱼类（Best Choices）」之一！肉嫩少细刺，烧汤清蒸彻底煮熟安心吃。",
    "safeConditionMd": "务必处理干净内脏与黑膜，彻底炖煮至中心全熟（防范淡水鱼肝吸虫），每周与其他低汞深海鱼轮换吃更均衡！",
    "medicalRationaleMd": "FDA/EPA 官方海鲜汞含量分级中，罗非鱼与鲶鱼/淡水小鱼均属于极低汞安全组别。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish"
  },
  {
    "id": "sea-arctic-sweet-shrimp",
    "canonicalName": "北极甜虾（严禁解冻直接生吃！必须彻底煮熟！）",
    "aliases": [
      "北极甜虾",
      "甜虾",
      "解冻即食甜虾",
      "刺身甜虾"
    ],
    "aliasesPinyin": "北极甜虾（严禁解冻直接生吃！必须彻底煮熟！） 北极甜虾 甜虾 解冻即食甜虾 刺身甜虾 beijitianxia bjtx tianxia tx",
    "category": "水产海鲜",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高蛋白",
      "虾青素",
      "钙"
    ],
    "oneLineVerdict": "🟡 虽出厂前多经过船上预煮熟冻，但反复冷链分装解冻极易二次沾染**李斯特菌**！孕妇切勿解冻直接冷吃，下沸水复煮 2 分钟滚烫吃即变绿灯！",
    "safeConditionMd": "买回家的冷冻北极甜虾，放进煮面汤、滚烫火锅或姜葱沸水里**重新煮沸 2–3 分钟热透**，剥壳吃虾肉安全又鲜甜！",
    "medicalRationaleMd": "即食熟冻海鲜在冷链储运和分装环节是李斯特菌重点监控对象，孕期二次彻底加热是铁律。",
    "authorityRefs": "FDA Food Safety / CDC Listeria Prevention"
  },
  {
    "id": "sea-conch-whelk-razor-clam",
    "canonicalName": "蛏子 / 象拔蚌 / 海螺 / 香螺（必须彻底煮熟去内脏）",
    "aliases": [
      "蛏子",
      "海螺",
      "香螺",
      "象拔蚌",
      "花螺",
      "白灼花螺"
    ],
    "aliasesPinyin": "蛏子 / 象拔蚌 / 海螺 / 香螺（必须彻底煮熟去内脏） 蛏子 海螺 香螺 象拔蚌 花螺 白灼花螺 chengzi cz hailuo hl xiangluo xl xiangbabang xbb hualuo hl",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "锌",
      "铁",
      "低汞"
    ],
    "oneLineVerdict": "🟢 鲜活贝螺彻底沸水煮透、挑净尾部消化腺（苦胆沙袋）即可安心享用，**严禁象拔蚌刺身和半生醉花螺**！",
    "safeConditionMd": "1. 只买鲜活会动、吐净泥沙的，死螺死贝一律丢弃。\n2. 沸水大火煮透（海螺至少煮沸 ≥8–10 分钟至螺旋最深处熟透！），去掉尾部黑绿色内脏团只吃紧实螺肉。",
    "medicalRationaleMd": "贝类属低汞高锌铁水产，唯需通过充分高温彻底杀灭副溶血性弧菌、诺如病毒及寄生虫。",
    "authorityRefs": "FDA/EPA Fish Advice / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-dried-scallop-shrimp",
    "canonicalName": "干贝（瑶柱）/ 淡干无盐虾皮（天然提鲜补钙）",
    "aliases": [
      "干贝",
      "瑶柱",
      "虾皮",
      "淡干虾皮",
      "无盐虾皮"
    ],
    "aliasesPinyin": "干贝（瑶柱）/ 淡干无盐虾皮（天然提鲜补钙） 干贝 瑶柱 虾皮 淡干虾皮 无盐虾皮 ganbei gb yaozhu yz xiapi xp",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "钙(虾皮)",
      "锌",
      "天然鲜味"
    ],
    "oneLineVerdict": "🟢 煮粥炖汤撒几粒干贝或无盐淡干虾皮，天然鲜掉眉毛还能代替鸡精减盐！",
    "safeConditionMd": "1. 买虾皮务必选「**淡干无盐/低钠款**」（普通咸虾皮钠极高且只吃几克其实补钙有限，别指望单靠虾皮代替喝牛奶！）。\n2. 干贝泡发后彻底炖熟再吃，海鲜痛风/高尿酸妈妈适量控制。",
    "medicalRationaleMd": "优质水产干货经充分烹煮安全提鲜，合理利用天然鲜味有助孕期减少食盐用量。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版"
  },
  {
    "id": "sea-fish-roe-caviar",
    "canonicalName": "鱼子酱 / 生鱼籽 / 飞鱼籽 / 蟹籽 / 明太子（冷食生鱼卵）",
    "aliases": [
      "鱼子酱",
      "鱼籽",
      "蟹籽",
      "飞鱼籽",
      "三文鱼籽",
      "明太子"
    ],
    "aliasesPinyin": "鱼子酱 / 生鱼籽 / 飞鱼籽 / 蟹籽 / 明太子（冷食生鱼卵） 鱼子酱 鱼籽 蟹籽 飞鱼籽 三文鱼籽 明太子 yuzijiang yzj yuzi yz xiezi xz feiyuzi fyz mingtaizi mtz caviar",
    "category": "水产海鲜",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "未灭菌生鱼卵风险"
    ],
    "oneLineVerdict": "🔴 未经巴氏灭菌的生鱼子酱、寿司顶部冷飞鱼籽/三文鱼籽与生明太子均存在**李斯特菌与肉毒梭菌**高风险，孕期严禁冷吃！",
    "safeConditionMd": "唯一安全吃法：彻底高温烤透或炒熟（如全熟明太子焗烤土豆、炒饭里滚烫炒熟的鱼籽）；日料店冷盖在寿司上的鱼籽请直接避开！",
    "medicalRationaleMd": "冷链即食鱼卵（鱼子酱/鱼籽）属于 FDA 重点监测的李斯特菌与真空肉毒梭菌风险水产类别。",
    "authorityRefs": "FDA Food Safety for Moms-to-Be / NHS"
  },
  {
    "id": "sea-surimi-crab-stick",
    "canonicalName": "蟹柳棒 / 鱼豆腐 / 鱼丸 / 关东煮丸子（须沸水煮透、控钠）",
    "aliases": [
      "蟹柳",
      "蟹肉棒",
      "鱼豆腐",
      "鱼丸",
      "仿蟹肉",
      "关东煮"
    ],
    "aliasesPinyin": "蟹柳棒 / 鱼豆腐 / 鱼丸 / 关东煮丸子（须沸水煮透、控钠） 蟹柳 蟹肉棒 鱼豆腐 鱼丸 仿蟹肉 关东煮 xieliu xl xieroubang xrb yudoufu ydf yuwan yw guandongzhu gdz surimi",
    "category": "水产海鲜",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 55,
    "mercuryRisk": "low",
    "keyNutrients": [
      "鱼糜蛋白",
      "高钠淀粉提醒"
    ],
    "oneLineVerdict": "🟡 严禁直接开袋冷吃即食蟹柳棒（冷链熟鱼糜曾多次因肉毒梭菌与李斯特菌被 FDA 召回）！务必放进滚沸汤锅彻底煮透且少吃控钠！",
    "safeConditionMd": "1. 吃寿司或沙拉里的**冷蟹肉棒**请绕道！放进番茄火锅或热汤面里大火滚煮 ≥3 分钟烫透才安全。\n2. 多数市售蟹柳/鱼丸钠与磷酸盐较高，营养远不如新鲜鱼虾，偶尔解馋吃 2–3 颗即可。",
    "medicalRationaleMd": "冷藏真空仿蟹肉糜在冷链失温时有肉毒梭菌与李斯特菌风险，且属高钠超加工食品。",
    "authorityRefs": "FDA Food Enforcement / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-trout-char-cooked",
    "canonicalName": "虹鳟鱼（淡水三文鱼 · 严禁生吃！全熟煎烤安全）",
    "aliases": [
      "虹鳟鱼",
      "淡水三文鱼",
      "鳟鱼"
    ],
    "aliasesPinyin": "虹鳟鱼（淡水三文鱼 · 严禁生吃！全熟煎烤安全） 虹鳟鱼 淡水三文鱼 鳟鱼 hongzunyu hzy danshuisanwenyu dsswy trout",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "DHA",
      "优质蛋白",
      "低汞"
    ],
    "oneLineVerdict": "🟢 彻底煎熟或清蒸至中心全熟的虹鳟鱼低汞高 DHA 非常安全；但**绝对严禁生吃刺身**（淡水鱼寄生虫风险极高）！",
    "safeConditionMd": "烹饪至鱼肉全部呈不透明粉白蒜瓣状、中心 ≥63–75°C 完全熟透；去骨挑刺放心食用。",
    "medicalRationaleMd": "FDA/EPA 将淡水养殖鳟鱼列为 Best Choices 低汞鱼，但淡水鱼类严禁生食防肝吸虫与绦虫。",
    "authorityRefs": "FDA/EPA Fish Advice / CDC Parasites"
  },
  {
    "id": "sea-sea-urchin-raw",
    "canonicalName": "海胆刺身 / 生海胆盖饭",
    "aliases": [
      "海胆",
      "生海胆",
      "海胆刺身",
      "海胆寿司"
    ],
    "aliasesPinyin": "海胆刺身 / 生海胆盖饭 海胆 生海胆 海胆刺身 海胆寿司 haidan hd shenghaidan shd haidancishi hdcs uni",
    "category": "水产海鲜",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "生食海产高危"
    ],
    "oneLineVerdict": "🔴 生海胆属于未经高温杀菌的生食海洋动物生殖腺，存在副溶血性弧菌、李斯特菌与重金属富集风险，孕期严禁生食！",
    "safeConditionMd": "若实在想尝鲜，仅限彻底高温蒸熟（如**全熟海胆蒸蛋**）后浅尝一小勺；日料刺身盖饭留到生完宝宝再去大快朵颐！",
    "medicalRationaleMd": "ACOG 与 FDA 明确提示孕期禁食所有生海鲜与生贝类。",
    "authorityRefs": "FDA Food Safety for Moms-to-Be / ACOG"
  },
  {
    "id": "sea-dried-anchovy-whitebait",
    "canonicalName": "银鱼 / 凤尾鱼 / 淡干小银鱼（银鱼蒸蛋补钙王牌！）",
    "aliases": [
      "银鱼",
      "太湖银鱼",
      "银鱼干",
      "小银鱼",
      "银鱼蒸蛋"
    ],
    "aliasesPinyin": "银鱼 / 凤尾鱼 / 淡干小银鱼（银鱼蒸蛋补钙王牌！） 银鱼 太湖银鱼 银鱼干 小银鱼 银鱼蒸蛋 yinyu yy taihuyinyu thyy yinyuzhengdan yyzd",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "极高钙质",
      "极低汞",
      "优质蛋白",
      "DHA"
    ],
    "oneLineVerdict": "🟢 连骨带肉一起吃的食物链底层迷你鱼！几乎零汞富集、高钙高蛋白，做「银鱼全熟蒸蛋」绝配孕中晚期！",
    "safeConditionMd": "流水冲洗净，配鸡蛋液彻底大火蒸熟至蛋羹中心完全凝固无生液，既补钙又补胆碱和 DHA！",
    "medicalRationaleMd": "小型短生命周期鱼类处于海洋/淡水食物链最底端，甲基汞含量接近于零，是 FDA 强推的孕期极低汞高钙水产。",
    "authorityRefs": "FDA/EPA Fish Advice / 中国居民膳食指南(2022)"
  },
  {
    "id": "veg-enoki-mushroom-dedicated",
    "canonicalName": "金针菇（⚠️ 必须彻底沸水煮透 ≥3 分钟！严禁半生凉拌！）",
    "aliases": [
      "金针菇",
      "凉拌金针菇",
      "涮金针菇",
      "Enoki"
    ],
    "aliasesPinyin": "金针菇（⚠️ 必须彻底沸水煮透 ≥3 分钟！严禁半生凉拌！） 金针菇 凉拌金针菇 涮金针菇 Enoki jinzhengu jzg liangbanjinzhengu lbjzg enoki",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "膳食纤维",
      "赖氨酸",
      "钾"
    ],
    "oneLineVerdict": "🟡 彻底沸水久煮熟透安全好吃，但**严禁生吃、凉拌半熟或火锅烫十几秒就捞**！生鲜金针菇是 FDA 近年单增李斯特菌 I 级召回的著名重灾区！",
    "safeConditionMd": "1. 切掉根部流水仔细洗净，无论吃火锅、麻辣烫还是蒜蓉烤金针菇，都务必**沸水滚煮/高温烤透 ≥3–5 分钟**至完全软熟！\n2. 切过生金针菇的砧板菜刀立刻用洗洁精热水洗净，绝不与即食水果共用！",
    "medicalRationaleMd": "美国 CDC 与 FDA 在 2020–2026 年间连续多次查获进口鲜金针菇携带高致病性单核细胞增生李斯特菌（含孕妇流产与重症爆发案例），唯有充分高温熟制可 100% 灭活！",
    "authorityRefs": "FDA Enoki Mushroom Listeria Advisories / CDC"
  },
  {
    "id": "veg-matsutake-morel-porcini",
    "canonicalName": "人工培植珍稀菌（杏鲍菇 / 茶树菇 / 羊肚菌 / 姬松茸 / 松茸 · 全熟）",
    "aliases": [
      "杏鲍菇",
      "茶树菇",
      "羊肚菌",
      "松茸",
      "姬松茸",
      "蟹味菇",
      "鹿茸菇"
    ],
    "aliasesPinyin": "人工培植珍稀菌（杏鲍菇 / 茶树菇 / 羊肚菌 / 姬松茸 / 松茸 · 全熟） 杏鲍菇 茶树菇 羊肚菌 松茸 姬松茸 蟹味菇 鹿茸菇 xingbaogu xbg chashugu csg yangdujun ydj songrong sr jisongrong jsr",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "菌菇多糖",
      "维生素D前体",
      "钾与膳食纤维"
    ],
    "oneLineVerdict": "🟢 正规商超人工培植食用菌彻底炖煮熟透鲜美极了，高纤维零脂肪，全孕期放心吃！",
    "safeConditionMd": "1. 干菌菇用清水短时泡发（≤1–2 小时，切勿室温隔夜久泡防变质）后沸水彻底炖熟 ≥15 分钟。\n2. 切勿生吃松茸刺身！务必远离来源不明的野生杂菌（防误食毒蘑菇肝肾衰竭）。",
    "medicalRationaleMd": "人工规范栽培菌菇富含膳食纤维、钾与 B 族维生素，充分高温烹调安全营养。",
    "authorityRefs": "中国居民膳食指南(2022) / 食品安全风险评估中心"
  },
  {
    "id": "veg-chinese-yam-burdock",
    "canonicalName": "莴笋（莴苣）/ 佛手瓜 / 鲜牛蒡（熟吃）",
    "aliases": [
      "莴笋",
      "莴苣",
      "青笋",
      "佛手瓜",
      "牛蒡"
    ],
    "aliasesPinyin": "莴笋（莴苣）/ 佛手瓜 / 鲜牛蒡（熟吃） 莴笋 莴苣 青笋 佛手瓜 牛蒡 wosun ws woju wj qingsun qs foshougua fsg niubang nb",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 20,
    "mercuryRisk": "low",
    "keyNutrients": [
      "天然叶酸",
      "钾(消水肿)",
      "膳食纤维"
    ],
    "oneLineVerdict": "🟢 清脆爽口、高钾低糖！清炒莴笋丝、佛手瓜瘦肉汤全孕期非常清爽解腻。",
    "safeConditionMd": "莴笋叶的叶酸和维 C 比茎还高，洗净一起清炒别浪费！建议**熟炒/焯水熟吃**替代街边凉拌生莴笋丝。",
    "medicalRationaleMd": "低热量高钾蔬菜帮助孕中晚期排钠消水肿，彻底洗净加热杜绝食源病菌。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版"
  },
  {
    "id": "veg-snow-pea-string-bean-cooked",
    "canonicalName": "彻底焖熟的四季豆 / 长豇豆 / 扁豆（100% 熟透绿灯！）",
    "aliases": [
      "熟四季豆",
      "长豇豆",
      "豆角",
      "干煸豆角全熟",
      "豆角焖面"
    ],
    "aliasesPinyin": "彻底焖熟的四季豆 / 长豇豆 / 扁豆（100% 熟透绿灯！） 熟四季豆 长豇豆 豆角 干煸豆角全熟 豆角焖面 sijidou sjd changjiangdou cjd doujiao dj",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 25,
    "mercuryRisk": "low",
    "keyNutrients": [
      "植物蛋白",
      "叶酸",
      "膳食纤维",
      "维生素K"
    ],
    "oneLineVerdict": "🟢 彻底高温焖熟（失去生绿味、豆荚完全变软变色）的四季豆与长豆角营养丰富安全放心！唯一铁律：绝不吃夹生脆豆角！",
    "safeConditionMd": "家里炒四季豆/油豆角前建议先**沸水焯 3–5 分钟**再下锅大火炒焖至彻底软透（100°C 持续 ≥10 分钟即可彻底破坏皂苷与血球凝集素）！",
    "medicalRationaleMd": "生四季豆中的植物红细胞凝集素和皂苷不耐高温，彻底炖熟焖透后完全失活无毒。",
    "authorityRefs": "中国疾控中心食物中毒预防指南"
  },
  {
    "id": "veg-artichoke-brussels",
    "canonicalName": "抱子甘蓝 / 朝鲜蓟（烤熟 / 焯炒熟吃）",
    "aliases": [
      "抱子甘蓝",
      "孢子甘蓝",
      "小卷心菜",
      "朝鲜蓟"
    ],
    "aliasesPinyin": "抱子甘蓝 / 朝鲜蓟（烤熟 / 焯炒熟吃） 抱子甘蓝 孢子甘蓝 小卷心菜 朝鲜蓟 baoziganlan bzgl xiaojuanxincai xjxc chaoxianji cxj brussels sprouts",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高含量天然叶酸",
      "维生素C",
      "维生素K",
      "膳食纤维"
    ],
    "oneLineVerdict": "🟢 十字花科叶酸与维 C 优等生！流水逐层洗净后切半烤熟或蒜蓉清炒，营养密度超高！",
    "safeConditionMd": "避免买预切冷藏生沙拉里的生抱子甘蓝丝，买整颗新鲜的流水洗净、彻底炒熟或空气炸锅烤至微焦软嫩，美味又安全！",
    "medicalRationaleMd": "富含叶酸、维 C 与萝卜硫素，高热烹调同时消除表面农残与微生物风险。",
    "authorityRefs": "USDA FoodData / FDA Food Safety"
  },
  {
    "id": "veg-cabbage-cauliflower",
    "canonicalName": "花椰菜（白花菜 / 有机松花菜）/ 圆白菜（卷心菜）",
    "aliases": [
      "花菜",
      "花椰菜",
      "有机花菜",
      "圆白菜",
      "卷心菜",
      "包菜",
      "手撕包菜"
    ],
    "aliasesPinyin": "花椰菜（白花菜 / 有机松花菜）/ 圆白菜（卷心菜） 花菜 花椰菜 有机花菜 圆白菜 卷心菜 包菜 手撕包菜 huacai hc huayecai hyc yuanbaicai ybc juanxincai jxc baocai bc cauliflower cabbage",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 20,
    "mercuryRisk": "low",
    "keyNutrients": [
      "维生素C",
      "天然叶酸",
      "维生素K",
      "胆碱"
    ],
    "oneLineVerdict": "🟢 温和耐吃又不易引起反胃的家常好菜，焯水清炒或番茄炒有机花菜全孕期放心吃！",
    "safeConditionMd": "花菜掰小朵用流动清水冲净（可淡盐水短浸 5 分钟防小菜虫再冲净），沸水焯 1 分钟再快炒，脆甜不油腻！",
    "medicalRationaleMd": "低 GI 高维 C 十字花科蔬菜，帮助促进膳食非血红素铁吸收。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版"
  },
  {
    "id": "veg-beetroot-okra-celeriac",
    "canonicalName": "甜菜根（红菜头 · 补叶酸促循环）",
    "aliases": [
      "甜菜根",
      "红菜头",
      "紫菜头"
    ],
    "aliasesPinyin": "甜菜根（红菜头 · 补叶酸促循环） 甜菜根 红菜头 紫菜头 tiancaigen tcg hongcaitou hct beetroot",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 30,
    "mercuryRisk": "low",
    "keyNutrients": [
      "极高天然叶酸",
      "钾",
      "膳食硝酸盐",
      "铁"
    ],
    "oneLineVerdict": "🟢 天然叶酸宝库！蒸熟或炖罗宋汤安全营养，**贴心提醒：吃完尿液或大便可能短暂发红发粉，不是尿血出血，千万别吓一跳！**",
    "safeConditionMd": "彻底蒸熟、烤熟或煮汤食用；避开生鲜冷榨未巴氏灭菌的甜菜根街边果汁，且含一定草酸肾结石体质适量吃。",
    "medicalRationaleMd": "每 100g 甜菜根含叶酸超 100μg，其天然甜菜红素经肾脏排泄可使尿液呈粉红色（甜菜尿，完全无害）。",
    "authorityRefs": "USDA FoodData / NHS"
  },
  {
    "id": "veg-sea-buckthorn-watercress",
    "canonicalName": "西洋菜（豆瓣菜）/ 冰草 / 芝麻菜（熟吃或彻底洗净）",
    "aliases": [
      "西洋菜",
      "豆瓣菜",
      "冰草",
      "芝麻菜"
    ],
    "aliasesPinyin": "西洋菜（豆瓣菜）/ 冰草 / 芝麻菜（熟吃或彻底洗净） 西洋菜 豆瓣菜 冰草 芝麻菜 xiyangcai xyc doubancai dbc bingcao bc zhimacai zmc watercress arugula",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "天然叶酸",
      "钙",
      "维生素K",
      "叶黄素"
    ],
    "oneLineVerdict": "🟢 广式西洋菜陈肾/瘦肉汤清润极了！水生蔬菜务必彻底煮熟（防寄生虫），芝麻菜/冰草若生食必须流水逐叶搓洗净现吃！",
    "safeConditionMd": "西洋菜属于水生叶菜，**绝对不要生吃**，滚汤煮透或沸水焯炒 100% 杀灭姜片虫囊蚴；轻食沙拉里的预包装芝麻菜优先炒熟或自己买整把流水逐叶冲洗干净。",
    "medicalRationaleMd": "深绿叶菜富含叶酸与植物钙，注意水生蔬菜彻底加热防寄生虫。",
    "authorityRefs": "中国居民膳食指南(2022) / 香港食安中心"
  },
  {
    "id": "veg-taro-stem-bamboo-dried",
    "canonicalName": "笋干 / 干豆角 / 干菜焖肉（高钠控制）",
    "aliases": [
      "笋干",
      "干笋",
      "干豆角",
      "干白菜",
      "外婆菜"
    ],
    "aliasesPinyin": "笋干 / 干豆角 / 干菜焖肉（高钠控制） 笋干 干笋 干豆角 干白菜 外婆菜 sungan sg gansun gs gandoujiao gdj waipocai wpc",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 20,
    "mercuryRisk": "low",
    "keyNutrients": [
      "粗膳食纤维",
      "高钠提醒"
    ],
    "oneLineVerdict": "🟡 泡发彻底炖煮熟透安全，但多数市售烟熏/盐渍笋干和外婆菜盐分极高、纤维较粗，胃胀水肿孕妈少吃尝味即可。",
    "safeConditionMd": "提前多换几次清水充分泡淡盐分，炖肉时少放盐；胃痛反酸及妊娠高血压孕妈少食。",
    "medicalRationaleMd": "高纤维干菜本身无害，主要限制因素是加工高钠负荷与粗糙纤维引起胃胀。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版"
  },
  {
    "id": "veg-prewashed-bagged-salad",
    "canonicalName": "超市袋装即食免洗沙拉菜 / 外卖冷生菜沙拉盒",
    "aliases": [
      "袋装沙拉",
      "免洗沙拉菜",
      "凯撒沙拉",
      "轻食生菜盒",
      "预拌沙拉"
    ],
    "aliasesPinyin": "超市袋装即食免洗沙拉菜 / 外卖冷生菜沙拉盒 袋装沙拉 免洗沙拉菜 凯撒沙拉 轻食生菜盒 预拌沙拉 daizhuangshala dzsl mianxishala mxsl qingshishala qssl bagged salad",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "冷链生食李斯特菌/沙门氏菌高危"
    ],
    "oneLineVerdict": "🔴 别被包装上的「免洗即食」骗了！FDA 历年召回数据显示预包装袋装即食沙拉菜与冷切生菜是**李斯特菌、沙门氏菌、大肠杆菌与环孢子虫**头号高发区！",
    "safeConditionMd": "1. 孕期想吃轻食沙拉，请点**温热熟蔬轻食碗**（烤南瓜、白灼西兰花、全熟鸡胸肉/虾仁、藜麦）！\n2. 如果实在想吃脆生菜，买完整未切开的整棵新鲜生菜，回家剥去外叶、**流水逐片彻底冲洗**后当餐立刻吃完！",
    "medicalRationaleMd": "大规模工厂统一清洗切碎并密封冷藏的绿叶蔬菜，只要有一批原料沾染病菌就会交叉污染整条冷链产线，且无法再经高温杀菌，孕妇极易中招！",
    "authorityRefs": "FDA Food Enforcement / CDC Leafy Greens Safety / ACOG"
  },
  {
    "id": "veg-fermented-kimchi-unpasteurized",
    "canonicalName": "韩式生腌辣白菜 / 家庭自制短期暴腌泡菜",
    "aliases": [
      "韩式泡菜",
      "辣白菜",
      "自制泡菜",
      "腌萝卜",
      "暴腌菜"
    ],
    "aliasesPinyin": "韩式生腌辣白菜 / 家庭自制短期暴腌泡菜 韩式泡菜 辣白菜 自制泡菜 腌萝卜 暴腌菜 hanshipaocai hspc labaicai lbc paocai pc kimchi",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 20,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高钠与亚硝酸盐提醒"
    ],
    "oneLineVerdict": "🟡 偶尔用高温滚煮的「辣白菜豆腐五花肉锅」热吃解馋很安全！但**严禁直接生吃家庭腌制 3–14 天的暴腌泡菜**（亚硝酸盐峰值 + 未灭菌风险）！",
    "safeConditionMd": "1. 购买正规大厂充分发酵 ≥21 天以上的密封泡菜，且**下锅煮透（如泡菜豆腐汤/泡菜炒肥牛全熟）**再吃，既杀灭李斯特菌又暖胃！\n2. 泡菜钠含量极高，每次夹一小筷子提味即可，防血压升高和水肿。",
    "medicalRationaleMd": "家庭短期腌菜在腌制第 3–10 天亚硝酸盐达到最高峰，且非巴氏灭菌冷藏发酵菜存在食源菌污染风险。",
    "authorityRefs": "国家食品安全科普 / FDA Food Safety"
  },
  {
    "id": "veg-bamboo-fungus-cordyceps",
    "canonicalName": "竹荪 / 虫草花（蛹虫草 · 普通安全食用菌！）",
    "aliases": [
      "竹荪",
      "虫草花",
      "蛹虫草",
      "虫草花鸡汤"
    ],
    "aliasesPinyin": "竹荪 / 虫草花（蛹虫草 · 普通安全食用菌！） 竹荪 虫草花 蛹虫草 虫草花鸡汤 zhusun zs chongcaohua cch yongchongcao ycc",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "菌菇蛋白",
      "多糖",
      "膳食纤维"
    ],
    "oneLineVerdict": "🟢 放心辟谣！虫草花不是名贵中药冬虫夏草，而是人工培植的普通营养食用菌（蛹虫草），炖鸡汤煲瘦肉汤全孕期安全鲜美！",
    "safeConditionMd": "选购色泽自然微黄（警惕硫磺熏得惨白刺鼻的劣质竹荪！），淡盐水浸泡清洗干净、去竹荪菌盖头后彻底煲熟饮汤吃菌。",
    "medicalRationaleMd": "蛹虫草与竹荪已列入国家新食品原料/普通食用菌，营养温和无活血药理顾虑。",
    "authorityRefs": "国家卫健委新食品原料公告 / 中国营养学会"
  },
  {
    "id": "fruit-pomegranate",
    "canonicalName": "石榴 / 突尼斯软籽石榴",
    "aliases": [
      "石榴",
      "软籽石榴",
      "红石榴"
    ],
    "aliasesPinyin": "石榴 / 突尼斯软籽石榴 石榴 软籽石榴 红石榴 shiliu sl ruanzishiliu rzsl pomegranate",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 35,
    "mercuryRisk": "low",
    "keyNutrients": [
      "花青素",
      "维生素C",
      "天然叶酸",
      "钾"
    ],
    "oneLineVerdict": "🟢 酸甜爆汁解孕吐的宝藏低 GI 水果（GI≈35），富含花青素和叶酸，全孕期放心吃！",
    "safeConditionMd": "每日吃半颗至 1 颗（约 150–200g 果粒），直接嚼食优于榨汁；部分孕妈吃太多石榴籽略易便秘，多喝温水即可。",
    "medicalRationaleMd": "石榴升糖指数低且含丰富抗氧化多酚与维 C，有助于促进铁吸收和舒缓孕早期味觉寡淡。",
    "authorityRefs": "中国居民膳食指南(2022) / International GI Database"
  },
  {
    "id": "fruit-wax-apple-starfruit",
    "canonicalName": "莲雾 / 杨桃（普通健康孕妈可吃 · 肾功能异常者严禁杨桃！）",
    "aliases": [
      "莲雾",
      "杨桃",
      "五敛子"
    ],
    "aliasesPinyin": "莲雾 / 杨桃（普通健康孕妈可吃 · 肾功能异常者严禁杨桃！） 莲雾 杨桃 五敛子 lianwu lw yangtao yt starfruit",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 30,
    "mercuryRisk": "low",
    "keyNutrients": [
      "水分",
      "维生素C",
      "低糖低GI"
    ],
    "oneLineVerdict": "🟢 莲雾清甜低糖极度适合糖妈妈！杨桃对健康肾脏孕妈偶吃半个安全，但**任何肾病/肾功能不全者严禁吃杨桃**（含杨桃神经毒素）！",
    "safeConditionMd": "莲雾流水洗净即可整颗吃（每天 2–3 颗几乎不升糖）；杨桃仅限肾脏完全健康的妈妈偶尔尝鲜半颗，削去棱边涩皮。",
    "medicalRationaleMd": "杨桃含有 Caramboxin 神经毒素，健康肾脏可迅速排出，但肾功能减退者极易蓄积引起顽固打嗝甚至神经中毒。",
    "authorityRefs": "Nephrology Clinical Alerts / 中国居民膳食指南(2022)"
  },
  {
    "id": "fruit-fig-fresh",
    "canonicalName": "新鲜无花果（高纤通便低钠好果）",
    "aliases": [
      "无花果",
      "鲜无花果",
      "青皮无花果"
    ],
    "aliasesPinyin": "新鲜无花果（高纤通便低钠好果） 无花果 鲜无花果 青皮无花果 wuhuaguo whg xianwuhuaguo xwhg fig",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 40,
    "mercuryRisk": "low",
    "keyNutrients": [
      "可溶性膳食纤维",
      "钙",
      "钾",
      "镁"
    ],
    "oneLineVerdict": "🟢 软糯蜜甜、天然通便小能手！鲜无花果 GI 仅约 40，每天吃 2–3 颗非常友好。",
    "safeConditionMd": "流水仔细洗净表皮，去蒂后食用（若口角对鲜果皮乳白汁液轻微发麻过敏，去皮只吃果肉即可）；糖妈妈控量 2 颗并避开浓缩高糖无花果干！",
    "medicalRationaleMd": "富含果胶纤维与矿物质钙钾，温柔改善孕期肠蠕动减慢，同时辅助消水肿。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版"
  },
  {
    "id": "fruit-persimmon-dried-jujube",
    "canonicalName": "鲜冬枣 / 脆枣（维C冠军但高糖控量！）",
    "aliases": [
      "冬枣",
      "脆枣",
      "青枣",
      "沾化冬枣"
    ],
    "aliasesPinyin": "鲜冬枣 / 脆枣（维C冠军但高糖控量！） 冬枣 脆枣 青枣 沾化冬枣 dongzao dz cuizao cz qingzao qz jujube",
    "category": "时令水果",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 70,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超高维生素C(243mg/100g)",
      "钾",
      "高糖提醒"
    ],
    "oneLineVerdict": "🟡 维 C 含量是苹果的 60 倍！超级适合搭配补铁，但热量和含糖量极高（6 颗大冬枣≈半碗米饭），务必限量 5–8 颗！",
    "safeConditionMd": "普通孕妈每次吃 **5–8 颗**（约 100g）当两餐间加餐刚刚好；GDM 控糖妈妈每次严格控制在 **3–4 颗**以内并监测餐后血糖。",
    "medicalRationaleMd": "冬枣碳水化合物高达 ~25%–28%，一口气炫半斤极易导致血糖飙升与体重猛涨，但精准控量则是顶级天然维 C 来源。",
    "authorityRefs": "《中国食物成分表》 / 妊娠期糖尿病医学营养治疗指南"
  },
  {
    "id": "fruit-raspberry-blackberry",
    "canonicalName": "树莓（红覆盆子鲜果）/ 黑莓",
    "aliases": [
      "树莓",
      "红树莓",
      "覆盆子",
      "黑莓",
      "莓果"
    ],
    "aliasesPinyin": "树莓（红覆盆子鲜果）/ 黑莓 树莓 红树莓 覆盆子 黑莓 莓果 shumei sm fupenzi fpz heimei hm raspberry blackberry",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 28,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超高膳食纤维",
      "花青素",
      "维生素C",
      "超低GI"
    ],
    "oneLineVerdict": "🟢 控糖界的天花板莓果（GI 仅约 28）！酸甜解腻又通便，注意流水轻柔彻底冲净再吃。",
    "safeConditionMd": "1. 鲜树莓/黑莓果面凹凸多毛，吃前先流水轻柔冲洗 2–3 遍沥干当餐现吃，丢弃压烂发霉颗粒！\n2. 辟谣区分：直接吃**鲜树莓水果**全孕期完全安全，不要与孕早期不推荐的浓「覆盆子叶草药茶（Red Raspberry Leaf Tea）」混淆。",
    "medicalRationaleMd": "极低升糖负荷且每 100g 含高达 6.5g 膳食纤维，非常适合孕期便秘和控糖妈妈配无糖希腊酸奶享用。",
    "authorityRefs": "ADA / 中国居民膳食指南(2022)"
  },
  {
    "id": "fruit-cranberry",
    "canonicalName": "蔓越莓鲜果 / 无添加糖蔓越莓干（护泌尿道）",
    "aliases": [
      "蔓越莓",
      "蔓越莓干",
      "小红莓",
      "防尿路感染"
    ],
    "aliasesPinyin": "蔓越莓鲜果 / 无添加糖蔓越莓干（护泌尿道） 蔓越莓 蔓越莓干 小红莓 防尿路感染 manyuemei mym manyuemeigan mymg cranberry",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 45,
    "mercuryRisk": "low",
    "keyNutrients": [
      "A型原花青素(PACs)",
      "维生素C"
    ],
    "oneLineVerdict": "🟢 富含 A 型原花青素可温和辅助减少大肠杆菌黏附尿道壁！但市售蔓越莓干普遍滚满白糖，请认准「0添加蔗糖款」且勿替代抗生素！",
    "safeConditionMd": "1. 当小零食每天 15–20g 即可，避开高糖蜜渍款。\n2. 若已经出现尿频尿痛尿急，蔓越莓绝对不能治好尿路感染，请及时就医验尿规范用头孢/磷霉素！",
    "medicalRationaleMd": "Cochrane 2023 最新系统综述表明蔓越莓制品对易复发女性预防尿路感染具有一定辅助获益，孕期膳食食用安全。",
    "authorityRefs": "Cochrane Review (2023) / ACOG"
  },
  {
    "id": "fruit-honeydew-precut-melon",
    "canonicalName": "甜瓜 / 网纹蜜瓜 / 切块哈密瓜（⚠️ 严防表皮病菌带入果肉！）",
    "aliases": [
      "网纹瓜",
      "蜜瓜",
      "白兰瓜",
      "切块哈密瓜",
      "冰镇甜瓜"
    ],
    "aliasesPinyin": "甜瓜 / 网纹蜜瓜 / 切块哈密瓜（⚠️ 严防表皮病菌带入果肉！） 网纹瓜 蜜瓜 白兰瓜 切块哈密瓜 冰镇甜瓜 wangwengua wwg migua mg bailangua blg qiekuaihamigua qkhmg cantaloupe honeydew",
    "category": "时令水果",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 65,
    "mercuryRisk": "low",
    "keyNutrients": [
      "β-胡萝卜素",
      "钾",
      "维生素C"
    ],
    "oneLineVerdict": "🟡 买完整新鲜甜瓜回家**先拿干净小刷子流水刷洗凹凸表皮再切**、现切现吃非常安全！严禁买超市切好冰放的瓜块盒！",
    "safeConditionMd": "1. 哈密瓜/网纹瓜粗糙网皮极易窝藏沙门氏菌与李斯特菌，下刀前必须流水刷净外皮再擦干切开！\n2. 切开后立刻吃，剩余立刻覆保鲜膜 4°C 冷藏并在 24 小时内吃完；切忌直接用勺挖着吃半个又敞开放回冰箱！",
    "medicalRationaleMd": "FDA 多次爆发致死性沙门氏菌与李斯特菌食物中毒事件均源自未刷净表皮直接切分及冷柜预切哈密瓜！",
    "authorityRefs": "FDA Food Enforcement / CDC Melon Safety"
  },
  {
    "id": "fruit-passionfruit-citron",
    "canonicalName": "青柠 / 香水柠檬 / 冻梨",
    "aliases": [
      "青柠",
      "香水柠檬",
      "小青桔",
      "冻梨"
    ],
    "aliasesPinyin": "青柠 / 香水柠檬 / 冻梨 青柠 香水柠檬 小青桔 冻梨 qingning qn xiangshuiningmeng xsnm xiaoqingju xqj dongli dl lime",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 25,
    "mercuryRisk": "low",
    "keyNutrients": [
      "维生素C",
      "柠檬酸开胃",
      "低糖"
    ],
    "oneLineVerdict": "🟢 孕早期嘴里发苦、喝不下白开水的神仙救星！切两片泡温水清爽提神零咖啡因。",
    "safeConditionMd": "表皮用淡盐水搓洗干净去蜡，温水（≤50°C）冲泡保留清香不苦涩；东北冻梨解冻至微凉不刺胃时偶尔尝 1 颗，脾胃弱或糖妈妈少量浅尝。",
    "medicalRationaleMd": "天然柑橘柠檬酸香气温和舒缓妊娠恶心，提升每日饮水达标率。",
    "authorityRefs": "ACOG / 中国居民膳食指南(2022)"
  },
  {
    "id": "fruit-hawthorn-fresh-small",
    "canonicalName": "新鲜山楂果（偶吃 1–2 颗解腻 · 辟谣并非吃一颗就流产！）",
    "aliases": [
      "鲜山楂",
      "山楂果",
      "红果"
    ],
    "aliasesPinyin": "新鲜山楂果（偶吃 1–2 颗解腻 · 辟谣并非吃一颗就流产！） 鲜山楂 山楂果 红果 xianshanzha xsz shanzhaguo szg",
    "category": "时令水果",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 55,
    "mercuryRisk": "low",
    "keyNutrients": [
      "有机酸",
      "维生素C",
      "果胶"
    ],
    "oneLineVerdict": "🟡 科学定心丸：嘴馋偶尔嚼 1–2 颗新鲜洗净的山楂不会立刻流产！但严禁大量猛吃、喝浓山楂干茶或吃含甜蜜素山楂条！",
    "safeConditionMd": "1. 孕早期反酸胃痛或有先兆流产出血史者建议避开（极高有机酸刺激胃黏膜并传统忌活血）；健康孕妈嘴馋偶吃 1–2 颗鲜果不必恐慌自责！\n2. 切勿空腹大量吃山楂防胃结石（胃柿石），更别喝浓山楂干泡水。",
    "medicalRationaleMd": "现代临床未见偶食 1–2 颗鲜山楂导致正常妊娠流产的证据，但大剂量山楂提取物对子宫平滑肌具一定兴奋争议且高酸伤胃，故标黄慎控。",
    "authorityRefs": "中国围产营养科普 / 临床产科共识"
  },
  {
    "id": "fruit-sugar-apple-rambutan",
    "canonicalName": "红毛丹 / 黄皮果（岭南酸甜时令果）",
    "aliases": [
      "红毛丹",
      "黄皮",
      "黄皮果",
      "毛荔枝"
    ],
    "aliasesPinyin": "红毛丹 / 黄皮果（岭南酸甜时令果） 红毛丹 黄皮 黄皮果 毛荔枝 hongmaodan hmd huangpi hp huangpiguo hpg rambutan",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 58,
    "mercuryRisk": "low",
    "keyNutrients": [
      "维生素C",
      "有机酸",
      "钾"
    ],
    "oneLineVerdict": "🟢 鲜红毛丹与酸甜黄皮果全孕期均可适量吃！黄皮果生津止渴开胃，红毛丹偏甜注意控量。",
    "safeConditionMd": "红毛丹（类似荔枝，每次 5–8 颗，忌空腹猛吃防血糖波动）；黄皮果流水洗净每次 8–10 颗，核勿吞咽；GDM 糖妈妈控制总水果每日 ≤200g。",
    "medicalRationaleMd": "应季天然鲜果提供维 C 与多酚，遵循孕期水果多样化与定量控糖原则即可放心吃。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版"
  },
  {
    "id": "drink-matcha-milk-tea",
    "canonicalName": "抹茶拿铁 / 宇治抹茶鲜奶（含天然咖啡因 60–90mg/杯）",
    "aliases": [
      "抹茶拿铁",
      "抹茶牛奶",
      "宇治抹茶",
      "星巴克抹茶",
      "抹茶饮品"
    ],
    "aliasesPinyin": "抹茶拿铁 / 宇治抹茶鲜奶（含天然咖啡因 60–90mg/杯） 抹茶拿铁 抹茶牛奶 宇治抹茶 星巴克抹茶 抹茶饮品 mochanatie mcnt mochaniunai mcnn yuzhimacha yzmc matcha latte",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 55,
    "mercuryRisk": "low",
    "keyNutrients": [
      "钙(巴氏鲜奶)",
      "茶氨酸",
      "咖啡因计数提醒"
    ],
    "oneLineVerdict": "🟡 抹茶是整片研磨绿茶粉，**一杯中杯抹茶拿铁约含 60–80mg 咖啡因**！点不加糖/少糖温热鲜奶款，计入每日 ≤200mg 咖啡因上限即可解馋。",
    "safeConditionMd": "选「**鲜牛乳基底 + 不另外加糖 + 去冰/温热**」，每天最多 1 杯且当日不再叠喝美式/奶茶/可乐，并避开餐后立刻喝以免茶单宁影响铁剂吸收！",
    "medicalRationaleMd": "ACOG 确认孕期每日咖啡因总量 ≤200mg 安全无害，抹茶拿铁同时注意避免植脂末与高糖浆。",
    "authorityRefs": "ACOG Committee Opinion #462 / USDA Caffeine Data"
  },
  {
    "id": "drink-fruit-tea-cheese-foam",
    "canonicalName": "芝士奶盖水果茶（喜茶 / 奈雪 / 古茗多肉葡萄类）",
    "aliases": [
      "多肉葡萄",
      "芝士莓莓",
      "水果茶",
      "喜茶",
      "奈雪",
      "杨枝甘露",
      "奶盖茶"
    ],
    "aliasesPinyin": "芝士奶盖水果茶（喜茶 / 奈雪 / 古茗多肉葡萄类） 多肉葡萄 芝士莓莓 水果茶 喜茶 奈雪 杨枝甘露 奶盖茶 duorouputao drpt zhishimeimei zsmm shuiguocha sgc xicha xc naixue nx naigaicha ngc",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 72,
    "mercuryRisk": "low",
    "keyNutrients": [
      "维生素C",
      "咖啡因与高糖双提醒"
    ],
    "oneLineVerdict": "🟡 偶尔解馋点单口诀：**「纯水果鲜奶/无茶底或淡乌龙 + 不另外加糖 + 去奶盖 + 少冰/去冰」**，立刻从高糖高咖啡因雷区变身安心解馋饮！",
    "safeConditionMd": "1. 许多爆款水果茶底含浓绿茶/四季春（单杯 70–130mg 咖啡因）+ 40g 以上隐形糖浆 + 高脂奶油芝士盖，务必定制减糖去奶盖！\n2. 严禁点含**芦荟粒、酒酿/醪糟、朗姆酒风味或生椰酒精特调**的门店限定款！",
    "medicalRationaleMd": "手摇鲜果茶的主要孕期风险来自超标游离糖、隐形咖啡因及门店切果卫生，选大连锁高频流转门店减糖定制最稳妥。",
    "authorityRefs": "ACOG / 中国居民膳食指南(2022)控糖标准"
  },
  {
    "id": "drink-soy-yogurt-kefir",
    "canonicalName": "巴氏杀菌开菲尔（Kefir）/ 椰子植物酸奶",
    "aliases": [
      "开菲尔",
      "Kefir",
      "发酵乳",
      "椰子酸奶",
      "豆乳酸奶"
    ],
    "aliasesPinyin": "巴氏杀菌开菲尔（Kefir）/ 椰子植物酸奶 开菲尔 Kefir 发酵乳 椰子酸奶 豆乳酸奶 kaifeier kfe kefir yezisuannai yzsn",
    "category": "饮品奶茶",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 35,
    "mercuryRisk": "low",
    "keyNutrients": [
      "多元益生菌",
      "钙",
      "优质蛋白"
    ],
    "oneLineVerdict": "🟢 认准包装标明「**巴氏杀菌乳发酵**」的正规商超品牌开菲尔与无糖植物酸奶，补钙助消化通便超赞！",
    "safeConditionMd": "严禁饮用农贸市场散装或未经巴氏杀菌生鲜奶自酿的传统家庭开菲尔（防李斯特菌与杂菌感染）！乳糖不耐受孕妈喝开菲尔通常比纯牛奶更不胀气。",
    "medicalRationaleMd": "商业巴氏杀菌发酵乳含丰富活性益生菌且大幅分解乳糖，安全友好。",
    "authorityRefs": "FDA Dairy Safety / NHS"
  },
  {
    "id": "drink-black-sesame-walnut-milk",
    "canonicalName": "无糖核桃露 / 杏仁露（露露 / 六个核桃无糖款）",
    "aliases": [
      "核桃露",
      "杏仁露",
      "露露",
      "六个核桃",
      "植物蛋白饮"
    ],
    "aliasesPinyin": "无糖核桃露 / 杏仁露（露露 / 六个核桃无糖款） 核桃露 杏仁露 露露 六个核桃 植物蛋白饮 hetaolu htl xingrenlu xrl lulu ll liugehetao lght",
    "category": "饮品奶茶",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 40,
    "mercuryRisk": "low",
    "keyNutrients": [
      "不饱和脂肪酸",
      "维生素E",
      "植物蛋白"
    ],
    "oneLineVerdict": "🟢 高温灭菌罐装的「无糖/低糖」甜杏仁露与核桃露安全暖胃（注：甜杏仁露绝非有毒苦杏仁，放心喝！）。",
    "safeConditionMd": "认准配料表无白砂糖、无植脂末的无糖版；注意核桃露/杏仁露钙含量远不如纯牛奶，可作加餐饮品但别拿它替代每天 300–500ml 奶制品！",
    "medicalRationaleMd": "商业杏仁露采用完全无毒的甜杏仁（南杏仁）高温灭菌制成，无氰苷毒性；控糖首选无糖款。",
    "authorityRefs": "中国居民膳食指南(2022) / 食品安全科普"
  },
  {
    "id": "drink-brown-sugar-ginger",
    "canonicalName": "红糖姜茶 / 黑糖姜母茶",
    "aliases": [
      "红糖姜茶",
      "姜糖水",
      "黑糖姜母茶",
      "红糖水"
    ],
    "aliasesPinyin": "红糖姜茶 / 黑糖姜母茶 红糖姜茶 姜糖水 黑糖姜母茶 红糖水 hongtangjiangcha htjc jiangtangshui jts heitangjiangmucha htjm",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 78,
    "mercuryRisk": "low",
    "keyNutrients": [
      "姜辣素暖胃",
      "高游离糖提醒"
    ],
    "oneLineVerdict": "🟡 少量鲜姜片本身安全暖胃，但市售冲泡红糖姜茶块几乎全是**精制红糖（GI 极高）**！孕期受凉或反胃推荐直接泡「纯生姜柠檬温水」，无需大量喝红糖！",
    "safeConditionMd": "1. 普通孕妈受凉淋雨偶尔喝一小杯淡红糖姜水暖身完全无害（辟谣“红糖活血致流产”，红糖只是未精炼蔗糖！）。\n2. GDM 控糖妈妈及体重偏快孕妈直接用 2 片鲜姜冲白开水即可，省去多余游离糖！",
    "medicalRationaleMd": "ACOG 推荐天然生姜缓解孕吐，但红糖本质为高 GI 游离蔗糖（含铁极微且不补血），日常应控糖。",
    "authorityRefs": "ACOG NVP Bulletin / 中国营养学会"
  },
  {
    "id": "drink-roselle-hibiscus-tea",
    "canonicalName": "洛神花茶 / 玫瑰茄果茶（Hibiscus Tea · 孕期避开！）",
    "aliases": [
      "洛神花茶",
      "玫瑰茄",
      "洛神花果茶",
      "红酸茶"
    ],
    "aliasesPinyin": "洛神花茶 / 玫瑰茄果茶（Hibiscus Tea · 孕期避开！） 洛神花茶 玫瑰茄 洛神花果茶 红酸茶 luoshenhuacha lshc meiguiqie mgq hibiscus",
    "category": "饮品奶茶",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 5,
    "mercuryRisk": "low",
    "keyNutrients": [
      "草本药理争议避开"
    ],
    "oneLineVerdict": "🔴 许多网红酸甜果茶包（如各种桃桃莓果红茶包）常暗含「洛神花/玫瑰茄」！多项动物研究提示洛神花提取物可能影响雌激素与宫缩/发育，孕期主动避开！",
    "safeConditionMd": "泡花果茶包前瞄一眼配料表，见到 `洛神花 / 玫瑰茄 / Hibiscus` 改换纯鲜柠檬片、百香果或大麦茶！偶误喝一口不必惊慌，之后避开即可。",
    "medicalRationaleMd": "欧美草药妊娠安全数据库与 NHS 均提示孕期避免饮用洛神花（Hibiscus sabdariffa）茶。",
    "authorityRefs": "NHS Herbal Teas in Pregnancy / European Medicines Agency"
  },
  {
    "id": "drink-peppermint-chamomile-tea",
    "canonicalName": "淡薄荷叶茶 / 洋甘菊花茶（偶泡淡饮 · 孕晚期勿浓喝洋甘菊）",
    "aliases": [
      "薄荷茶",
      "洋甘菊茶",
      "洋甘菊",
      "花草茶",
      "舒缓茶"
    ],
    "aliasesPinyin": "淡薄荷叶茶 / 洋甘菊花茶（偶泡淡饮 · 孕晚期勿浓喝洋甘菊） 薄荷茶 洋甘菊茶 洋甘菊 花草茶 舒缓茶 bohecha bhc yangganju ygj huacaocha hcc peppermint chamomile",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "无咖啡因草本"
    ],
    "oneLineVerdict": "🟡 淡薄荷叶泡水（每天 ≤1–2 杯）温和舒缓早孕胀气恶心（胃反酸烧心孕妈少喝防松弛食管括约肌）；**孕晚期避免天天猛喝浓洋甘菊茶**！",
    "safeConditionMd": "1. 淡薄荷茶选纯干薄荷叶、不浓泡、胃食管反流严重时停喝（薄荷会加重烧心！）。\n2. 少数意大利观察研究提示孕晚期每日高频饮用浓洋甘菊茶与胎儿动脉导管收缩轻度相关，孕晚期睡前助眠改喝温牛奶更安心！",
    "medicalRationaleMd": "草本花茶缺乏严格妊娠临床剂量标准，遵循「不浓泡、不天天连喝、单日 ≤1–2 杯」审慎原则。",
    "authorityRefs": "NHS / MotherToBaby Herbal Teas"
  },
  {
    "id": "drink-zero-alcohol-beer",
    "canonicalName": "真正 0.0% 无醇啤酒 / 无酒精起泡葡萄汁",
    "aliases": [
      "无醇啤酒",
      "零度啤酒",
      "0.0啤酒",
      "无酒精起泡酒",
      "无酒精香槟"
    ],
    "aliasesPinyin": "真正 0.0% 无醇啤酒 / 无酒精起泡葡萄汁 无醇啤酒 零度啤酒 0.0啤酒 无酒精起泡酒 无酒精香槟 wuchunpijiu wcpj lingdupijiu ldpj wujiujing wjj zero alcohol",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 65,
    "mercuryRisk": "low",
    "keyNutrients": [
      "节日解馋替代",
      "严查0.0%标签"
    ],
    "oneLineVerdict": "🟡 务必擦亮眼！市面上不少“无醇啤酒”其实允许含 **≤0.5%vol 微量酒精**（孕期酒精安全阈值为 0！），只有明确标注 **`0.0% vol` 且配料无乙醇** 的无酒精气泡果汁才可安心聚会干杯！",
    "safeConditionMd": "买前放大看酒精度栏：凡标 `<0.5%vol` 或 `≤0.5%` 一律放下；优选配料表只有「100% 葡萄汁/苹果汁 + 二氧化碳」的无醇起泡果汁，仪式感拉满且 100% 零乙醇！",
    "medicalRationaleMd": "一项实验室检测发现近 30% 标称“Non-alcoholic (<0.5%)”饮品实际乙醇高于标称值，而孕期酒精无安全下限（CDC/ACOG）。",
    "authorityRefs": "CDC Alcohol in Pregnancy / Canadian Journal of Clinical Pharmacology"
  },
  {
    "id": "drink-yakult-lactic-drink",
    "canonicalName": "养乐多 / 乳酸菌饮料（高糖饮品提醒，绝非真酸奶！）",
    "aliases": [
      "养乐多",
      "益力多",
      "乳酸菌饮料",
      "蒙牛优益C",
      "味全活性乳酸菌"
    ],
    "aliasesPinyin": "养乐多 / 乳酸菌饮料（高糖饮品提醒，绝非真酸奶！） 养乐多 益力多 乳酸菌饮料 蒙牛优益C 味全活性乳酸菌 yangleduo yld yilidu yld rusuanjun rsj",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "high",
    "giValue": 76,
    "mercuryRisk": "low",
    "keyNutrients": [
      "少量乳酸菌",
      "超高白砂糖提醒"
    ],
    "oneLineVerdict": "🟡 1 小瓶 100ml 原味养乐多含糖量高达 **15.7g（近 4 块方糖）** 且几乎不含钙和蛋白！想补益生菌与补钙请直接喝**巴氏无糖真酸奶**！",
    "safeConditionMd": "普通孕妈实在想喝请选「低糖蓝色装」偶尔 1 小瓶；GDM 控糖妈妈直接绕开所有乳酸菌饮料，改喝无糖希腊酸奶！",
    "medicalRationaleMd": "配料表前两位是「水、白砂糖」的含乳饮料升糖极快且钙蛋白性价比极低。",
    "authorityRefs": "中国居民膳食指南(2022) / 控糖营养共识"
  },
  {
    "id": "drink-cold-brew-iced-coffee",
    "canonicalName": "冷萃咖啡 / 冰滴咖啡（高浓度咖啡因预警！）",
    "aliases": [
      "冷萃咖啡",
      "冰滴咖啡",
      "星巴克冷萃",
      "冰美式"
    ],
    "aliasesPinyin": "冷萃咖啡 / 冰滴咖啡（高浓度咖啡因预警！） 冷萃咖啡 冰滴咖啡 星巴克冷萃 冰美式 lengcuikafei lckf bingdikafei bdkf cold brew",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高浓度咖啡因预警"
    ],
    "oneLineVerdict": "🟡 冷萃咖啡低温长时间萃取，咖啡因浓度常远高于同杯型热拿铁！一杯大杯（Grande）星巴克冷萃咖啡因高达 **~200–205mg**，1 杯即踩满全天红线！",
    "safeConditionMd": "想喝咖啡解乏优先选 **中杯单份浓缩（1 Shot ≈ 75mg）拿铁** 或 **低因（Decaf）拿铁**，若喝冷萃严格限小杯半杯且当天绝不再碰茶饮可乐巧克力！",
    "medicalRationaleMd": "ACOG 设定孕期每日咖啡因总摄入上限 ≤200mg，冷萃萃取比高极易单杯超限。",
    "authorityRefs": "ACOG Opinion #462 / USDA Coffee Caffeine Database"
  },
  {
    "id": "snack-peanut-butter-tahini",
    "canonicalName": "纯花生酱 / 纯白芝麻酱 / 杏仁酱（无氢化油高钙好脂肪）",
    "aliases": [
      "花生酱",
      "芝麻酱",
      "麻酱",
      "杏仁酱",
      "坚果酱",
      "开心果酱"
    ],
    "aliasesPinyin": "纯花生酱 / 纯白芝麻酱 / 杏仁酱（无氢化油高钙好脂肪） 花生酱 芝麻酱 麻酱 杏仁酱 坚果酱 开心果酱 huashengjiang hsj zhimajiang zmj majiang mj xingrenjiang xrj peanut butter tahini",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 14,
    "mercuryRisk": "low",
    "keyNutrients": [
      "极高钙质(芝麻酱)",
      "单不饱和脂肪",
      "维生素E",
      "叶酸"
    ],
    "oneLineVerdict": "🟢 芝麻酱是隐藏的「植物补钙冠军」（1 勺含钙媲美半杯奶！），选无糖无氢化植物油纯坚果酱安全又解馋；无花生过敏史不必忌口（反而有助降低宝宝日后花生过敏风险！）。",
    "safeConditionMd": "1. 选配料表只有「100% 芝麻/花生」的正规大厂密封罐，**开封后严格冷藏并留意保质期与厂商召回公告**（FDA 沙门氏菌重点监测品类）。\n2. 热量密度高，每日 1–2 小勺（15–20g）抹全麦吐司或拌熟蔬菜刚刚好；自身花生坚果过敏者严禁！",
    "medicalRationaleMd": "最新 AAP/ACOG 指南明确辟谣：不过敏的孕妈吃花生坚果绝不会让宝宝过敏，反而有益早期口服免疫耐受；注意选正规商业烘焙防黄曲霉与沙门氏菌。",
    "authorityRefs": "ACOG / AAP / FDA Food Enforcement"
  },
  {
    "id": "snack-cinnamon-powder",
    "canonicalName": "肉桂粉 / 肉桂卷（适量烘焙调味 · 警惕劣质肉桂粉铅超标！）",
    "aliases": [
      "肉桂粉",
      "肉桂卷",
      "桂皮粉",
      "肉桂拿铁",
      "肉桂苹果派"
    ],
    "aliasesPinyin": "肉桂粉 / 肉桂卷（适量烘焙调味 · 警惕劣质肉桂粉铅超标！） 肉桂粉 肉桂卷 桂皮粉 肉桂拿铁 肉桂苹果派 rouguifen rgf rouguijuan rgj guipeifen gpf cinnamon",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [
      "微量香料",
      "FDA铅超标召回提醒"
    ],
    "oneLineVerdict": "🟡 面包咖啡里撒一丁点正规大牌肉桂粉安全无害，但**严禁大剂量吃肉桂保健胶囊**，且务必选正规质检大牌（FDA 2024–2026 连续召回多批铅超标劣质肉桂粉！）",
    "safeConditionMd": "1. 家庭烘焙和咖啡撒粉每次微量（<1g）完全安全，**优先选购锡兰肉桂（香豆素极低）且有正规检验的大品牌**。\n2. 远离散装三无印度/东南亚不明渠道廉价肉桂粉，防范重金属铅蓄积伤胎！",
    "medicalRationaleMd": "FDA 2024–2026 食品安全专项抽检发现数十个小品牌肉桂粉存在铅超标召回，正规溯源品牌微量日常调味则安全。",
    "authorityRefs": "FDA Cinnamon Lead Safety Alerts (2024-2026) / EFSA"
  },
  {
    "id": "snack-raw-honey-pasteurized",
    "canonicalName": "正规成熟蜂蜜（孕期适量安全 · ⚠️ 1岁内婴儿绝对禁食！）",
    "aliases": [
      "蜂蜜",
      "百花蜜",
      "洋槐蜜",
      "麦卢卡蜂蜜",
      "生蜂蜜"
    ],
    "aliasesPinyin": "正规成熟蜂蜜（孕期适量安全 · ⚠️ 1岁内婴儿绝对禁食！） 蜂蜜 百花蜜 洋槐蜜 麦卢卡蜂蜜 生蜂蜜 fengmi fm baihuami bhm yanghuaimi yhm mailuka mlk honey",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 61,
    "mercuryRisk": "low",
    "keyNutrients": [
      "天然果糖葡萄糖",
      "润喉止咳"
    ],
    "oneLineVerdict": "🟢 科学辟谣！很多孕妈怕蜂蜜含肉毒杆菌不敢吃——其实**成年孕妇成熟肠道菌群能完全抑制肉毒芽孢，且肉毒芽孢不会穿过胎盘**！选正规大厂巴氏灭菌成熟蜜少量润喉非常安全！（但未来宝宝 **1 岁以内绝对禁止吃蜂蜜**！）",
    "safeConditionMd": "1. 优先选购正规商超成熟灭菌蜜（避开农家散装野山蜜防误采有毒蜜源如雷公藤/杜鹃花蜜！）。\n2. 蜂蜜本质是游离糖，普通孕妈每天 ≤1–2 小勺（如咳嗽润喉温水冲），GDM 糖妈妈请直接绕开控糖！",
    "medicalRationaleMd": "ACOG 与 CDC 一致确认：孕妇吃正规蜂蜜不会引发胎儿肉毒中毒，但 12 月龄以下婴儿肠道尚未成熟，严禁喂食任何蜂蜜。",
    "authorityRefs": "CDC Infant Botulism Guidance / ACOG / NHS"
  },
  {
    "id": "snack-cocoa-dark-heavy-metal",
    "canonicalName": "高纯度黑可可粉 / 85%–100% 极黑巧克力（咖啡因 + 重金属控量）",
    "aliases": [
      "可可粉",
      "纯可可粉",
      "85%黑巧",
      "99%黑巧克力",
      "生巧"
    ],
    "aliasesPinyin": "高纯度黑可可粉 / 85%–100% 极黑巧克力（咖啡因 + 重金属控量） 可可粉 纯可可粉 85%黑巧 99%黑巧克力 生巧 kekefen kkf chunkeekefen ckkf heiqiaokeli hqkl cocoa cacao",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 23,
    "mercuryRisk": "low",
    "keyNutrients": [
      "可可多酚",
      "镁",
      "咖啡因与铅镉控量"
    ],
    "oneLineVerdict": "🟡 偶尔吃 1–2 小块（10–20g）大牌 70%–85% 黑巧开心又低糖！但高浓度黑可可同时含咖啡因、可可碱及天然土壤富集微量铅镉，切忌每天大把狂炫！",
    "safeConditionMd": "1. 每次享用 1–2 小格（约 10–20g，含咖啡因约 15–25mg），优先选购通过重金属检测的知名正规巧克力品牌，避开来路不明的「原始生可可膏（Raw Cacao Paste）」！\n2. 大排畸超声前包里放 1–2 小块黑巧唤醒打盹的宝宝翻身超好用！",
    "medicalRationaleMd": "Consumer Reports 与 FDA 监测显示部分高可可含量黑巧与生可可粉存在铅/镉偏高，限量 10–20g/日并选大牌即可安全享美味。",
    "authorityRefs": "FDA Food Enforcement / Consumer Reports Heavy Metals / ACOG"
  },
  {
    "id": "snack-canned-pickled-vacuum",
    "canonicalName": "真空腌制小菜 / 自制油浸蒜香草酱 / 家庭自罐装菜",
    "aliases": [
      "油浸大蒜",
      "自制罐头",
      "真空卤味小包装",
      "腌大蒜",
      "自制辣椒酱"
    ],
    "aliasesPinyin": "真空腌制小菜 / 自制油浸蒜香草酱 / 家庭自罐装菜 油浸大蒜 自制罐头 真空卤味小包装 腌大蒜 自制辣椒酱 youjindasuan yjds zizhiguantou zzgt zhenkongluwei zklw botulism",
    "category": "零食调料",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [
      "厌氧肉毒梭菌高危提醒"
    ],
    "oneLineVerdict": "🔴 家庭自制「油浸大蒜/油浸香草」室温存放、未商业高温灭菌的真空腌制品及任何胀袋/鼓盖罐头存在致命**肉毒梭菌毒素**风险，孕期严禁！",
    "safeConditionMd": "1. 绝不吃任何**鼓包、胀袋、漏气、罐盖凸起或有异味**的真空袋/罐头食品！\n2. 家庭自制蒜蓉油、香草油务必立刻放 4°C 冰箱冷藏并在 3–4 天内用完，不可室温长期浸泡！",
    "medicalRationaleMd": "肉毒梭菌在低酸厌氧（油封、真空、自制低酸罐头）环境下极易产剧毒神经毒素，商业高温高压灭菌正规罐头则安全。",
    "authorityRefs": "CDC Botulism Prevention / FDA Food Enforcement"
  },
  {
    "id": "snack-macadamia-pecan-pine",
    "canonicalName": "原味夏威夷果 / 碧根果 / 松子 / 榛子",
    "aliases": [
      "夏威夷果",
      "碧根果",
      "松子",
      "榛子",
      "每日坚果"
    ],
    "aliasesPinyin": "原味夏威夷果 / 碧根果 / 松子 / 榛子 夏威夷果 碧根果 松子 榛子 每日坚果 xiaweiyiguo xwyg bigenguo bgg songzi sz zhenzi zz meirijianguo mrjg",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "单不饱和脂肪酸",
      "维生素E",
      "锌与镁",
      "极低GI"
    ],
    "oneLineVerdict": "🟢 超级优质的孕期控糖抗饿小零食！选「原味轻烘培无奶油味盐糖衣」，每天 1 小把（15–20g）刚刚好！",
    "safeConditionMd": "避开奶油味、炭烧甜味（常含糖精钠/甜蜜素与过多盐糖）；嚼到任何**发苦、哈喇味或发霉变色**的坚果立刻整颗吐掉并漱口（严防黄曲霉毒素）！",
    "medicalRationaleMd": "优质坚果富含健康脂肪与脂溶性维生素 E，搭配水果同吃能显著减缓血糖上升速度。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / FDA"
  },
  {
    "id": "snack-dried-mango-raisin",
    "canonicalName": "无添加葡萄干 / 芒果干 / 杏干（浓缩糖分定量吃）",
    "aliases": [
      "葡萄干",
      "芒果干",
      "杏干",
      "无花果干",
      "果脯"
    ],
    "aliasesPinyin": "无添加葡萄干 / 芒果干 / 杏干（浓缩糖分定量吃） 葡萄干 芒果干 杏干 无花果干 果脯 putaogan ptg mangguogan mgg xinggan xg guofu gf raisins",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 66,
    "mercuryRisk": "low",
    "keyNutrients": [
      "钾",
      "膳食纤维",
      "浓缩高糖提醒"
    ],
    "oneLineVerdict": "🟡 认准配料表只有水果本身（无糖精钠/甜蜜素/过多焦亚硫酸钠）的原味果干，孕早期垫胃通便偶吃 1 小把安全，但糖分极度浓缩！",
    "safeConditionMd": "普通孕妈每次限 **15–20g** 拌进无糖酸奶或燕麦里；GDM 糖妈妈请直接绕开果干，吃同等甜度的新鲜低 GI 整果更饱腹稳糖！",
    "medicalRationaleMd": "水果脱水后糖分浓缩 4–5 倍，极易不知不觉吃超每日游离/浓缩糖负荷。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版"
  },
  {
    "id": "snack-beef-tallow-lard-butter",
    "canonicalName": "天然动物黄油 / 猪油 / 椰子油（控量 · 完胜人造奶油！）",
    "aliases": [
      "黄油",
      "动物黄油",
      "安佳黄油",
      "猪油",
      "椰子油"
    ],
    "aliasesPinyin": "天然动物黄油 / 猪油 / 椰子油（控量 · 完胜人造奶油！） 黄油 动物黄油 安佳黄油 猪油 椰子油 huangyou hy dongwuhuangyou dwhy zhuyou zy yeziyou yzy butter",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "饱和脂肪控量",
      "脂溶性维生素A/D"
    ],
    "oneLineVerdict": "🟡 天然动物黄油不含人工反式脂肪酸（比人造植物黄油/起酥油健康一百倍！），偶尔煎蛋烤吐司抹一小块安心，日常炒菜仍首选橄榄油/茶籽油/菜籽油！",
    "safeConditionMd": "看清配料表必须只有「稀奶油/生牛乳（动物黄油）」，绝不买写着「精炼植物油、氢化植物油、人造奶油」的假黄油！",
    "medicalRationaleMd": "天然饱和脂肪安全无致畸性，但过量摄入增加孕期血脂与体重负担，建议以不饱和植物油为主、动物黄油适量点缀。",
    "authorityRefs": "中国居民膳食指南(2022) / WHO Fat Guidelines"
  },
  {
    "id": "snack-sesame-dressing-pesto",
    "canonicalName": "意式罗勒青酱（Pesto）/ 日式焙煎芝麻沙拉酱",
    "aliases": [
      "罗勒青酱",
      "青酱意面",
      "焙煎芝麻酱",
      "丘比芝麻酱"
    ],
    "aliasesPinyin": "意式罗勒青酱（Pesto）/ 日式焙煎芝麻沙拉酱 罗勒青酱 青酱意面 焙煎芝麻酱 丘比芝麻酱 luoleqingjiang llqj qingjiang qj beijianzhimajiang bjzmj pesto",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 20,
    "mercuryRisk": "low",
    "keyNutrients": [
      "橄榄油",
      "松子脂肪",
      "冷藏李斯特菌注意"
    ],
    "oneLineVerdict": "🟡 瓶装巴氏灭菌款热拌意面或熟蔬菜安全美味！避开熟食店敞口冷藏多日的现拌冷青酱意面沙拉（FDA 李斯特菌高发召回项）！",
    "safeConditionMd": "1. 选正规密封巴氏杀菌瓶装，**拌进滚烫刚出锅的意大利面里热吃**风味绝佳且更安心！\n2. 开罐冷藏后尽快在 1 周内吃完，避开含生蛋黄的自制沙拉酱。",
    "medicalRationaleMd": "超市熟食柜台冷藏冷售的青酱意面沙拉在 FDA 执法记录中屡因李斯特菌被列为 I 级召回。",
    "authorityRefs": "FDA Food Enforcement / NHS"
  },
  {
    "id": "snack-popcorn-rice-cake-puff",
    "canonicalName": "无糖全谷物米饼 / 糙米卷 / 烤鹰嘴豆脆",
    "aliases": [
      "米饼",
      "糙米饼",
      "全谷物米饼",
      "烤鹰嘴豆",
      "孕期磨牙零食"
    ],
    "aliasesPinyin": "无糖全谷物米饼 / 糙米卷 / 烤鹰嘴豆脆 米饼 糙米饼 全谷物米饼 烤鹰嘴豆 孕期磨牙零食 mibing mb caomibing cmb kaoyingzuidou kyzd rice cake",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 48,
    "mercuryRisk": "low",
    "keyNutrients": [
      "低脂全谷物",
      "膳食纤维",
      "植物蛋白"
    ],
    "oneLineVerdict": "🟢 孕早期犯恶心磨牙、孕中晚期两餐间解馋的清爽低负担零食！认准非油炸、无氢化油、少盐无糖款。",
    "safeConditionMd": "烤鹰嘴豆脆和无糖糙米饼既香脆抗饿又不油腻，配一小盒无糖纯牛奶就是完美的办公室孕妈下午茶！",
    "medicalRationaleMd": "非油炸全谷物与豆类轻食替代高脂高糖饼干糕点，有助于稳血糖与合理控重。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版"
  },
  {
    "id": "herb-sea-cucumber-cordyceps",
    "canonicalName": "冬虫夏草（重金属砷超标风险 · 高价智商税不推荐！）",
    "aliases": [
      "冬虫夏草",
      "虫草",
      "那曲虫草"
    ],
    "aliasesPinyin": "冬虫夏草（重金属砷超标风险 · 高价智商税不推荐！） 冬虫夏草 虫草 那曲虫草 dongchongxiacao dcxc chongcao cc cordyceps",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "重金属砷超标隐患"
    ],
    "oneLineVerdict": "🔴 国家食药监总局曾专门发布消费提示：冬虫夏草普遍存在**重金属砷含量超标**风险，且无任何循证益胎证据，孕期严禁花冤枉钱进补！",
    "safeConditionMd": "家婆或亲戚好心送的冬虫夏草请礼貌收好留给长辈或产后经评估再议；孕期想炖鲜美滋补汤，用普通安全食用菌**虫草花（蛹虫草）、香菇、瘦鸡肉**既便宜又 100% 安全！",
    "medicalRationaleMd": "原国家食品药品监督管理总局（CFDA）明确警示：检验发现冬虫夏草砷含量高达 4.4–9.9mg/kg，远超保健食品砷限量标准（1.0mg/kg），长期食用存在重金属蓄积风险。",
    "authorityRefs": "CFDA/NMPA 冬虫夏草消费警示 / 围产医学共识"
  },
  {
    "id": "herb-dendrobium-shihu",
    "canonicalName": "铁皮石斛（枫斗 · 药用兰科草本）",
    "aliases": [
      "铁皮石斛",
      "石斛",
      "石斛枫斗",
      "石斛花"
    ],
    "aliasesPinyin": "铁皮石斛（枫斗 · 药用兰科草本） 铁皮石斛 石斛 石斛枫斗 石斛花 tiepishihu tpsh shihu sh fengdou fd",
    "category": "中药滋补",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 5,
    "mercuryRisk": "low",
    "keyNutrients": [
      "药用草本慎用"
    ],
    "oneLineVerdict": "🟡 缺乏孕期人体毒理与临床安全试验，虽非强活血猛药，但孕早期器官分化期无必要不吃中药材，日常润燥喝白开水炖雪梨银耳足矣！",
    "safeConditionMd": "如被中医师明确辨证确需使用方可在医嘱下短期少量食用，切忌把高价石斛粉当保健品天天冲泡。",
    "medicalRationaleMd": "中药材成分复杂，遵循「孕期非必要不自行长期服用单味/复方中草药」现代围产循证原则。",
    "authorityRefs": "中国药典 / 中华医学会围产用药原则"
  },
  {
    "id": "herb-american-ginseng-slice",
    "canonicalName": "太子参（孩儿参 · 温和补气煲汤少量）",
    "aliases": [
      "太子参",
      "孩儿参",
      "太子参瘦肉汤"
    ],
    "aliasesPinyin": "太子参（孩儿参 · 温和补气煲汤少量） 太子参 孩儿参 太子参瘦肉汤 taizishen tzs haiershen hes",
    "category": "中药滋补",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 5,
    "mercuryRisk": "low",
    "keyNutrients": [
      "温和中药煲汤"
    ],
    "oneLineVerdict": "🟡 药性比红参人参温和得多，广东家常煲瘦肉汤偶放 5–10g 通常平稳，但仍建议孕早期清淡为主，避免无辨证频繁大补！",
    "safeConditionMd": "正常均衡吃肉蛋奶蔬果的准妈妈完全不需要任何参类补气；若自觉气短头晕，第一时间先查血常规与铁蛋白排查**妊娠期缺铁性贫血**！",
    "medicalRationaleMd": "许多孕妈把“缺铁贫血乏力”误当“气虚”去猛喝参汤，结果耽误补铁！科学查血比盲目煲药汤重要百倍。",
    "authorityRefs": "中华医学会围产营养共识"
  },
  {
    "id": "herb-angelica-chuanxiong-chicken",
    "canonicalName": "十全大补汤 / 四物汤 / 生化汤（活血化瘀药膳 · 孕期严禁！）",
    "aliases": [
      "四物汤",
      "十全大补汤",
      "生化汤",
      "八珍汤",
      "活血药膳"
    ],
    "aliasesPinyin": "十全大补汤 / 四物汤 / 生化汤（活血化瘀药膳 · 孕期严禁！） 四物汤 十全大补汤 生化汤 八珍汤 活血药膳 siwutang swt shiquandabutang sqdbt shenghuatang sht bazhentang bzt",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 5,
    "mercuryRisk": "low",
    "keyNutrients": [
      "活血化瘀禁忌药材"
    ],
    "oneLineVerdict": "🔴 均重用**当归、川芎、桃仁、红花**等经典活血通经药材！整个孕期绝对严禁饮用！",
    "safeConditionMd": "生化汤仅在部分地区产后由正规中医师辨证短期评估（且现代产科顺产/剖宫产常已常规使用缩宫素，乱喝生化汤反增产后大出血风险！），孕期一口都不碰！",
    "medicalRationaleMd": "当归、川芎、桃仁等具显著兴奋子宫平滑肌及抗血小板活血作用，列为妊娠明确禁忌方剂。",
    "authorityRefs": "《中国药典》妊娠禁忌 / 产科临床安全规范"
  },
  {
    "id": "herb-snow-pear-lohenguo",
    "canonicalName": "冰糖炖雪梨 / 烤橘子（天然食疗润喉 · 避开乱加川贝与药粉！）",
    "aliases": [
      "冰糖雪梨",
      "炖雪梨",
      "烤橘子",
      "盐蒸橙子"
    ],
    "aliasesPinyin": "冰糖炖雪梨 / 烤橘子（天然食疗润喉 · 避开乱加川贝与药粉！） 冰糖雪梨 炖雪梨 烤橘子 盐蒸橙子 bingtangxueli btxl dunxueli dxl kaojuzi kjz yanzhengchengzi yzcz",
    "category": "中药滋补",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 55,
    "mercuryRisk": "low",
    "keyNutrients": [
      "水分",
      "果胶润喉",
      "维生素C"
    ],
    "oneLineVerdict": "🟢 纯鲜雪梨隔水炖软或盐蒸橙子温润舒缓孕期干咳咽痒 100% 安全温和！注意**不要随意乱加高剂量川贝粉或中草药偏方**，糖妈妈去冰糖直接炖甜雪梨！",
    "safeConditionMd": "轻度咽干咳嗽喝温热原味炖雪梨很舒服；若发烧 ≥38.5°C、黄浓痰或气促，请及时挂呼吸/产科排查感染，别光靠炖梨硬扛！",
    "medicalRationaleMd": "鲜果温和蒸煮安全无药物风险；川贝母虽非剧毒但缺乏规范妊娠循证数据且市面真伪混杂，孕期无必要叠加。",
    "authorityRefs": "中国居民膳食指南(2022) / 循证呼吸护理"
  },
  {
    "id": "herb-eucommia-duzhong",
    "canonicalName": "杜仲 / 桑寄生（民间煲汤药材 · 勿自行长期乱喝）",
    "aliases": [
      "杜仲",
      "杜仲腰花汤",
      "桑寄生",
      "寄生茶"
    ],
    "aliasesPinyin": "杜仲 / 桑寄生（民间煲汤药材 · 勿自行长期乱喝） 杜仲 杜仲腰花汤 桑寄生 寄生茶 duzhong dz sangjisheng sjs",
    "category": "中药滋补",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "药用草本辨证"
    ],
    "oneLineVerdict": "🟡 虽常被民间当作安胎煲汤料，但现代围产医学缺乏严格对照试验证实其保胎疗效及长期剂量安全，切勿拿它替代正规产检或盲目天天当水喝！",
    "safeConditionMd": "孕期腰酸多为脊柱承重与松弛素引起的生理变化，用托腹带、孕妇枕和温和拉伸最有效；先兆流产出血务必第一时间就医查超声！",
    "medicalRationaleMd": "中药材成分未标准化，孕期仅在正规三甲医院中医产科医师辨证指导下短期应用。",
    "authorityRefs": "中华医学会围产医学共识"
  },
  {
    "id": "herb-licorice-gancao",
    "canonicalName": "甘草 / 甘草橄榄 / 甘草梅 / 甘草酸零食（大量食用红灯警告！）",
    "aliases": [
      "甘草",
      "甘草片",
      "甘草橄榄",
      "甘草话梅",
      "黑甘草糖",
      "生甘草"
    ],
    "aliasesPinyin": "甘草 / 甘草橄榄 / 甘草梅 / 甘草酸零食（大量食用红灯警告！） 甘草 甘草片 甘草橄榄 甘草话梅 黑甘草糖 生甘草 gancao gc gancaopian gcp gancaoganlan gcgl licorice",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [
      "甘草甜素抑制胎盘酶警示"
    ],
    "oneLineVerdict": "🔴 芬兰大样本出生队列（AJE 2017）及多国食安机构明确警示：大量摄入**甘草甜素（甘草酸）**会抑制胎盘保护酶（11β-HSD2），让过高母体皮质醇直达胎儿，与早产及后代注意力/认知影响相关！",
    "safeConditionMd": "1. 孕期请彻底绕开**甘草话梅、甘草橄榄、潮汕甘草水果浓汁、黑甘草软糖及含甘草凉茶**！\n2. 菜肴卤料里微不可见的几毫克不必恐慌，重点是绝不吃以甘草为主打风味的零食、含片和凉茶。",
    "medicalRationaleMd": "芬兰国家卫生与福利研究院（THL）已正式将甘草及其制品列入孕妇禁食清单（因高甘草酸可升高母体血压、水肿并削弱胎盘糖皮质激素屏障）。",
    "authorityRefs": "Am J Epidemiol (2017) Finnish Cohort / THL Pregnancy Food Guide"
  },
  {
    "id": "herb-black-chicken-pills",
    "canonicalName": "乌鸡白凤丸 / 逍遥丸 / 加味逍遥丸 / 益母草颗粒",
    "aliases": [
      "乌鸡白凤丸",
      "逍遥丸",
      "加味逍遥丸",
      "妇科调经中成药"
    ],
    "aliasesPinyin": "乌鸡白凤丸 / 逍遥丸 / 加味逍遥丸 / 益母草颗粒 乌鸡白凤丸 逍遥丸 加味逍遥丸 妇科调经中成药 wujibaifengwan wjbfw xiaoyaowan xyw",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "活血调经中成药禁用"
    ],
    "oneLineVerdict": "🔴 均含当归、川芎、丹参、香附、益母草等活血行气调经药材，说明书明确标注**孕妇禁用/慎用**，确认怀孕立刻停服！",
    "safeConditionMd": "备孕调经期在吃这类中成药的姐妹，一旦排卵后怀疑怀孕或测出灰印双杠，第一时间立刻停掉！孕期情绪低落或乏力请通过科学产检与心理支持疏解。",
    "medicalRationaleMd": "国家药监局批准说明书明确含活血理气妇科调经成药妊娠禁忌。",
    "authorityRefs": "NMPA 药品说明书 / 《中国药典》"
  }
];
