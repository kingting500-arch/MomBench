import type { FoodSafetyItem } from '@mombench/shared-contract';

/**
 * Evidence-Based Chinese Pregnancy Food Traffic-Light Dataset — Part 2
 * Categories: 时令水果, 饮品奶茶, 零食调料, 中药滋补
 */
export const FOOD_ITEMS_PART2: FoodSafetyItem[] = [
  {
    "id": "fruit-prune",
    "canonicalName": "西梅（鲜西梅 / 无添加糖西梅干）",
    "aliases": [
      "西梅",
      "法兰西西梅",
      "西梅干",
      "西梅汁"
    ],
    "aliasesPinyin": "西梅（鲜西梅 / 无添加糖西梅干） 西梅 法兰西西梅 西梅干 西梅汁 ximei xm ximeigan xmg ximeizhi xmz prune",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 29,
    "mercuryRisk": "low",
    "keyNutrients": [
      "天然山梨糖醇(温和通便)",
      "高膳食纤维",
      "钾",
      "维生素K"
    ],
    "oneLineVerdict": "🟢 孕中晚期「缓解便秘第一神果」且低升糖（GI≈29），强烈推荐！",
    "safeConditionMd": "鲜西梅每次 **4–6 颗**（或无添加糖纯西梅干 3–4 颗配一杯温水）；肠胃敏感妈妈从 2 颗试起防排气增多。",
    "medicalRationaleMd": "西梅富含天然山梨糖醇与水溶性果胶，利用渗透压温和增加肠道水分软化粪便，安全无刺激，完胜任何泻药！",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-kiwi",
    "canonicalName": "猕猴桃 / 奇异果（绿果 / 金果）",
    "aliases": [
      "猕猴桃",
      "奇异果",
      "黄金奇异果",
      "绿心猕猴桃"
    ],
    "aliasesPinyin": "猕猴桃 / 奇异果（绿果 / 金果） 猕猴桃 奇异果 黄金奇异果 绿心猕猴桃 mihoutao mht qiyiguo qyg kiwi",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 50,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超高维生素C",
      "天然叶酸",
      "奇异果素膳食纤维",
      "钾"
    ],
    "oneLineVerdict": "🟢 孕早期「叶酸 + 维生素 C 双冠王」水果，酸甜解孕吐又通便！",
    "safeConditionMd": "每天 **1–2 颗**（约 100–150g），饭后半小时吃还能让同餐牛肉铁吸收率翻倍；极少数口腔黏膜过敏者慎食。",
    "medicalRationaleMd": "每 100g 猕猴桃含维 C 约 62–130mg、叶酸约 30–38μg，低 GI 且富含水溶性果胶。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-blueberry",
    "canonicalName": "蓝莓",
    "aliases": [
      "蓝莓",
      "鲜蓝莓"
    ],
    "aliasesPinyin": "蓝莓 蓝莓 鲜蓝莓 lanmei lm blueberry",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 53,
    "mercuryRisk": "low",
    "keyNutrients": [
      "花青素",
      "维生素C",
      "锰",
      "低GI果胶"
    ],
    "oneLineVerdict": "🟢 抗氧化护眼小浆果，GDM 糖妈妈拌无糖酸奶的黄金搭档！",
    "safeConditionMd": "表面白霜是天然果粉无需搓掉，用流动清水认真冲洗 1–2 分钟沥干，每次一小把（**约 50–80g**）。",
    "medicalRationaleMd": "含糖量适中（GI≈53），富含花青素与膳食纤维，免剥皮一口一颗非常适合孕期加餐。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-strawberry",
    "canonicalName": "草莓",
    "aliases": [
      "草莓",
      "奶油草莓",
      "红颜草莓"
    ],
    "aliasesPinyin": "草莓 草莓 奶油草莓 红颜草莓 caomei cm strawberry",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 40,
    "mercuryRisk": "low",
    "keyNutrients": [
      "天然叶酸",
      "高维生素C(比苹果高7倍)",
      "极低GI(≈40)"
    ],
    "oneLineVerdict": "🟢 吃起来甜其实含糖极低（仅约6%，GI=40）！流水冲净后再摘蒂安心吃！",
    "safeConditionMd": "**正确洗法**：先不要揪掉绿叶子（防脏水农残从蒂口渗入果肉），流动自来水冲洗 2 分钟后再摘蒂食用，每日 **8–10 颗（约150g）**。",
    "medicalRationaleMd": "草莓是控糖期最友好的莓果之一，兼具高叶酸与高维 C，香气还能舒缓早孕恶心。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-apple",
    "canonicalName": "苹果（脆苹果 / 红富士）",
    "aliases": [
      "苹果",
      "红富士",
      "阿克苏苹果",
      "蒸苹果"
    ],
    "aliasesPinyin": "苹果（脆苹果 / 红富士） 苹果 红富士 阿克苏苹果 蒸苹果 pingguo pg hongfushi hfs apple",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 36,
    "mercuryRisk": "low",
    "keyNutrients": [
      "果胶",
      "槲皮素",
      "钾"
    ],
    "oneLineVerdict": "🟢 四季最稳妥的低 GI 平安果（GI=36），两餐间吃半个至一个稳血糖！",
    "safeConditionMd": "生吃建议削皮（彻底规避果蜡与表皮农残）；坐月子或腹泻时可隔水蒸熟吃（果胶收敛止泻）。",
    "medicalRationaleMd": "苹果糖分缓慢释放，饱腹感强，是孕期控制体重增长过快的模范水果。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-pear",
    "canonicalName": "梨（秋月梨 / 皇冠梨 / 雪梨）",
    "aliases": [
      "梨",
      "雪梨",
      "秋月梨",
      "香梨",
      "冰糖炖梨(去糖)"
    ],
    "aliasesPinyin": "梨（秋月梨 / 皇冠梨 / 雪梨） 梨 雪梨 秋月梨 香梨 冰糖炖梨(去糖) li l xueli xl qiuyueli qyl xiangli pear",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 36,
    "mercuryRisk": "low",
    "keyNutrients": [
      "85%+充足水分",
      "石细胞粗纤维",
      "钾"
    ],
    "oneLineVerdict": "🟢 清润多汁缓解孕期咽干咳嗽与便秘（辟谣：“分梨”迷信毫无医学依据）！",
    "safeConditionMd": "每次半个至 1 个（约 150–200g）；冬季怕凉或嗓子干痒可切块加川贝外的银耳百合清炖温热喝（少放或不放冰糖）。",
    "medicalRationaleMd": "梨 GI 值仅 36，石细胞不溶性纤维促排便效果明显，绝无伤胎之说。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-cherry",
    "canonicalName": "樱桃 / 车厘子",
    "aliases": [
      "樱桃",
      "车厘子",
      "大樱桃"
    ],
    "aliasesPinyin": "樱桃 / 车厘子 樱桃 车厘子 大樱桃 yingtao yt chelizi clz cherry",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 22,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超低GI(≈22)",
      "花青素",
      "钾",
      "维生素C"
    ],
    "oneLineVerdict": "🟢 水果界最低 GI 代表（GI 仅 22），酸甜护眼！注意：车厘子补铁效率不高，别当补铁药狂吃。",
    "safeConditionMd": "每次 **10–12 颗（约 100g）**，吐掉果核勿嚼碎核仁（果核仁含微量氰苷）；GDM 控糖妈妈也能放心吃几颗。",
    "medicalRationaleMd": "**科学澄清**：车厘子之红源于花青素而非铁（含铁仅 0.3–0.4mg/100g，不足瘦牛肉十分之一），但它超低升糖、富含抗氧化物的优点依然值得推荐。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-orange",
    "canonicalName": "甜橙 / 脐橙 / 沃柑 / 砂糖橘",
    "aliases": [
      "橙子",
      "脐橙",
      "橘子",
      "沃柑",
      "蜜桔",
      "芦柑"
    ],
    "aliasesPinyin": "甜橙 / 脐橙 / 沃柑 / 砂糖橘 橙子 脐橙 橘子 沃柑 蜜桔 芦柑 chengzi cz qicheng qc juzi jz wogan wg orange",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 43,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高维生素C",
      "天然叶酸",
      "柑橘类黄酮",
      "柠檬酸开胃"
    ],
    "oneLineVerdict": "🟢 闻橙皮清香瞬间止孕吐，完整吃果肉补叶酸维 C！（砂糖橘控量防糖分超标）",
    "safeConditionMd": "脐橙每天 1 个（约 150–200g），**直接剥瓣连橘络吃，不要榨成纯橙汁喝**（榨汁丢掉纤维变高游离糖）；高甜砂糖橘每次限 3–4 个。",
    "medicalRationaleMd": "柑橘属水果富含叶酸、钾与天然有机酸，辟谣“吃橘子宝宝得黄疸”——吃太多橘子仅可能让皮肤角质层暂染胡萝卜素黄，与胆红素黄疸毫无关系！",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-pomelo-grapefruit",
    "canonicalName": "柚子 / 红心蜜柚 / 西柚",
    "aliases": [
      "柚子",
      "红心柚",
      "蜜柚",
      "西柚",
      "葡萄柚"
    ],
    "aliasesPinyin": "柚子 / 红心蜜柚 / 西柚 柚子 红心柚 蜜柚 西柚 葡萄柚 youzi yz mihouzi xiyou xy pomelo grapefruit",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 25,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超低GI(25)",
      "高维生素C",
      "天然叶酸",
      "柚皮苷"
    ],
    "oneLineVerdict": "🟢 糖妈妈最爱的超低升糖大果（GI 仅 25），酸甜败火助排便！",
    "safeConditionMd": "每天 **2–3 瓣（约 150–200g）**；**重要药学提醒：若正在服用硝苯地平等特定降压药，请避开「西柚（葡萄柚）」以防 CYP3A4 酶抑制影响药效**。",
    "medicalRationaleMd": "国产文旦柚/蜜柚水分足升糖极慢，是孕中晚期最友好的当季水果之一。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-lemon-kumquat",
    "canonicalName": "鲜柠檬 / 小金桔",
    "aliases": [
      "柠檬",
      "柠檬水",
      "黄柠檬",
      "金桔",
      "青柠"
    ],
    "aliasesPinyin": "鲜柠檬 / 小金桔 柠檬 柠檬水 黄柠檬 金桔 青柠 ningmeng nm jinju jj ningmengshui nms lemon",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 20,
    "mercuryRisk": "low",
    "keyNutrients": [
      "柠檬酸止呕因子",
      "维生素C",
      "柠檬烯芳香油"
    ],
    "oneLineVerdict": "🟢 孕 5–12 周准妈妈随身止吐救星！切片闻香或泡温水喝安全零负担。",
    "safeConditionMd": "表皮用食盐仔细搓洗后切片去籽泡 40°C 温水（不加白糖蜂蜜更控糖），胃溃疡反酸极重时泡淡一点。",
    "medicalRationaleMd": "临床随机对照研究证实：吸入新鲜柠檬精油香气（Limonene）可显著降低妊娠早期恶心呕吐评分。",
    "authorityRefs": "ACOG Nausea and Vomiting of Pregnancy"
  },
  {
    "id": "fruit-avocado",
    "canonicalName": "牛油果（鳄梨）",
    "aliases": [
      "牛油果",
      "鳄梨",
      "牛油果泥"
    ],
    "aliasesPinyin": "牛油果（鳄梨） 牛油果 鳄梨 牛油果泥 niuyouguo nyg eli el avocado",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超高天然叶酸",
      "油酸(单不饱和好脂肪)",
      "钾",
      "维生素E",
      "膳食纤维"
    ],
    "oneLineVerdict": "🟢 几乎不含糖（GI≈15）的「森林奶油」，叶酸与护脑不饱和脂肪极高！",
    "safeConditionMd": "热量较高，每次吃**半个**压泥抹烤全麦吐司或打巴氏鲜奶昔即可；表皮洗净后再切开防外皮细菌带入果肉。",
    "medicalRationaleMd": "半个牛油果即可提供约 80μg 天然叶酸与丰富油酸，促进脂溶性维生素吸收且血糖稳如泰山。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-peach",
    "canonicalName": "水蜜桃 / 油桃 / 黄桃（鲜果）",
    "aliases": [
      "桃子",
      "水蜜桃",
      "油桃",
      "毛桃",
      "脆桃"
    ],
    "aliasesPinyin": "水蜜桃 / 油桃 / 黄桃（鲜果） 桃子 水蜜桃 油桃 毛桃 脆桃 taozi tz shuimitao smt youtao yt peach",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 28,
    "mercuryRisk": "low",
    "keyNutrients": [
      "果胶",
      "钾",
      "低GI(28)"
    ],
    "oneLineVerdict": "🟢 低升糖清甜多汁，彻底洗去表皮桃毛（或削皮）安心吃！",
    "safeConditionMd": "每次 1 个中等大小鲜桃（避开高糖水黄桃罐头）；对桃毛皮肤过敏者让老公帮忙削皮切块。",
    "medicalRationaleMd": "**辟谣“吃桃子宝宝多毛/滑胎”**：桃毛不会长到胎儿身上，正常鲜桃肉温和低 GI（桃仁中药材才禁药用，果肉完全安全！）。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-dragon-fruit",
    "canonicalName": "火龙果（红心 / 白心）",
    "aliases": [
      "火龙果",
      "红心火龙果",
      "白心火龙果"
    ],
    "aliasesPinyin": "火龙果（红心 / 白心） 火龙果 红心火龙果 白心火龙果 huolongguo hlg",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 25,
    "mercuryRisk": "low",
    "keyNutrients": [
      "黑色芝麻状籽粗纤维(强效通便)",
      "甜菜红素",
      "镁"
    ],
    "oneLineVerdict": "🟢 密密麻麻的小黑籽是天然肠道清道夫（含葡萄糖需控量每次半个）！",
    "safeConditionMd": "每次吃**半个（约 150g）**；注意：**吃完红心火龙果次日小便或大便偏淡粉红色是天然「甜菜红素」染色，千万别误以为是血尿或见红吓自己一跳**！",
    "medicalRationaleMd": "火龙果吃起来不甜但所含糖分以易吸收葡萄糖为主，半个既通便又不超标。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-guava",
    "canonicalName": "番石榴（芭乐 / 红心芭乐）",
    "aliases": [
      "芭乐",
      "番石榴",
      "红心芭乐"
    ],
    "aliasesPinyin": "番石榴（芭乐 / 红心芭乐） 芭乐 番石榴 红心芭乐 bale bl fanshiliu fsl guava",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 31,
    "mercuryRisk": "low",
    "keyNutrients": [
      "维生素C之王(约200mg/100g)",
      "高膳食纤维",
      "极低GI(31)",
      "叶酸"
    ],
    "oneLineVerdict": "🟢 华南产科营养师最推崇的「GDM 控糖神仙果」，维 C 极高升糖极慢！",
    "safeConditionMd": "洗净连皮切块每次半个至 1 个；若平时便秘严重，可挖掉中间较硬的芭乐籽吃外圈软果肉。",
    "medicalRationaleMd": "维 C 含量约为柑橘的 4 倍且糖分低、饱腹感极强。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-cherry-tomato",
    "canonicalName": "圣女果（小番茄 / 千禧果）",
    "aliases": [
      "圣女果",
      "小番茄",
      "千禧果",
      "樱桃番茄"
    ],
    "aliasesPinyin": "圣女果（小番茄 / 千禧果） 圣女果 小番茄 千禧果 樱桃番茄 shengnvguo sng xiaofanqie xfq qianxiguo qxg",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "番茄红素",
      "维生素C",
      "叶酸",
      "低热量"
    ],
    "oneLineVerdict": "🟢 下午茶嘴馋想吃甜酸口时的满分零负担零食，每次 10–15 颗无压力！",
    "safeConditionMd": "流动清水逐颗搓洗去蒂现吃。",
    "medicalRationaleMd": "热量与含糖量远低于普通水果，控重控糖妈妈随便吃一小碗也不怕。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-banana",
    "canonicalName": "香蕉（微熟黄蕉）",
    "aliases": [
      "香蕉",
      "帝王蕉",
      "小米蕉"
    ],
    "aliasesPinyin": "香蕉（微熟黄蕉） 香蕉 帝王蕉 小米蕉 xiangjiao xj banana",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 52,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高钾(防腿抽筋)",
      "维生素B6(缓解孕吐)",
      "色氨酸"
    ],
    "oneLineVerdict": "🟢 富含维生素 B6 舒缓晨吐、补钾防抽筋！（切记买熟透香蕉，别吃发涩生香蕉反而便秘！）",
    "safeConditionMd": "每天 **1 根中等香蕉**（控糖妈妈选刚变黄不带黑芝麻斑点的香蕉吃半根，熟透黑斑蕉 GI 升至 60+）；切忌拿生青发涩香蕉通便（含大量鞣酸反而加重便秘）。",
    "medicalRationaleMd": "空腹吃香蕉也不会伤心脏（肾功能正常的孕妇钾代谢完全正常），搭配牛奶燕麦很温和。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-grape",
    "canonicalName": "葡萄 / 提子 / 晴王阳光玫瑰",
    "aliases": [
      "葡萄",
      "巨峰葡萄",
      "阳光玫瑰",
      "提子",
      "蓝宝石葡萄"
    ],
    "aliasesPinyin": "葡萄 / 提子 / 晴王阳光玫瑰 葡萄 巨峰葡萄 阳光玫瑰 提子 蓝宝石葡萄 putao pt tizi tz yangguangmeigui ygmg grape",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 43,
    "mercuryRisk": "low",
    "keyNutrients": [
      "白藜芦醇",
      "有机果酸",
      "钾"
    ],
    "oneLineVerdict": "🟢 酸甜巨峰开胃好，但「阳光玫瑰」等高甜品种含糖达 18%+，必须数着颗吃（每次 8–10 颗）！",
    "safeConditionMd": "剪下带小段果蒂用面粉水+流水冲洗干净，每次一小串 **8–12 颗（≤150g）**，千万别抱着果盘一次炫一斤（极易糖耐翻车）！",
    "medicalRationaleMd": "葡萄所含葡萄糖吸收快，适量即绿灯，一盆不限量则血糖飙升；另外辟谣“吃葡萄宝宝眼睛大”——眼睛大小纯靠爸妈基因！",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-loquat-mulberry-bayberry",
    "canonicalName": "枇杷 / 桑葚 / 杨梅 / 无花果（鲜果洗净）",
    "aliases": [
      "枇杷",
      "桑葚",
      "杨梅",
      "鲜无花果"
    ],
    "aliasesPinyin": "枇杷 / 桑葚 / 杨梅 / 无花果（鲜果洗净） 枇杷 桑葚 杨梅 鲜无花果 pipa pp sangshen ss yangmei ym wuhuaguo whg",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 40,
    "mercuryRisk": "low",
    "keyNutrients": [
      "花青素",
      "有机酸开胃",
      "胡萝卜素",
      "膳食纤维"
    ],
    "oneLineVerdict": "🟢 时令酸甜浆果非常开胃助消化，杨梅桑葚用淡盐水泡 10 分钟冲净果蝇幼虫即可安心吃！",
    "safeConditionMd": "当季新鲜购买现洗现吃，每次一小把（**100–150g**），枇杷核不可咬破食用。",
    "medicalRationaleMd": "时令鲜果富含植物多酚与有机酸，缓解孕早期口淡食欲不振。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-cantaloupe-melon",
    "canonicalName": "哈密瓜 / 羊角蜜 / 香瓜（现切现吃）",
    "aliases": [
      "哈密瓜",
      "香瓜",
      "甜瓜",
      "羊角蜜"
    ],
    "aliasesPinyin": "哈密瓜 / 羊角蜜 / 香瓜（现切现吃） 哈密瓜 香瓜 甜瓜 羊角蜜 hamigua hmg xianggua xg tiangua tg yangjiaomi yjm",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 56,
    "mercuryRisk": "low",
    "keyNutrients": [
      "β-胡萝卜素",
      "钾",
      "水分"
    ],
    "oneLineVerdict": "🟢 现剖现吃每次 1–2 小块（≤150g）清甜补钾；**严禁吃冰箱冷藏隔夜未加热的切块哈密瓜**！",
    "safeConditionMd": "切瓜前先用洗洁精和刷子刷洗粗糙网纹外皮（哈密瓜外皮网纹极易藏匿李斯特菌，一刀切下去会带入果肉！），切开后家人分食当顿吃完。",
    "medicalRationaleMd": "FDA 曾多次发布预切哈密瓜李斯特菌召回通报：现洗外皮现切即绿灯，超市冷柜果切盒或隔夜敞放则变红灯。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "fruit-passionfruit",
    "canonicalName": "百香果（西番莲）",
    "aliases": [
      "百香果",
      "西番莲",
      "鸡蛋果"
    ],
    "aliasesPinyin": "百香果（西番莲） 百香果 西番莲 鸡蛋果 baixiangguo bxg xifanlian xfl",
    "category": "时令水果",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 20,
    "mercuryRisk": "low",
    "keyNutrients": [
      "浓郁芳香酯止吐",
      "超高膳食纤维(籽)",
      "维生素C",
      "叶酸"
    ],
    "oneLineVerdict": "🟢 孕吐期自制零咖啡因果饮天花板！低糖高维 C 极推荐。",
    "safeConditionMd": "每天 **1–2 个**挖肉冲温水或气泡水，脆籽可嚼食助通便（胃炎疼痛期可滤籽喝汁）。",
    "medicalRationaleMd": "百香果含糖低、芳香开胃物质极其丰富，帮无数孕早期的准妈妈顺利喝够每日饮水量。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-watermelon",
    "canonicalName": "西瓜（现开现吃定量）",
    "aliases": [
      "西瓜",
      "麒麟瓜",
      "无籽西瓜"
    ],
    "aliasesPinyin": "西瓜（现开现吃定量） 西瓜 麒麟瓜 无籽西瓜 xigua xg watermelon",
    "category": "时令水果",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 72,
    "mercuryRisk": "low",
    "keyNutrients": [
      "番茄红素",
      "瓜氨酸",
      "92%水分"
    ],
    "oneLineVerdict": "🟡 **科学辟谣：西瓜不滑胎！** 标黄仅因：① 升糖指数高（GI=72）易爆血糖；② **隔夜冰镇切半西瓜极易滋生李斯特菌**！",
    "safeConditionMd": "**安全吃瓜三原则**：① 买小个头麒麟瓜，洗净外皮干净刀砧现切现吃，每次 **1–2 小三角块（约 150–200g）**；② 绝不拿勺子挖半个吃不完塞回冰箱明天接着挖；③ 糖耐前后及 GDM 妈妈严控份量。",
    "medicalRationaleMd": "**破除谣言**：所谓“吃西瓜寒凉流产”多是因为夏季吃了被切肉菜刀污染、在冰箱冷藏室繁殖了大量李斯特菌/沙门氏菌的隔夜冰西瓜导致急性感染性腹泻宫缩！按卫生控量吃非常清爽。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "fruit-lychee",
    "canonicalName": "荔枝",
    "aliases": [
      "荔枝",
      "妃子笑",
      "白糖罂",
      "桂味荔枝"
    ],
    "aliasesPinyin": "荔枝 荔枝 妃子笑 白糖罂 桂味荔枝 lizhi lz feizixiao fzx lychee",
    "category": "时令水果",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "high",
    "giValue": 70,
    "mercuryRisk": "low",
    "keyNutrients": [
      "维生素C",
      "高果糖葡萄糖"
    ],
    "oneLineVerdict": "🟡 高糖高 GI，且空腹狂吃易引发低血糖反应（荔枝病），**饭后吃每次限 5–6 颗**！",
    "safeConditionMd": "切勿空腹大量吃未完全熟透的荔枝，每次剥 5 颗尝鲜即止，GDM 糖妈妈建议少吃。",
    "medicalRationaleMd": "荔枝含糖量达 16%–20%，且含次甘氨酸 A，空腹暴食可引发反跳性低血糖头晕及血糖剧烈过山车。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-durian",
    "canonicalName": "榴莲",
    "aliases": [
      "榴莲",
      "金枕榴莲",
      "猫山王"
    ],
    "aliasesPinyin": "榴莲 榴莲 金枕榴莲 猫山王 liulian ll maoshanwang msw durian",
    "category": "时令水果",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "medium",
    "giValue": 49,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高热量高糖高钾",
      "叶酸",
      "膳食纤维"
    ],
    "oneLineVerdict": "🟡 谣言说“一只榴莲三只鸡长胎神果”结果吃成巨大儿+妊娠糖尿病！每次解馋限 **1 小瓣（≤50g）**！",
    "safeConditionMd": "每 100g 榴莲热量高达 **150 千卡（顶一碗多米饭！）**、含糖约 27%；胎儿偏小需追重妈妈可偶吃一小块，正常体重与控糖妈妈务必浅尝辄止。",
    "medicalRationaleMd": "榴莲营养丰富但能量密度冠绝水果界，孕中晚期狂吃榴莲是产科门诊“胎儿偏大难顺产”和糖耐不过的头号元凶。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-longan",
    "canonicalName": "桂圆 / 龙眼（鲜果）",
    "aliases": [
      "桂圆",
      "龙眼",
      "鲜龙眼"
    ],
    "aliasesPinyin": "桂圆 / 龙眼（鲜果） 桂圆 龙眼 鲜龙眼 guiyuan gy longyan ly",
    "category": "时令水果",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 72,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高葡萄糖蔗糖",
      "钾",
      "维生素C"
    ],
    "oneLineVerdict": "🟡 没传言那么恐怖（误吃两三颗绝不会流产），但含糖极高约 17%+ 且温燥易便秘咽痛，**每次 ≤ 3–5 颗**！",
    "safeConditionMd": "血糖偏高、容易口干上火便秘或有先兆流产出血调理期的妈妈建议不吃，改吃蓝莓樱桃。",
    "medicalRationaleMd": "现代营养学视角下桂圆主要是超高糖水果，过量食用加重孕期阴虚内热便秘与血糖负担，并无确切直接致畸毒素，偶吃两颗无需焦虑。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-mango-pineapple",
    "canonicalName": "芒果 / 菠萝 / 凤梨",
    "aliases": [
      "芒果",
      "台农芒",
      "菠萝",
      "凤梨"
    ],
    "aliasesPinyin": "芒果 / 菠萝 / 凤梨 芒果 台农芒 菠萝 凤梨 mangguo mg boluo bl fengli fl mango pineapple",
    "category": "时令水果",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "medium",
    "giValue": 58,
    "mercuryRisk": "low",
    "keyNutrients": [
      "β-胡萝卜素",
      "维生素C",
      "菠萝蛋白酶"
    ],
    "oneLineVerdict": "🟡 既往不过敏者每次吃 **100–150g** 完全可以；注意芒果漆树科致敏与高糖！",
    "safeConditionMd": "芒果切成网格小丁用叉子吃避免芒果汁沾染嘴唇四周（防芒果皮炎）；菠萝泡淡盐水或选免泡凤梨，胃酸过多时饭后吃。",
    "medicalRationaleMd": "**辟谣“吃芒果宝宝湿疹胎毒”**：母体孕期刻意回避常见易敏食物并不能预防婴儿湿疹（除非妈妈本人吃芒果过敏！）。",
    "authorityRefs": "ACOG / AAP 食物过敏预防指南"
  },
  {
    "id": "fruit-ripe-papaya",
    "canonicalName": "完全熟透的红心木瓜",
    "aliases": [
      "熟木瓜",
      "红心木瓜",
      "木瓜牛奶(熟)"
    ],
    "aliasesPinyin": "完全熟透的红心木瓜 熟木瓜 红心木瓜 木瓜牛奶(熟) shumugua smg mugua mg papaya",
    "category": "时令水果",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 59,
    "mercuryRisk": "low",
    "keyNutrients": [
      "β-胡萝卜素",
      "维生素C",
      "叶酸"
    ],
    "oneLineVerdict": "🟡 **严格区分熟度**：完全熟透橙软的甜木瓜木瓜蛋白酶已微乎其微，少量吃几块无妨；**未熟青木瓜严禁吃**！",
    "safeConditionMd": "如果不确定餐厅木瓜炖品用的是不是半生木瓜，孕早期稳妥起见直接选哈密瓜或芒果替代；月子与哺乳期熟木瓜炖牛奶则可安心吃。",
    "medicalRationaleMd": "实验证实未成熟青木瓜乳汁中的高浓度木瓜蛋白酶（Papain）具有类催产素与前列腺素样刺激子宫收缩作用，完全熟透果肉虽大幅降低但孕早期仍建议审慎控量。",
    "authorityRefs": "British Journal of Nutrition (Papaya in pregnancy study) / NHS"
  },
  {
    "id": "fruit-persimmon",
    "canonicalName": "柿子 / 脆柿 / 柿饼",
    "aliases": [
      "柿子",
      "脆柿子",
      "软柿子",
      "柿饼"
    ],
    "aliasesPinyin": "柿子 / 脆柿 / 柿饼 柿子 脆柿子 软柿子 柿饼 shizi sz cuishizi csz shibing sb",
    "category": "时令水果",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "medium",
    "giValue": 62,
    "mercuryRisk": "low",
    "keyNutrients": [
      "胡萝卜素",
      "维生素C",
      "单宁鞣酸预警"
    ],
    "oneLineVerdict": "🟡 选完全脱涩甜脆柿在**饭后吃半个至 1 个**；**严禁空腹吃发涩柿子或与螃蟹高蛋白同顿狂吃（防胃柿石）**！",
    "safeConditionMd": "去皮食用（鞣酸大多集中在柿子皮里），柿饼表面白霜含糖极高控糖期勿吃。",
    "medicalRationaleMd": "鞣酸在胃酸作用下与蛋白质结合易形成坚硬胃柿石引发幽门梗阻胃痛，且鞣酸会妨碍铁剂吸收，补铁妈妈尽量少吃。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-sugarcane-mangosteen",
    "canonicalName": "山竹 / 新鲜白净甘蔗",
    "aliases": [
      "山竹",
      "甘蔗",
      "青皮甘蔗"
    ],
    "aliasesPinyin": "山竹 / 新鲜白净甘蔗 山竹 甘蔗 青皮甘蔗 shanzhu sz ganzhe gz",
    "category": "时令水果",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 70,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高蔗糖水分"
    ],
    "oneLineVerdict": "🟡 甘蔗汁含糖近 18% 极易让孕期血糖失控，偶嚼两节解渴即可；**一旦甘蔗果肉发红发暗有一丁点酒糟味立即扔掉**！",
    "safeConditionMd": "山竹每次限 2–3 瓣；甘蔗绝不喝街边鲜榨甘蔗汁（高糖+机器细菌）。",
    "medicalRationaleMd": "霉变红心甘蔗含剧毒神经毒素，正常白净甘蔗则纯粹因高蔗糖需控量。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "fruit-green-unripe-papaya",
    "canonicalName": "青木瓜 / 泰式青木瓜沙拉（Som Tum）",
    "aliases": [
      "青木瓜",
      "生木瓜沙拉",
      "泰式木瓜丝"
    ],
    "aliasesPinyin": "青木瓜 / 泰式青木瓜沙拉（Som Tum） 青木瓜 生木瓜沙拉 泰式木瓜丝 qingmugua qmg shengmugua smg",
    "category": "时令水果",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 35,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 未成熟青木瓜富含高活性乳汁木瓜蛋白酶，可诱发子宫异常收缩，孕期严禁食用！",
    "safeConditionMd": "去东南亚泰餐厅点菜请避开青木瓜舂沙拉（且常配生蟹/虾酱）。",
    "medicalRationaleMd": "动物与离体子宫平滑肌研究证实，青木瓜乳胶具有显著催产素样促宫缩效应，早孕与晚孕均列为禁忌。",
    "authorityRefs": "British Journal of Nutrition / 中华围产营养参考"
  },
  {
    "id": "fruit-precut-cold-fruit-box",
    "canonicalName": "超市冷柜久置果切拼盘 / 隔夜敞放冰西瓜",
    "aliases": [
      "果切盒",
      "超市切块水果",
      "外卖果切",
      "隔夜冰西瓜"
    ],
    "aliasesPinyin": "超市冷柜久置果切拼盘 / 隔夜敞放冰西瓜 果切盒 超市切块水果 外卖果切 隔夜冰西瓜 guoqie gq guoqiehe gqh geiyexigua gyxg",
    "category": "时令水果",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "medium",
    "giValue": 60,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 预切果盘经过多人刀具砧板并在冷柜长时间存放，是李斯特菌与沙门氏菌重灾区，孕期禁买！",
    "safeConditionMd": "买整颗完整水果回家，用自己干净的水果刀现洗现切当顿吃完！",
    "medicalRationaleMd": "果肉甜汁营养丰富且不再经高温加热，一旦切瓜刀污染李斯特菌，在 4°C 冷柜放置数小时细菌量即可成倍增长。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "fruit-moldy-fruit-red-cane",
    "canonicalName": "局部发霉腐烂水果（削掉烂处剩下的部分）/ 红心霉变甘蔗",
    "aliases": [
      "烂苹果削掉吃",
      "发霉水果",
      "红心甘蔗"
    ],
    "aliasesPinyin": "局部发霉腐烂水果（削掉烂处剩下的部分）/ 红心霉变甘蔗 烂苹果削掉吃 发霉水果 红心甘蔗 fameishuiguo fmsg hongxinganzhe hxgz",
    "category": "时令水果",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 水果烂了一小块，肉眼看不见的「展青霉素」早已扩散到整颗好肉里！红心甘蔗含致命神经毒素，严禁省钱继续吃！",
    "safeConditionMd": "发现霉斑腐烂整颗直接扔掉，绝不“削掉烂的一半给家里人吃”。",
    "medicalRationaleMd": "展青霉素（Patulin）具有肾毒性与潜在致畸致突变性；霉变甘蔗节菱孢霉产生的**3-硝基丙酸**可在数十分钟内引发中枢神经不可逆损伤。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "drink-warm-water",
    "canonicalName": "温白开水 / 纯净矿泉水",
    "aliases": [
      "白开水",
      "温水",
      "矿泉水",
      "纯净水"
    ],
    "aliasesPinyin": "温白开水 / 纯净矿泉水 白开水 温水 矿泉水 纯净水 baikaishui bks wenshui ws kuangquanshui kqs water",
    "category": "饮品奶茶",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "零负担细胞水合",
      "维持羊水循环与血容量"
    ],
    "oneLineVerdict": "🟢 孕期最好的基础饮品！每日推荐温和饮水 **1700–1900ml（约 8 杯）**。",
    "safeConditionMd": "小口慢饮分摊全天；孕吐期可避开饭点，在两餐之间喝（干湿分离防吐），睡前 1 小时少喝减少起夜。",
    "medicalRationaleMd": "足量饮水有助于维持羊水动态更新、预防孕期高发的尿路感染、假性宫缩与便秘。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-pasteurized-milk",
    "canonicalName": "巴氏杀菌鲜牛奶（冷藏巴氏奶）",
    "aliases": [
      "巴氏奶",
      "鲜牛奶",
      "冷藏纯牛奶",
      "巴氏杀菌乳",
      "每日鲜语",
      "光明优倍"
    ],
    "aliasesPinyin": "巴氏杀菌鲜牛奶（冷藏巴氏奶） 巴氏奶 鲜牛奶 冷藏纯牛奶 巴氏杀菌乳 每日鲜语 光明优倍 bashixiannai bsxn xianniunai xnn bashinai bsn niunai nn milk",
    "category": "饮品奶茶",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 27,
    "mercuryRisk": "low",
    "keyNutrients": [
      "最佳吸收钙(约105–120mg/100ml)",
      "优质乳清酪蛋白",
      "维生素B2"
    ],
    "oneLineVerdict": "🟢 孕期补钙第 1 主力！认准包装印有「巴氏杀菌乳」且全程冷链保存，早晚各 1 杯超安心！",
    "safeConditionMd": "孕早期每日 **300ml**，孕中晚期每日 **300–500ml**；怕冰凉可隔温水泡热至 45°C（勿煮沸过久破坏活性乳铁蛋白），**与铁剂服用间隔 2 小时**。",
    "medicalRationaleMd": "巴氏杀菌（72–85°C）已 100% 彻底杀灭李斯特菌、布鲁氏菌与结核杆菌，同时最大化保留风味与维生素，乳钙吸收率远高于碳酸钙片！",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-uht-pure-milk",
    "canonicalName": "常温纯牛奶（UHT 超高温灭菌乳）",
    "aliases": [
      "纯牛奶",
      "常温奶",
      "特仑苏",
      "金典纯牛奶",
      "脱脂牛奶",
      "低脂牛奶"
    ],
    "aliasesPinyin": "常温纯牛奶（UHT 超高温灭菌乳） 纯牛奶 常温奶 特仑苏 金典纯牛奶 脱脂牛奶 低脂牛奶 chunniunai cnn changwennai cwn dishiNiunai",
    "category": "饮品奶茶",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 27,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高钙",
      "优质蛋白",
      "常温便携"
    ],
    "oneLineVerdict": "🟢 配料表只有「生牛乳」3 个字的常温纯牛奶完全安全，上班外出随身带一盒极方便！",
    "safeConditionMd": "注意避开配料表第一位是“水、白砂糖”的含乳饮料（如营养快线、甜味早餐奶）；控重或高血脂妈妈可选低脂纯牛奶。",
    "medicalRationaleMd": "超高温瞬时灭菌对核心营养素（钙与蛋白质）几乎零损耗，开盒即饮安全无菌。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-pasteurized-yogurt",
    "canonicalName": "巴氏杀菌无糖酸奶 / 希腊酸奶",
    "aliases": [
      "酸奶",
      "无糖酸奶",
      "希腊酸奶",
      "老酸奶(低糖)",
      "简爱0蔗糖"
    ],
    "aliasesPinyin": "巴氏杀菌无糖酸奶 / 希腊酸奶 酸奶 无糖酸奶 希腊酸奶 老酸奶(低糖) 简爱0蔗糖 suannai sn wutangsuannai wtsn xilasuannai xlsn yogurt",
    "category": "饮品奶茶",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 35,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高吸收乳酸钙",
      "活性益生菌",
      "浓缩乳蛋白",
      "乳糖已分解"
    ],
    "oneLineVerdict": "🟢 乳糖不耐受、一喝牛奶就咕噜拉肚子妈妈的补钙救星！优选「0添加蔗糖」款。",
    "safeConditionMd": "从冰箱拿出静置 10 分钟回温再喝不刺激肠胃，拌蓝莓坚果就是完美晚间控糖加餐（小心风味酸奶每小杯藏着 3–4 块方糖！）。",
    "medicalRationaleMd": "乳酸菌已将乳糖分解为乳酸并促进钙离子溶解吸收，还能调节孕期肠道微生态。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-lactose-free-milk",
    "canonicalName": "零乳糖牛奶（舒化奶）",
    "aliases": [
      "舒化奶",
      "零乳糖纯牛奶"
    ],
    "aliasesPinyin": "零乳糖牛奶（舒化奶） 舒化奶 零乳糖纯牛奶 shuhuanai shn lingrutangniunai lrtnn",
    "category": "饮品奶茶",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 30,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高钙",
      "优质乳蛋白",
      "零腹胀"
    ],
    "oneLineVerdict": "🟢 通过乳糖酶预分解乳糖，喝普通牛奶胀气腹泻的准妈妈可完全放心用它补钙！",
    "safeConditionMd": "选无额外加糖的原味高钙型舒化奶，每日 250–500ml。",
    "medicalRationaleMd": "营养价值与普通纯牛奶完全一致，微甜感来自乳糖分解后的半乳糖与葡萄糖而非额外加糖。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-cooked-soy-milk",
    "canonicalName": "自制/现磨全熟无糖豆浆",
    "aliases": [
      "豆浆",
      "无糖豆浆",
      "黑豆浆"
    ],
    "aliasesPinyin": "自制/现磨全熟无糖豆浆 豆浆 无糖豆浆 黑豆浆 doujiang dj wutangdoujiang wtdj heidoujiang hdj soymilk",
    "category": "饮品奶茶",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 20,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质大豆蛋白",
      "大豆卵磷脂",
      "B族维生素",
      "低GI"
    ],
    "oneLineVerdict": "🟢 清爽零胆固醇高蛋白早餐饮品！注意：**豆浆钙含量仅为牛奶的 1/10，不能完全替代牛奶补钙**。",
    "safeConditionMd": "自家破壁机煮豆浆必须走完完整高温熬煮程序（**豆浆在 80°C 会产生大量泡沫“假沸”，必须真沸腾后再续煮 5–8 分钟彻底破坏皂苷！**）。",
    "medicalRationaleMd": "彻底煮熟的无糖豆浆平缓血糖极好，与全麦包、水煮蛋搭配堪称控糖黄金早餐。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-coconut-water",
    "canonicalName": "100% 纯天然椰子水（椰青水）",
    "aliases": [
      "椰子水",
      "椰青",
      "纯椰水"
    ],
    "aliasesPinyin": "100% 纯天然椰子水（椰青水） 椰子水 椰青 纯椰水 yezishui yzs yeqing yq coconutwater",
    "category": "饮品奶茶",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 50,
    "mercuryRisk": "low",
    "keyNutrients": [
      "天然钾钠镁电解质",
      "清爽补水"
    ],
    "oneLineVerdict": "🟢 孕吐剧烈吐后补电解质、或夏天解渴的天然无咖啡因好水！（注意与高糖白稠「椰汁/椰树椰奶」区分）",
    "safeConditionMd": "认准配料表仅有「100% 椰子水」的冷藏/常温款（或现开新鲜椰青当顿喝完，**绝不喝开口隔夜变味发粉红的坏椰青，防椰毒假单胞菌中毒！**），每次 200–250ml。",
    "medicalRationaleMd": "纯椰子水热量低（约 19kcal/100ml）富含钾离子；注意一旦现开椰子水有酸臭异味必须立即丢弃。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "drink-sparkling-soda-water",
    "canonicalName": "原味无糖苏打水 / 天然气泡矿泉水",
    "aliases": [
      "苏打水",
      "无糖苏打水",
      "气泡水",
      "巴黎水"
    ],
    "aliasesPinyin": "原味无糖苏打水 / 天然气泡矿泉水 苏打水 无糖苏打水 气泡水 巴黎水 sudashui sds wutangsudashui wtsds qipaoshui qps",
    "category": "饮品奶茶",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "弱碱性舒缓胃酸",
      "零糖零卡零咖啡因"
    ],
    "oneLineVerdict": "🟢 孕早期反胃胃酸泛涌、嘴里没味时的救命水！挤两片鲜柠檬加冰块/常温超爽口。",
    "safeConditionMd": "看配料表选**「水 + 碳酸氢钠（和/或二氧化碳）」无糖无代糖无咖啡因**款；胃胀气严重者先把气晃掉一半再喝。",
    "medicalRationaleMd": "弱碱性碳酸氢钠能温和中和食管反流胃酸，零热量零咖啡因。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-barley-corn-silk-tea",
    "canonicalName": "无糖大麦茶 / 玉米须水 / 荞麦茶",
    "aliases": [
      "大麦茶",
      "苦荞茶",
      "玉米须茶"
    ],
    "aliasesPinyin": "无糖大麦茶 / 玉米须水 / 荞麦茶 大麦茶 苦荞茶 玉米须茶 damaicha dmc kuqiaocha kqc yumixushui ymxs",
    "category": "饮品奶茶",
    "pregnancyLevel": "green",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "零咖啡因谷物茶香",
      "利水钾元素"
    ],
    "oneLineVerdict": "🟢 0 咖啡因！烤麦香非常适合孕期替代浓茶与咖啡解腻（注：哺乳期若追奶勿大量喝浓炒麦芽水）。",
    "safeConditionMd": "饭馆里温热的淡大麦茶与苦荞茶孕期完全可以安心喝 1–2 杯（日常家常大麦茶远非中药房大剂量生炒麦芽汤，孕期喝不致流产）。",
    "medicalRationaleMd": "完全不含茶叶咖啡因与茶碱，不影响铁吸收也不影响夜间睡眠。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-maternal-milk-powder",
    "canonicalName": "孕妇配方奶粉",
    "aliases": [
      "孕妇奶粉",
      "妈妈奶粉"
    ],
    "aliasesPinyin": "孕妇配方奶粉 孕妇奶粉 妈妈奶粉 yunfunaifen yfnf mamanaifen mmnf",
    "category": "饮品奶茶",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 35,
    "mercuryRisk": "low",
    "keyNutrients": [
      "强化叶酸/铁/钙/DHA",
      "蛋白质"
    ],
    "oneLineVerdict": "🟢 孕吐喝不下纯牛奶或食补不足时的便捷补充，但**若已在吃复合孕妇维生素（爱乐维等）请核对叶酸与维 A 别重复超标**！",
    "safeConditionMd": "优选低GI无蔗糖配方孕妇奶粉，温水冲调每日 1–2 杯。",
    "medicalRationaleMd": "科学配比营养素，仅需留意与口服补剂叠加剂量及部分甜味款热量。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-lemon-ginger-infusion",
    "canonicalName": "自制鲜柠檬百香果水 / 陈皮生姜温水",
    "aliases": [
      "柠檬水",
      "生姜水",
      "陈皮水",
      "柠檬百香果"
    ],
    "aliasesPinyin": "自制鲜柠檬百香果水 / 陈皮生姜温水 柠檬水 生姜水 陈皮水 柠檬百香果 ningmengshui nms shengjiangshui sjs chenpishui cps",
    "category": "饮品奶茶",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [
      "维生素C",
      "天然姜辣素止吐",
      "零咖啡因"
    ],
    "oneLineVerdict": "🟢 孕早期反胃恶心与日常补水最安心的天然风味水！",
    "safeConditionMd": "新鲜切片用 45–60°C 温水冲泡，少糖或无糖。",
    "medicalRationaleMd": "天然果酸与挥发油舒缓迷走神经恶心反射，安全温和。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-americano-coffee",
    "canonicalName": "美式咖啡（现磨浓缩加水）",
    "aliases": [
      "咖啡",
      "美式咖啡",
      "冰美式",
      "黑咖啡",
      "手冲咖啡"
    ],
    "aliasesPinyin": "美式咖啡（现磨浓缩加水） 咖啡 美式咖啡 冰美式 黑咖啡 手冲咖啡 kafei kf meishikafei mskf bingmeishi bms heikafei hkf coffee",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "咖啡因定量管控(≤200mg/日)"
    ],
    "oneLineVerdict": "🟡 **不搞一刀切恐吓！** 国际权威指南共识：孕期与哺乳期**每日咖啡因总摄入量 ≤ 200mg 安全**（约等于 **1 小杯/中杯 355ml 美式咖啡**）！",
    "safeConditionMd": "**实用换算尺**：星巴克/瑞幸标准 1 份浓缩（Single Shot）含咖啡因约 **75–90mg**，中杯美式（2份浓缩）约 **150mg**（刚好在 200mg 安全线内，**大杯/超大杯美式常超 225–300mg 请勿点！**）；建议上午餐后喝、改点「半因/低因 Decaf」更从容，当天喝了咖啡就别再喝奶茶浓茶可乐叠加！",
    "medicalRationaleMd": "ACOG、NHS 与 EFSA 汇总大规模队列研究确认：每日咖啡因 ≤200mg 不增加流产或早产风险；但胎盘缺乏代谢咖啡因的 CYP1A2 酶，胎儿半衰期长，超量（>300mg/d）与胎儿生长受限风险相关。职场准妈妈偶尔需要半杯提神完全不必内疚！",
    "authorityRefs": "ACOG Committee Opinion (Caffeine ≤200mg/day) / NHS / EFSA"
  },
  {
    "id": "drink-latte-cappuccino",
    "canonicalName": "拿铁咖啡 / 卡布奇诺 / 澳白（巴氏鲜奶底）",
    "aliases": [
      "拿铁",
      "热拿铁",
      "生椰拿铁",
      "燕麦拿铁",
      "卡布奇诺"
    ],
    "aliasesPinyin": "拿铁咖啡 / 卡布奇诺 / 澳白（巴氏鲜奶底） 拿铁 热拿铁 生椰拿铁 燕麦拿铁 卡布奇诺 natie nt renatie rnt shengyenatie synt kabuqinuo kbqn latte",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 25,
    "mercuryRisk": "low",
    "keyNutrients": [
      "巴氏奶钙质",
      "咖啡因定量管控(≤200mg/日)"
    ],
    "oneLineVerdict": "🟡 比纯美式更温和护胃且顺带补半杯牛奶！点**「小杯/中杯 + 单份浓缩（少一泵咖啡液）+ 不另外加糖」**咖啡因仅约 75–95mg！",
    "safeConditionMd": "下单备注：**「换低因豆（Decaf）或只要 1 份浓缩 Shot、巴氏纯牛奶底、不加糖浆」**；**注意避开含酒精的「酱香拿铁/百利甜拿铁」**！",
    "medicalRationaleMd": "1 份意式浓缩兑 200ml 巴氏鲜奶的拿铁，咖啡因不到全天安全上限的一半，非常友好的解馋方案。",
    "authorityRefs": "ACOG Committee Opinion (Caffeine ≤200mg/day) / NHS / EFSA"
  },
  {
    "id": "drink-decaf-coffee",
    "canonicalName": "低因咖啡（Decaf 脱因咖啡）",
    "aliases": [
      "低因美式",
      "低因拿铁",
      "脱因咖啡"
    ],
    "aliasesPinyin": "低因咖啡（Decaf 脱因咖啡） 低因美式 低因拿铁 脱因咖啡 diyinkafei dykf diyinnatie dynt decaf",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "微量咖啡因(仅2–15mg/杯)",
      "咖啡醇香"
    ],
    "oneLineVerdict": "🟡 脱除了 97% 以上咖啡因（一杯仅含约 5–12mg），重度咖啡爱好者孕期与哺乳期的最优平替！",
    "safeConditionMd": "选择二氧化碳超临界或瑞士水洗法脱因咖啡豆，配巴氏鲜奶每日 1 杯毫无压力。",
    "medicalRationaleMd": "保留现磨咖啡香气愉悦心情，同时几乎消除了咖啡因对睡眠、心率与铁吸收的干扰。",
    "authorityRefs": "ACOG Committee Opinion (Caffeine ≤200mg/day) / NHS / EFSA"
  },
  {
    "id": "drink-bubble-milk-tea",
    "canonicalName": "珍珠奶茶 / 波霸奶茶 / 芋泥奶茶",
    "aliases": [
      "奶茶",
      "珍珠奶茶",
      "一点点奶茶",
      "喜茶",
      "古茗",
      "茶百道"
    ],
    "aliasesPinyin": "珍珠奶茶 / 波霸奶茶 / 芋泥奶茶 奶茶 珍珠奶茶 一点点奶茶 喜茶 古茗 茶百道 naicha nc zhenzhunaicha zznc xicha xc",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "high",
    "giValue": 75,
    "mercuryRisk": "low",
    "keyNutrients": [
      "隐形高咖啡因预警!",
      "高游离糖",
      "植脂末预警"
    ],
    "oneLineVerdict": "🟡 **隐藏雷点提醒：一杯网红港式/浓茶底奶茶的咖啡因往往高达 130–280mg（比美式咖啡还猛！）**！",
    "safeConditionMd": "**孕妇安心点奶茶公式**：① 认准**「真牛乳/鲜奶底」**拒绝植脂末奶精；② 选**「轻乳茶小杯 / 去茶底纯黑糖鲜奶 / 水果酸奶昔」**；③ 糖度选**「不另外加糖或三分糖」**，珍珠芋圆高碳水少加，每两周解馋 1 次小杯即可。",
    "medicalRationaleMd": "上海市消保委实测显示多款网红奶茶因使用高浓度红茶碎长时间萃煮，单杯咖啡因均值超 150mg、最高破 300mg，加上 30–50g 游离果葡糖浆，既易导致准妈妈整夜心慌失眠又冲击血糖。",
    "authorityRefs": "ACOG Committee Opinion (Caffeine ≤200mg/day) / NHS / EFSA"
  },
  {
    "id": "drink-fresh-leaf-milk-tea",
    "canonicalName": "原叶鲜奶茶（霸王茶姬伯牙绝弦等同类）",
    "aliases": [
      "霸王茶姬",
      "伯牙绝弦",
      "茶颜悦色",
      "茉莉奶绿",
      "鲜奶茶"
    ],
    "aliasesPinyin": "原叶鲜奶茶（霸王茶姬伯牙绝弦等同类） 霸王茶姬 伯牙绝弦 茶颜悦色 茉莉奶绿 鲜奶茶 bawangchaji bwcj boyajuexian byjx chayanyuese cyys xiannaicha xnc",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "medium",
    "giValue": 50,
    "mercuryRisk": "low",
    "keyNutrients": [
      "真牛乳无反式脂肪",
      "原叶茶多酚与咖啡因(约100–160mg/大杯)"
    ],
    "oneLineVerdict": "🟡 奶基底升级成了无反式脂肪优质牛乳，但原叶绿茶/乌龙茶底仍含 **100–150mg 咖啡因**，建议选**中杯、不另外加糖、中午前喝**（或选官方标注「无咖啡因」系列）！",
    "safeConditionMd": "查看品牌小程序「热量与咖啡因计算器」，优选无咖啡因草本牛乳款或中杯不超一日上限，别和咖啡同天喝，更别晚上喝防失眠。",
    "medicalRationaleMd": "无氢化植物油是巨大进步，唯一需管理的是茶碱咖啡因与正餐铁剂错开 2 小时（茶多酚鞣酸会抑制铁吸收）。",
    "authorityRefs": "ACOG Committee Opinion (Caffeine ≤200mg/day) / NHS / EFSA"
  },
  {
    "id": "drink-lemon-black-green-tea",
    "canonicalName": "手打渣男柠檬茶 / 鸭屎香柠檬茶 / 冻柠茶",
    "aliases": [
      "手打柠檬茶",
      "柠檬红茶",
      "鸭屎香柠檬茶",
      "港式冻柠茶"
    ],
    "aliasesPinyin": "手打渣男柠檬茶 / 鸭屎香柠檬茶 / 冻柠茶 手打柠檬茶 柠檬红茶 鸭屎香柠檬茶 港式冻柠茶 shoudaningmengcha sdnmc ningmengcha nmc dongningcha dnc",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "high",
    "giValue": 70,
    "mercuryRisk": "low",
    "keyNutrients": [
      "浓茶底咖啡因",
      "高果糖糖浆"
    ],
    "oneLineVerdict": "🟡 外售手打柠檬茶靠大量果糖糖浆压制浓乌龙/浓红茶涩味（一杯糖量常超 40g！），建议**在家用鲜柠檬+百香果+温水自制零咖啡因版**！",
    "safeConditionMd": "实在外购选小杯三分糖少冰，喝一半解馋即可。",
    "medicalRationaleMd": "浓茶单宁阻碍孕期铁钙吸收，高果葡糖浆促进肝脏脂质合成升高尿酸与血糖。",
    "authorityRefs": "ACOG Committee Opinion (Caffeine ≤200mg/day) / NHS / EFSA"
  },
  {
    "id": "drink-green-oolong-matcha",
    "canonicalName": "绿茶 / 乌龙茶 / 抹茶拿铁（淡茶控量）",
    "aliases": [
      "绿茶",
      "龙井",
      "铁观音",
      "红茶",
      "普洱茶",
      "抹茶拿铁"
    ],
    "aliasesPinyin": "绿茶 / 乌龙茶 / 抹茶拿铁（淡茶控量） 绿茶 龙井 铁观音 红茶 普洱茶 抹茶拿铁 lvcha lc hongcha hc wulongcha wlc mocha mc",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [
      "茶多酚",
      "咖啡因(淡茶约30–60mg/杯)",
      "鞣酸"
    ],
    "oneLineVerdict": "🟡 忌喝浓茶！想喝茶用 **2–3g 茶叶冲淡茶 1 杯**，且**务必在饭后 1–2 小时以外喝（严禁拿茶水送服铁剂和叶酸）**！",
    "safeConditionMd": "抹茶粉是整片绿茶研磨，1 杯抹茶拿铁含咖啡因约 60–80mg，计入每日 200mg 额度内即可。",
    "medicalRationaleMd": "浓茶中的鞣酸会与食物及补剂中的铁结合成不溶性鞣酸铁沉淀，诱发或加重妊娠期缺铁性贫血。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-cola-soda",
    "canonicalName": "可乐 / 零度无糖可乐 / 汽水",
    "aliases": [
      "可乐",
      "可口可乐",
      "零度可乐",
      "百事可乐",
      "雪碧",
      "芬达"
    ],
    "aliasesPinyin": "可乐 / 零度无糖可乐 / 汽水 可乐 可口可乐 零度可乐 百事可乐 雪碧 芬达 kele kl wutangkele wtkl xuebi xb cola",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "high",
    "giValue": 65,
    "mercuryRisk": "low",
    "keyNutrients": [
      "咖啡因(可乐约35mg/罐)",
      "磷酸",
      "高游离糖(普通款)/阿斯巴甜(无糖款)"
    ],
    "oneLineVerdict": "🟡 偶尔馋极了喝几口或半小罐没大碍（雪碧零咖啡因仅高糖，可乐含约35mg咖啡因+磷酸），别成箱当水喝！",
    "safeConditionMd": "注意：① 含阿斯巴甜的无糖可乐对极罕见「苯丙酮尿症(PKU)」患者禁用，普通孕妇偶尔半罐安全；② 可乐中的磷酸长期大量饮用会增加尿钙流失。",
    "medicalRationaleMd": "1 听 330ml 可乐咖啡因仅 32–35mg 远低于 200mg 线，主要短板是零营养高游离糖与磷酸。",
    "authorityRefs": "ACOG Committee Opinion (Caffeine ≤200mg/day) / NHS / EFSA"
  },
  {
    "id": "drink-erythritol-sparkling",
    "canonicalName": "赤藓糖醇无糖气泡水（元气森林同类）",
    "aliases": [
      "元气森林",
      "无糖果味气泡水",
      "0糖0卡气泡水"
    ],
    "aliasesPinyin": "赤藓糖醇无糖气泡水（元气森林同类） 元气森林 无糖果味气泡水 0糖0卡气泡水 yuanqisenlin yqsl qipaoshui qps",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "赤藓糖醇/三氯蔗糖代糖"
    ],
    "oneLineVerdict": "🟡 赤藓糖醇与三氯蔗糖属 FDA 孕期可接受代糖（GRAS），偶尔喝半瓶解馋比含糖汽水好，但不宜长期天天代水！",
    "safeConditionMd": "优先选无代糖的「纯原味苏打水+自切鲜柠檬」；代糖气泡水每周不超过 2–3 次，一次过量喝易引起糖醇渗透性腹胀排气。",
    "medicalRationaleMd": "赤藓糖醇与三氯蔗糖不参与胰岛素升糖，但近年围产营养研究建议孕期减少高强度人工甜味剂长期暴露以维护母婴肠道菌群与正常味觉偏好。",
    "authorityRefs": "ACOG / 中国居民膳食指南(2022)"
  },
  {
    "id": "drink-fresh-fruit-juice",
    "canonicalName": "鲜榨纯果汁 / 100% NFC 橙汁苹果汁",
    "aliases": [
      "鲜榨果汁",
      "橙汁",
      "西瓜汁",
      "苹果汁",
      "NFC果汁"
    ],
    "aliasesPinyin": "鲜榨纯果汁 / 100% NFC 橙汁苹果汁 鲜榨果汁 橙汁 西瓜汁 苹果汁 NFC果汁 guozhi gz xianzhaguozhi xzgz chengzhi cz",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 68,
    "mercuryRisk": "low",
    "keyNutrients": [
      "维生素C",
      "浓缩游离果糖(高升糖预警)"
    ],
    "oneLineVerdict": "🟡 **「吃完整水果远胜喝果汁！」** 4 个橙子才能榨一杯汁，膳食纤维全丢掉，一口气喝下去血糖瞬间冲顶！",
    "safeConditionMd": "非控糖期偶尔喝 **100–150ml** 正规巴氏杀菌 NFC 果汁尚可；**GDM 控糖妈妈禁喝纯果汁**，且避免购买街边未清洗削皮机器鲜榨冷果汁（细菌超标风险）。",
    "medicalRationaleMd": "WHO 与中国膳食指南明确将纯果汁中的糖归为需限制的「游离糖」，升糖负荷远高于啃水果。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-electrolyte-water",
    "canonicalName": "电解质饮料（宝矿力 / 外星人电解质水）",
    "aliases": [
      "电解质水",
      "宝矿力水特",
      "外星人电解质"
    ],
    "aliasesPinyin": "电解质饮料（宝矿力 / 外星人电解质水） 电解质水 宝矿力水特 外星人电解质 dianjiezhishui djzs baokuangli bkl",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 55,
    "mercuryRisk": "low",
    "keyNutrients": [
      "钠钾氯电解质",
      "葡萄糖补能"
    ],
    "oneLineVerdict": "🟡 **孕早期剧烈呕吐、夏季大量出汗腹泻、以及分娩进产房第一产程时的刚需补液佳品**！平时不吐不汗时当普通甜饮料需控糖。",
    "safeConditionMd": "选购不含咖啡因、不含牛磺酸的纯电解质水（待产包必塞 3 瓶！）；GDM 妈妈日常选 0 糖版电解质水。",
    "medicalRationaleMd": "精准补充呕吐与宫缩出汗流失的钾钠离子，预防低钾乏力与脱水。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-honey-cocoa",
    "canonicalName": "蜂蜜水 / 热可可巧克力饮",
    "aliases": [
      "蜂蜜水",
      "柠檬蜂蜜水",
      "热可可",
      "阿华田"
    ],
    "aliasesPinyin": "蜂蜜水 / 热可可巧克力饮 蜂蜜水 柠檬蜂蜜水 热可可 阿华田 fengmishui fms rekeke rkk qiaokelinai",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 73,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高果糖葡萄糖",
      "微量可可碱"
    ],
    "oneLineVerdict": "🟡 成人孕妇肠道菌群成熟，喝正规巴氏灭菌成熟蜂蜜水安全（**1岁内婴儿才禁食蜂蜜防肉毒杆菌**），但蜂蜜 80% 都是糖，根本不通便只长肉！",
    "safeConditionMd": "想通便请改吃西梅+温白开；蜂蜜每次最多半小勺调味，GDM 糖妈妈不喝蜂蜜水。热可可含微量咖啡因（约10–20mg/杯）且高糖适量喝。",
    "medicalRationaleMd": "蜂蜜通便只对“果糖不耐受拉肚子”的人有效，对绝大多数孕妇而言只是高热量单糖水。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-chrysanthemum-herbal-tea",
    "canonicalName": "菊花茶 / 金银花水 / 罗汉果水",
    "aliases": [
      "菊花茶",
      "胎菊",
      "金银花露"
    ],
    "aliasesPinyin": "菊花茶 / 金银花水 / 罗汉果水 菊花茶 胎菊 金银花露 juhuacha jhc taiju tj jinyinhua jyh",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "零咖啡因清润"
    ],
    "oneLineVerdict": "🟡 嗓子干痛上火时用 **3–4 朵正规无硫杭白菊泡淡茶喝一两天**无妨，脾胃虚寒易拉肚子者勿长期天天喝。",
    "safeConditionMd": "选购药房或商超无硫熏菊花，不加冰糖。",
    "medicalRationaleMd": "药食同源花草偶饮清润咽喉，避免大剂量寒凉苦泻即可。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "drink-alcohol-all",
    "canonicalName": "白酒 / 红酒 / 啤酒 / 果酒 / 清酒 / 鸡尾酒 / 预调RIO",
    "aliases": [
      "酒",
      "红酒",
      "葡萄酒",
      "啤酒",
      "白酒",
      "米酒",
      "梅子酒",
      "RIO鸡尾酒",
      "精酿啤酒"
    ],
    "aliasesPinyin": "白酒 / 红酒 / 啤酒 / 果酒 / 清酒 / 鸡尾酒 / 预调RIO 酒 红酒 葡萄酒 啤酒 白酒 米酒 梅子酒 RIO鸡尾酒 精酿啤酒 jiu j hongjiu hj pijiu pj baijiu bj putaojiu ptj guojiu gj wine beer",
    "category": "饮品奶茶",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "medium",
    "giValue": 50,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 **孕期酒精「零安全剂量」！无论度数多低（含果酒、米酒、红酒美容谣言），整个孕期滴酒不沾！**",
    "safeConditionMd": "聚餐敬酒直接以温水或纯牛奶代酒；若在孕 3–4 周尚不知怀孕时无意喝过极少量果酒/啤酒，先别崩溃痛哭（着床早期多遵循全或无规律），从知晓怀孕这一秒起 100% 彻底戒断并按时产检即可！",
    "medicalRationaleMd": "乙醇及其有毒代谢产物乙醛可 100% 自由穿透胎盘屏障进入胎儿血液（而胎儿肝脏几乎没有乙醇脱氢酶解毒！），在整个孕早中晚期均会干扰神经细胞迁移，导致不可逆的**胎儿酒精谱系障碍（FASD：智力发育迟缓、特殊面容与心脏畸形）**。",
    "authorityRefs": "ACOG / CDC / WHO / 中国居民膳食指南(2022)"
  },
  {
    "id": "drink-fermented-sweet-rice-wine",
    "canonicalName": "甜酒酿 / 醪糟蛋 / 酒酿小圆子 / 孝感米酒",
    "aliases": [
      "酒酿",
      "甜酒酿",
      "醪糟",
      "米酒汤圆",
      "酒酿蛋",
      "月子米酒"
    ],
    "aliasesPinyin": "甜酒酿 / 醪糟蛋 / 酒酿小圆子 / 孝感米酒 酒酿 甜酒酿 醪糟 米酒汤圆 酒酿蛋 月子米酒 jiuniang jn tianjiuniang tjn laozao lz mijiutangyuan mjty jiuniangdan jnd",
    "category": "饮品奶茶",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "high",
    "giValue": 80,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 **传统月子最大误区！甜酒酿/醪糟含有 1.5%–5%+ 的真实酒精，煮开几分钟仍有 30%–50% 酒精残留，孕期与哺乳期均严禁！**",
    "safeConditionMd": "想吃小圆子甜汤请用**「桂花红枣牛奶小圆子」或「无酒红糖姜丝煮蛋（产后）」**完美替代；**月子期更严禁喝“催奶米酒水”，酒精会直接进入母乳毒害新生儿大脑并反而抑制催产素排乳反射**！",
    "medicalRationaleMd": "美国农业部（USDA）烹饪实验数据证实：含酒食物沸煮 15 分钟仍残留 **40%** 酒精，炖煮 1 小时仍残留 **25%** 酒精！酒酿绝不是无醇甜品，孕哺期必须拉黑。",
    "authorityRefs": "ACOG / AAP (Alcohol in Breastmilk) / 中国营养学会妇幼分会"
  },
  {
    "id": "drink-raw-unpasteurized-milk",
    "canonicalName": "现挤散装生鲜牛奶 / 生羊奶（未巴氏杀菌）",
    "aliases": [
      "现挤牛奶",
      "散装鲜奶",
      "生羊奶",
      "生牛乳直饮"
    ],
    "aliasesPinyin": "现挤散装生鲜牛奶 / 生羊奶（未巴氏杀菌） 现挤牛奶 散装鲜奶 生羊奶 生牛乳直饮 xianjiniunai xjnn shengyangnai syn sanZhuangnai",
    "category": "饮品奶茶",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 27,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 农户街头现挤或团购未工业巴氏杀菌的生奶极易携带「布鲁氏菌」与「李斯特菌」，孕期严禁购买饮用！",
    "safeConditionMd": "只买超市正规厂家密封标注「巴氏杀菌乳」或「灭菌乳」的盒装/瓶装奶。",
    "medicalRationaleMd": "布鲁氏菌病（波状热）与单核细胞增生李斯特菌在牧场原奶中风险极高，家用小锅简单加热极易受热不均漏网，一旦感染直接导致流产胎停。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "drink-undercooked-soy-milk",
    "canonicalName": "未彻底煮沸的假沸生豆浆",
    "aliases": [
      "生豆浆",
      "半熟豆浆"
    ],
    "aliasesPinyin": "未彻底煮沸的假沸生豆浆 生豆浆 半熟豆浆 shengdoujiang sdj",
    "category": "饮品奶茶",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 20,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 80°C 冒大泡并非真熟！饮用未彻底煮沸的豆浆 30 分钟内即可引发皂苷急性呕吐腹泻中毒！",
    "safeConditionMd": "豆浆大泡涌起后转小火继续彻底沸腾煮满 **5–8 分钟**至泡沫消失。",
    "medicalRationaleMd": "生大豆含胰蛋白酶抑制剂、细胞凝集素与皂素，必须 100°C 持续数分钟方可完全失活。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "drink-energy-redbull",
    "canonicalName": "功能能量饮料（红牛 / 魔爪 Monster / 东鹏特饮）",
    "aliases": [
      "红牛",
      "魔爪",
      "东鹏特饮",
      "力保健",
      "功能饮料"
    ],
    "aliasesPinyin": "功能能量饮料（红牛 / 魔爪 Monster / 东鹏特饮） 红牛 魔爪 东鹏特饮 力保健 功能饮料 hongniu hn mozhuo mz dongpengteyin dpty redbull",
    "category": "饮品奶茶",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "high",
    "giValue": 70,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 **孕期及分娩产房避坑重点**：严禁喝红牛等能量饮料（含高浓度咖啡因 + 牛磺酸 + 肌醇兴奋成分），产房补体力请换「纯电解质运动水」！",
    "safeConditionMd": "很多旧待产攻略误传“进产房喝红牛使劲”——麻醉科与产科医生其实非常反对（高渗高糖高咖啡因易致胎心过速，且若紧急转剖宫产全麻极易反流误吸）！请备清澈电解质饮料。",
    "medicalRationaleMd": "NHS 与 ACOG 均建议孕妇禁饮能量功能饮料，以防母胎心律失常与血压波动。",
    "authorityRefs": "NHS / ACOG"
  },
  {
    "id": "drink-saccharin-cyclamate-drinks",
    "canonicalName": "含糖精钠 / 甜蜜素的廉价果味饮料与凉果水",
    "aliases": [
      "甜蜜素饮料",
      "糖精水",
      "三无酸梅汤"
    ],
    "aliasesPinyin": "含糖精钠 / 甜蜜素的廉价果味饮料与凉果水 甜蜜素饮料 糖精水 三无酸梅汤 tianmisu tms tangjingna tjn",
    "category": "饮品奶茶",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 配料表中出现「糖精钠（Saccharin）」或「甜蜜素（环己基氨基磺酸钠）」的饮品零食，孕期一律放下不买！",
    "safeConditionMd": "用本工作台「拍配料表扫雷」一拍即知；想喝酸梅汤买药房乌梅山楂（极少量）陈皮自煮或选纯果汁饮。",
    "medicalRationaleMd": "糖精钠可通过胎盘屏障且胎儿代谢清除极慢，多国围产营养指南明确建议孕妇避免摄入糖精与甜蜜素。",
    "authorityRefs": "FDA / 加拿大卫生部孕期代糖指引"
  },
  {
    "id": "drink-saffron-rose-herbal-tea",
    "canonicalName": "藏红花泡水 / 浓玫瑰花活血花茶",
    "aliases": [
      "藏红花水",
      "玫瑰花茶",
      "桃花茶(泻下)"
    ],
    "aliasesPinyin": "藏红花泡水 / 浓玫瑰花活血花茶 藏红花水 玫瑰花茶 桃花茶(泻下) zanghonghuashui zhhs meiguihuacha mghc taohuacha",
    "category": "饮品奶茶",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 藏红花强效兴奋子宫严禁饮用；浓玫瑰花茶与桃花茶具行气活血或致泻作用，孕早期尤需避开！",
    "safeConditionMd": "改喝温和的鲜柠檬片温水、大麦茶或纯牛奶。",
    "medicalRationaleMd": "花草茶并非“纯天然就安全”，活血通经与润下泻药类花草在早孕着床稳固期易诱发点滴出血或肠痉挛。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "drink-kombucha-unpasteurized",
    "canonicalName": "自酿康普茶（Kombucha）/ 自酿酵素果醋",
    "aliases": [
      "康普茶",
      "红茶菌",
      "自制水果酵素"
    ],
    "aliasesPinyin": "自酿康普茶（Kombucha）/ 自酿酵素果醋 康普茶 红茶菌 自制水果酵素 kangpucha kpc hongchajun hcj jiaosu js kombucha",
    "category": "饮品奶茶",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 30,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 活菌发酵伴随 0.5%–3% 副产酒精且家庭自酿极易污染杂菌霉菌毒素，孕期禁饮！",
    "safeConditionMd": "补充益生菌请直接喝正规大厂冷链巴氏杀菌酸奶。",
    "medicalRationaleMd": "家庭发酵“水果酵素”与未灭菌康普茶杂菌与甲醇/乙醇不可控，属孕期微生物高风险饮品。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "drink-strong-cantonese-herbal-tea",
    "canonicalName": "街边强效中草药凉茶（廿四味 / 癍痧凉茶 / 含夏枯草甘草）",
    "aliases": [
      "凉茶",
      "廿四味",
      "癍痧",
      "苦凉茶"
    ],
    "aliasesPinyin": "街边强效中草药凉茶（廿四味 / 癍痧凉茶 / 含夏枯草甘草） 凉茶 廿四味 癍痧 苦凉茶 liangcha lc niansiwei nsw bansha bs",
    "category": "饮品奶茶",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "medium",
    "giValue": 45,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 苦寒强效中草药凉茶成分复杂（常含大剂量甘草、夏枯草、大黄类苦寒药），孕期禁乱喝清火！",
    "safeConditionMd": "觉得口干咽痛多喝温水、吃秋月梨或淡盐水漱口；市售红罐加多宝/王老吉含大量白砂糖与夏枯草亦不推荐常喝。",
    "medicalRationaleMd": "大剂量甘草酸（Glycyrrhizin）被多项欧洲队列研究发现与早产风险及胎盘皮质醇屏障受抑相关，不明复方凉茶孕期应严避。",
    "authorityRefs": "EFSA / 中华医学会围产保健指南"
  },
  {
    "id": "snack-soda-crackers",
    "canonicalName": "原味无糖苏打饼干",
    "aliases": [
      "苏打饼干",
      "无糖苏打饼",
      "梳打饼干"
    ],
    "aliasesPinyin": "原味无糖苏打饼干 苏打饼干 无糖苏打饼 梳打饼干 sudabinggan sdbg shudabinggan crackes",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 70,
    "mercuryRisk": "low",
    "keyNutrients": [
      "弱碱性酵母发酵面粉",
      "快速吸附晨起胃酸",
      "预防空腹酮体"
    ],
    "oneLineVerdict": "🟢 **孕 5–12 周准妈妈床头与包里头号保命小零食**！晨起睁眼先吃 2 片，晨吐减轻一大半！",
    "safeConditionMd": "选购配料表**无氢化植物油/起酥油、无糖、低钠**的酵母发酵原味款；每次 **2–3 小片**干嚼（15 分钟后再喝水）。",
    "medicalRationaleMd": "ACOG 妊娠恶心呕吐临床指南首推干性碳水（Soda crackers / Dry toast）：中和夜间分泌胃酸，阻止空腹脂肪分解产生加重呕吐的酮体。",
    "authorityRefs": "ACOG Practice Bulletin"
  },
  {
    "id": "snack-walnuts",
    "canonicalName": "原味核桃仁 / 山核桃仁（无重盐糖衣）",
    "aliases": [
      "核桃",
      "核桃仁",
      "纸皮核桃",
      "每日坚果核桃"
    ],
    "aliasesPinyin": "原味核桃仁 / 山核桃仁（无重盐糖衣） 核桃 核桃仁 纸皮核桃 每日坚果核桃 hetao ht hetaoren htr zhipihetao zpht walnut",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "α-亚麻酸(体内转化DHA前体)",
      "维生素E",
      "镁",
      "抗氧化多酚"
    ],
    "oneLineVerdict": "🟢 每天 **2–3 颗原味核桃（约 10–15g 仁）** 恰到好处补脑黄金前体！（别信长辈逼你一天吃十几个，会腻吐长胖！）",
    "safeConditionMd": "选当季无哈喇油味（油脂氧化味）、无霉变的原味熟核桃；一旦尝到发苦立即吐掉漱口（防霉变黄曲霉毒素）。",
    "medicalRationaleMd": "富含必需脂肪酸 α-亚麻酸（ALA），中国膳食指南建议孕期每日坚果总计 **10g 左右（一小把仁）** 即可，过量尽是高油脂热量。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-almonds-pistachios-cashews",
    "canonicalName": "原味巴旦木 / 开心果 / 腰果 / 南瓜子仁",
    "aliases": [
      "巴旦木",
      "扁桃仁",
      "杏仁(甜巴旦木)",
      "开心果",
      "腰果",
      "南瓜子",
      "葵花籽"
    ],
    "aliasesPinyin": "原味巴旦木 / 开心果 / 腰果 / 南瓜子仁 巴旦木 扁桃仁 杏仁(甜巴旦木) 开心果 腰果 南瓜子 葵花籽 badanmu bdm kaixinguo kxg yaoguo yg nanguazi ngz jianguo jg",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "钙与镁(巴旦木)",
      "锌(南瓜子)",
      "叶酸",
      "维生素E",
      "超低GI"
    ],
    "oneLineVerdict": "🟢 GDM 糖妈妈和孕早期妈妈最优质的抗饿坚果加餐！注意认准「甜杏仁/巴旦木」，勿药食苦杏仁。",
    "safeConditionMd": "选低温烘焙原味款（避开盐焗奶油味），每天混合坚果 1 小袋（纯果仁 10–15g，挑出高糖蔓越莓果干少吃）。",
    "medicalRationaleMd": "巴旦木钙镁丰富缓解抽筋，南瓜子补锌铁，细嚼慢咽还能减轻孕期胃灼热。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-black-sesame",
    "canonicalName": "熟黑芝麻 / 低糖纯黑芝麻糊/丸",
    "aliases": [
      "黑芝麻",
      "黑芝麻丸",
      "黑芝麻酱",
      "纯芝麻酱"
    ],
    "aliasesPinyin": "熟黑芝麻 / 低糖纯黑芝麻糊/丸 黑芝麻 黑芝麻丸 黑芝麻酱 纯芝麻酱 heizhima hzm heizhimawan hzmw zhimajiang zmj",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 25,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超高植物钙(780mg/100g)",
      "亚油酸",
      "维生素E",
      "铁"
    ],
    "oneLineVerdict": "🟢 纯芝麻酱拌面或撒一勺熟黑芝麻非常补钙！（注：宝宝头发浓密主要靠遗传，别为长头发一天狂炫高糖蜂蜜芝麻丸！）",
    "safeConditionMd": "选购无添加麦芽糖浆/蜂蜜过量的低糖纯黑芝麻丸（每天 1 颗）或无盐纯白/黑芝麻酱（每天 1 小勺）。",
    "medicalRationaleMd": "每 10g 纯芝麻酱即可提供近 80–100mg 钙质，香浓开胃。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-low-sodium-seaweed",
    "canonicalName": "低钠原味海苔脆片（婴标无添加款）",
    "aliases": [
      "海苔",
      "烤海苔",
      "每日海苔"
    ],
    "aliasesPinyin": "低钠原味海苔脆片（婴标无添加款） 海苔 烤海苔 每日海苔 haitai ht kaohaitai kht",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "天然碘",
      "维生素B12",
      "低热量解馋"
    ],
    "oneLineVerdict": "🟢 嘴里发淡想吃咸鲜脆片时，选婴幼儿级「无盐无味精烤海苔」每次 2–3 小包解馋又补碘！",
    "safeConditionMd": "避开高油高盐高糖韩式夹心海苔，甲亢限碘妈妈不吃。",
    "medicalRationaleMd": "热量极低且富含微量元素。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-pasteurized-cheese",
    "canonicalName": "巴氏杀菌奶酪棒 / 切达干酪 / 马苏里拉熟芝士",
    "aliases": [
      "奶酪",
      "芝士",
      "奶酪棒",
      "大孔奶酪",
      "切达芝士",
      "马苏里拉奶酪"
    ],
    "aliasesPinyin": "巴氏杀菌奶酪棒 / 切达干酪 / 马苏里拉熟芝士 奶酪 芝士 奶酪棒 大孔奶酪 切达芝士 马苏里拉奶酪 nailao nl zhishi zs nailaobang nlb cheese",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [
      "浓缩乳钙(牛奶的5–7倍!)",
      "优质乳蛋白",
      "零乳糖负担"
    ],
    "oneLineVerdict": "🟢 只要配料表写明「巴氏杀菌生牛乳」的硬质奶酪、高干酪比原制奶酪棒或披萨高温烤熟拉丝芝士，都是补钙天花板！",
    "safeConditionMd": "买奶酪棒看两点：**① 干酪含量 >50%（最好原制奶酪）；② 钙钠比 >1（高钙低钠）**！**严禁吃未巴氏杀菌的布里软奶酪与蓝纹发霉奶酪（见红灯词条）**。",
    "medicalRationaleMd": "浓缩干酪体积小钙含量惊人，孕早期吃不下大杯牛奶时吃两小块正规巴氏硬干酪轻松达标。",
    "authorityRefs": "NHS / ACOG / 中国居民膳食指南(2022)"
  },
  {
    "id": "snack-whole-grain-biscuit-dried-fruit",
    "canonicalName": "全麦消化饼 / 无添加冻干草莓苹果脆 / 蒸红薯干",
    "aliases": [
      "全麦饼干",
      "冻干水果脆",
      "冻干草莓",
      "地瓜干"
    ],
    "aliasesPinyin": "全麦消化饼 / 无添加冻干草莓苹果脆 / 蒸红薯干 全麦饼干 冻干水果脆 冻干草莓 地瓜干 quanmaibinggan qmbg donggancaomei dgcm diguagan dgg",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 58,
    "mercuryRisk": "low",
    "keyNutrients": [
      "温和碳水",
      "天然果香维C"
    ],
    "oneLineVerdict": "🟢 配料表干净（无起酥油、无糖精甜蜜素、非低温油炸果蔬脆）的酸甜冻干草莓是孕吐期办公室绝佳零嘴！",
    "safeConditionMd": "注意区分：「FD 宇航冻干草莓」（仅草莓1种配料，脆酸健康）vs「VF 低温真空油炸果蔬干」（含大量棕榈油麦芽糖，少吃！）。",
    "medicalRationaleMd": "干净轻加工健康小点，缓解两餐间低血糖头晕。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-healthy-cooking-oils",
    "canonicalName": "特级初榨橄榄油 / 亚麻籽油 / 紫苏籽油 / 双低菜籽油",
    "aliases": [
      "橄榄油",
      "亚麻籽油",
      "核桃油",
      "菜籽油",
      "花生油"
    ],
    "aliasesPinyin": "特级初榨橄榄油 / 亚麻籽油 / 紫苏籽油 / 双低菜籽油 橄榄油 亚麻籽油 核桃油 菜籽油 花生油 ganlanyou gly yamaziyou ymzy hetaoyou hty caiziyou czy",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "α-亚麻酸(DHA母体转化原料)",
      "单不饱和脂肪酸",
      "维生素E"
    ],
    "oneLineVerdict": "🟢 膳食指南特别推荐孕妇家里备一瓶「亚麻籽油或紫苏籽油」凉拌/出锅淋汤，高效补充 Omega-3！",
    "safeConditionMd": "每日烹调油总量控制在 **25–30g（约2.5白瓷勺）**；亚麻籽油/核桃油不耐高温油炸，适合蒸蛋羹或煮熟蔬菜出锅后滴半勺，热炒用橄榄油或菜籽油。",
    "medicalRationaleMd": "亚麻籽油与紫苏籽油 α-亚麻酸含量高达 50%–60%，在不爱吃海鱼的日子里帮助合成胎儿大脑所需的 DHA。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-soy-sauce-vinegar",
    "canonicalName": "生抽酱油 / 陈醋 / 番茄酱（减盐正规酿造款）",
    "aliases": [
      "酱油",
      "生抽",
      "老抽",
      "陈醋",
      "米醋",
      "番茄沙司"
    ],
    "aliasesPinyin": "生抽酱油 / 陈醋 / 番茄酱（减盐正规酿造款） 酱油 生抽 老抽 陈醋 米醋 番茄沙司 jiangyou jy shengchou sc laochou lc chencu cc fanqiejiang fqj",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [
      "发酵氨基酸提鲜",
      "有机醋酸开胃平缓血糖"
    ],
    "oneLineVerdict": "🟢 **破除流传最广谣言：孕妇吃酱油绝对不会让宝宝皮肤变黑、也不会留黑疤！** 放心正常做菜调味！",
    "safeConditionMd": "选配料表干净的「减盐/薄盐酿造生抽」，全天连盐带酱油总钠不超标防浮肿即可；吃饭加半勺醋还能显著降低当餐主食升糖速度！",
    "medicalRationaleMd": "**权威辟谣**：宝宝肤色 100% 由父母遗传基因决定黑色素细胞活性；酱油里的焦糖色素与氨基酸在消化道就被彻底分解吸收，绝不可能跑到胎儿皮肤上染色！",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-iodized-salt",
    "canonicalName": "加碘食用盐（每日控盐 ≤5g）",
    "aliases": [
      "加碘盐",
      "食盐",
      "盐"
    ],
    "aliasesPinyin": "加碘食用盐（每日控盐 ≤5g） 加碘盐 食盐 盐 jiadianyan jdy shiyan sy salt",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "碘元素(预防胎儿呆小症核心防线)"
    ],
    "oneLineVerdict": "🟢 **极重要提醒**：除非合并甲亢遵医嘱吃无碘盐，否则所有准妈妈（含沿海城市！）家里**必须使用「加碘食盐」**！",
    "safeConditionMd": "每日食盐总量 **≤ 5g（约一啤酒瓶盖平铺量）**，出锅前再放盐既保留碘不挥发又能少用盐更咸鲜。",
    "medicalRationaleMd": "调查显示沿海居民吃海鱼（含碘其实不高）若长期吃无碘盐，孕妇尿碘反而普遍偏低！胎儿甲状腺激素合成高度依赖母体碘供应，加碘盐+每周1次海带紫菜是智商基石。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / 卫健委碘缺乏病防治指南"
  },
  {
    "id": "snack-ginger-chenpi-candy",
    "canonicalName": "纯生姜片 / 无添加新会陈皮丝（不含甜蜜素款）",
    "aliases": [
      "姜片",
      "嫩姜",
      "陈皮丝",
      "柠檬姜茶块"
    ],
    "aliasesPinyin": "纯生姜片 / 无添加新会陈皮丝（不含甜蜜素款） 姜片 嫩姜 陈皮丝 柠檬姜茶块 jiangpian jp shengjiang sj chenpisi cps",
    "category": "零食调料",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "天然姜醇止吐"
    ],
    "oneLineVerdict": "🟢 坐车晕车、闻油烟犯恶心时含一小片无糖精生姜片或闻陈皮，安全有效！",
    "safeConditionMd": "看清配料表选仅用「鲜姜 + 少量白砂糖/赤藓糖醇」制作的产品，**避开添加甜蜜素、糖精钠、高盐亚硫酸盐的廉价九制话梅姜**。",
    "medicalRationaleMd": "天然药食同源止吐小帮手。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-dark-chocolate",
    "canonicalName": "黑巧克力 / 牛奶巧克力（适量 1–2 小格）",
    "aliases": [
      "巧克力",
      "黑巧克力",
      "纯可可脂巧克力"
    ],
    "aliasesPinyin": "黑巧克力 / 牛奶巧克力（适量 1–2 小格） 巧克力 黑巧克力 纯可可脂巧克力 qiaokeli qkl heiqiaokeli hqkl chocolate",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 25,
    "mercuryRisk": "low",
    "keyNutrients": [
      "可可多酚愉悦心情",
      "镁",
      "微量咖啡因(约15–25mg/30g)"
    ],
    "oneLineVerdict": "🟡 70%–85% 纯可可脂黑巧**每天吃 1–2 小块（约10–15g）非常安全**（大排畸唤醒懒宝宝必备）！严禁吃「酒心巧克力」与「代可可脂」！",
    "safeConditionMd": "20g 黑巧含咖啡因仅约 12–18mg（不足全天 200mg 额度的十分之一）；避开白巧克力（纯糖油）及配料表写“代可可脂（反式脂肪）”的劣质巧克力。",
    "medicalRationaleMd": "适量纯黑巧克力甚至在部分研究中被发现有助舒缓血管内皮功能、愉悦孕期情绪，控量即完全放心。",
    "authorityRefs": "ACOG Committee Opinion (Caffeine ≤200mg/day) / NHS / EFSA"
  },
  {
    "id": "snack-ice-cream",
    "canonicalName": "冰淇淋 / 雪糕（正规大厂密封小支装）",
    "aliases": [
      "冰淇淋",
      "雪糕",
      "冰棍",
      "哈根达斯"
    ],
    "aliasesPinyin": "冰淇淋 / 雪糕（正规大厂密封小支装） 冰淇淋 雪糕 冰棍 哈根达斯 bingqilin bql xuegao xg binggun bg icecream",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "high",
    "giValue": 65,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高糖高脂",
      "冷链李斯特菌防范重点"
    ],
    "oneLineVerdict": "🟡 **辟谣：吃一口冰不会把子宫冻成“冰宫”！** 真正要避开的是**街边快餐店管道清洗不到位的「机器软冰淇淋（甜筒）」防李斯特菌**！",
    "safeConditionMd": "夏天实在热馋，选正规大品牌商超冷链未化冻又重冻的**独立密封盒装巴氏生牛乳小雪糕**，含在嘴里温化慢吃半支解馋即可；胃肠敏感易腹泻及控糖妈妈少吃。",
    "medicalRationaleMd": "食物经过口腔食道到达胃里早已变成 37°C 体温，根本冻不到盆腔深处的胎儿；医学上限制冷饮一是高糖高脂，二是软冰淇淋机与散装挖球桶曾多次引发孕妇李斯特菌感染。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "snack-potato-chips-popcorn",
    "canonicalName": "薯片 / 锅巴 / 爆米花",
    "aliases": [
      "薯片",
      "乐事薯片",
      "锅巴",
      "爆米花"
    ],
    "aliasesPinyin": "薯片 / 锅巴 / 爆米花 薯片 乐事薯片 锅巴 爆米花 shupian sp guoba gb baomihua bmh",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "high",
    "giValue": 70,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高油高钠",
      "丙烯酰胺"
    ],
    "oneLineVerdict": "🟡 偶尔追剧抓几片原味薯片或无反式脂肪玉米油爆米花解馋不用有罪恶感，别一次炫完一整大筒！",
    "safeConditionMd": "买小独立袋装，看配料表避开「氢化植物油 / 人造黄油」（传统街边奶油爆米花反式脂肪重灾区），吃完多喝温水。",
    "medicalRationaleMd": "高温油炸淀粉含微量丙烯酰胺且高盐高热量，偶尔少量解馋不影响胎儿健康，重在长期饮食结构均衡。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-preserved-plum-huamei",
    "canonicalName": "话梅 / 陈皮梅 / 酸角糕",
    "aliases": [
      "话梅",
      "九制话梅",
      "西梅干(蜜饯)",
      "酸角糕"
    ],
    "aliasesPinyin": "话梅 / 陈皮梅 / 酸角糕 话梅 九制话梅 西梅干(蜜饯) 酸角糕 huamei hm suanjiaogao sjg",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "medium",
    "giValue": 55,
    "mercuryRisk": "low",
    "keyNutrients": [
      "有机酸止吐",
      "超高钠与甜味剂高发区!"
    ],
    "oneLineVerdict": "🟡 孕早期最容易踩坑的止吐零食：**90% 的传统散装话梅同时含「甜蜜素 + 糖精钠 + 阿斯巴甜 + 3颗顶半天盐量的超高钠」**！",
    "safeConditionMd": "买前务必用本工作台「拍配料表」扫一眼！改选配料表只有**「云南酸角 + 少量白糖」的原浆酸角糕**或**无添加糖纯法兰西西梅干**。",
    "medicalRationaleMd": "看懂配料表就能既享受酸甜止吐，又完美绕开劣质合成甜味剂与隐形高盐。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-spicy-strips-duck-neck",
    "canonicalName": "辣条 / 卤鸭脖 / 泡椒凤爪",
    "aliases": [
      "辣条",
      "卫龙",
      "鸭脖",
      "绝味周黑鸭",
      "泡椒凤爪"
    ],
    "aliasesPinyin": "辣条 / 卤鸭脖 / 泡椒凤爪 辣条 卫龙 鸭脖 绝味周黑鸭 泡椒凤爪 latiao lt yabo yb paojiaofengzhua pjfz",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "medium",
    "giValue": 50,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超高钠",
      "重辛辣刺激",
      "散装冷卤李斯特菌隐患"
    ],
    "oneLineVerdict": "🟡 严禁买散装柜台裸露冷切鸭脖！实在馋极了仅限大牌气调锁鲜/高温灭菌独立小包尝 1–2 根（卤味最好微波加热再吃）。",
    "safeConditionMd": "重辣高盐极易引发孕期胃灼热、口腔溃疡、下肢水肿及孕晚期痔疮发作，浅尝辄止。",
    "medicalRationaleMd": "散装冷卤熟食在分装刀砧环节有李斯特菌污染风险，真空高温杀菌包装虽无菌但钠与添加剂极高。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "snack-hotpot-mala",
    "canonicalName": "火锅 / 麻辣烫（番茄/菌汤清汤全熟改造版）",
    "aliases": [
      "火锅",
      "海底捞",
      "潮汕牛肉火锅",
      "麻辣烫",
      "串串香"
    ],
    "aliasesPinyin": "火锅 / 麻辣烫（番茄/菌汤清汤全熟改造版） 火锅 海底捞 潮汕牛肉火锅 麻辣烫 串串香 huoguo hg haidilao hdl malatang mlt chuanchuanxiang ccx",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 35,
    "mercuryRisk": "low",
    "keyNutrients": [
      "丰富肉菜混搭营养",
      "半熟肉弓形虫与高油辣锅底需避坑"
    ],
    "oneLineVerdict": "🟡 **孕妇完全可以开心吃火锅（海底捞还会送孕妇靠垫呢）！** 遵守「清汤番茄锅 + 生熟双筷 + 100%全熟 + 麻酱减半」四招瞬间变健康大餐！",
    "safeConditionMd": "**火锅避雷清单**：① 选番茄锅/清汤菌菇锅（避开重牛油红锅防腹泻反酸）；② 必用公筷下生肉，肥牛虾滑毛肚**沸煮满 2–3 分钟全熟**；③ **不点脑花、生鸡蛋蘸料、鸭肠鹅肠（难洗净煮透）**；④ 蘸料用葱蒜醋少许香油替代高热量芝麻酱和沙茶酱。",
    "medicalRationaleMd": "火锅本身是水煮烹饪，选对锅底、杜绝生熟交叉与半生肉，一顿就能轻松吃够瘦牛肉、虾仁、豆腐与五种绿叶菜！",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "snack-bbq-grilled-meat",
    "canonicalName": "韩式烤肉 / 烧烤（100%全熟无焦黑版）",
    "aliases": [
      "烧烤",
      "烤肉",
      "撸串",
      "韩式烤肉"
    ],
    "aliasesPinyin": "韩式烤肉 / 烧烤（100%全熟无焦黑版） 烧烤 烤肉 撸串 韩式烤肉 shaokao sk kaorou kr luchuan lc",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 25,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "苯并芘与弓形虫防范"
    ],
    "oneLineVerdict": "🟡 优先选电烤盘/纸上烤肉（无炭火浓烟苯并芘），夹生肉夹子与入口筷子严格分开，肉片剪小**两面彻底烤熟无一丝红肉**再包生菜吃！",
    "safeConditionMd": "烤焦发黑的边角直接剪掉扔掉，少刷重盐孜然辣酱，每月偶尔解馋 1 次，搭一杯温大麦茶或柠檬苏打水。",
    "medicalRationaleMd": "未烤熟的羊肉串/五花肉是城市居民感染弓形虫的主要途径之一；避免明火油滴浓烟烤焦即可大幅降低多环芳烃。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "snack-mayonnaise-salad-dressing",
    "canonicalName": "蛋黄酱 / 沙拉酱 / 千岛酱（仅限商业巴氏杀菌瓶装）",
    "aliases": [
      "沙拉酱",
      "蛋黄酱",
      "丘比沙拉酱",
      "千岛酱",
      "焙煎芝麻酱"
    ],
    "aliasesPinyin": "蛋黄酱 / 沙拉酱 / 千岛酱（仅限商业巴氏杀菌瓶装） 沙拉酱 蛋黄酱 丘比沙拉酱 千岛酱 焙煎芝麻酱 shalajiang slj danhuangjiang dhj qiubishalajiang qbslj mayo",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 20,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高植物油脂热量"
    ],
    "oneLineVerdict": "🟡 **超市正规瓶装沙拉酱（如丘比等）采用巴氏杀菌蛋液制作，无沙门氏菌风险可少量吃**；但**西餐厅后厨用生蛋黄现打的自制蛋黄酱/凯撒酱/荷兰酱严禁吃**！",
    "safeConditionMd": "一勺蛋黄酱热量高达约 100 千卡（70%以上都是油），拌蔬菜建议每次只挤一小勺或改用油醋汁。",
    "medicalRationaleMd": "NHS 明确区分：工业预包装蛋黄酱已杀菌安全（仅高脂控量），餐厅手工鲜打生蛋酱（Homemade mayo / Hollandaise / Béarnaise）则属红灯禁食。",
    "authorityRefs": "NHS Foods to Avoid in Pregnancy"
  },
  {
    "id": "snack-cooking-wine",
    "canonicalName": "料酒 / 黄酒 / 啤酒（仅限热炒敞盖高温久炖挥发）",
    "aliases": [
      "料酒",
      "花雕料酒",
      "做菜放料酒"
    ],
    "aliasesPinyin": "料酒 / 黄酒 / 啤酒（仅限热炒敞盖高温久炖挥发） 料酒 花雕料酒 做菜放料酒 liaojiu lj huadiaojin",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🟡 家常热锅爆炒去腥滴几滴料酒并敞盖久煮挥发风险极低，但**孕期更推荐直接用「鲜切姜丝 + 鲜柠檬汁/葱段」去腥，0 酒精更纯粹安心**！",
    "safeConditionMd": "**严禁在凉拌菜、出锅前关火淋酒、或密封高压锅焖炖大量黄酒/啤酒**（密封锅酒精无法挥发！）。",
    "medicalRationaleMd": "敞口持续沸煮可挥发绝大部分微量料酒乙醇，但用柠檬姜葱替代既清香去腥又彻底免除残留顾虑。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-spices-star-anise-cinnamon",
    "canonicalName": "花椒 / 八角 / 桂皮 / 香叶 / 小茴香 / 胡椒（微量家常炖肉）",
    "aliases": [
      "八角",
      "桂皮",
      "花椒",
      "五香粉",
      "十三香",
      "黑胡椒",
      "咖喱"
    ],
    "aliasesPinyin": "花椒 / 八角 / 桂皮 / 香叶 / 小茴香 / 胡椒（微量家常炖肉） 八角 桂皮 花椒 五香粉 十三香 黑胡椒 咖喱 bajiao bj guipi gp huajiao hj wuxiangfen wxf heihujiao hhj gali gl",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🟡 **科学祛魅**：家里炖一锅牛肉放 1 颗八角、半小片桂皮或撒一点黑胡椒粉提味**完全安全，不会流产**！但别重麻重辣吃得上火便秘胃痛！",
    "safeConditionMd": "避免大剂量熬煮浓香料水当药喝；孕吐期对浓烈五香粉气味敏感可只放姜葱清炖。",
    "medicalRationaleMd": "抛开剂量谈毒性都是耍流氓——菜肴中零点几克的天然香辛料远无药理毒副作用，仅过度辛温燥热刺激胃肠道、加重孕期便秘与痔疮。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-msg-chicken-bouillon",
    "canonicalName": "味精 / 鸡精 / 蚝油",
    "aliases": [
      "味精",
      "鸡精",
      "蚝油",
      "松鲜鲜"
    ],
    "aliasesPinyin": "味精 / 鸡精 / 蚝油 味精 鸡精 蚝油 松鲜鲜 weijing wj jijing jj haoyou hy",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "谷氨酸钠(隐形高钠)"
    ],
    "oneLineVerdict": "🟡 味精（玉米淀粉发酵的谷氨酸钠）本身对胎儿无毒不致畸！限制它纯粹是因为含「钠」，放了味精蚝油就要减半放食盐！",
    "safeConditionMd": "蚝油开瓶后**必须拧紧放冰箱冷藏保存**（常温放灶台边极易发霉长毛产生黄曲霉毒素！）。",
    "medicalRationaleMd": "谷氨酸钠在人体内正常代谢为谷氨酸，正规科学早已为其平反；控钠防妊娠高血压与蚝油冷藏防霉才是真重点。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-safe-sweeteners",
    "canonicalName": "赤藓糖醇 / 甜菊糖苷 / 罗汉果甜苷 / 三氯蔗糖",
    "aliases": [
      "赤藓糖醇",
      "零卡糖",
      "甜菊糖",
      "三氯蔗糖"
    ],
    "aliasesPinyin": "赤藓糖醇 / 甜菊糖苷 / 罗汉果甜苷 / 三氯蔗糖 赤藓糖醇 零卡糖 甜菊糖 三氯蔗糖 chixiantangchun cxtc lingkatang lkt tianjutang tjt sanlvzhetang slzt",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "零升糖甜味替代"
    ],
    "oneLineVerdict": "🟡 FDA 评定孕期相对安全的代糖（非糖精/非甜蜜素），GDM 糖妈妈自制绿豆汤或酸奶偶尔放半小勺「纯赤藓糖醇/甜菊糖」解甜瘾可行，勿大量依赖！",
    "safeConditionMd": "日常仍以培养清淡天然口味为主，每次代糖少量点缀。",
    "medicalRationaleMd": "植物源甜菊糖苷、罗汉果甜苷及发酵糖醇不穿过或极少影响胎盘血糖。",
    "authorityRefs": "FDA High-Intensity Sweeteners in Pregnancy"
  },
  {
    "id": "snack-cream-cake",
    "canonicalName": "动物奶油水果蛋糕（现做巴氏淡奶油款）",
    "aliases": [
      "蛋糕",
      "生日蛋糕",
      "瑞士卷",
      "奶油蛋糕"
    ],
    "aliasesPinyin": "动物奶油水果蛋糕（现做巴氏淡奶油款） 蛋糕 生日蛋糕 瑞士卷 奶油蛋糕 dangao dg shengridangao srdg ruishijuan rsj",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "high",
    "giValue": 75,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高糖高脂",
      "动物奶油vs植物奶油甄别"
    ],
    "oneLineVerdict": "🟡 过生日或纪念日吃一小角**「100% 纯动物稀奶油 + 现切新鲜水果 + 全熟戚风胚」**蛋糕庆祝完全开心吃！",
    "safeConditionMd": "**三避开**：① 避开廉价人造「植脂奶油」（反式脂肪）；② **避开提拉米苏、慕斯蛋糕（常含生蛋黄液+朗姆酒/咖啡酒！）**；③ 切一小块（≤60g）配无糖牛奶慢慢吃。",
    "medicalRationaleMd": "好心情也是孕期重要营养，只要避开生蛋、洋酒与氢化植物油，偶尔一小块动物奶油蛋糕安全无虞。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-unpasteurized-soft-cheese",
    "canonicalName": "未巴氏杀菌软奶酪 / 霉菌成熟奶酪（布里Brie / 卡门培尔 / 蓝纹奶酪）",
    "aliases": [
      "布里奶酪",
      "蓝纹奶酪",
      "卡门培尔奶酪",
      "生乳软羊奶酪",
      "Brie",
      "Camembert"
    ],
    "aliasesPinyin": "未巴氏杀菌软奶酪 / 霉菌成熟奶酪（布里Brie / 卡门培尔 / 蓝纹奶酪） 布里奶酪 蓝纹奶酪 卡门培尔奶酪 生乳软羊奶酪 Brie Camembert bulinailao blnl lanwennailao lwnl ruannailao rnl brie",
    "category": "零食调料",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 5,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 欧美产科头号拉黑名单！高水分低酸度霉菌软奶酪极易滋生李斯特菌，孕期严禁冷食！",
    "safeConditionMd": "除非将其放入烤箱彻底烘烤至**内外沸腾冒泡滚烫（Piping hot）**，否则冷盘拼盘中的布里、卡门培尔、丹麦蓝纹奶酪一律不碰！改吃巴氏杀菌切达硬奶酪。",
    "medicalRationaleMd": "软质霉菌成熟奶酪的 pH 与水分活度完美适合单核细胞增生李斯特菌生长繁殖，感染风险比硬奶酪高出数十倍。",
    "authorityRefs": "NHS / FDA / ACOG"
  },
  {
    "id": "snack-tiramisu-raw-mousse",
    "canonicalName": "提拉米苏 / 传统生蛋慕斯 / 流心半熟芝士挞",
    "aliases": [
      "提拉米苏",
      "生蛋慕斯",
      "半熟芝士"
    ],
    "aliasesPinyin": "提拉米苏 / 传统生蛋慕斯 / 流心半熟芝士挞 提拉米苏 生蛋慕斯 半熟芝士 tilamisu tlms musidangao msdg tiramisu",
    "category": "零食调料",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "high",
    "giValue": 70,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 正宗提拉米苏同时踩中「生鸡蛋液（沙门氏菌）+ 咖啡力娇酒/朗姆酒（酒精）+ 浓缩咖啡」三重红线，孕期禁食！",
    "safeConditionMd": "改选高温彻底烘烤熟透的**巴斯克烤芝士蛋糕**或轻乳酪熟蛋糕。",
    "medicalRationaleMd": "免烤甜品中的打发生蛋白/生蛋黄未经高温杀菌，叠加烘焙洋酒，属孕期典型高危甜点。",
    "authorityRefs": "NHS / FDA"
  },
  {
    "id": "snack-liquor-chocolate",
    "canonicalName": "酒心巧克力 / 朗姆酒葡萄干冰淇淋 / 醉枣",
    "aliases": [
      "酒心巧克力",
      "朗姆酒蛋糕",
      "白兰地巧克力",
      "醉枣"
    ],
    "aliasesPinyin": "酒心巧克力 / 朗姆酒葡萄干冰淇淋 / 醉枣 酒心巧克力 朗姆酒蛋糕 白兰地巧克力 醉枣 jiuxinqiaokeli jxqkl langmujiu lmj zuizao zz",
    "category": "零食调料",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "high",
    "giValue": 70,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 内含高浓度烈酒原液（白兰地/威士忌/朗姆酒/白酒），孕哺期严禁食用！",
    "safeConditionMd": "买进口夹心巧克力礼盒时务必查看背面中文配料表是否含「食用酒精、朗姆酒、白兰地、威士忌」。",
    "medicalRationaleMd": "一颗酒心巧克力的液态酒芯乙醇浓度可达 10%–35%，孕期零酒精容忍。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "snack-saccharin-cyclamate",
    "canonicalName": "配料含「糖精钠」或「甜蜜素」的蜜饯/辣条/炒货",
    "aliases": [
      "糖精钠",
      "甜蜜素",
      "开口笑板栗(劣质糖精泡)"
    ],
    "aliasesPinyin": "配料含「糖精钠」或「甜蜜素」的蜜饯/辣条/炒货 糖精钠 甜蜜素 开口笑板栗(劣质糖精泡) tangjingna tjn tianmisu tms",
    "category": "零食调料",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 拍照扫配料表重点拦截项：含「糖精钠、甜蜜素（环己基氨基磺酸钠）」的深加工零食孕期建议避开！",
    "safeConditionMd": "买坚果炒货选封闭原壳原味款（避开街边糖精水浸泡开口板栗与奶油味白瓜子）。",
    "medicalRationaleMd": "初代人工合成甜味剂可通过胎盘且胎儿排泄缓慢，现代健康零食完全可用天然食材或安全级代糖替代。",
    "authorityRefs": "FDA / 中国妇幼营养共识"
  },
  {
    "id": "snack-trans-fat-creamer",
    "canonicalName": "植脂末（奶精）/ 氢化植物油 / 人造奶油 / 代可可脂",
    "aliases": [
      "植脂末",
      "奶精",
      "人造黄油",
      "起酥油",
      "代可可脂",
      "精炼植物油(氢化)"
    ],
    "aliasesPinyin": "植脂末（奶精）/ 氢化植物油 / 人造奶油 / 代可可脂 植脂末 奶精 人造黄油 起酥油 代可可脂 精炼植物油(氢化) zhizhimo zzm naijing nj qinghuazhiwuyou qhzwy daikekezhi dkkz",
    "category": "零食调料",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "high",
    "giValue": 65,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 反式脂肪酸干扰胎儿大脑必需脂肪酸（DHA/AA）合成转运！配料表见到这些词营养表写“0反式脂肪”也别常吃！",
    "safeConditionMd": "买面包甜点认准「纯动物黄油/稀奶油」，买麦片奶茶拒绝「植脂末」，买巧克力认准「纯可可脂」。",
    "medicalRationaleMd": "反式脂肪酸可通过胎盘进入胎儿体内，竞争性抑制亚麻酸向 DHA 转化并增加母体胰岛素抵抗与心血管风险。",
    "authorityRefs": "WHO / 中国居民膳食指南(2022)"
  },
  {
    "id": "snack-moldy-nuts-peanuts",
    "canonicalName": "发苦发霉花生 / 瓜子 / 玉米 / 变质坚果",
    "aliases": [
      "霉变花生",
      "苦瓜子",
      "哈喇味坚果"
    ],
    "aliasesPinyin": "发苦发霉花生 / 瓜子 / 玉米 / 变质坚果 霉变花生 苦瓜子 哈喇味坚果 meibianhuasheng mbhs kuguazi kgz",
    "category": "零食调料",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 吃到一颗发苦变味的瓜子花生，**必须立刻吐掉并用清水彻底漱口几次**！含 1 类强致癌剧毒「黄曲霉毒素 B1」！",
    "safeConditionMd": "黄曲霉毒素需要 **280°C 以上**才裂解，普通水煮油炸完全杀不死！一袋坚果里发现两颗霉变，整袋受孢子污染建议全扔。",
    "medicalRationaleMd": "黄曲霉毒素 B1 毒性为砒霜的 68 倍，具有极强肝毒性、胚胎毒性与致畸致癌性。",
    "authorityRefs": "WHO / 国家食品安全风险评估中心"
  },
  {
    "id": "snack-street-soft-serve",
    "canonicalName": "路边摊/游乐场散装机器软冰淇淋（甜筒）",
    "aliases": [
      "软冰淇淋",
      "路边甜筒",
      "散装冰淇淋球"
    ],
    "aliasesPinyin": "路边摊/游乐场散装机器软冰淇淋（甜筒） 软冰淇淋 路边甜筒 散装冰淇淋球 ruanbingqilin rbql tiantong tt",
    "category": "零食调料",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "high",
    "giValue": 65,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 软冰淇淋机内部复杂冷凝管道若未每日彻底高温拆洗消毒，极易成为「李斯特菌培养皿」，孕期避开！",
    "safeConditionMd": "想吃冰品请去商超买正规大厂原封预包装纯牛乳雪糕。",
    "medicalRationaleMd": "欧美及澳洲卫生部门多次在孕期食品安全手册中点名“Soft-serve ice cream”为李斯特菌典型污染源。",
    "authorityRefs": "FSANZ / NHS / FDA"
  },
  {
    "id": "snack-poppy-husk-illegal",
    "canonicalName": "不明小摊浓白麻辣烫汤底（违法添加罂粟壳隐患）",
    "aliases": [
      "罂粟壳",
      "大烟壳汤料"
    ],
    "aliasesPinyin": "不明小摊浓白麻辣烫汤底（违法添加罂粟壳隐患） 罂粟壳 大烟壳汤料 yingsuke ysk",
    "category": "零食调料",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 含吗啡、可待因生物碱可通过胎盘致胎儿成瘾与呼吸抑制，外出就餐只选正规透明连锁品牌！",
    "safeConditionMd": "不喝来路不明小摊异常鲜香喝完口干亢奋的老卤浓汤。",
    "medicalRationaleMd": "阿片类生物碱自由通过胎盘与血脑屏障，属食品安全违法红线。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "herb-birds-nest",
    "canonicalName": "燕窝（正规溯源码无亚硝酸盐纯燕窝）",
    "aliases": [
      "燕窝",
      "冰糖燕窝",
      "鲜炖燕窝"
    ],
    "aliasesPinyin": "燕窝（正规溯源码无亚硝酸盐纯燕窝） 燕窝 冰糖燕窝 鲜炖燕窝 yanwo yw xianshiyanwo xsyw",
    "category": "中药滋补",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 25,
    "mercuryRisk": "low",
    "keyNutrients": [
      "唾液酸(N-乙酰神经氨酸)",
      "水溶性糖蛋白"
    ],
    "oneLineVerdict": "🟢 正规溯源无漂白无刷胶的纯燕窝温和安全（控糖选无糖鲜炖），但**科学实话：营养性价比不如每天 1 个鸡蛋+2杯牛奶，吃不吃全凭心情零焦虑**！",
    "safeConditionMd": "充分泡发换水去除天然微量亚硝酸盐，隔水清炖不加或少加冰糖；既往对高蛋白严重过敏者先小勺试吃。",
    "medicalRationaleMd": "燕窝无流产隐患亦非“不吃宝宝皮肤就差”的神药，准妈妈喜欢温润口感就开心吃，不想花冤枉钱也完全不必跟风。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "herb-tremella-lotus-soup",
    "canonicalName": "现炖银耳莲子百合羹（低糖当餐喝）",
    "aliases": [
      "银耳羹",
      "冰糖银耳莲子羹",
      "桃胶皂角米银耳(孕中期少量)"
    ],
    "aliasesPinyin": "现炖银耳莲子百合羹（低糖当餐喝） 银耳羹 冰糖银耳莲子羹 桃胶皂角米银耳(孕中期少量) yinergeng yeg yinerlianzigeng yelzg",
    "category": "中药滋补",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 30,
    "mercuryRisk": "low",
    "keyNutrients": [
      "银耳多糖胶质",
      "润燥通便",
      "低热量"
    ],
    "oneLineVerdict": "🟢 平补润肺滑肠的孕期绝佳甜品平替（冷水短泡现炖当餐喝完，不隔夜）！",
    "safeConditionMd": "少放冰糖或用红枣枸杞自带甜味提甜；注：桃胶有轻微活血散结争议，孕早期稳妥起见只放纯银耳莲子百合即可。",
    "medicalRationaleMd": "富含可溶性膳食纤维多糖，既满足想喝甜汤的幸福感又温和控糖。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "herb-red-dates",
    "canonicalName": "红枣 / 灰枣 / 骏枣（去核定量）",
    "aliases": [
      "红枣",
      "大枣",
      "灰枣",
      "红枣水"
    ],
    "aliasesPinyin": "红枣 / 灰枣 / 骏枣（去核定量） 红枣 大枣 灰枣 红枣水 hongzao hz dazao dz huizao",
    "category": "中药滋补",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 70,
    "mercuryRisk": "low",
    "keyNutrients": [
      "环磷酸腺苷",
      "钾",
      "膳食纤维",
      "干枣高糖(含糖60%+)!"
    ],
    "oneLineVerdict": "🟢 每天吃 **3–5 颗小灰枣**煲汤或当零嘴温和安全；注意：**干红枣含糖量高达 65% 且铁吸收率低，真贫血要吃瘦牛肉和铁剂，狂吃红枣只会胖且升血糖**！",
    "safeConditionMd": "煲汤前用剪刀剪开**去掉枣核**（防误吞尖锐枣核划伤食道肠管，也减少温燥上火），GDM 糖妈妈每日限 1–2 颗。",
    "medicalRationaleMd": "科学厘清“红枣补血”认知：红枣为非血红素铁（吸收率 <5%），少量怡情调味，不可替代正规补铁。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "herb-goji-berry",
    "canonicalName": "枸杞子（宁夏无硫熏红枸杞）",
    "aliases": [
      "枸杞",
      "红枸杞",
      "黑枸杞",
      "枸杞水"
    ],
    "aliasesPinyin": "枸杞子（宁夏无硫熏红枸杞） 枸杞 红枸杞 黑枸杞 枸杞水 gouqi gq gouqizi gqz heigouqi hgq",
    "category": "中药滋补",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 40,
    "mercuryRisk": "low",
    "keyNutrients": [
      "玉米黄质(护视网膜)",
      "枸杞多糖",
      "胡萝卜素"
    ],
    "oneLineVerdict": "🟢 煲鸡汤或温水泡 **8–12 粒** 正规无硫熏枸杞平补护眼，非常温和安心！",
    "safeConditionMd": "选购颜色自然暗红（非鲜亮刺眼硫磺熏蒸款）的宁夏枸杞，正在发烧腹泻时暂停。",
    "medicalRationaleMd": "《中国药典》归为药食同源平和佳品，富含视网膜发育有益的玉米黄质，日常十来粒毫无宫缩风险。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-dried-yam-poria-gordon",
    "canonicalName": "干淮山片 / 茯苓 / 芡实（广东清补凉安全基础款）",
    "aliases": [
      "淮山",
      "干山药",
      "茯苓",
      "芡实",
      "四神汤(去薏米)"
    ],
    "aliasesPinyin": "干淮山片 / 茯苓 / 芡实（广东清补凉安全基础款） 淮山 干山药 茯苓 芡实 四神汤(去薏米) huaishan hs fuling fl qianshi qs sishentang sst",
    "category": "中药滋补",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 35,
    "mercuryRisk": "low",
    "keyNutrients": [
      "健脾多糖",
      "温和祛湿护胃"
    ],
    "oneLineVerdict": "🟢 广东妈妈煲瘦肉汤常用的**「淮山 + 茯苓 + 芡实 + 莲子（去掉薏米！）」**四神平和方，健脾和胃非常安全！",
    "safeConditionMd": "每次煲汤各抓 10g 左右配猪展瘦肉，便秘严重期少放收敛的芡实。",
    "medicalRationaleMd": "四味均为性平药食同源食材，无活血滑利之弊，孕早期脾胃虚弱湿困时尤为温和。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-aged-chenpi",
    "canonicalName": "新会老陈皮（橘皮）",
    "aliases": [
      "陈皮",
      "新会陈皮",
      "老陈皮水"
    ],
    "aliasesPinyin": "新会老陈皮（橘皮） 陈皮 新会陈皮 老陈皮水 chenpi cp xinhuichenpi xhcp",
    "category": "中药滋补",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "挥发油柠檬烯",
      "橙皮苷理气和胃"
    ],
    "oneLineVerdict": "🟢 中医妇科最常用的孕早期「理气宽中、和胃止呕」安全食药同源食材！",
    "safeConditionMd": "每次撕 **1–2g（一小指甲盖至一瓣）** 泡温水或炖番茄牛肉汤解腻去腥。",
    "medicalRationaleMd": "性质温和芳香醒脾，缓解孕激素引起的胃脘胀满与恶心反胃。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-fish-maw",
    "canonicalName": "花胶 / 鱼胶（纯水发制全熟清炖）",
    "aliases": [
      "花胶",
      "鱼胶",
      "花胶炖奶"
    ],
    "aliasesPinyin": "花胶 / 鱼胶（纯水发制全熟清炖） 花胶 鱼胶 花胶炖奶 huajiao hj yujiao yj huajiaodunnai hjdn",
    "category": "中药滋补",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高胶原蛋白",
      "低脂肪"
    ],
    "oneLineVerdict": "🟢 正规无双氧水漂白的纯干鱼鳔（花胶）配红枣姜片巴氏鲜奶清炖安全温和（孕早期对腥味敏感反胃则推迟到孕中晚期吃）。",
    "safeConditionMd": "冷藏纯净水泡发勤换水防细菌滋生，彻底隔水炖熟，每周 1–2 次每次 15–20g 干品即可。",
    "medicalRationaleMd": "本质为鱼鳔胶原蛋白，低脂温和，确保来源正规泡发洁净即绿灯。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "herb-ginseng-codonopsis",
    "canonicalName": "人参 / 西洋参 / 红参 / 党参",
    "aliases": [
      "人参",
      "西洋参",
      "花旗参",
      "红参",
      "高丽参",
      "党参"
    ],
    "aliasesPinyin": "人参 / 西洋参 / 红参 / 党参 人参 西洋参 花旗参 红参 高丽参 党参 renshen rs xiyangshen xys huaqishen hqs hongshen hs dangshen ds",
    "category": "中药滋补",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "人参皂苷"
    ],
    "oneLineVerdict": "🟡 **大补元气类药材切忌自行跟风进补！** 易引起孕期失眠烦躁、血压升高甚至鼻出血或先兆流产出血倾向，无中医师面诊处方请勿吃！",
    "safeConditionMd": "煲家常鸡汤不要习惯性丢党参西洋参进去；合并妊娠期高血压或水肿者严禁服用人参红参！",
    "medicalRationaleMd": "人参皂苷具有中枢兴奋、类激素样及影响凝血和血管张力作用，健康孕妇均衡饮食完全不需要大补参类。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-astragalus",
    "canonicalName": "黄芪（北芪）",
    "aliases": [
      "黄芪",
      "北芪",
      "黄芪水"
    ],
    "aliasesPinyin": "黄芪（北芪） 黄芪 北芪 黄芪水 huangqi hq beiqi bq",
    "category": "中药滋补",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "黄芪多糖"
    ],
    "oneLineVerdict": "🟡 无产科中医辨证勿自行长期泡黄芪水喝（尤孕晚期偶见羊水偏少或血压波动讨论，以及阴虚上火便秘）！",
    "safeConditionMd": "产后气虚多汗可在医生指导下用于月子调理，孕期不自行用作日常茶饮。",
    "medicalRationaleMd": "药理作用较强，健康孕妈无需日常药补。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-ejiao-donkey-hide",
    "canonicalName": "阿胶 / 阿胶糕 / 固元膏",
    "aliases": [
      "阿胶",
      "阿胶糕",
      "桃花姬",
      "固元膏"
    ],
    "aliasesPinyin": "阿胶 / 阿胶糕 / 固元膏 阿胶 阿胶糕 桃花姬 固元膏 ejiao ej ejiaogao ejg guyuangao gyg",
    "category": "中药滋补",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "medium",
    "giValue": 60,
    "mercuryRisk": "low",
    "keyNutrients": [
      "驴皮水解明胶蛋白",
      "注意市售阿胶糕常含黄酒!"
    ],
    "oneLineVerdict": "🟡 **两大避坑提醒**：① 市售即食阿胶糕/固元膏熬制普遍加入大量**「黄酒」**且滋腻碍胃引爆孕吐；② 阿胶补铁效率远不如瘦牛肉和铁剂，孕期不建议自行吃！",
    "safeConditionMd": "除非中医师针对特定证型专门开具纯阿胶处方，否则切勿网购含黄酒核桃冰糖的微商阿胶糕当补血零食吃。",
    "medicalRationaleMd": "阿胶主要成分为甘氨酸、脯氨酸等非必需氨基酸（胶原水解物），并非优质完全蛋白，且含酒风险与高糖黏腻对孕妇极不友好。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-dried-longan-lily-ophiopogon",
    "canonicalName": "百合 / 麦冬 / 玉竹 / 无花果干（煲汤少量）",
    "aliases": [
      "百合",
      "鲜百合",
      "麦冬",
      "玉竹"
    ],
    "aliasesPinyin": "百合 / 麦冬 / 玉竹 / 无花果干（煲汤少量） 百合 鲜百合 麦冬 玉竹 baihe bh maidong md yuzhu yz",
    "category": "中药滋补",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 30,
    "mercuryRisk": "low",
    "keyNutrients": [
      "润肺清心"
    ],
    "oneLineVerdict": "🟡 西芹炒鲜百合或瘦肉汤放 5–8g 百合玉竹清润安全（买正规食用级无硫熏百合，每次少量）。",
    "safeConditionMd": "脾胃虚寒正拉肚子时少放寒润的麦冬。",
    "medicalRationaleMd": "食用百合平和清心安神，控量入菜安全。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-mugwort-aiye",
    "canonicalName": "艾叶 / 艾草（青团 / 艾叶煮蛋偏方）",
    "aliases": [
      "艾叶",
      "艾草",
      "艾草青团",
      "艾叶水泡脚"
    ],
    "aliasesPinyin": "艾叶 / 艾草（青团 / 艾叶煮蛋偏方） 艾叶 艾草 艾草青团 艾叶水泡脚 aiye ay aicao ac qingtuan qt",
    "category": "中药滋补",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 75,
    "mercuryRisk": "low",
    "keyNutrients": [
      "挥发油侧柏酮肝毒性预警(大量内服)"
    ],
    "oneLineVerdict": "🟡 清明节尝 **1 小个浆麦草/少量艾草青团**无妨（注意糯米难消化），或用温淡艾叶水泡脚 10 分钟尚可；**绝对严禁听信偏方自己熬浓艾叶水内服“保胎”**！",
    "safeConditionMd": "先兆流产请正规产科就医，切勿自煎艾叶汤内服（过量艾叶挥发油有明确肝脏毒性与中枢神经兴奋刺激宫缩风险）！",
    "medicalRationaleMd": "《中国药典》记载艾叶有小毒，中医保胎方中的炭制艾叶剂量配伍极严，民间抓一把生艾叶煮鸡蛋喝曾多次引发孕妇急性药物性肝损。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-royal-jelly-placenta",
    "canonicalName": "蜂王浆 / 紫河车（胎盘制品）/ 雪蛤（林蛙油）",
    "aliases": [
      "蜂王浆",
      "紫河车",
      "胎盘胶囊",
      "雪蛤",
      "木瓜炖雪蛤"
    ],
    "aliasesPinyin": "蜂王浆 / 紫河车（胎盘制品）/ 雪蛤（林蛙油） 蜂王浆 紫河车 胎盘胶囊 雪蛤 木瓜炖雪蛤 fengwangjiang fwj ziheche zhc xueha xh",
    "category": "中药滋补",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 20,
    "mercuryRisk": "low",
    "keyNutrients": [
      "外源性生物活性激素隐患"
    ],
    "oneLineVerdict": "🟡 雪蛤（雌性林蛙输卵管干）、紫河车（胎盘）及蜂王浆含有外源性性激素或复杂活性肽（且私制胎盘有乙肝梅毒病原风险），孕期不建议服用！",
    "safeConditionMd": "想吃润肤甜品改喝纯牛奶炖银耳或无糖酸奶即可。",
    "medicalRationaleMd": "孕期母体内分泌精密调控，避免摄入含动物生殖腺外源性雌孕激素的滋补品是最稳妥的医学共识。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-hawthorn-heavy",
    "canonicalName": "山楂干泡浓水 / 大量山楂糕山楂球 / 冰糖葫芦",
    "aliases": [
      "山楂",
      "冰糖葫芦",
      "山楂片",
      "山楂糕",
      "果丹皮"
    ],
    "aliasesPinyin": "山楂干泡浓水 / 大量山楂糕山楂球 / 冰糖葫芦 山楂 冰糖葫芦 山楂片 山楂糕 果丹皮 shanzha sz bingtanghulu bthl shanzhapian szp guodanpi gdp",
    "category": "中药滋补",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 75,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高有机酸",
      "高添加白砂糖(山楂糕含糖60%+)"
    ],
    "oneLineVerdict": "🟡 **理性辟谣+科学定量**：嘴馋吃 **1–2 颗冰糖葫芦或两小片山楂片开胃完全不会流产**！但**不要拿大把干山楂熬浓药水喝，先兆流产期及胃反酸糖妈妈少吃**！",
    "safeConditionMd": "动物实验致子宫收缩用的是高浓度山楂乙醇提取物注射，日常吃两颗糖葫芦远差十万八千里；真正坑人的是山楂糕为了盖酸味放了 **60% 以上的白砂糖**！",
    "medicalRationaleMd": "科学破除“闻山楂色变”的恐慌，给出清晰安全的量化边界（偶尝1–2颗安心，勿大量药饮）。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "herb-saffron",
    "canonicalName": "藏红花（西红花 / 番红花）",
    "aliases": [
      "藏红花",
      "西红花",
      "番红花"
    ],
    "aliasesPinyin": "藏红花（西红花 / 番红花） 藏红花 西红花 番红花 zanghonghua zhh xihonghua xhh saffron",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 **《中国药典》明确标注「孕妇慎用/禁用」头号活血药！** 强力兴奋子宫平滑肌诱发流产，整个孕期严禁泡水或药用！",
    "safeConditionMd": "家里有长辈买的藏红花请妥善收起贴标「孕期停用」；注：若在西班牙餐厅误吃过一小勺仅放两根番红花丝染色的海鲜饭（Paella）未出现腹痛出血，微量调味无需恐慌，后续避开药饮即可。",
    "medicalRationaleMd": "藏红花苷与苦藏花素对妊娠及非妊娠子宫均有直接强效节律性兴奋收缩作用，大剂量可致子宫痉挛流产。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-carthamus-honghua",
    "canonicalName": "红花（草红花 / 川红花 / 红花油外擦）",
    "aliases": [
      "红花",
      "川红花",
      "红花油"
    ],
    "aliasesPinyin": "红花（草红花 / 川红花 / 红花油外擦） 红花 川红花 红花油 honghua hh chuanhonghua chh honghuayou hhy",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 破血通经猛药，内服及在腰腹部大面积涂擦「正红花油」均属孕期严禁！",
    "safeConditionMd": "孕期扭伤腰背酸痛请用温毛巾热敷或理疗贴（纯物理无麝香红花），切勿涂抹活血化瘀跌打药油！",
    "medicalRationaleMd": "宫廷剧虽有夸张，但药理学确实证实红花水煎剂对妊娠子宫兴奋作用极强甚至可致强直性收缩。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-motherwort-yimucao",
    "canonicalName": "益母草（益母草颗粒 / 益母草膏 / 益母草汤）",
    "aliases": [
      "益母草",
      "益母草膏",
      "益母草鸡蛋汤"
    ],
    "aliasesPinyin": "益母草（益母草颗粒 / 益母草膏 / 益母草汤） 益母草 益母草膏 益母草鸡蛋汤 yimucao ymc yimucaogao ymcg",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 益母草之所以叫“益母”，是因为**生完孩子坐月子用来收缩子宫排恶露的**！怀孕期间吃等于催产流产，孕期绝对严禁！",
    "safeConditionMd": "**严格分期标签**：`孕期：🔴严禁` vs `产后坐月子：🟢遵医嘱促恶露排出可用`！广东地区的「益母草瘦肉汤」孕妈千万别误喝。",
    "medicalRationaleMd": "益母草碱（Leonurine）具有类似麦角新碱与催产素样直接兴奋子宫肌层收缩的明确药理活性。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-musk-shexiang",
    "canonicalName": "麝香（含麝香痔疮膏 / 跌打伤湿止痛膏 / 浓烈动物麝香）",
    "aliases": [
      "麝香",
      "马应龙麝香痔疮膏",
      "麝香壮骨膏"
    ],
    "aliasesPinyin": "麝香（含麝香痔疮膏 / 跌打伤湿止痛膏 / 浓烈动物麝香） 麝香 马应龙麝香痔疮膏 麝香壮骨膏 shexiang sx shexiangzhichuanggao sxzcg",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 **家庭药箱头号隐形雷区**！孕期长痔疮或腰疼时，**严禁使用含「人工麝香/天然麝香」的马应龙痔疮膏或伤湿止痛膏**！",
    "safeConditionMd": "孕期痔疮水肿疼痛请改用安全的**温水坐浴（不加药）、太宁栓（复方角菜酸酯，若医院有货）或纯凡士林/孕产妇专用无麝香护理膏**，并询问产科医生。",
    "medicalRationaleMd": "麝香酮分子量极小、透皮与黏膜吸收极快，对妊娠晚期尤为敏感，具有极强的抗着床与兴奋子宫平滑肌致流产早产效应！",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-angelica-danggui",
    "canonicalName": "当归 / 川芎（当归鸡汤 / 四物汤）",
    "aliases": [
      "当归",
      "当归煮蛋",
      "川芎",
      "四物汤",
      "八珍汤"
    ],
    "aliasesPinyin": "当归 / 川芎（当归鸡汤 / 四物汤） 当归 当归煮蛋 川芎 四物汤 八珍汤 danggui dg chuanxiong cx siwutang swt",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 孕期严禁自己在家炖「当归黄芪乌鸡汤」或喝四物汤调经活血（月子恶露排净后产科医生允许方可温补）！",
    "safeConditionMd": "孕期贫血请靠瘦牛肉、鸭血、猪肝（每周少量）与正规口服铁剂，绝不靠当归汤！",
    "medicalRationaleMd": "当归挥发油与阿魏酸及川芎嗪具有活血行气、扩张盆腔血管及双向影响子宫肌张力的药理作用，擅自大剂量煲汤易诱发阴道流血。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-peach-kernel-achyranthes",
    "canonicalName": "桃仁 / 牛膝 / 三棱 / 莪术 / 水蛭",
    "aliases": [
      "桃仁",
      "怀牛膝",
      "川牛膝",
      "莪术",
      "三棱"
    ],
    "aliasesPinyin": "桃仁 / 牛膝 / 三棱 / 莪术 / 水蛭 桃仁 怀牛膝 川牛膝 莪术 三棱 taoren tr niuxi nx ezhu ez sanleng sl",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 《中国药典》法定妊娠禁用/忌用破血逐瘀引血下行中药，严禁接触！",
    "safeConditionMd": "注：中药「桃仁」是晒干药用扁桃种子核仁，与日常吃新鲜水蜜桃果肉完全两码事（吃桃肉安全，吃中药桃仁严禁）。",
    "medicalRationaleMd": "具有显著抗早孕、促宫颈软化及破血消癥药理毒性。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-senna-rhubarb",
    "canonicalName": "番泻叶 / 大黄 / 决明子减肥通便茶 / 酚酞排毒果冻",
    "aliases": [
      "番泻叶",
      "大黄",
      "酵素梅(含泻药)",
      "清肠通便茶",
      "芦荟胶囊"
    ],
    "aliasesPinyin": "番泻叶 / 大黄 / 决明子减肥通便茶 / 酚酞排毒果冻 番泻叶 大黄 酵素梅(含泻药) 清肠通便茶 芦荟胶囊 fanxieye fxy dahuang dh qingchangcha qcc",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 **孕期便秘绝对严禁喝任何「清肠排毒茶、酵素梅、番泻叶、芦荟胶囊」**！刺激性蒽醌泻药会导致剧烈肠痉挛并反射性诱发宫缩流产早产！",
    "safeConditionMd": "孕期安全通便金标准：**① 每日西梅 5 颗 + 猕猴桃 + 绿叶菜；② 若仍顽固便秘，请产科医生开具孕期 A/B 级安全的「乳果糖口服液（杜密克）」或「聚乙二醇 4000」**（纯物理渗透不吸收入血，极安全！）。",
    "medicalRationaleMd": "番泻苷与大黄素强烈刺激结肠神经丛引发盆腔极度充血与子宫反射性收缩，且长期伤肠黑变病；用西梅或医用乳果糖替代才是科学正道。",
    "authorityRefs": "ACOG / 中国慢性便秘诊治指南(妊娠期专篇)"
  },
  {
    "id": "herb-aloe-vera",
    "canonicalName": "芦荟（芦荟果肉酸奶 / 芦荟汁饮品 / 生吃芦荟）",
    "aliases": [
      "芦荟",
      "芦荟粒",
      "库拉索芦荟",
      "芦荟饮料"
    ],
    "aliasesPinyin": "芦荟（芦荟果肉酸奶 / 芦荟汁饮品 / 生吃芦荟） 芦荟 芦荟粒 库拉索芦荟 芦荟饮料 luhui lh luhuili lhl aloe",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 20,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 超市酸奶饮品里常见的「库拉索芦荟颗粒」含芦荟大黄素苷，可引起盆腔充血腹泻与子宫收缩，孕哺期禁内服！（外涂纯保湿芦荟胶小面积擦手无妨）",
    "safeConditionMd": "买风味酸奶和果粒茶时看一眼名称，避开「芦荟味/含芦荟果粒」款，改选纯原味酸奶配新鲜蓝莓。",
    "medicalRationaleMd": "德国联邦风险评估研究所（BfR）与多国药典明确警示：内服含羟基蒽醌衍生物的芦荟制品对孕妇有流产与潜在遗传毒性风险。",
    "authorityRefs": "中国药典 / 欧盟 EFSA 羟基蒽醌安全评估"
  },
  {
    "id": "herb-toxic-tcm-aconite",
    "canonicalName": "附子 / 乌头 / 生半夏 / 朱砂 / 雄黄 / 蜈蚣全蝎",
    "aliases": [
      "附子",
      "川乌",
      "生半夏",
      "朱砂安神",
      "雄黄"
    ],
    "aliasesPinyin": "附子 / 乌头 / 生半夏 / 朱砂 / 雄黄 / 蜈蚣全蝎 附子 川乌 生半夏 朱砂安神 雄黄 fuzi fz shengbanxia sbx zhusha zs xionghuang xh",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 明确含乌头碱神经心脏剧毒或汞砷重金属致畸毒物，孕哺期及婴幼儿绝对严禁（含严禁给新生儿喂含朱砂惊风散）！",
    "safeConditionMd": "孕期任何不适均走正规三甲医院产科或正规中医院妇科（主动声明已怀孕），绝不抓民间偏方草药。",
    "medicalRationaleMd": "朱砂含硫化汞、雄黄含硫化砷，直接穿透胎盘致胎儿严重神经与多器官畸形。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会围产医学分会指南"
  },
  {
    "id": "herb-polygonum-heshouwu",
    "canonicalName": "何首乌（生首乌 / 制首乌乌发偏方）",
    "aliases": [
      "何首乌",
      "首乌汤",
      "制首乌"
    ],
    "aliasesPinyin": "何首乌（生首乌 / 制首乌乌发偏方） 何首乌 首乌汤 制首乌 heshouwu hsw shouwutang swt",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 国家药监局多次发布药物警戒：口服何首乌及其成药存在「严重特异质急性肝损伤甚至肝衰竭」风险，孕哺期严禁！",
    "safeConditionMd": "想护发吃熟黑芝麻、核桃与优质蛋白即可，绝不吃首乌粉、首乌煲汤。",
    "medicalRationaleMd": "孕妇肝脏本就承担双人代谢负荷，何首乌蒽醌及二苯乙烯苷肝毒性不可预测且危及母胎生命。",
    "authorityRefs": "国家药品监督管理局（NMPA）何首乌肝损伤警示公告"
  },
  {
    "id": "herb-ginkgo-seed",
    "canonicalName": "白果（银杏果 · 大量或生食）",
    "aliases": [
      "白果",
      "银杏果",
      "白果炖鸡"
    ],
    "aliasesPinyin": "白果（银杏果 · 大量或生食） 白果 银杏果 白果炖鸡 baiguo bg yinxingguo yxg",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 40,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 白果（尤其绿胚芯与种皮）含银杏酸与微量氢氰酸前体，具神经毒性与胚胎毒性，孕期建议直接不吃！",
    "safeConditionMd": "炖鸡汤改放温和无毒的板栗或铁棍山药，香糯百倍又零中毒风险。",
    "medicalRationaleMd": "白果中毒剂量与安全剂量窗口窄，烹饪去芯不彻底极易引发恶心抽搐中毒。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "herb-unknown-folk-miscarriage-pills",
    "canonicalName": "民间无批号「祖传保胎丸 / 转胎丸 / 秘制安胎药粉」",
    "aliases": [
      "转胎丸",
      "偏方保胎丸",
      "江湖安胎神药"
    ],
    "aliasesPinyin": "民间无批号「祖传保胎丸 / 转胎丸 / 秘制安胎药粉」 转胎丸 偏方保胎丸 江湖安胎神药 zhuantaiwan ztw pianfangbaotai pfbt",
    "category": "中药滋补",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 **血泪产科警钟**：所谓“转胎丸”含有超大剂量甲基睾丸素等雄激素，直接导致女胎外生殖器男性化畸形（假两性畸形）及母体肝损，违法害人严禁触碰！",
    "safeConditionMd": "生男生女在受精卵结合那一刻由精子 X/Y 染色体 100% 锁定，任何药物偏方都不可能逆转染色体，只会致畸伤胎！正规黄体酮保胎仅限三甲医院处方国药准字药。",
    "medicalRationaleMd": "国内三甲妇儿医院每年均接诊因轻信偏方“转胎丸/三无保胎粉（常掺重金属铅汞）”导致的严重胎儿两性畸形与流产悲剧，必须零容忍揭穿。",
    "authorityRefs": "中华医学会围产医学分会 / 国家卫健委出生缺陷防治科普"
  },
  {
    "id": "grain-oat-bran-barley",
    "canonicalName": "青稞米 / 燕麦麸皮 / 糙薏仁替代麦仁",
    "aliases": [
      "青稞",
      "麦仁",
      "大麦仁",
      "燕麦麸"
    ],
    "aliasesPinyin": "青稞米 / 燕麦麸皮 / 糙薏仁替代麦仁 青稞 麦仁 大麦仁 燕麦麸 qingke qk mairen mr yanmaifu ymf",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 30,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超高β-葡聚糖",
      "极低GI控糖神器"
    ],
    "oneLineVerdict": "🟢 燕麦麸皮与麦仁是妊娠期糖尿病（GDM）妈妈压餐后血糖的隐藏王牌！",
    "safeConditionMd": "煮牛奶或蒸米饭时挖两勺纯燕麦麸皮（每日 20–30g），餐后 1h/2h 血糖立竿见影变平缓。",
    "medicalRationaleMd": "浓缩谷物外层可溶性纤维包裹淀粉延缓葡萄糖吸收。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-chestnut",
    "canonicalName": "板栗（糖炒栗子 / 板栗炖鸡）",
    "aliases": [
      "栗子",
      "板栗",
      "糖炒板栗",
      "迁西板栗"
    ],
    "aliasesPinyin": "板栗（糖炒栗子 / 板栗炖鸡） 栗子 板栗 糖炒板栗 迁西板栗 banli bl lizi lz tangchaolizi tclz",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 60,
    "mercuryRisk": "low",
    "keyNutrients": [
      "钾",
      "维生素C",
      "复合淀粉(6颗栗子≈半碗米饭!)"
    ],
    "oneLineVerdict": "🟢 栗子不是坚果油脂，而是「树上长的粮食淀粉」！每次吃 **5–6 颗完整封闭壳栗子**超香甜，记得少吃两口饭！",
    "safeConditionMd": "买外壳自然闭合无开口的糖炒栗子（避开糖精水浸泡的开口笑栗子），细嚼慢咽防胃胀气。",
    "medicalRationaleMd": "富含维生素 C 与钾，温和补能量。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-pork-liver-spinach-note",
    "canonicalName": "猪肚鸡汤 / 肚包鸡（少白胡椒全熟版）",
    "aliases": [
      "猪肚鸡",
      "胡椒猪肚鸡"
    ],
    "aliasesPinyin": "猪肚鸡汤 / 肚包鸡（少白胡椒全熟版） 猪肚鸡 胡椒猪肚鸡 zhuduji zdj hujiaozhuduji hjzdj",
    "category": "肉禽蛋",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "白胡椒温胃(过量燥热)"
    ],
    "oneLineVerdict": "🟡 外出想吃广式猪肚鸡选**「微胡椒或原味清汤底」**，猪肚与鸡肉彻底煮熟吃很暖胃，浓白重胡椒汤少喝防上火反酸！",
    "safeConditionMd": "备注“孕妇用餐请少放白胡椒粒、不加党参当归药材包”。",
    "medicalRationaleMd": "温和蛋白热汤，仅需规避过浓辛辣胡椒与不明药膳底料。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-shrimp-paste-hotpot",
    "canonicalName": "手打鲜虾滑 / 潮汕墨鱼丸（全熟）",
    "aliases": [
      "虾滑",
      "鲜虾滑",
      "墨鱼滑",
      "鱼丸"
    ],
    "aliasesPinyin": "手打鲜虾滑 / 潮汕墨鱼丸（全熟） 虾滑 鲜虾滑 墨鱼滑 鱼丸 xiahua xh xianxiahua xxh moyuwan myw yuwan yw",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高密度优质蛋白",
      "低脂肪",
      "钙锌"
    ],
    "oneLineVerdict": "🟢 火锅点「纯鲜虾滑（配料虾仁≥90%）」入番茄锅煮至浮起后再滚 3 分钟全熟，Q弹补蛋白零负担！",
    "safeConditionMd": "切勿刚浮起半分钟中心还发透明就捞出来吃，确保丸心 100% 熟透。",
    "medicalRationaleMd": "低汞高蛋白，替代肥牛脑花最完美。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-beltfish-mackerel-sardine",
    "canonicalName": "秋刀鱼 / 沙丁鱼 / 青花鱼（挪威鲭鱼 · 全熟）",
    "aliases": [
      "青花鱼",
      "盐烤青花鱼",
      "秋刀鱼",
      "沙丁鱼"
    ],
    "aliasesPinyin": "秋刀鱼 / 沙丁鱼 / 青花鱼（挪威鲭鱼 · 全熟） 青花鱼 盐烤青花鱼 秋刀鱼 沙丁鱼 qinghuayu qhy qiudaoyu qdy shadingyu sdy mackerel",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "极高DHA与EPA",
      "维生素D",
      "低甲基汞小型海鱼"
    ],
    "oneLineVerdict": "🟢 小体型青花鱼（大西洋鲭鱼）与沙丁鱼处于食物链底端，**极低汞而 DHA 含量甚至超越三文鱼**！盐烤全熟每周吃 1–2 次超棒！",
    "safeConditionMd": "注意选择冰鲜冷链品质好的青花鱼（不新鲜青皮红肉海鱼易产生组胺过敏），煎烤全熟挤鲜柠檬汁吃。",
    "medicalRationaleMd": "FDA 孕期最佳鱼类清单核心成员（Atlantic Mackerel & Sardines），脑黄金性价比极高。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish / 中国居民膳食指南(2022)"
  },
  {
    "id": "veg-garlic-onion-ginger",
    "canonicalName": "大蒜 / 洋葱 / 小葱 / 香菜（熟食家常调味）",
    "aliases": [
      "大蒜",
      "蒜蓉",
      "洋葱",
      "香菜",
      "芫荽",
      "生姜"
    ],
    "aliasesPinyin": "大蒜 / 洋葱 / 小葱 / 香菜（熟食家常调味） 大蒜 蒜蓉 洋葱 香菜 芫荽 生姜 dasuan ds yangcong yc xiangcai xc yansui ys",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "槲皮素(洋葱)",
      "大蒜素",
      "叶酸与维C(香菜)"
    ],
    "oneLineVerdict": "🟢 家常炒菜放葱姜蒜、洋葱炒牛肉、汤面撒熟烫香菜完全安全提味！（辟谣：香菜不会流产也不会回奶）",
    "safeConditionMd": "孕早期对生蒜味或香菜味反胃就完全不放，喜欢吃就在热汤里烫熟吃；少生嚼大量辣生蒜防烧心胃痛。",
    "medicalRationaleMd": "洋葱富含槲皮素与益生元低聚果糖，熟炒清甜软化血管稳血糖。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-corn-water-chestnut",
    "canonicalName": "荸荠（马蹄）/ 菱角（必须削皮彻底煮熟！）",
    "aliases": [
      "马蹄",
      "荸荠",
      "马蹄爽",
      "菱角"
    ],
    "aliasesPinyin": "荸荠（马蹄）/ 菱角（必须削皮彻底煮熟！） 马蹄 荸荠 马蹄爽 菱角 mati mt biqi bq lingjiao lj",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 55,
    "mercuryRisk": "low",
    "keyNutrients": [
      "钾",
      "清脆碳水",
      "水生姜片虫防范重点!"
    ],
    "oneLineVerdict": "🟡 **辟谣：煮熟的马蹄肉丸汤清甜爽口不会流产！** 但**严禁拿嘴啃皮生吃生马蹄/生菱角（水生植物表皮极易附着姜片吸虫囊蚴）**！",
    "safeConditionMd": "彻底削皮洗净后煲汤、做马蹄猪肉丸蒸熟或煮熟糖水（少糖）即可安心食用。",
    "medicalRationaleMd": "民间忌惮荸荠往往源于过去生啃泥水荸荠感染寄生虫腹泻腹痛，全熟削皮食用则安全清润。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "fruit-coconut-meat-jackfruit",
    "canonicalName": "菠萝蜜 / 释迦果（番荔枝）",
    "aliases": [
      "菠萝蜜",
      "木菠萝",
      "释迦果"
    ],
    "aliasesPinyin": "菠萝蜜 / 释迦果（番荔枝） 菠萝蜜 木菠萝 释迦果 boluomi blm shijiaguo sjg jackfruit",
    "category": "时令水果",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 75,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高糖高钾",
      "芳香碳水"
    ],
    "oneLineVerdict": "🟡 含糖量高达 **20%–25%**（比荔枝西瓜还甜！），普通准妈妈每次吃 **2–3 瓣**即止，GDM 糖妈妈建议避开！",
    "safeConditionMd": "饭后少量品尝，吃多极易上火咽痛与餐后血糖爆表。",
    "medicalRationaleMd": "纯高糖热带水果代表，无致畸毒素但升糖负荷极大。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "fruit-plum-apricot-nectarine",
    "canonicalName": "李子 / 杏子 / 西梅李（熟透适量）",
    "aliases": [
      "李子",
      "三华李",
      "蜂糖李",
      "杏子",
      "小白杏"
    ],
    "aliasesPinyin": "李子 / 杏子 / 西梅李（熟透适量） 李子 三华李 蜂糖李 杏子 小白杏 lizi lz fengtangli ftl xingzi xz",
    "category": "时令水果",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 35,
    "mercuryRisk": "low",
    "keyNutrients": [
      "果酸开胃",
      "胡萝卜素(黄杏)",
      "低GI"
    ],
    "oneLineVerdict": "🟡 “桃养人杏伤人李子树下埋新坟”是夸张俗语——其实只是提醒**未熟酸李杏果酸极强伤胃牙酸**！每次吃 **2–3 颗熟透甜李/小白杏**开胃完全安全！",
    "safeConditionMd": "**果核内的苦杏仁/李仁含苦杏仁苷（氰苷剧毒）严禁砸开吃核仁**，只吃外层甜果肉每次不超过 100g。",
    "medicalRationaleMd": "熟果肉低 GI 酸甜解腻，控制单次几颗不刺激胃酸即毫无问题。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-oat-milk-plant-milk",
    "canonicalName": "燕麦奶（Oatly 等酶解植物奶）/ 巴旦木奶",
    "aliases": [
      "燕麦奶",
      "巴旦木奶",
      "杏仁露"
    ],
    "aliasesPinyin": "燕麦奶（Oatly 等酶解植物奶）/ 巴旦木奶 燕麦奶 巴旦木奶 杏仁露 yanmainai ymn badanmunai bdmn oatmilk",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 65,
    "mercuryRisk": "low",
    "keyNutrients": [
      "零乳糖",
      "酶解麦芽糖升糖提示!",
      "强化钙与维D"
    ],
    "oneLineVerdict": "🟡 牛奶蛋白过敏妈妈的咖啡/早餐好搭档！但注意：**燕麦奶本质是“液体碳水（酶解产生了麦芽糖，GI≈65–69）”且蛋白质仅为牛奶 1/3**！",
    "safeConditionMd": "选购强化了「碳酸钙/磷酸三钙 + 维生素D」的无额外蔗糖燕麦奶；GDM 糖妈妈注意喝一杯燕麦奶要扣减主食量。",
    "medicalRationaleMd": "分清营养定位：燕麦奶好喝无乳糖，但补蛋白仍需配鸡蛋瘦肉。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "drink-mung-bean-red-date-soy",
    "canonicalName": "椰汁 / 厚椰乳（生椰拿铁基底 / 椰树牌椰汁）",
    "aliases": [
      "椰汁",
      "椰奶",
      "厚椰乳"
    ],
    "aliasesPinyin": "椰汁 / 厚椰乳（生椰拿铁基底 / 椰树牌椰汁） 椰汁 椰奶 厚椰乳 yezhi yz yenai yn houyeru hyr",
    "category": "饮品奶茶",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 55,
    "mercuryRisk": "low",
    "keyNutrients": [
      "椰肉饱和脂肪",
      "添加白砂糖"
    ],
    "oneLineVerdict": "🟡 正规无防腐剂纯椰肉榨汁安全好喝，但椰肉脂肪与添加糖较高（不同于低卡透明纯椰青水！），每次小半杯（150ml）解馋即可。",
    "safeConditionMd": "常温或温热饮用，避开三无山寨含糖精甜蜜素椰汁。",
    "medicalRationaleMd": "植物饱和脂肪中链甘油三酯（MCT）含量高，适量饮用安全，多喝易长胖。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-sesame-oil-vinegar-chili",
    "canonicalName": "香油（芝麻油）/ 花椒油 / 微辣油泼辣子",
    "aliases": [
      "香油",
      "麻油",
      "辣椒油",
      "老干妈"
    ],
    "aliasesPinyin": "香油（芝麻油）/ 花椒油 / 微辣油泼辣子 香油 麻油 辣椒油 老干妈 xiangyou xy mayou my lajiaoyou ljy laoganma lgm",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [
      "不饱和脂肪酸(纯香油)"
    ],
    "oneLineVerdict": "🟡 纯正小磨芝麻香油滴两滴在馄饨蒸蛋里提香通便极好；辣椒油/老干妈偶尔蘸一丁点开胃没关系（吃辣不会让宝宝得红屁屁或胎毒，但会让妈妈胃烧心和长痔疮！）。",
    "safeConditionMd": "孕晚期有便秘痔疮或胃食管反流时主动收起辣油。",
    "medicalRationaleMd": "**科学辟谣**：四川湖南准妈妈正常吃微辣家常菜生出的宝宝皮肤照样白嫩健康，“吃辣生胎毒烂眼角”纯属谣言，量力而行照顾自己肠胃即可。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-honey-bread-croissant",
    "canonicalName": "牛角包（可颂）/ 菠萝包 / 肉松小贝",
    "aliases": [
      "可颂",
      "牛角包",
      "菠萝包",
      "肉松小贝",
      "蛋挞"
    ],
    "aliasesPinyin": "牛角包（可颂）/ 菠萝包 / 肉松小贝 可颂 牛角包 菠萝包 肉松小贝 蛋挞 kesong ks niujiaobao njb boluobao blb danta dt",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "high",
    "giValue": 76,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高黄油糖油混合物"
    ],
    "oneLineVerdict": "🟡 确认使用「纯动物黄油、且蛋挞液/沙拉酱彻底烤熟」的正规烘焙店产品，每两周吃半个配黑咖/纯奶解馋很幸福，控糖期严控！",
    "safeConditionMd": "避开保质期长达半年、配料表满是人造酥油与脱氢乙酸钠的廉价袋装小面包。",
    "medicalRationaleMd": "精制面粉+黄油+白糖属于典型高 GI 高热量甜点，偶尔犒劳心情无妨。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "snack-wasabi-mustard-curry",
    "canonicalName": "日式咖喱块（温和原味）/ 青芥末（少量）",
    "aliases": [
      "咖喱",
      "咖喱饭",
      "土豆鸡肉咖喱",
      "芥末"
    ],
    "aliasesPinyin": "日式咖喱块（温和原味）/ 青芥末（少量） 咖喱 咖喱饭 土豆鸡肉咖喱 芥末 gali gl galifan glf jiemo jm",
    "category": "零食调料",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "medium",
    "giValue": 65,
    "mercuryRisk": "low",
    "keyNutrients": [
      "姜黄素(微量调味)"
    ],
    "oneLineVerdict": "🟡 家常原味微甜苹果土豆鸡肉咖喱饭很开胃下饭（注意咖喱块含油盐较高少放半块）；蘸熟虾点一丁点芥末不伤胎但小心呛鼻引发腹压咳嗽！",
    "safeConditionMd": "**重申铁律**：芥末只能用来给熟海鲜调味，**绝对杀不死生鱼片里的寄生虫和李斯特菌**！",
    "medicalRationaleMd": "家常咖喱中的微量姜黄调味安全（不自行服用高剂量姜黄素保健胶囊即可）。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  }
];
