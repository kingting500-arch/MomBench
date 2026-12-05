import type { FoodSafetyItem } from '@mombench/shared-contract';

/**
 * Evidence-Based Chinese Pregnancy Food Traffic-Light Dataset — Part 1
 * Categories: 主食杂粮, 肉禽蛋, 水产海鲜, 蔬菜菌菇
 */
export const FOOD_ITEMS_PART1: FoodSafetyItem[] = [
  {
    "id": "grain-oats",
    "canonicalName": "燕麦片（纯燕麦/钢切燕麦）",
    "aliases": [
      "燕麦",
      "纯燕麦片",
      "即食纯燕麦",
      "麦片",
      "生燕麦"
    ],
    "aliasesPinyin": "燕麦片（纯燕麦/钢切燕麦） 燕麦 纯燕麦片 即食纯燕麦 麦片 生燕麦 yanmaipian ym cymp mai pian oats",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 55,
    "mercuryRisk": "low",
    "keyNutrients": [
      "β-葡聚糖膳食纤维",
      "维生素B1",
      "镁",
      "植物蛋白"
    ],
    "oneLineVerdict": "🟢 孕期控糖与通便头号全谷物主食，安心常吃！",
    "safeConditionMd": "每日推荐 **30–50g** 替代部分精白米面，配巴氏纯牛奶或豆浆煮粥；选购时认准配料表仅有「燕麦」，避开含植脂末/麦芽糖浆的甜麦片。",
    "medicalRationaleMd": "富含可溶性膳食纤维 β-葡聚糖，延缓餐后血糖上升峰值（低 GI），显著缓解孕期激素导致的肠道蠕动减慢与便秘，同时补充维生素 B1 预防孕期疲劳。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-brown-rice",
    "canonicalName": "糙米 / 胚芽米",
    "aliases": [
      "糙米饭",
      "发芽糙米",
      "胚芽米饭",
      "粗粮饭"
    ],
    "aliasesPinyin": "糙米 / 胚芽米 糙米饭 发芽糙米 胚芽米饭 粗粮饭 caomi cm caomifan cmf peiyami pym brownrice",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 50,
    "mercuryRisk": "low",
    "keyNutrients": [
      "B族维生素",
      "膳食纤维",
      "镁",
      "铬"
    ],
    "oneLineVerdict": "🟢 保留完整谷胚营养，平缓餐后血糖的理想主食。",
    "safeConditionMd": "建议按 **1份糙米 + 2份白米** 提前浸泡 1 小时同煮，口感软糯不伤胃；孕早期反胃胀气明显时可先选胚芽米过渡。",
    "medicalRationaleMd": "相比精白米保留了 70% 以上的维生素 B1、B6、膳食纤维与矿物质铬，有助于提高胰岛素敏感性，预防妊娠期糖尿病（GDM）。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-quinoa",
    "canonicalName": "藜麦（三色藜麦/白藜麦）",
    "aliases": [
      "藜麦饭",
      "三色藜麦",
      "白藜麦",
      "红藜麦"
    ],
    "aliasesPinyin": "藜麦（三色藜麦/白藜麦） 藜麦饭 三色藜麦 白藜麦 红藜麦 limai lm sanselimai sslm quinoa",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 35,
    "mercuryRisk": "low",
    "keyNutrients": [
      "全谱必需氨基酸",
      "天然叶酸",
      "铁",
      "低GI碳水"
    ],
    "oneLineVerdict": "🟢 极低升糖指数（GI≈35）的高蛋白谷物黄金，孕全期推荐！",
    "safeConditionMd": "烹饪前用清水搓洗 2–3 遍去除表皮微苦皂苷，彻底煮至冒出小芽圈即可拌沙拉或焖杂粮饭，每次 **30–50g**。",
    "medicalRationaleMd": "罕见的含齐 9 种人体必需氨基酸的植物主食，天然叶酸含量远高于普通大米，升糖曲线极平缓，非常适合孕期稳体重长胎不长肉。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-whole-wheat-bread",
    "canonicalName": "全麦面包 / 全麦吐司",
    "aliases": [
      "全麦吐司",
      "干烤吐司",
      "全麦切片",
      "黑麦面包"
    ],
    "aliasesPinyin": "全麦面包 / 全麦吐司 全麦吐司 干烤吐司 全麦切片 黑麦面包 quanmaimianbao qmmb quanmaitusi qmts heimaimianbao hmmb toast",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 51,
    "mercuryRisk": "low",
    "keyNutrients": [
      "复合碳水",
      "B族维生素",
      "膳食纤维"
    ],
    "oneLineVerdict": "🟢 孕早期晨吐干烤垫胃神器，孕中晚期优质低升糖早点。",
    "safeConditionMd": "选购配料表第 1 位为「全麦粉 ≥50%」且无反式脂肪/人造奶油的产品；孕 5–10 周晨吐时无油干烤 2 片吸附胃酸极佳。",
    "medicalRationaleMd": "干性复合碳水化合物能快速中和晨起空腹胃酸、预防饥饿性酮症，全麦麸皮提供丰富 B 族维生素舒缓恶心感。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-buckwheat-noodle",
    "canonicalName": "荞麦面 / 苦荞面",
    "aliases": [
      "荞麦挂面",
      "荞麦冷面(热吃)",
      "纯荞麦面",
      "杂粮面条"
    ],
    "aliasesPinyin": "荞麦面 / 苦荞面 荞麦挂面 荞麦冷面(热吃) 纯荞麦面 杂粮面条 qiaomaimian qmm kuqiaomian kqm zaliangmian zlm",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 54,
    "mercuryRisk": "low",
    "keyNutrients": [
      "芦丁",
      "膳食纤维",
      "烟酸",
      "镁"
    ],
    "oneLineVerdict": "🟢 想吃面条又怕升血糖时的最佳选择，清汤煮熟安心吃。",
    "safeConditionMd": "选择荞麦粉占比 ≥30%–50% 的挂面，搭配焯水绿叶菜、荷包全熟蛋和虾仁做成热汤面，每餐干重 **60–75g**。",
    "medicalRationaleMd": "荞麦富含黄酮类物质芦丁与可溶性纤维，消化吸收速度慢于精白小麦面条，餐后 1h/2h 血糖更平稳。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-black-rice",
    "canonicalName": "黑米 / 紫米（血糯米）",
    "aliases": [
      "黑米粥",
      "紫米饭",
      "黑珍珠米",
      "杂粮黑米"
    ],
    "aliasesPinyin": "黑米 / 紫米（血糯米） 黑米粥 紫米饭 黑珍珠米 杂粮黑米 heimi hm zimi zm heimizhou hmz",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 55,
    "mercuryRisk": "low",
    "keyNutrients": [
      "花青素",
      "铁",
      "锌",
      "膳食纤维"
    ],
    "oneLineVerdict": "🟢 富含种皮花青素与矿物质，混搭大米焖饭营养佳。",
    "safeConditionMd": "黑米种皮较韧，建议提前浸泡后焖杂粮干饭；**控糖期注意紫糯米（血糯米）熬烂成糊后 GI 会升高**，宜焖干饭少熬烂粥。",
    "medicalRationaleMd": "深色种皮富含天然抗氧化花青素、B 族维生素与微量元素，孕期适量替代精白米有助丰富微量营养素谱。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-millet",
    "canonicalName": "小米 / 黄小米粥",
    "aliases": [
      "小米粥",
      "黄小米",
      "月子小米粥",
      "山药小米粥"
    ],
    "aliasesPinyin": "小米 / 黄小米粥 小米粥 黄小米 月子小米粥 山药小米粥 xiaomi xm xiaomizhou xmz huangxiaomi hxm",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 62,
    "mercuryRisk": "low",
    "keyNutrients": [
      "维生素B1",
      "色氨酸",
      "胡萝卜素",
      "温和易消化碳水"
    ],
    "oneLineVerdict": "🟢 孕早期反胃没胃口与月子期暖胃经典主食（控糖妈妈注意别熬太烂）。",
    "safeConditionMd": "孕早期胃口差可煮苹果山药小米粥温和垫胃；进入孕 24 周后若有控糖需求（GDM），建议做「大米小米双米干饭」而非久熬米糊。",
    "medicalRationaleMd": "小米不含麸质、质地柔滑不刺激胃黏膜，富含色氨酸有助舒缓孕期睡眠；仅久煮糊化后升糖较快需控糖期留意做法。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-corn",
    "canonicalName": "玉米（甜玉米 / 水果玉米）",
    "aliases": [
      "甜玉米",
      "水果玉米",
      "煮玉米",
      "玉米棒",
      "老玉米"
    ],
    "aliasesPinyin": "玉米（甜玉米 / 水果玉米） 甜玉米 水果玉米 煮玉米 玉米棒 老玉米 yumi ym tianyumi tym shuiguoyumi sgym zhuyumi zym",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 55,
    "mercuryRisk": "low",
    "keyNutrients": [
      "叶黄素与玉米黄质",
      "膳食纤维",
      "天然叶酸",
      "钾"
    ],
    "oneLineVerdict": "🟢 富含叶黄素（护宝宝视网膜发育）与粗纤维，当主食安心吃！",
    "safeConditionMd": "每天半根至 1 根中等大小煮玉米（替代当餐半碗米饭）；**注意区分：甜玉米 GI≈55 偏低，而黏软「糯玉米」支链淀粉高 GI 较高，控糖妈妈优选甜玉米**。",
    "medicalRationaleMd": "玉米胚芽富含维生素 E、叶酸及视网膜黄斑发育所需的叶黄素与玉米黄质，不溶性纤维还能促进排便。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-sweet-potato",
    "canonicalName": "红薯（番薯 / 地瓜）",
    "aliases": [
      "番薯",
      "地瓜",
      "烤红薯",
      "蒸红薯",
      "蜜薯"
    ],
    "aliasesPinyin": "红薯（番薯 / 地瓜） 番薯 地瓜 烤红薯 蒸红薯 蜜薯 hongshu hs fanshu fs digua dg kaohongshu khs",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 61,
    "mercuryRisk": "low",
    "keyNutrients": [
      "β-胡萝卜素",
      "可溶性果胶纤维",
      "钾",
      "维生素C"
    ],
    "oneLineVerdict": "🟢 蒸红薯润肠通便极佳，记得算作主食替代半碗米饭。",
    "safeConditionMd": "优选**隔水清蒸**（GI≈61）而非高温流蜜烤红薯（麦芽糖化后 GI 飙升至 80+）；每次 **100g（约半个拳头大）**，胃反酸严重时少吃防烧心。",
    "medicalRationaleMd": "丰富的膳食纤维与果胶吸水膨胀软化粪便，是缓解孕中晚期便秘的天然好食材，但过甜烤制后升糖快且刺激胃酸分泌。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-purple-potato",
    "canonicalName": "紫薯",
    "aliases": [
      "蒸紫薯",
      "紫番薯",
      "紫地瓜"
    ],
    "aliasesPinyin": "紫薯 蒸紫薯 紫番薯 紫地瓜 zishu zs zhengzishu zzs zifanshu zfs",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 54,
    "mercuryRisk": "low",
    "keyNutrients": [
      "花青素",
      "硒",
      "膳食纤维",
      "钾"
    ],
    "oneLineVerdict": "🟢 比普通红薯含糖更低、花青素更高，孕期优质薯类主食。",
    "safeConditionMd": "每次清蒸 **80–120g** 替代部分精米饭，搭配牛奶或酸奶口感湿润不噎嗓子。",
    "medicalRationaleMd": "紫薯直链淀粉比例较高且富含天然花青素与硒元素，升糖指数低于红薯与白米饭，通便抗氧化俱佳。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-yam",
    "canonicalName": "铁棍山药 / 怀山药（鲜品）",
    "aliases": [
      "山药",
      "铁棍山药",
      "清蒸山药",
      "山药排骨"
    ],
    "aliasesPinyin": "铁棍山药 / 怀山药（鲜品） 山药 铁棍山药 清蒸山药 山药排骨 shanyao sy tiegunshanyao tgsy huaishanyao hsy",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 51,
    "mercuryRisk": "low",
    "keyNutrients": [
      "黏液蛋白",
      "抗性淀粉",
      "钾",
      "温和膳食纤维"
    ],
    "oneLineVerdict": "🟢 健脾护胃又低升糖（GI≈51），孕全期与月子期皆宜！",
    "safeConditionMd": "处理生山药皮时戴手套防皂角素手痒，**彻底蒸熟或煲汤煮透**食用，每次 **100g** 抵扣部分主食。",
    "medicalRationaleMd": "山药富含抗性淀粉与黏多糖，既温和保护孕吐期胃黏膜，又是糖妈妈置换精白米饭的模范薯类。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-taro",
    "canonicalName": "芋头（荔浦芋头 / 小毛芋）",
    "aliases": [
      "芋艿",
      "毛芋头",
      "荔浦芋头",
      "蒸芋头"
    ],
    "aliasesPinyin": "芋头（荔浦芋头 / 小毛芋） 芋艿 毛芋头 荔浦芋头 蒸芋头 yutou yt yunai yn lipuyutou lpyt",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 53,
    "mercuryRisk": "low",
    "keyNutrients": [
      "钾",
      "氟",
      "可溶性膳食纤维"
    ],
    "oneLineVerdict": "🟢 口感绵软低升糖，蒸熟蘸少许咸汤或原味吃很安心。",
    "safeConditionMd": "必须彻底蒸熟煮透（生芋头含草酸钙针晶麻口），避开高油高糖「反沙芋头/芋泥奶盖酱」，原味清蒸每次 **80–100g**。",
    "medicalRationaleMd": "芋头淀粉颗粒极小易消化，钾含量丰富有助于平衡孕中晚期钠水潴留与轻度水肿。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-potato-cooked",
    "canonicalName": "土豆 / 马铃薯（无芽熟制）",
    "aliases": [
      "马铃薯",
      "洋芋",
      "土豆丝",
      "土豆泥",
      "炖土豆"
    ],
    "aliasesPinyin": "土豆 / 马铃薯（无芽熟制） 马铃薯 洋芋 土豆丝 土豆泥 炖土豆 tudou td malingshu mls yangyu yy tudousi tds",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 62,
    "mercuryRisk": "low",
    "keyNutrients": [
      "钾",
      "维生素C",
      "维生素B6",
      "碳水化合物"
    ],
    "oneLineVerdict": "🟢 新鲜无芽土豆彻底做熟安心吃（记得当主食减米饭）！",
    "safeConditionMd": "表皮必须光滑无绿皮、无芽眼；炒土豆丝或炖牛腩皆可，吃了一盘土豆就要少吃半碗白米饭防碳水双倍叠加。",
    "medicalRationaleMd": "土豆是富含维生素 C 和维生素 B6（缓解早孕恶心）的薯类，只要确认未发芽变绿、不油炸成薯条即非常健康。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-sprouted-potato",
    "canonicalName": "发芽土豆 / 青皮马铃薯",
    "aliases": [
      "绿皮土豆",
      "长芽土豆",
      "发青洋芋"
    ],
    "aliasesPinyin": "发芽土豆 / 青皮马铃薯 绿皮土豆 长芽土豆 发青洋芋 fayatudou fytd qingpitudou qptd lvputudou",
    "category": "主食杂粮",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 孕期严禁食用！含剧毒龙葵素（茄碱），挖掉芽眼也不安全！",
    "safeConditionMd": "**整颗直接丢弃，严禁削掉芽眼继续吃**；家庭存放土豆请避光干燥防发青长芽。",
    "medicalRationaleMd": "发芽或表皮变绿的马铃薯中**龙葵素（Solanine）**含量激增数倍至数十倍，耐高温普通炖炒难以彻底破坏，可引发剧烈呕吐腹泻、神经中毒并存在潜在胚胎致畸与流产风险。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "grain-chickpea",
    "canonicalName": "鹰嘴豆（熟制）",
    "aliases": [
      "煮鹰嘴豆",
      "鹰嘴豆泥",
      "烤鹰嘴豆"
    ],
    "aliasesPinyin": "鹰嘴豆（熟制） 煮鹰嘴豆 鹰嘴豆泥 烤鹰嘴豆 yingzuidou yzd chickpeas",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 33,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超高天然叶酸",
      "植物蛋白",
      "铁",
      "抗性淀粉"
    ],
    "oneLineVerdict": "🟢 杂豆界「天然叶酸冠军」且超低升糖（GI≈33），强烈推荐！",
    "safeConditionMd": "干豆提前浸泡一夜后用电压力锅彻底煮软烂，可打南瓜鹰嘴豆浓汤或拌杂粮饭，每次 **30–50g**。",
    "medicalRationaleMd": "每 100g 干鹰嘴豆叶酸含量高达约 550μg（煮熟后仍极丰富），兼具优质植物蛋白、钙铁与超低升糖特性，完美契合孕早期神经管保护与中晚期控糖。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-red-bean",
    "canonicalName": "红豆 / 赤小豆",
    "aliases": [
      "红小豆",
      "赤豆",
      "红豆水",
      "红豆杂粮饭"
    ],
    "aliasesPinyin": "红豆 / 赤小豆 红小豆 赤豆 红豆水 红豆杂粮饭 hongdou hd chixiaodou cxd hongdoushui hds",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 24,
    "mercuryRisk": "low",
    "keyNutrients": [
      "钾",
      "膳食纤维",
      "叶酸",
      "B族维生素"
    ],
    "oneLineVerdict": "🟢 高钾低升糖，煮无糖红豆水或焖杂粮饭有助于缓解孕晚期水肿。",
    "safeConditionMd": "彻底煮熟（生豆含植物血凝素），日常焖饭或煮无糖红豆汤每次 **30g**；少喝加大量冰糖的红豆沙甜羹。",
    "medicalRationaleMd": "极高钾钠比有助于温和促进孕中晚期下肢生理性浮肿代谢，整粒杂豆 GI 值仅约 24–30。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-mung-bean",
    "canonicalName": "绿豆 / 无糖绿豆汤",
    "aliases": [
      "绿豆汤",
      "绿豆粥",
      "绿豆百合汤"
    ],
    "aliasesPinyin": "绿豆 / 无糖绿豆汤 绿豆汤 绿豆粥 绿豆百合汤 lvdou ld lvdoutang ldt lvdouzhou ldz",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 27,
    "mercuryRisk": "low",
    "keyNutrients": [
      "叶酸",
      "钾",
      "植物蛋白",
      "多酚抗氧化"
    ],
    "oneLineVerdict": "🟢 科学辟谣：孕妇夏天喝温凉无糖绿豆汤清暑补水完全安全！",
    "safeConditionMd": "彻底煮熟，不冰镇刺骨、不猛加白砂糖，每次 1 小碗（约 200ml）；脾胃虚寒正腹泻时暂停即可。",
    "medicalRationaleMd": "**辟谣“绿豆寒凉伤胎”**：绿豆属于营养优秀的低 GI 杂豆，富含叶酸与钾，夏季适量喝常温绿豆水能有效防暑补液，不会导致流产。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-kidney-bean",
    "canonicalName": "芸豆 / 红腰豆 / 花豆（全熟）",
    "aliases": [
      "红芸豆",
      "白芸豆",
      "腰豆沙拉"
    ],
    "aliasesPinyin": "芸豆 / 红腰豆 / 花豆（全熟） 红芸豆 白芸豆 腰豆沙拉 yundou yd hongyaodou hyd huadou",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 28,
    "mercuryRisk": "low",
    "keyNutrients": [
      "天然叶酸",
      "铁",
      "植物蛋白",
      "可溶性纤维"
    ],
    "oneLineVerdict": "🟢 必须 100°C 彻底煮烂熟透后食用，叶酸与纤维极丰富。",
    "safeConditionMd": "高压锅充分炖烂熟透后入菜或焖饭；**严禁半生不熟食用**（生芸豆含高浓度植物红细胞凝集素）。",
    "medicalRationaleMd": "熟透的芸豆是低 GI 慢碳水典范，饱腹感强，帮助稳定全天血糖曲线。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-lotus-seed",
    "canonicalName": "莲子（去芯熟制）",
    "aliases": [
      "白莲子",
      "湘莲",
      "银耳莲子",
      "莲子粥"
    ],
    "aliasesPinyin": "莲子（去芯熟制） 白莲子 湘莲 银耳莲子 莲子粥 lianzi lz bailianzi blz xianglian xl",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 45,
    "mercuryRisk": "low",
    "keyNutrients": [
      "钾",
      "磷",
      "镁",
      "复合碳水"
    ],
    "oneLineVerdict": "🟢 平和温润的药食同源杂粮，煲汤煮银耳羹安心吃。",
    "safeConditionMd": "去掉苦寒的绿色莲子芯后炖煮软烂，每次 **15–25g**。",
    "medicalRationaleMd": "性质平和，富含钾镁矿物质与慢消化淀粉，适合孕期晚间温和清润加餐。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-white-rice",
    "canonicalName": "白米饭（大米饭）",
    "aliases": [
      "米饭",
      "大米饭",
      "香米饭",
      "东北大米"
    ],
    "aliasesPinyin": "白米饭（大米饭） 米饭 大米饭 香米饭 东北大米 baimifan bmf mifan mf damifan dmf rice",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 83,
    "mercuryRisk": "low",
    "keyNutrients": [
      "碳水化合物",
      "基础能量"
    ],
    "oneLineVerdict": "🟢 日常安全主食；孕中晚期建议掺入 1/3 全谷杂粮降低升糖速度。",
    "safeConditionMd": "孕早期反胃吃不下粗粮时吃软白米饭完全没问题；孕 20 周后或控糖期建议按「先菜→再肉→最后吃七分饱杂粮白米饭」顺序进餐。",
    "medicalRationaleMd": "精白大米好消化无负担，但脱去了谷皮胚芽，单独大量进食升糖较快（GI≈83），混搭粗粮更均衡。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-mantou-toast",
    "canonicalName": "馒头 / 干烤馒头片",
    "aliases": [
      "白面馒头",
      "杂粮馒头",
      "烤馍片",
      "花卷"
    ],
    "aliasesPinyin": "馒头 / 干烤馒头片 白面馒头 杂粮馒头 烤馍片 花卷 mantou mt kaomantoupian kmtp kaomopian kmp huajuan hj",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 85,
    "mercuryRisk": "low",
    "keyNutrients": [
      "易消化碳水",
      "酵母发酵B族维生素"
    ],
    "oneLineVerdict": "🟢 干烤馒头片是孕 5–12 周止吐护胃法宝，温和吸收胃酸！",
    "safeConditionMd": "孕吐期切成薄片平底锅无油干烙酥脆当床头垫胃点心；控糖妈妈选全麦杂粮馒头并控制每餐半个至一个拳头量。",
    "medicalRationaleMd": "酵母发酵分解了植酸利于矿物质吸收，烘烤后的糊化淀粉层对缓解妊娠期胃酸反流与恶心极为友好。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-plain-noodles",
    "canonicalName": "清汤挂面 / 龙须面 / 手擀面",
    "aliases": [
      "阳春面",
      "鸡蛋面",
      "龙须面",
      "面条",
      "清汤面"
    ],
    "aliasesPinyin": "清汤挂面 / 龙须面 / 手擀面 阳春面 鸡蛋面 龙须面 面条 清汤面 miantiao mt guamian gm longxumian lxm qingtangmian qtm",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 68,
    "mercuryRisk": "low",
    "keyNutrients": [
      "易消化碳水",
      "钠(需选低钠挂面)"
    ],
    "oneLineVerdict": "🟢 孕吐期好入口的暖胃主食，记得选「低钠挂面」并搭配蔬菜鸡蛋！",
    "safeConditionMd": "选购包装营养成分表中**钠含量 < 200mg/100g** 的低盐挂面（普通挂面隐形盐极高），煮面汤不要全喝光，加一把菠菜和一个全熟荷包蛋营养翻倍。",
    "medicalRationaleMd": "温热汤面易于吞咽消化，配齐蔬菜蛋白即可避免单纯碳水升糖过快。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-shrimp-wonton",
    "canonicalName": "鲜虾瘦肉小馄饨 / 水饺（全熟）",
    "aliases": [
      "小馄饨",
      "云吞",
      "抄手",
      "饺子",
      "水饺"
    ],
    "aliasesPinyin": "鲜虾瘦肉小馄饨 / 水饺（全熟） 小馄饨 云吞 抄手 饺子 水饺 xiaohuntun xht yuntun yt chaoshou cs shuijiao sj jiaozi jz",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 60,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "碳水化合物",
      "维生素(蔬菜馅)"
    ],
    "oneLineVerdict": "🟢 皮薄有肉有菜的均衡主食，务必确认肉馅 100% 彻底煮沸熟透！",
    "safeConditionMd": "水开下锅浮起后再续煮 **3–5 分钟**确保中心肉馅 ≥75°C 全熟（防弓形虫与李斯特菌）；优先选鲜虾玉米、荠菜猪肉、牛肉胡萝卜馅。",
    "medicalRationaleMd": "饺子馄饨天然实现「主食+肉蛋白+蔬菜」三合一，带皮包馅整体 GI 值（约 55–60）反而低于光吃白米饭。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-pumpkin-fagao",
    "canonicalName": "南瓜杂粮发糕 / 玉米面窝头",
    "aliases": [
      "发糕",
      "小米发糕",
      "杂粮窝头",
      "红枣发糕"
    ],
    "aliasesPinyin": "南瓜杂粮发糕 / 玉米面窝头 发糕 小米发糕 杂粮窝头 红枣发糕 fagao fg nanguafagao ngfg zaliangwotou zlwt",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 65,
    "mercuryRisk": "low",
    "keyNutrients": [
      "β-胡萝卜素",
      "B族维生素",
      "复合碳水"
    ],
    "oneLineVerdict": "🟢 松软微甜零油烟蒸点，不加糖精甜蜜素的自制款安心吃。",
    "safeConditionMd": "依靠天然南瓜与红枣碎提甜，无需额外放大量白砂糖，趁温热食用每次 1 块。",
    "medicalRationaleMd": "蒸制发酵面点无油脂负担，适合作为早点或两餐间防低血糖加餐。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-kimbap-cooked",
    "canonicalName": "紫菜包饭（全熟食材版）",
    "aliases": [
      "韩式紫菜包饭",
      "熟寿司卷",
      "牛油果熟虾卷"
    ],
    "aliasesPinyin": "紫菜包饭（全熟食材版） 韩式紫菜包饭 熟寿司卷 牛油果熟虾卷 zicaibaofan zcbf shousi ss shushousi",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 66,
    "mercuryRisk": "low",
    "keyNutrients": [
      "碘(紫菜)",
      "碳水",
      "鸡蛋蔬菜营养"
    ],
    "oneLineVerdict": "🟢 仅限「现做全熟馅料」紫菜包饭安心吃，严禁混入生鱼片或生鱼籽！",
    "safeConditionMd": "自制或点餐选熟牛肉、熟虾、全熟蛋皮、黄瓜胡萝卜馅且**当餐现做现吃**；避开超市冷柜久置隔夜寿司卷（防李斯特菌与蜡样芽孢杆菌）。",
    "medicalRationaleMd": "全熟现做的紫菜饭卷安全可口，紫菜还能温和补充胎儿甲状腺发育所需的碘；风险仅在于生海鲜与冷链久置细菌。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "grain-jianbing",
    "canonicalName": "杂粮煎饼（全熟蛋不夹油条版）",
    "aliases": [
      "煎饼果子",
      "山东杂粮煎饼",
      "鸡蛋煎饼"
    ],
    "aliasesPinyin": "杂粮煎饼（全熟蛋不夹油条版） 煎饼果子 山东杂粮煎饼 鸡蛋煎饼 zaliangjianbing zljb jianbingguozi jbgz jianbing jb",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 64,
    "mercuryRisk": "low",
    "keyNutrients": [
      "杂豆绿豆面蛋白",
      "胆碱(鸡蛋)",
      "生菜维C"
    ],
    "oneLineVerdict": "🟢 叮嘱摊主「鸡蛋彻底摊熟、少刷重盐酱、夹生菜里脊不夹炸薄脆」即健康早餐！",
    "safeConditionMd": "选卫生干净门店，鸡蛋双面烙至完全凝固，把复炸油条/薄脆换成卤牛肉或烤鸡胸与洗净生菜。",
    "medicalRationaleMd": "绿豆小米杂粮面糊本身营养不错，避开高温反复油炸的薄脆油条即可大幅减少反式脂肪与丙烯酰胺摄入。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-rice-roll-cooked",
    "canonicalName": "广式鲜虾瘦肉肠粉（全熟）",
    "aliases": [
      "肠粉",
      "鸡蛋瘦肉肠粉",
      "鲜虾肠粉"
    ],
    "aliasesPinyin": "广式鲜虾瘦肉肠粉（全熟） 肠粉 鸡蛋瘦肉肠粉 鲜虾肠粉 changfen cf xianxiachangfen xxcf",
    "category": "主食杂粮",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 78,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "易消化米浆碳水"
    ],
    "oneLineVerdict": "🟢 清爽滑嫩适合孕早期开胃，务必确认虾仁肉末与鸡蛋蒸至 100% 熟透！",
    "safeConditionMd": "叮嘱店家多加生菜、鸡蛋肉末彻底蒸熟，酱油豉油淋一半即可防钠超标；控糖妈妈先吃里面的菜肉再吃一半粉皮。",
    "medicalRationaleMd": "高温蒸汽现拉肠粉无油腻感，仅纯大米浆糊化度高升糖偏快，搭配足量蛋白生菜可平缓血糖。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-sticky-rice-zongzi",
    "canonicalName": "糯米饭 / 粽子 / 汤圆 / 年糕",
    "aliases": [
      "粽子",
      "肉粽",
      "汤圆",
      "元宵",
      "年糕",
      "糯米鸡",
      "糍粑"
    ],
    "aliasesPinyin": "糯米饭 / 粽子 / 汤圆 / 年糕 粽子 肉粽 汤圆 元宵 年糕 糯米鸡 糍粑 nuomifan nmf zongzi zz tangyuan ty niangao ng ciba cb",
    "category": "主食杂粮",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 87,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高支链淀粉能量"
    ],
    "oneLineVerdict": "🟡 适量解馋：高黏滞难消化易诱发孕期胃反酸胀气，且升糖极快！",
    "safeConditionMd": "趁温热细嚼慢咽（冷却后抗性变硬更难消化），**汤圆每次 ≤ 3–4 颗、小粽子每次半个至 1 个**，搭配一盘绿叶蔬菜同吃；GDM 糖妈妈及严重烧心期慎吃。",
    "medicalRationaleMd": "糯米几乎全为支链淀粉，糊化后升糖指数高达 87+，且在孕激素致胃排空减慢的背景下极易滞留胃中引发烧心腹胀（并无“吃糯米伤胎”风险，纯粹是护胃与控糖考量）。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-white-congee",
    "canonicalName": "精白米稀饭 / 久熬烂白粥",
    "aliases": [
      "白粥",
      "大米粥",
      "稀饭",
      "白米粥"
    ],
    "aliasesPinyin": "精白米稀饭 / 久熬烂白粥 白粥 大米粥 稀饭 白米粥 baizhou bz xifan xf damizhou dmz",
    "category": "主食杂粮",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 88,
    "mercuryRisk": "low",
    "keyNutrients": [
      "快速吸收碳水",
      "水分"
    ],
    "oneLineVerdict": "🟡 孕早期剧吐发热时垫胃佳品；孕中晚期（尤糖耐前后）注意像“喝糖水”一样升糖极快！",
    "safeConditionMd": "孕 5–12 周害喜没胃口时可安心喝温白粥配小菜；进入孕中晚期建议改为杂粮干饭，若喝粥务必先吃蔬菜鸡蛋再喝半小碗。",
    "medicalRationaleMd": "精白米长时间熬煮后淀粉彻底糊化裂解，餐后 30–60 分钟血糖飙升速度接近葡萄糖水，GDM 控糖妈妈应严格限量。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-youtiao",
    "canonicalName": "油条 / 油饼 / 炸麻花",
    "aliases": [
      "油条",
      "炸油饼",
      "麻团",
      "炸糕"
    ],
    "aliasesPinyin": "油条 / 油饼 / 炸麻花 油条 炸油饼 麻团 炸糕 youtiao yt youbing yb mahua mh",
    "category": "主食杂粮",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "high",
    "giValue": 75,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高油脂高热量"
    ],
    "oneLineVerdict": "🟡 偶尔解馋选「无矾油条」≤ 半根，避开路边反复高温老油与含铝明矾膨松剂！",
    "safeConditionMd": "每月解馋不超过 1–2 次，认准大型连锁品牌明确标注**「无铝/无明矾配方」**的现炸油条，搭配无糖豆浆与蔬菜。",
    "medicalRationaleMd": "传统小摊油条常使用含硫酸铝钾（明矾）的泡打粉，过量铝可通过胎盘影响胎儿神经系统发育；且高温复炸油脂含反式脂肪与氧化脂质，易加重孕吐反酸。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-instant-noodles",
    "canonicalName": "方便面 / 泡面 / 螺蛳粉（袋装煮制）",
    "aliases": [
      "泡面",
      "方便面",
      "杯面",
      "螺蛳粉",
      "酸辣粉"
    ],
    "aliasesPinyin": "方便面 / 泡面 / 螺蛳粉（袋装煮制） 泡面 方便面 杯面 螺蛳粉 酸辣粉 fangbianmian fbm paomian pm luosifen lsf suanlafen slf",
    "category": "主食杂粮",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "high",
    "giValue": 73,
    "mercuryRisk": "low",
    "keyNutrients": [
      "精制碳水",
      "高钠预警"
    ],
    "oneLineVerdict": "🟡 实在嘴馋时「选非油炸面饼 + 调料粉包只放 1/3 + 加蛋加青菜」改造吃！",
    "safeConditionMd": "先用清水煮面倒掉第一遍浮油汤，换新水下青菜、番茄、全熟荷包蛋或虾仁，**酱粉包最多放 1/3 且不喝浓咸面汤**；螺蛳粉里的酸笋腌菜浅尝即可。",
    "medicalRationaleMd": "方便面与螺蛳粉并非含有“防腐剂剧毒”，真正短板是**单包钠含量高达 1800–2500mg（一顿顶全天上限！）**且营养单一，偶尔按减钠加菜法解馋无需自责。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "grain-fried-rice",
    "canonicalName": "蛋炒饭 / 扬州炒饭（外卖堂食）",
    "aliases": [
      "炒饭",
      "蛋炒饭",
      "酱油炒饭",
      "扬州炒饭"
    ],
    "aliasesPinyin": "蛋炒饭 / 扬州炒饭（外卖堂食） 炒饭 蛋炒饭 酱油炒饭 扬州炒饭 chaofan cf danchaofan dcf yangzhouchaofan yzcf",
    "category": "主食杂粮",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "high",
    "giValue": 80,
    "mercuryRisk": "low",
    "keyNutrients": [
      "碳水化合物",
      "油脂"
    ],
    "oneLineVerdict": "🟡 自家少油现炒安心；外卖炒饭注意高油高钠及隔夜米饭「蜡样芽孢杆菌」风险。",
    "safeConditionMd": "自家用冰箱密封冷藏 ≤24 小时的米饭少油大火彻底炒透至滚烫，多加胡萝卜青豆虾仁鸡蛋；少点重油隔夜外卖炒饭。",
    "medicalRationaleMd": "室温久置的剩米饭易滋生耐热的**蜡样芽孢杆菌（炒饭综合征）**引发急性呕吐腹泻，孕期剩饭必须及时冷藏并彻底热透。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "grain-liangpi-cold-noodles",
    "canonicalName": "街边凉皮 / 凉面 / 冷面",
    "aliases": [
      "凉皮",
      "陕西凉皮",
      "擀面皮",
      "鸡丝凉面",
      "朝鲜冷面"
    ],
    "aliasesPinyin": "街边凉皮 / 凉面 / 冷面 凉皮 陕西凉皮 擀面皮 鸡丝凉面 朝鲜冷面 liangpi lp liangmian lm ganmianpi gmp lengmian",
    "category": "主食杂粮",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "medium",
    "giValue": 65,
    "mercuryRisk": "low",
    "keyNutrients": [
      "碳水化合物"
    ],
    "oneLineVerdict": "🟡 孕期慎买路边久置冷拌凉皮（夏季细菌与李斯特菌高发）！想吃请在家现蒸现烫。",
    "safeConditionMd": "如极想吃酸辣开胃口感，建议在家将面皮/荞麦面沸水烫熟过纯净凉白开，配焯熟豆芽黄瓜丝当餐现拌现吃；**避开街边敞口冷藏切块面筋与生水调麻酱**。",
    "medicalRationaleMd": "凉皮面筋在室温及冷藏陈列中极易受金黄色葡萄球菌、沙门氏菌、李斯特菌甚至罕见米酵菌酸（湿米粉变质）污染，孕妇免疫力特殊需严把冷拌卫生关。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "grain-wet-fermented-noodle",
    "canonicalName": "久置变质湿米粉 / 酸汤子（发酵玉米面）",
    "aliases": [
      "隔夜湿河粉",
      "酸汤子",
      "吊浆粑",
      "变质米线"
    ],
    "aliasesPinyin": "久置变质湿米粉 / 酸汤子（发酵玉米面） 隔夜湿河粉 酸汤子 吊浆粑 变质米线 shimifen smf suantangzi stz geiyehefen",
    "category": "主食杂粮",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 严禁食用室温久置发酸发黏的湿米粉/湿河粉及自制发酵玉米面！",
    "safeConditionMd": "选购正规密封冷藏保质期内的鲜米粉且当天吃完；一旦闻到微酸异味或表面发黏立即丢弃。",
    "medicalRationaleMd": "夏秋湿热环境下久置的湿米粉、发酵玉米面及久泡木耳可滋生椰毒假单胞菌产生剧毒**米酵菌酸（Bongkrekic acid）**，100°C 煮沸亦无法破坏，病死率极高，孕期严防死守。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "grain-coix-seed-heavy",
    "canonicalName": "薏米 / 薏苡仁（大量浓薏米水）",
    "aliases": [
      "薏米",
      "薏仁",
      "红豆薏米水",
      "薏苡仁"
    ],
    "aliasesPinyin": "薏米 / 薏苡仁（大量浓薏米水） 薏米 薏仁 红豆薏米水 薏苡仁 yimi ym yiren yr yiyiren yyr hongdouyimishui hdyms",
    "category": "主食杂粮",
    "pregnancyLevel": "red",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 55,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 孕期不建议喝浓薏米水或大量吃薏米（药理实验提示薏苡仁油对子宫平滑肌有兴奋倾向）！",
    "safeConditionMd": "孕期祛湿消肿请改喝安全的**纯赤小豆水、冬瓜汤或玉米须水**；若在外误吃杂粮饭中零星几粒薏米完全不必恐慌（远未达药理剂量），后续避开长期大量食用即可。",
    "medicalRationaleMd": "《中国药典》将薏苡仁列为孕妇慎用品，动物药理研究显示高剂量薏苡仁油对离体子宫平滑肌有一定兴奋收缩作用；坐月子排恶露及产后祛湿则可正常食用。",
    "authorityRefs": "中国药典(2020年版) / 中华医学会孕期保健共识"
  },
  {
    "id": "meat-lean-beef",
    "canonicalName": "瘦牛肉 / 牛里脊（全熟）",
    "aliases": [
      "牛肉",
      "牛里脊",
      "炒牛肉",
      "卤牛肉(热)",
      "牛肉片"
    ],
    "aliasesPinyin": "瘦牛肉 / 牛里脊（全熟） 牛肉 牛里脊 炒牛肉 卤牛肉(热) 牛肉片 shouniurou snr niurou nr niuliji nlj beef",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高吸收率血红素铁",
      "优质完全蛋白",
      "锌",
      "维生素B12"
    ],
    "oneLineVerdict": "🟢 孕期补铁防贫血头号功臣，彻底全熟安心常吃！",
    "safeConditionMd": "每日红肉推荐 **50–75g**（孕中晚期可至 75–100g），务必烹饪至中心完全变棕褐无红血丝（≥75°C），搭配番茄、彩椒或猕猴桃维 C 促铁吸收翻倍。",
    "medicalRationaleMd": "牛肉中的血红素铁生物吸收率高达 15%–25%（是菠菜红枣非血红素铁的数倍），直接支撑孕中晚期激增 40% 的母体血容量与胎儿铁储备。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-beef-brisket",
    "canonicalName": "番茄炖牛腩（全熟撇浮油版）",
    "aliases": [
      "牛腩",
      "番茄牛腩",
      "清炖牛腩"
    ],
    "aliasesPinyin": "番茄炖牛腩（全熟撇浮油版） 牛腩 番茄牛腩 清炖牛腩 niunan nn fanqieniunan fqnn",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "血红素铁",
      "优质蛋白",
      "番茄红素"
    ],
    "oneLineVerdict": "🟢 酸香软烂超受准妈妈欢迎，炖好撇去表面牛油更护胃！",
    "safeConditionMd": "高压锅炖至软烂全熟，撇掉顶层凝固黄油减少饱和脂肪摄入，少盐不放重桂皮八角香料。",
    "medicalRationaleMd": "熟番茄有机酸开胃止呕并提供维生素 C，与全熟牛肉协同高效补铁补蛋白。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-lean-pork",
    "canonicalName": "猪瘦肉 / 猪里脊（全熟）",
    "aliases": [
      "猪肉",
      "猪里脊",
      "瘦肉汤",
      "肉丝",
      "肉末"
    ],
    "aliasesPinyin": "猪瘦肉 / 猪里脊（全熟） 猪肉 猪里脊 瘦肉汤 肉丝 肉末 zhushourou zsr zhurou zr zhuliji zlj shourou sr pork",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "维生素B1(硫胺素)",
      "血红素铁",
      "优质蛋白"
    ],
    "oneLineVerdict": "🟢 维生素 B1 含量居肉类前茅，全熟清炒蒸肉饼皆宜。",
    "safeConditionMd": "生熟砧板刀具严格分开，彻底炒熟蒸透（中心无粉红），每天 **50–75g**，少选肥腻五花肉。",
    "medicalRationaleMd": "瘦猪肉富含维生素 B1 有助碳水能量代谢与缓解孕期疲乏，彻底加热即可 100% 杀灭弓形虫包囊与猪肉绦虫。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-lamb-cooked",
    "canonicalName": "瘦羊肉 / 清炖羊肉汤（全熟）",
    "aliases": [
      "羊肉",
      "羊排",
      "羊肉汤",
      "涮熟羊肉"
    ],
    "aliasesPinyin": "瘦羊肉 / 清炖羊肉汤（全熟） 羊肉 羊排 羊肉汤 涮熟羊肉 yangrou yr yangpai yp yangroutang yrt lamb mutton",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "血红素铁",
      "左旋肉碱",
      "锌",
      "优质蛋白"
    ],
    "oneLineVerdict": "🟢 科学辟谣：孕妇吃全熟羊肉绝不会让宝宝得“羊癫疯”，反而优质补铁暖身！",
    "safeConditionMd": "选购正规检疫羊肉，炖煮或涮火锅时**必须 100% 彻底沸腾煮透（切忌“七上八下”带血丝就捞！）**，撇油少放辣。",
    "medicalRationaleMd": "**权威辟谣**：“怀孕吃羊肉生癫痫儿”纯属毫无科学根据的谐音迷信！癫痫与遗传、脑发育或围产缺氧有关，与羊肉零关系；唯一真正的医学注意点是未煮透的生鲜牛羊肉可能携带**弓形虫（Toxoplasma）**，全熟即绝对安全。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-chicken-breast-leg",
    "canonicalName": "鸡胸肉 / 去皮鸡腿肉（全熟）",
    "aliases": [
      "鸡肉",
      "鸡胸肉",
      "鸡腿肉",
      "白切鸡(全熟无血)",
      "清蒸鸡"
    ],
    "aliasesPinyin": "鸡胸肉 / 去皮鸡腿肉（全熟） 鸡肉 鸡胸肉 鸡腿肉 白切鸡(全熟无血) 清蒸鸡 jirou jr jixiongrou jxr jituir jr chicken",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高密度优质蛋白",
      "低脂肪",
      "烟酸",
      "硒"
    ],
    "oneLineVerdict": "🟢 高蛋白低脂肪控重优选，注意骨髓中心不带生红血水！",
    "safeConditionMd": "做白切鸡或手撕鸡时务必煮至骨头缝无鲜红血水（防范禽类沙门氏菌与弯曲杆菌），去皮食用更清爽不腻。",
    "medicalRationaleMd": "氨基酸模式极贴合母体与胎儿组织生长需求，脂肪含量低，非常适合孕期长胎控重与控糖妈妈。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-chicken-soup-light",
    "canonicalName": "清淡去油鸡汤（连肉同吃）",
    "aliases": [
      "鸡汤",
      "香菇鸡汤",
      "椰子鸡清汤"
    ],
    "aliasesPinyin": "清淡去油鸡汤（连肉同吃） 鸡汤 香菇鸡汤 椰子鸡清汤 jitang jt xianggujitang xgjt yeziji yzj",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 5,
    "mercuryRisk": "low",
    "keyNutrients": [
      "游离氨基酸",
      "钾",
      "优质蛋白(吃鸡肉)"
    ],
    "oneLineVerdict": "🟢 撇净黄油的清鸡汤温润鲜美；孕早期反胃时千万别强灌浓油老母鸡汤！",
    "safeConditionMd": "煲好后用滤油勺或冷藏撇去 90% 表面浮油；记住**90% 以上的蛋白质仍在鸡肉里不在汤里**，喝半碗清汤+吃几块嫩鸡肉最科学。",
    "medicalRationaleMd": "浓白或厚油荤汤富含乳化脂肪与嘌呤，孕早期极易诱发恶心呕吐，哺乳期刚产后前 3 天乳腺管未通时猛喝浓荤汤还易堵奶。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-duck-cooked",
    "canonicalName": "鸭肉 / 老鸭冬瓜汤（全熟）",
    "aliases": [
      "鸭肉",
      "老鸭汤",
      "炖鸭"
    ],
    "aliasesPinyin": "鸭肉 / 老鸭冬瓜汤（全熟） 鸭肉 老鸭汤 炖鸭 yarou yr laoyatang lyt duck",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "不饱和脂肪酸",
      "B族维生素",
      "铁"
    ],
    "oneLineVerdict": "🟢 去皮清炖鸭肉温和滋润，无任何“鸭肉摇晃头”民间迷信隐患。",
    "safeConditionMd": "鸭皮油脂较厚建议去皮或撇油炖冬瓜山药，彻底煮熟食用。",
    "medicalRationaleMd": "**辟谣**：“吃鸭子宝宝爱摇头/长脚蹼”纯属无稽之谈；鸭肉铁含量与不饱和脂肪酸比例优于肥猪肉。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-duck-pork-blood",
    "canonicalName": "鸭血 / 猪血（正规盒装全熟）",
    "aliases": [
      "鸭血",
      "猪血",
      "鸭血粉丝汤(清汤全熟)",
      "毛血旺鸭血"
    ],
    "aliasesPinyin": "鸭血 / 猪血（正规盒装全熟） 鸭血 猪血 鸭血粉丝汤(清汤全熟) 毛血旺鸭血 yaxie yx yuxue zhuxue zx",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "极高含量血红素铁",
      "低脂高蛋白"
    ],
    "oneLineVerdict": "🟢 补铁界的隐藏性价比之王（又不含肝脏过量维A风险），每周 1–2 次超棒！",
    "safeConditionMd": "商超购买正规检验盒装纯鸭血/猪血，切小块在沸水中彻底煮透 **5 分钟以上**至内部无红芯，每次 **50–100g**。",
    "medicalRationaleMd": "每 100g 鸭血含铁高达 20–30mg 且几乎全为极易吸收的血红素铁，同时不像动物肝脏那样含有超高视黄醇（维生素 A），孕早中晚期补铁均极安全！",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-pigeon",
    "canonicalName": "鸽子肉 / 清炖乳鸽汤",
    "aliases": [
      "乳鸽",
      "鸽子汤",
      "清炖鸽子"
    ],
    "aliasesPinyin": "鸽子肉 / 清炖乳鸽汤 乳鸽 鸽子汤 清炖鸽子 gezi gz ruge rg gezitang gzt",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "铁",
      "锌"
    ],
    "oneLineVerdict": "🟢 高蛋白低脂肪温补食材，清炖不乱加活血药材即可安心吃。",
    "safeConditionMd": "仅配红枣 2 颗、枸杞几粒、山药香菇清炖，**切勿自行往鸽子汤里加当归、党参、红花等中药材**。",
    "medicalRationaleMd": "乳鸽肉质细嫩好消化，术后与孕中晚期补充蛋白质俱佳。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-rabbit-cooked",
    "canonicalName": "兔肉（彻底熟透清淡版）",
    "aliases": [
      "兔肉",
      "红烧兔丁",
      "清炖兔肉"
    ],
    "aliasesPinyin": "兔肉（彻底熟透清淡版） 兔肉 红烧兔丁 清炖兔肉 turou tr rabbit",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超高蛋白(约21%)",
      "极低脂肪",
      "卵磷脂"
    ],
    "oneLineVerdict": "🟢 科学辟谣：吃兔肉与宝宝“兔唇（唇腭裂）”毫无关系！全熟少辣安心吃。",
    "safeConditionMd": "确保彻底熟透，孕期少选重油重麻重辣冷吃兔，改家常焖烧即可。",
    "medicalRationaleMd": "**权威辟谣**：胎儿唇腭裂与遗传基因、孕早期叶酸缺乏、病毒感染或烟酒致畸物有关，与吃兔肉 0 关联！兔肉反而是高蛋白低胆固醇的优质白肉。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-egg-boiled",
    "canonicalName": "鸡蛋（水煮全熟蛋 / 全熟蒸蛋 / 全熟炒蛋）",
    "aliases": [
      "鸡蛋",
      "水煮蛋",
      "煮鸡蛋",
      "鸡蛋羹",
      "蒸水蛋",
      "荷包蛋(全熟)"
    ],
    "aliasesPinyin": "鸡蛋（水煮全熟蛋 / 全熟蒸蛋 / 全熟炒蛋） 鸡蛋 水煮蛋 煮鸡蛋 鸡蛋羹 蒸水蛋 荷包蛋(全熟) jidan jd shuizhudan szd zhengshuidan zsd jidangeng jdg egg",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "胆碱(胎儿脑发育核心)",
      "卵磷脂",
      "全优蛋白",
      "维生素D"
    ],
    "oneLineVerdict": "🟢 每天 1 枚全熟鸡蛋（连蛋黄一起吃！）是胎儿大脑发育的黄金胆碱来源。",
    "safeConditionMd": "水开后煮满 **8 分钟**至蛋黄完全凝固（蒸蛋/煎蛋亦须中心凝固无流动蛋液），每天 **1–2 枚**。",
    "medicalRationaleMd": "蛋黄富含**胆碱（Choline，每枚约 145mg）**与 DHA 前体卵磷脂，与叶酸协同促进胎儿海马体记忆中枢与神经管闭合；全熟即可彻底杀灭鸡沙门氏菌。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-quail-egg",
    "canonicalName": "鹌鹑蛋（全熟）",
    "aliases": [
      "鹌鹑蛋",
      "水煮鹌鹑蛋"
    ],
    "aliasesPinyin": "鹌鹑蛋（全熟） 鹌鹑蛋 水煮鹌鹑蛋 anchundan acd",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "胆碱",
      "卵磷脂",
      "铁",
      "维生素B2"
    ],
    "oneLineVerdict": "🟢 一口一个好入口，每天 4–5 颗约等于 1 枚鸡蛋营养。",
    "safeConditionMd": "水煮全熟剥壳吃，优先选清水煮或自制低盐茶叶蛋，少买重盐泡卤包装款。",
    "medicalRationaleMd": "营养组成与鸡蛋相近，维生素 B2 略高，小巧不噎适合孕早期加餐。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-goose-egg",
    "canonicalName": "鹅蛋（全熟）",
    "aliases": [
      "鹅蛋",
      "煮鹅蛋"
    ],
    "aliasesPinyin": "鹅蛋（全熟） 鹅蛋 煮鹅蛋 edan ed gooseegg",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "蛋白质",
      "磷脂",
      "硒"
    ],
    "oneLineVerdict": "🟢 全熟吃安全，但辟谣：鹅蛋根本没有“去胎毒、防黄疸”神奇功效，不必硬塞！",
    "safeConditionMd": "1 枚大鹅蛋体积顶 3–4 枚鸡蛋（脂肪胆固醇也高），每次吃半个即可，必须彻底煮熟。",
    "medicalRationaleMd": "**科学辟谣**：医学上根本不存在所谓“胎毒”，新生儿生理性黄疸是胎儿红细胞更新换代与肝脏酶发育的正常生理过程，吃鹅蛋不能预防黄疸，喜欢吃就适量吃，讨厌腥味完全不用强迫吃！",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-silkie-chicken",
    "canonicalName": "乌鸡 / 清炖乌骨鸡汤（撇油无药材）",
    "aliases": [
      "乌鸡",
      "乌骨鸡",
      "乌鸡汤"
    ],
    "aliasesPinyin": "乌鸡 / 清炖乌骨鸡汤（撇油无药材） 乌鸡 乌骨鸡 乌鸡汤 wuji wj wugujitang wgjt",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "铁",
      "锌"
    ],
    "oneLineVerdict": "🟢 撇掉浮油、不乱放当归黄芪的清炖山药红枣乌鸡汤温和补铁补蛋白。",
    "safeConditionMd": "搭配山药、香菇、2 颗去核红枣清炖，喝前撇油连肉吃。",
    "medicalRationaleMd": "乌骨鸡蛋白质与铁元素丰富，只要避免加入活血行气中药材即安全温润。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-pork-ribs",
    "canonicalName": "猪排骨（玉米胡萝卜清炖排骨）",
    "aliases": [
      "排骨",
      "排骨汤",
      "仔排",
      "肋排"
    ],
    "aliasesPinyin": "猪排骨（玉米胡萝卜清炖排骨） 排骨 排骨汤 仔排 肋排 paigu pg paigutang pgt leipai lp",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "血红素铁",
      "锌"
    ],
    "oneLineVerdict": "🟢 啃排骨肉补蛋白和铁很棒，但记住「骨头汤不补钙」，补钙请喝牛奶！",
    "safeConditionMd": "选精瘦肋排焯水后配玉米、山药或莲藕清炖，撇掉汤面猪油；**千万别猛加醋指望骨钙溶出，骨头汤含钙仅约 2mg/100ml（不足牛奶 1/50）且脂肪高**。",
    "medicalRationaleMd": "排骨瘦肉营养优秀，科学破除“喝骨头汤补钙”误区可避免准妈妈白长脂肪却依然缺钙抽筋。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-beef-balls",
    "canonicalName": "纯牛肉丸 / 潮汕手打牛筋丸（煮透）",
    "aliases": [
      "牛肉丸",
      "牛筋丸",
      "手工肉丸"
    ],
    "aliasesPinyin": "纯牛肉丸 / 潮汕手打牛筋丸（煮透） 牛肉丸 牛筋丸 手工肉丸 niurouwan nrw niujinwan njw",
    "category": "肉禽蛋",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 5,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "铁"
    ],
    "oneLineVerdict": "🟢 认准配料表牛肉含量 ≥85% 的纯肉丸，对半划十字彻底煮透安心吃。",
    "safeConditionMd": "避开淀粉香精合成的廉价火锅丸子；纯牛肉丸质地紧实，下锅煮沸后保持 **5–6 分钟**确保丸心彻底滚烫熟透。",
    "medicalRationaleMd": "真材实料的手打牛肉丸高蛋白低淀粉，是快手汤面的优质蛋白质配菜。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-pork-liver",
    "canonicalName": "猪肝（全熟定量）",
    "aliases": [
      "猪肝",
      "菠菜猪肝汤",
      "溜肝尖"
    ],
    "aliasesPinyin": "猪肝（全熟定量） 猪肝 菠菜猪肝汤 溜肝尖 zhugan zg bocaiZhugantang",
    "category": "肉禽蛋",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超高血红素铁",
      "维生素A(视黄醇)",
      "叶酸",
      "维生素B2"
    ],
    "oneLineVerdict": "🟡 孕中晚期补铁猛将，但因维生素 A 极高必须控量：**每周 1–2 次，每次 25–50g**！",
    "safeConditionMd": "充分浸泡去血水后彻底炒熟煮透；**孕早期（前12周器官分化期）尤需严控单次 ≤25g、绝不可天天连吃**，预防动物源性视黄醇急性过量！",
    "medicalRationaleMd": "每 100g 猪肝含铁约 22.6mg，但同时含高达 **4972μg RAE 的预成维生素 A（视黄醇）**——每日长期摄入超过 3000μg RAE 存在胚胎颅面与心脏致畸风险；按《中国居民膳食指南》每周总计吃 20–50g 既高效补铁又远在安全线内。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-chicken-duck-liver",
    "canonicalName": "鸡肝 / 鸭肝（全熟定量）",
    "aliases": [
      "鸡肝",
      "鸭肝",
      "卤鸡肝"
    ],
    "aliasesPinyin": "鸡肝 / 鸭肝（全熟定量） 鸡肝 鸭肝 卤鸡肝 jigan jg yagan yg",
    "category": "肉禽蛋",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "血红素铁",
      "超高维生素A",
      "硒"
    ],
    "oneLineVerdict": "🟡 铁含量丰富但维生素 A 甚至高于猪肝，严格控制在每周 1 次 ≤25–30g 且全熟！",
    "safeConditionMd": "必须自家或热食彻底烧熟（勿吃冷藏卤味摊久置冷切肝防李斯特菌），孕早期尽量少吃，以瘦牛肉鸭血替代补铁更省心。",
    "medicalRationaleMd": "每 100g 鸡肝视黄醇高达约 10000μg，偶尔吃 1 小块安全补铁，过量连吃有维生素 A 过量风险。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-tripe-stomach",
    "canonicalName": "猪肚 / 牛百叶 / 毛肚（彻底熟透）",
    "aliases": [
      "猪肚",
      "猪肚鸡(无胡椒过量)",
      "毛肚",
      "牛百叶",
      "牛肚"
    ],
    "aliasesPinyin": "猪肚 / 牛百叶 / 毛肚（彻底熟透） 猪肚 猪肚鸡(无胡椒过量) 毛肚 牛百叶 牛肚 zhudu zd maodu md niubaiye nby",
    "category": "肉禽蛋",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "蛋白质",
      "锌"
    ],
    "oneLineVerdict": "🟡 可适量吃，但火锅涮毛肚严禁“七上八下10秒就吃”，必须彻底煮沸熟透！",
    "safeConditionMd": "猪肚需彻底清洗炖烂（胡椒粒少放防燥热胃灼热）；火锅涮毛肚/牛百叶务必在滚汤里煮满 **2–3 分钟**以上（哪怕口感老一点也要确保灭菌灭虫），每次 ≤50g。",
    "medicalRationaleMd": "动物内脏若短暂烫涮未达中心杀菌温度，可能残留弯曲杆菌、沙门氏菌或寄生虫；且嘌呤与胆固醇偏高宜适量。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "meat-bacon-sausage-luncheon",
    "canonicalName": "培根 / 香肠 / 午餐肉 / 火腿肠",
    "aliases": [
      "香肠",
      "火腿肠",
      "培根",
      "午餐肉",
      "烤肠",
      "腊肠"
    ],
    "aliasesPinyin": "培根 / 香肠 / 午餐肉 / 火腿肠 香肠 火腿肠 培根 午餐肉 烤肠 腊肠 peigen pg xiangchang xc wucanrou wcr huotuichang htc lachang lc",
    "category": "肉禽蛋",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [
      "加工肉高钠预警",
      "亚硝酸盐预警"
    ],
    "oneLineVerdict": "🟡 加工腌制肉含高钠与亚硝酸盐，且**绝对不能冷吃，必须煎煮至滚烫冒热气**！",
    "safeConditionMd": "偶尔解馋选配料表猪肉占比高、无亚硝酸钠或少添加儿童款，下锅煎熟或火锅煮沸后再吃，当餐多配富含维 C 的猕猴桃/彩椒阻断亚硝胺合成。",
    "medicalRationaleMd": "WHO 将加工肉制品列为控制摄入品类；更重要的是开罐/开袋未加热的熟肉制品存在**李斯特菌污染隐患**，彻底加热至 75°C+ 才安全。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "meat-braised-pork-trotter",
    "canonicalName": "红烧肉 / 猪蹄 / 东坡肉",
    "aliases": [
      "猪蹄",
      "猪脚",
      "红烧肉",
      "五花肉",
      "肘子"
    ],
    "aliasesPinyin": "红烧肉 / 猪蹄 / 东坡肉 猪蹄 猪脚 红烧肉 五花肉 肘子 zhuti zt hongshaorou hsr wuhuarou whr zhouzi zz",
    "category": "肉禽蛋",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 5,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高饱和脂肪",
      "胶原蛋白"
    ],
    "oneLineVerdict": "🟡 彻底炖熟可偶尔吃 1–2 块解馋；孕早期易催吐，产后初乳期猛吃猪蹄汤极易堵奶！",
    "safeConditionMd": "每次解馋 **1–2 小块瘦连皮部位**，切勿喝浓稠猪蹄汤；GDM 糖妈妈注意红烧冰糖炒糖色的隐形高糖高脂。",
    "medicalRationaleMd": "猪蹄脂肪含量高达 20%–30%，孕早期加重胃食管反流恶心，哺乳期前一周乳腺管细窄时高脂汤水会导致乳汁黏稠淤积引发急性乳腺炎。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-roast-duck-char-siu",
    "canonicalName": "北京烤鸭 / 广式叉烧烧鹅（堂食热吃）",
    "aliases": [
      "烤鸭",
      "叉烧",
      "烧鹅",
      "烧腊"
    ],
    "aliasesPinyin": "北京烤鸭 / 广式叉烧烧鹅（堂食热吃） 烤鸭 叉烧 烧鹅 烧腊 kaoya ky chashao cs shaoe se shaola sl",
    "category": "肉禽蛋",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "蛋白质",
      "高油脂高糖皮"
    ],
    "oneLineVerdict": "🟡 正规餐厅刚出炉滚烫现片的烤鸭可适量吃（去肥皮更佳），避开档口常温悬挂半天冷切斩料！",
    "safeConditionMd": "吃瘦鸭胸肉配黄瓜条荷叶饼，甜面酱少蘸；打包回家的冷烧腊次日吃前必须进锅蒸透炒透。",
    "medicalRationaleMd": "广东/街头烧腊档常温悬挂斩切过程中若砧板刀具生熟交叉，易滋生沙门氏菌与李斯特菌，热吃现烤款则风险可控。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "meat-fried-chicken",
    "canonicalName": "炸鸡 / 鸡米花 / 麦乐鸡",
    "aliases": [
      "炸鸡",
      "肯德基炸鸡",
      "麦乐鸡",
      "鸡翅(炸)",
      "汉堡炸鸡"
    ],
    "aliasesPinyin": "炸鸡 / 鸡米花 / 麦乐鸡 炸鸡 肯德基炸鸡 麦乐鸡 鸡翅(炸) 汉堡炸鸡 zhaji zj jimihua jmh maileji mlj",
    "category": "肉禽蛋",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "medium",
    "giValue": 60,
    "mercuryRisk": "low",
    "keyNutrients": [
      "蛋白质",
      "高油脂高热量"
    ],
    "oneLineVerdict": "🟡 孕期偶尔馋一顿正规连锁现炸全熟炸鸡没问题，撕掉一半油炸脆皮负担减半！",
    "safeConditionMd": "确认鸡腿骨边肉完全熟透无血丝，配玉米杯或牛奶，不配含咖啡因大杯可乐；每月解馋 1–2 次无须负罪感。",
    "medicalRationaleMd": "正规连锁高温油炸能杀灭微生物，主要短板是裹粉吸油后热量高、易引起孕期胃灼热反酸。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-braised-beef-homemade",
    "canonicalName": "卤牛肉 / 酱牛肉（热食或彻底复热）",
    "aliases": [
      "酱牛肉",
      "五香牛肉",
      "卤腱子肉"
    ],
    "aliasesPinyin": "卤牛肉 / 酱牛肉（热食或彻底复热） 酱牛肉 五香牛肉 卤腱子肉 jiangniurou jnr luniurou lnr niujianzi njz",
    "category": "肉禽蛋",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高密度血红素铁",
      "优质蛋白"
    ],
    "oneLineVerdict": "🟡 自家刚卤出锅的牛腱子是绝佳补铁加餐；若是冷藏隔夜或熟食店买的必须蒸热再吃！",
    "safeConditionMd": "自家卤制少盐、仅放极少量姜葱陈皮（不放大量八角桂皮）；冰箱冷藏过的切片卤牛肉吃前微波或上锅蒸至滚烫（≥75°C）。",
    "medicalRationaleMd": "牛腱子低脂高蛋白高血红素铁，唯一安全铁律是防范熟食冷藏环节的**单核细胞增生李斯特菌**，彻底复热即变绿灯美食！",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "meat-rare-medium-steak",
    "canonicalName": "三分熟 / 五分熟 / 七分熟牛排",
    "aliases": [
      "半熟牛排",
      "五分熟牛排",
      "七分熟牛排",
      "带血丝牛排",
      "M5牛排半熟"
    ],
    "aliasesPinyin": "三分熟 / 五分熟 / 七分熟牛排 半熟牛排 五分熟牛排 七分熟牛排 带血丝牛排 M5牛排半熟 niupai np banshuniupai bsnp wufenshuniupai wfsnp qifenshuniupai steak",
    "category": "肉禽蛋",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 孕期严禁吃任何未全熟（带粉红芯/血水）牛排！预防弓形虫感染硬红线！",
    "safeConditionMd": "西餐厅点牛排请明确要求 **Well-done（十成全熟，中心温度 ≥71–75°C 无任何粉红色）**，或切小粒家常全熟嫩煎。",
    "medicalRationaleMd": "未彻底熟透的牛排内部可能存活**刚地弓形虫（Toxoplasma gondii）组织包囊**及产志贺毒素大肠杆菌。孕妇首次感染弓形虫可通过胎盘垂直传播，引发流产、胎死宫内或胎儿脉络膜视网膜炎、脑积水等严重先天畸形！",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "meat-runny-raw-egg",
    "canonicalName": "溏心蛋 / 温泉蛋 / 生鸡蛋拌饭 / 寿喜烧生蛋液",
    "aliases": [
      "溏心蛋",
      "温泉蛋",
      "单面煎太阳蛋",
      "生鸡蛋",
      "寿喜锅蘸生蛋"
    ],
    "aliasesPinyin": "溏心蛋 / 温泉蛋 / 生鸡蛋拌饭 / 寿喜烧生蛋液 溏心蛋 温泉蛋 单面煎太阳蛋 生鸡蛋 寿喜锅蘸生蛋 tangxindan txd wenquandan wqd shengjidan sjd taiyangdan tyd",
    "category": "肉禽蛋",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 孕期严禁生吃或半熟吃鸡蛋（吃寿喜烧绝对不要蘸生蛋液）！",
    "safeConditionMd": "所有蛋类（水煮蛋、荷包蛋、蒸蛋、滑蛋）必须加热至蛋白与蛋黄**完全凝固（中心 ≥71°C）**。",
    "medicalRationaleMd": "生蛋与流心半熟蛋极易携带**肠炎沙门氏菌（Salmonella）**，孕妇感染后会引发剧烈呕吐、水样腹泻、寒战高热甚至菌血症，高热与内毒素直接威胁胎盘诱发流产或早产。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "meat-pasteurized-raw-egg-claim",
    "canonicalName": "所谓「无菌蛋 / 可生食鸡蛋」生吃",
    "aliases": [
      "无菌蛋",
      "可生食鸡蛋",
      "兰皇蛋生吃"
    ],
    "aliasesPinyin": "所谓「无菌蛋 / 可生食鸡蛋」生吃 无菌蛋 可生食鸡蛋 兰皇蛋生吃 wujundan wjd keshengshijidan kssjd",
    "category": "肉禽蛋",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 孕期依然不建议生吃或做溏心！国内运输与家用冰箱冷链难保 100% 零沙门氏菌。",
    "safeConditionMd": "可买高品质“可生食标准蛋”降低厨房交叉污染，但给准妈妈吃时**仍请彻底做熟**！",
    "medicalRationaleMd": "国内所谓“无菌蛋”实际为“少菌/控制沙门氏菌蛋”，并无国家强制无菌标准，一旦电商物流脱冷或超最佳生食期，细菌仍会繁殖，孕期零容忍冒此风险。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "meat-cold-cuts-deli",
    "canonicalName": "冷藏开袋即食火腿 / 萨拉米 / 冷切熟食拼盘（未加热）",
    "aliases": [
      "冷切肉",
      "帕尔马生火腿",
      "萨拉米香肠",
      "夫妻肺片(街边冷拌)",
      "冷吃卤味"
    ],
    "aliasesPinyin": "冷藏开袋即食火腿 / 萨拉米 / 冷切熟食拼盘（未加热） 冷切肉 帕尔马生火腿 萨拉米香肠 夫妻肺片(街边冷拌) 冷吃卤味 lengqierou lqr huotui ht salami fuqiFeipian fqfp",
    "category": "肉禽蛋",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 孕期李斯特菌头号高危源！严禁直接冷吃超市冷切火腿、帕尔马生火腿及街边冷卤！",
    "safeConditionMd": "三明治里的火腿片、熟食肉必须先在锅中煎烤或微波至**滚烫冒蒸汽（≥75°C）**方可食用；风干生火腿（Prosciutto）未经高温烹饪孕期禁吃。",
    "medicalRationaleMd": "FDA 与 ACOG 反复警示：冷切熟食肉（Deli meats）是欧美与国内孕妇感染**单核细胞增生李斯特菌**最常见的载体之一，该菌在 4°C 冰箱照常增殖并能穿透胎盘屏障导致严重宫内感染。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "meat-foie-gras-pate",
    "canonicalName": "法式鹅肝酱 / 冷藏涂抹肉酱（Pâté）",
    "aliases": [
      "鹅肝",
      "法式鹅肝",
      "鹅肝酱",
      "猪肝酱罐头(冷藏)"
    ],
    "aliasesPinyin": "法式鹅肝酱 / 冷藏涂抹肉酱（Pâté） 鹅肝 法式鹅肝 鹅肝酱 猪肝酱罐头(冷藏) egan eg egangjiang egj foiegras pate",
    "category": "肉禽蛋",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 5,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 冷藏肉糜肝酱兼具「李斯特菌污染」与「超高维生素A视黄醇」双重风险，孕期禁食！",
    "safeConditionMd": "西餐前菜与日料炙烤半熟鹅肝寿司孕期一律避开。",
    "medicalRationaleMd": "英国 NHS 与美国 FDA 明确要求孕妇禁食所有冷藏肉酱（Pâté，含蔬菜肉酱）及高视黄醇鹅肝制品，以防李斯特菌血症及维生素 A 致畸风险。",
    "authorityRefs": "NHS Foods to Avoid in Pregnancy / FDA"
  },
  {
    "id": "meat-raw-beef-tartare",
    "canonicalName": "生拌牛肉 / 牛肉塔塔 / 潮汕湿炒半生牛肉",
    "aliases": [
      "生牛肉",
      "韩式生拌牛肉",
      "牛肉刺身",
      "牛肉塔塔"
    ],
    "aliasesPinyin": "生拌牛肉 / 牛肉塔塔 / 潮汕湿炒半生牛肉 生牛肉 韩式生拌牛肉 牛肉刺身 牛肉塔塔 shengbanNiurou sbnr niuroutata tartare",
    "category": "肉禽蛋",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 生牛肉含弓形虫、牛肉绦虫与大肠杆菌 O157:H7，孕期绝对严禁！",
    "safeConditionMd": "潮汕牛肉火锅涮肉片请务必在沸汤中烫至完全变灰褐色全熟，切勿追求粉嫩三秒即捞。",
    "medicalRationaleMd": "生鲜牛肉中的弓形虫包囊与致病菌无法靠芥末、酱油、蒜泥或白酒杀灭，唯有高温彻底熟透一条安全路径。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "meat-pork-brain",
    "canonicalName": "烤脑花 / 火锅猪脑花",
    "aliases": [
      "脑花",
      "猪脑",
      "烤脑花",
      "冒脑花"
    ],
    "aliasesPinyin": "烤脑花 / 火锅猪脑花 脑花 猪脑 烤脑花 冒脑花 naohua nh zhunao zn kaonaohua knh",
    "category": "肉禽蛋",
    "pregnancyLevel": "red",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 胆固醇高达鸡蛋 5 倍且绵密脑组织内部极难确认彻底杀菌熟透，孕期不推荐！",
    "safeConditionMd": "吃火锅烧烤请用鲜切瘦牛肉、虾滑（煮透）或豆腐替代脑花。",
    "medicalRationaleMd": "每 100g 猪脑含胆固醇逾 2500mg，且重油辣汤包裹下中心温度不易达标，存在寄生虫与细菌残留及急性胰腺炎/血脂波动风险。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "meat-drunken-chicken",
    "canonicalName": "醉鸡 / 糟鸡 / 啤酒鸭（未挥发含酒卤味）",
    "aliases": [
      "醉鸡",
      "绍兴醉鸡",
      "香糟鸡",
      "糟卤鸭舌"
    ],
    "aliasesPinyin": "醉鸡 / 糟鸡 / 啤酒鸭（未挥发含酒卤味） 醉鸡 绍兴醉鸡 香糟鸡 糟卤鸭舌 zuiji zj zaoji zj zaolu zl",
    "category": "肉禽蛋",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 5,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 花雕黄酒/糟卤冷浸制成，酒精含量极高且冷食易染菌，孕期与哺乳期严禁！",
    "safeConditionMd": "改吃清蒸白切全熟鸡或葱油淋热熟鸡（不加酒）。",
    "medicalRationaleMd": "醉鸡与冷糟卤是在肉熟后直接浸泡高浓度黄酒/白酒冷藏入味，乙醇丝毫未挥发，孕期酒精零安全阈值。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "meat-undercooked-hotpot-lamb",
    "canonicalName": "未熟透涮肉 / 变色即捞肥牛肥羊",
    "aliases": [
      "半生涮羊肉",
      "带血肥牛"
    ],
    "aliasesPinyin": "未熟透涮肉 / 变色即捞肥牛肥羊 半生涮羊肉 带血肥牛 shuanyangrou syr banshengfeiniu",
    "category": "肉禽蛋",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 许多准妈妈感染弓形虫正是源于火锅肉片未彻底涮熟！",
    "safeConditionMd": "吃火锅请备两双筷子（一双专门夹生肉下锅，一双夹熟食入口，绝不混用！），肉片在沸汤煮满 **1–2 分钟**全熟再吃。",
    "medicalRationaleMd": "夹过生肉片的筷子直接进嘴，或肉卷折叠中心仍是血红半生状态，是国内孕期弓形虫与沙门氏菌感染最隐蔽的渠道。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "meat-wild-game",
    "canonicalName": "野味 / 不明检疫猎物禽畜肉（野猪/竹鼠/蛙蛇）",
    "aliases": [
      "野味",
      "野猪肉",
      "蛇肉",
      "野生蛙"
    ],
    "aliasesPinyin": "野味 / 不明检疫猎物禽畜肉（野猪/竹鼠/蛙蛇） 野味 野猪肉 蛇肉 野生蛙 yewei yw sherou sr",
    "category": "肉禽蛋",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 未经法定动物检疫，携带曼氏裂头蚴、旋毛虫与未知人畜共患病毒，绝对严禁！",
    "safeConditionMd": "仅购买商超正规检疫合格的家畜家禽肉类。",
    "medicalRationaleMd": "野生蛙蛇与走兽常重度感染裂头蚴、旋毛虫等耐受力强的寄生虫，对母婴构成致命威胁。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "sea-salmon-cooked",
    "canonicalName": "三文鱼 / 大西洋鲑（彻底全熟）",
    "aliases": [
      "三文鱼",
      "熟三文鱼",
      "香煎三文鱼",
      "大西洋鲑",
      "挪威三文鱼"
    ],
    "aliasesPinyin": "三文鱼 / 大西洋鲑（彻底全熟） 三文鱼 熟三文鱼 香煎三文鱼 大西洋鲑 挪威三文鱼 sanwenyu swy shusanwenyu sswy daxiyanggui dxyg salmon",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超高DHA与EPA",
      "优质蛋白",
      "维生素D",
      "硒"
    ],
    "oneLineVerdict": "🟢 FDA/膳食指南头号推荐「低汞高 DHA 最佳孕期鱼类」，**彻底煎蒸全熟**每周吃 2 次超棒！",
    "safeConditionMd": "务必煎/烤/蒸至鱼肉中心呈不透明粉橘白色、用叉子轻拨即成片散开（中心 ≥63–70°C 全熟），每周 **200–300g**；**严禁生吃刺身**！",
    "medicalRationaleMd": "大西洋鲑处于海洋食物链中低层，甲基汞含量极低，而每 100g 富含超过 1000mg 的 Omega-3（DHA+EPA）与天然维生素 D，直接助力胎儿大脑皮层与视网膜感光细胞发育。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-cod-cooked",
    "canonicalName": "鳕鱼（真鳕鱼 / 银鳕鱼 · 全熟）",
    "aliases": [
      "鳕鱼",
      "银鳕鱼",
      "大西洋真鳕",
      "阿拉斯加狭鳕",
      "清蒸鳕鱼"
    ],
    "aliasesPinyin": "鳕鱼（真鳕鱼 / 银鳕鱼 · 全熟） 鳕鱼 银鳕鱼 大西洋真鳕 阿拉斯加狭鳕 清蒸鳕鱼 xueyu xy yinxueyu yxy zhenxueyu zxy cod",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "DHA",
      "优质易消化白肉蛋白",
      "碘",
      "维生素B12"
    ],
    "oneLineVerdict": "🟢 刺少肉嫩无腥味，孕早期反胃也能轻松入口的低汞高 DHA 黄金海鱼！",
    "safeConditionMd": "选购标明拉丁学名的真鳕（*Gadus*）或银鳕（裸盖鱼），配鲜柠檬姜丝清蒸 8–10 分钟至全熟；避开廉价假冒“油鱼（棘鳞蛇鲭）”。",
    "medicalRationaleMd": "FDA 列入孕哺期「Best Choices（每周 2–3 份最佳低汞鱼清单）」，高蛋白且几乎无小乱刺。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-sea-bass",
    "canonicalName": "鲈鱼（海鲈鱼 / 加州鲈鱼 · 全熟）",
    "aliases": [
      "鲈鱼",
      "清蒸鲈鱼",
      "海鲈鱼",
      "加州鲈"
    ],
    "aliasesPinyin": "鲈鱼（海鲈鱼 / 加州鲈鱼 · 全熟） 鲈鱼 清蒸鲈鱼 海鲈鱼 加州鲈 luyu ly qingzhengluyu qzly hailuyu hly seabass",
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
      "铜与硒"
    ],
    "oneLineVerdict": "🟢 中式家常安胎餐常客，低汞蒜瓣肉无细刺，清蒸全熟极推荐！",
    "safeConditionMd": "水开后大火清蒸 **8–10 分钟**（鱼眼凸起、筷子轻松扎透最厚脊肉无血丝），倒掉蒸盘腥水淋少许减盐豉油。",
    "medicalRationaleMd": "我国膳食指南重点推荐的优质水产，海鲈鱼 DHA 含量尤为可观且养殖周期短无重金属富集。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "sea-yellow-croaker",
    "canonicalName": "大黄鱼 / 小黄鱼（全熟）",
    "aliases": [
      "黄花鱼",
      "大黄鱼",
      "小黄鱼",
      "清蒸黄鱼"
    ],
    "aliasesPinyin": "大黄鱼 / 小黄鱼（全熟） 黄花鱼 大黄鱼 小黄鱼 清蒸黄鱼 huanghuayu hhy dahuangyu dhy xiaohuangyu xhy",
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
      "硒",
      "钙"
    ],
    "oneLineVerdict": "🟢 肉质细如蒜瓣极好消化，低汞高营养国产海鱼代表！",
    "safeConditionMd": "选购冰鲜或急冻锁鲜黄花鱼（避开高盐腌制咸黄鱼），清蒸或少油家烧至全熟。",
    "medicalRationaleMd": "黄鱼生长期短、甲基汞风险低，富含优质蛋白与不饱和脂肪酸。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "sea-hairtail",
    "canonicalName": "带鱼（少油干煎 / 清蒸）",
    "aliases": [
      "带鱼",
      "刀鱼",
      "干煎带鱼",
      "红烧带鱼"
    ],
    "aliasesPinyin": "带鱼（少油干煎 / 清蒸） 带鱼 刀鱼 干煎带鱼 红烧带鱼 daiyu dy daoyu ganjiaodaiyu",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "DHA与EPA",
      "优质蛋白",
      "镁"
    ],
    "oneLineVerdict": "🟢 银脂富含不饱和脂肪酸且只有一根主骨好挑刺，少油全熟安心吃。",
    "safeConditionMd": "表面银白色磷脂层营养丰富无需用力刮净，用平底不粘锅少油中小火煎熟或清蒸，每周 1–2 次。",
    "medicalRationaleMd": "我国近海常见低至中低汞优质海鱼，DHA 性价比极高。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "sea-pomfret",
    "canonicalName": "鲳鱼（银鲳 / 金鲳鱼）",
    "aliases": [
      "平鱼",
      "银鲳鱼",
      "金鲳鱼",
      "清蒸鲳鱼"
    ],
    "aliasesPinyin": "鲳鱼（银鲳 / 金鲳鱼） 平鱼 银鲳鱼 金鲳鱼 清蒸鲳鱼 changyu cy yinchangyu ycy jinchangyu jcy pingyu py",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "DHA",
      "不饱和脂肪酸",
      "高蛋白"
    ],
    "oneLineVerdict": "🟢 只有中心软骨无肌间乱刺，清蒸红烧全熟非常安心。",
    "safeConditionMd": "改花刀彻底蒸熟（约 10 分钟），每次 100–150g。",
    "medicalRationaleMd": "低汞高 DHA 近海鱼，肉厚细嫩非常适合孕妇与未来宝宝辅食。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "sea-sole-pangasius",
    "canonicalName": "龙利鱼 / 巴沙鱼柳（无添加磷酸盐款）",
    "aliases": [
      "龙利鱼",
      "巴沙鱼",
      "番茄鱼片",
      "无刺鱼柳"
    ],
    "aliasesPinyin": "龙利鱼 / 巴沙鱼柳（无添加磷酸盐款） 龙利鱼 巴沙鱼 番茄鱼片 无刺鱼柳 longliyu lly bashayu bsy yupian yp",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "低脂高蛋白",
      "零鱼刺安全"
    ],
    "oneLineVerdict": "🟢 完全无刺适合做酸汤番茄鱼面开胃，选购配料表无保水剂（三聚磷酸钠）的原切款。",
    "safeConditionMd": "认准配料表仅有「鱼肉 + 水」，滑入沸汤煮透至全白无透明芯即可。",
    "medicalRationaleMd": "蛋白质易吸收无卡刺风险；注意巴沙鱼属淡水鲶鱼科（DHA 低于深海鳕鱼三文鱼），可与深海鱼交替食用。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "sea-crucian-carp",
    "canonicalName": "鲫鱼（鲫鱼豆腐汤 · 细心挑刺）",
    "aliases": [
      "鲫鱼",
      "鲫鱼汤",
      "鲫鱼豆腐汤"
    ],
    "aliasesPinyin": "鲫鱼（鲫鱼豆腐汤 · 细心挑刺） 鲫鱼 鲫鱼汤 鲫鱼豆腐汤 jiyu jy jiyutang jyt",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "钙(配北豆腐)"
    ],
    "oneLineVerdict": "🟢 鲜美温和（连鱼肉豆腐同吃更营养），吃时务必小口仔细防细Y字刺！",
    "safeConditionMd": "可用煎鱼袋包裹熬汤防碎刺散落汤中，汤色微白即可勿加大量猪油催白。",
    "medicalRationaleMd": "淡水小体型鱼类无高汞隐患，与含钙丰富的北豆腐同炖相得益彰。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "sea-freshwater-fish",
    "canonicalName": "草鱼 / 鳜鱼 / 鲤鱼 / 黑鱼（全熟）",
    "aliases": [
      "鳜鱼",
      "桂鱼",
      "黑鱼片",
      "草鱼",
      "鲤鱼"
    ],
    "aliasesPinyin": "草鱼 / 鳜鱼 / 鲤鱼 / 黑鱼（全熟） 鳜鱼 桂鱼 黑鱼片 草鱼 鲤鱼 guiyu gy heiyu hy caoyu cy liyu",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "钾",
      "磷"
    ],
    "oneLineVerdict": "🟢 淡水鱼必须 100% 彻底煮沸熟透（绝不吃鱼生片防肝吸虫），熟透即安心好蛋白！",
    "safeConditionMd": "酸菜鱼或清蒸鳜鱼的鱼片必须在滚汤中煮透 **2–3 分钟以上**（忌滑水断生即捞），酸菜鱼少喝高盐油汤。",
    "medicalRationaleMd": "我国部分流域淡水鱼鱼肉中可能寄生**华支睾吸虫（肝吸虫）囊蚴**，100°C 彻底加热数分钟即可 100% 灭活，熟吃完全安全。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "sea-shrimp-cooked",
    "canonicalName": "基围虾 / 明虾 / 白灼大虾 / 青虾仁（全熟）",
    "aliases": [
      "虾",
      "基围虾",
      "白灼虾",
      "大虾",
      "虾仁",
      "黑虎虾",
      "北极甜虾(熟冻复热)"
    ],
    "aliasesPinyin": "基围虾 / 明虾 / 白灼大虾 / 青虾仁（全熟） 虾 基围虾 白灼虾 大虾 虾仁 黑虎虾 北极甜虾(熟冻复热) xia x jiweixia jwx baizhuoxia bzx xiaren xr heihuxia hhx shrimp",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "极低汞高蛋白",
      "钙与镁",
      "虾青素",
      "锌",
      "少量DHA"
    ],
    "oneLineVerdict": "🟢 只要对虾不过敏，全熟白灼虾/清炒虾仁是孕全期满分白肉蛋白！",
    "safeConditionMd": "沸水下锅煮至虾身弯曲、通体变红且虾仁中心完全不透明全白（约 3–5 分钟）；市售熟冻北极甜虾孕期也建议蒸热后再吃防冷链李斯特菌。",
    "medicalRationaleMd": "FDA 低汞海鲜榜首常客，高蛋白几乎零脂肪，补锌补碘且不升血糖。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-scallop-cooked",
    "canonicalName": "扇贝 / 带子（去内脏全熟）",
    "aliases": [
      "扇贝",
      "粉丝蒸扇贝",
      "带子",
      "瑶柱",
      "干贝"
    ],
    "aliasesPinyin": "扇贝 / 带子（去内脏全熟） 扇贝 粉丝蒸扇贝 带子 瑶柱 干贝 shanbei sb daizi dz ganbei gb yaozhu yz",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "锌",
      "硒",
      "牛磺酸",
      "优质蛋白"
    ],
    "oneLineVerdict": "🟢 剔除黑色消化腺（沙包）与鳃后彻底蒸熟煮透，鲜甜补锌！",
    "safeConditionMd": "仅吃洁白圆形贝柱（瑶柱）与裙边，蒜蓉清蒸水开后大火满 **8–10 分钟**全熟；干贝煲粥煲汤极佳。",
    "medicalRationaleMd": "双壳贝类滤食藻类毒素与泥沙集中在黑色内脏团，去掉内脏并彻底蒸熟即可安心享用。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-clam-cooked",
    "canonicalName": "花蛤 / 文蛤 / 蛤蜊（张口煮透）",
    "aliases": [
      "花蛤",
      "蛤蜊",
      "文蛤",
      "花甲",
      "蛏子"
    ],
    "aliasesPinyin": "花蛤 / 文蛤 / 蛤蜊（张口煮透） 花蛤 蛤蜊 文蛤 花甲 蛏子 huage hg geli gl huajia hj chengzi cz",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "铁",
      "锌",
      "维生素B12",
      "硒"
    ],
    "oneLineVerdict": "🟢 铁和锌含量不俗，务必选鲜活吐净沙款并煮至完全张口后再滚 2 分钟！",
    "safeConditionMd": "下锅后紧闭不张口的死蛤直接丢弃；少买夜宵重油辣炒花甲，自家做花蛤丝瓜汤或蛤蜊全熟蒸蛋最清爽。",
    "medicalRationaleMd": "贝类易携带诺如病毒、甲肝病毒及副溶血性弧菌，须在 **90–100°C 持续煮沸 3–5 分钟**（不能一开口马上关火！）方可彻底灭活病毒。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "sea-abalone-cooked",
    "canonicalName": "鲍鱼（去内脏全熟）",
    "aliases": [
      "鲍鱼",
      "小鲍鱼",
      "鲍鱼鸡汤"
    ],
    "aliasesPinyin": "鲍鱼（去内脏全熟） 鲍鱼 小鲍鱼 鲍鱼鸡汤 baoyu by xiaobaoyu xby",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "硒",
      "碘"
    ],
    "oneLineVerdict": "🟢 去掉绿色内脏刷净黑膜后炖汤或清蒸全熟，安心适量吃。",
    "safeConditionMd": "每次 1–2 只小鲍鱼切片或改花刀彻底蒸透炖软，细嚼慢咽防消化不良。",
    "medicalRationaleMd": "鲍鱼属低汞软体水产，无任何滑胎风险，去净内脏熟食即安全。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "sea-sea-cucumber",
    "canonicalName": "海参（正规淡干纯发制 · 全熟）",
    "aliases": [
      "海参",
      "辽参",
      "小米海参粥"
    ],
    "aliasesPinyin": "海参（正规淡干纯发制 · 全熟） 海参 辽参 小米海参粥 haishen hs liaoshen ls xiaomihaishenzhou xmhs",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "低胆固醇高蛋白",
      "海参多糖"
    ],
    "oneLineVerdict": "🟢 纯净水泡发彻底煮熟的小米海参粥温和滋补（每周 2–3 根即可，无需天天过量）。",
    "safeConditionMd": "认准无糖干无火碱正规海参，泡发过程置洁净保鲜盒勤换纯净水冷藏，食用前在粥/汤中彻底煮沸。",
    "medicalRationaleMd": "高蛋白零胆固醇食材，适量食用安全温和。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "sea-squid-cuttlefish",
    "canonicalName": "鱿鱼 / 墨鱼 / 章鱼（全熟）",
    "aliases": [
      "鱿鱼",
      "墨鱼",
      "八爪鱼",
      "白灼鱿鱼"
    ],
    "aliasesPinyin": "鱿鱼 / 墨鱼 / 章鱼（全熟） 鱿鱼 墨鱼 八爪鱼 白灼鱿鱼 youyu yy moyu my bazhuayu bzy zhangyu zy",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "牛磺酸",
      "硒",
      "优质蛋白"
    ],
    "oneLineVerdict": "🟢 白灼或家常清炒全熟安心吃（少买路边重烟熏铁板烤鱿鱼）。",
    "safeConditionMd": "去除内脏软骨薄膜，沸水焯熟或快炒熟透，每次 **50–80g**。",
    "medicalRationaleMd": "FDA 归为低汞水产，富含促进胎儿视网膜与神经发育的牛磺酸。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-kelp-seaweed",
    "canonicalName": "海带 / 裙带菜（熟制定量）",
    "aliases": [
      "海带",
      "裙带菜",
      "海带排骨汤",
      "海带结"
    ],
    "aliasesPinyin": "海带 / 裙带菜（熟制定量） 海带 裙带菜 海带排骨汤 海带结 haidai hd qundaicai qdc haidaitang hdt",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "天然碘(胎儿脑发育刚需)",
      "钙",
      "褐藻糖胶膳食纤维"
    ],
    "oneLineVerdict": "🟢 中国膳食指南明确推荐：**孕妇每周吃 1–2 次海带/紫菜**满足胎儿激增的碘需求！（甲亢妈妈除外）",
    "safeConditionMd": "每周 **1–2 次，每次鲜海带 50–100g（或干品 5–10g）**煲豆腐排骨汤极佳；切勿天天顿顿吃超量碘，合并妊娠甲亢者请遵内分泌医嘱限碘！",
    "medicalRationaleMd": "孕期碘推荐摄入量从非孕 120μg/d 增至 **230μg/d**，单靠加碘盐有时略紧，每周 1–2 次海藻类食物是预防胎儿缺碘性智力发育迟缓的黄金防线。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "sea-laver-nori",
    "canonicalName": "紫菜 / 头水紫菜汤",
    "aliases": [
      "紫菜",
      "紫菜蛋花汤",
      "头水紫菜"
    ],
    "aliasesPinyin": "紫菜 / 头水紫菜汤 紫菜 紫菜蛋花汤 头水紫菜 zicai zc zicaidanhuatang zcdht",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "碘",
      "铁",
      "叶酸",
      "维生素B12"
    ],
    "oneLineVerdict": "🟢 清香提鲜又补碘，每周 1–2 次做紫菜虾皮全熟蛋花汤开胃极佳。",
    "safeConditionMd": "每次一小撮（约 **3–5g 干紫菜**），甲亢妈妈遵医嘱规避高碘海藻。",
    "medicalRationaleMd": "紫菜碘含量适中温和（低于干海带），且富含天然叶酸与鲜味氨基酸，孕早期反胃期代替鸡精提鲜非常棒。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "sea-mussels-cooked",
    "canonicalName": "贻贝 / 青口贝 / 淡菜（全熟）",
    "aliases": [
      "青口贝",
      "贻贝",
      "海虹",
      "淡菜"
    ],
    "aliasesPinyin": "贻贝 / 青口贝 / 淡菜（全熟） 青口贝 贻贝 海虹 淡菜 qingkoubei qkb yibei yb haihong hh dancai dc",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "DHA",
      "铁",
      "维生素B12",
      "锌"
    ],
    "oneLineVerdict": "🟢 低汞且富含铁、B12 与 Omega-3，正规海域货源彻底煮熟张口可安心吃。",
    "safeConditionMd": "务必彻底蒸汽或沸水煮熟（绝不用白葡萄酒半生焖煮留酒精），避开赤潮期私挖野贝。",
    "medicalRationaleMd": "营养密度极高的低汞贝类，关键在于全熟灭菌与正规来源。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-fish-floss",
    "canonicalName": "鳕鱼松 / 三文鱼松（低钠无添加款）",
    "aliases": [
      "鱼松",
      "鳕鱼酥",
      "三文鱼肉松"
    ],
    "aliasesPinyin": "鳕鱼松 / 三文鱼松（低钠无添加款） 鱼松 鳕鱼酥 三文鱼肉松 yusong ys xueyusong xys sanwenyusong swys",
    "category": "水产海鲜",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 20,
    "mercuryRisk": "low",
    "keyNutrients": [
      "DHA",
      "浓缩蛋白"
    ],
    "oneLineVerdict": "🟢 孕吐吃不下整块鱼时，在白粥或烤吐司上撒一勺婴幼儿级低钠鱼松超省心！",
    "safeConditionMd": "选购配料表无味精、无豌豆粉充数、钠含量低的婴标纯鱼松，开封后密封冷藏防潮。",
    "medicalRationaleMd": "全熟烘炒浓缩鱼肉蛋白，无腥气好下饭。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "sea-crab-cooked",
    "canonicalName": "螃蟹 / 大闸蟹 / 梭子蟹（100°C彻底蒸透）",
    "aliases": [
      "螃蟹",
      "大闸蟹",
      "梭子蟹",
      "青蟹",
      "清蒸大闸蟹",
      "河蟹",
      "海蟹"
    ],
    "aliasesPinyin": "螃蟹 / 大闸蟹 / 梭子蟹（100°C彻底蒸透） 螃蟹 大闸蟹 梭子蟹 青蟹 清蒸大闸蟹 河蟹 海蟹 pangxie px dazhaxie dzx suozixie szx qingxie qx crab",
    "category": "水产海鲜",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "锌",
      "硒",
      "维生素B12"
    ],
    "oneLineVerdict": "🟡 **权威科学辟谣：螃蟹本身绝不会“性寒滑胎”！** 标黄仅因须 **100°C 彻底蒸透 15–20 分钟**且确认不过敏、控量每次 1 只！",
    "safeConditionMd": "**四条安全吃蟹铁律**：① 只选鲜活蟹（**死蟹产生组胺严禁吃**）；② 水沸后大火**持续蒸满 15–20 分钟**彻底杀灭肺吸虫与副溶血性弧菌；③ 去掉蟹腮、蟹胃、蟹心、蟹肠；④ 既往吃虾蟹不过敏且无痛风，**单次 ≤ 1–2 只**，不配浓冰饮防肠胃受凉腹泻（剧烈腹泻才会反射性刺激宫缩，错不在蟹肉本身！）。",
    "medicalRationaleMd": "**破除千古母婴谣言**：国内外没有任何循证医学证据表明熟蟹肉含有促流产成分，ACOG 与 FDA 甚至将煮熟的蟹类（Cooked Crab）列为孕期推荐的低汞优质蛋白水产！民间有人吃完螃蟹腹痛流产，真实元凶往往是**没蒸透感染寄生虫/弧菌急性胃肠炎、吃了死蟹组胺过敏、或吃了含酒的生醉蟹**。",
    "authorityRefs": "中国居民膳食指南(2022) / FDA Best Choices Fish List / ACOG"
  },
  {
    "id": "sea-crayfish-cooked",
    "canonicalName": "小龙虾（100°C彻底煮透 · 去头吃虾尾）",
    "aliases": [
      "小龙虾",
      "蒜蓉小龙虾",
      "清蒸小龙虾",
      "麻小",
      "虾尾"
    ],
    "aliasesPinyin": "小龙虾（100°C彻底煮透 · 去头吃虾尾） 小龙虾 蒜蓉小龙虾 清蒸小龙虾 麻小 虾尾 xiaolongxia xlx suanrongxiaolongxia srxlx maxiao mx",
    "category": "水产海鲜",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 5,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "镁",
      "锌"
    ],
    "oneLineVerdict": "🟡 选正规干净店「清蒸/蒜蓉」款，**100°C 高温持续煮满 15 分钟以上，只吃虾尾肉不吸虾头**！",
    "safeConditionMd": "**避开卤水冰镇小龙虾/花雕熟醉小龙虾**（含酒+李斯特菌风险）；只吃Q弹活虾现烧的虾尾（约 10–15 只解馋），去掉虾线，绝不吃虾头虾黄（重金属富集区）。",
    "medicalRationaleMd": "小龙虾真正的风险是肺吸虫囊蚴及细菌未煮透（需 100°C 10–15 分钟彻底杀灭）以及隔夜冰镇污染，按全熟去头原则解馋完全安全。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "sea-oyster-cooked",
    "canonicalName": "生蚝 / 牡蛎（仅限全熟炭烤/清蒸！）",
    "aliases": [
      "熟生蚝",
      "蒜蓉烤生蚝",
      "牡蛎煎",
      "海蛎子"
    ],
    "aliasesPinyin": "生蚝 / 牡蛎（仅限全熟炭烤/清蒸！） 熟生蚝 蒜蓉烤生蚝 牡蛎煎 海蛎子 shenghao sh muli ml kaoshenghao ksh hailizi hlz oyster",
    "category": "水产海鲜",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "天然锌元素冠军",
      "铁",
      "牛磺酸"
    ],
    "oneLineVerdict": "🟡 补锌极强，但必须烤/蒸至蚝肉明显收缩卷边、汁水沸腾 **100% 全熟**（严禁生吃或半生吸溜）！",
    "safeConditionMd": "每次熟食 **2–3 只**即可，避开路边卫生堪忧的半生碳烤摊；**生食刺身生蚝归为红灯严禁**！",
    "medicalRationaleMd": "牡蛎锌含量居食物之首，但作为滤食贝类极易富集诺如病毒与致命**创伤弧菌（Vibrio vulnificus）**，半生食用风险极高，必须彻底高温熟透。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "sea-canned-albacore-tuna",
    "canonicalName": "金枪鱼罐头 / 长鳍金枪鱼（熟制控量）",
    "aliases": [
      "金枪鱼罐头",
      "水浸金枪鱼",
      "吞拿鱼三明治",
      "长鳍金枪鱼"
    ],
    "aliasesPinyin": "金枪鱼罐头 / 长鳍金枪鱼（熟制控量） 金枪鱼罐头 水浸金枪鱼 吞拿鱼三明治 长鳍金枪鱼 jinqiangyu jqy jinqiangyuguantou jqygt tunnayu tny tuna",
    "category": "水产海鲜",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "medium",
    "keyNutrients": [
      "DHA",
      "高蛋白"
    ],
    "oneLineVerdict": "🟡 选「水浸鲣鱼（Skipjack / Light Tuna）」低汞更佳；长鳍金枪鱼（Albacore）属中汞鱼**每周限 ≤110–150g**！",
    "safeConditionMd": "做金枪鱼全麦三明治选水浸低盐鲣鱼罐头（每周可吃 2 次）；白色长鳍金枪鱼每周不超过 1 小罐，且**大眼/蓝鳍金枪鱼刺身严禁吃**！",
    "medicalRationaleMd": "金枪鱼体型差异巨大：小型鲣鱼（Light canned tuna）汞含量低，中型长鳍金枪鱼（White/Albacore）含汞约为鲣鱼 3 倍（FDA 归入 Good Choice 每周限 1 份 4oz），巨型大眼/蓝鳍则高汞禁食。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-mantis-shrimp",
    "canonicalName": "皮皮虾 / 濑尿虾（彻底蒸熟）",
    "aliases": [
      "皮皮虾",
      "濑尿虾",
      "爬虾",
      "虾姑"
    ],
    "aliasesPinyin": "皮皮虾 / 濑尿虾（彻底蒸熟） 皮皮虾 濑尿虾 爬虾 虾姑 pipixia ppx lainiaoxia lnx paxia px",
    "category": "水产海鲜",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "优质蛋白",
      "锌"
    ],
    "oneLineVerdict": "🟡 鲜活皮皮虾水开大火蒸满 12–15 分钟全熟可吃（小心剥壳扎手，严禁吃潮汕生腌皮皮虾！）。",
    "safeConditionMd": "让准爸爸戴手套剥好虾肉再吃，每次 6–8 只尝鲜即可。",
    "medicalRationaleMd": "低汞高蛋白甲壳水产，风险仅在于生腌寄生虫与外壳尖刺划伤。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "sea-bullfrog-cooked",
    "canonicalName": "牛蛙（必须高温久煮滚透！）",
    "aliases": [
      "牛蛙",
      "干锅牛蛙",
      "紫苏牛蛙",
      "美蛙"
    ],
    "aliasesPinyin": "牛蛙（必须高温久煮滚透！） 牛蛙 干锅牛蛙 紫苏牛蛙 美蛙 niuwa nw ganguoniuwa ggnw meiwai",
    "category": "水产海鲜",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高蛋白低脂肪"
    ],
    "oneLineVerdict": "🟡 养殖牛蛙也偶有裂头蚴检出，孕期建议尽量少吃；若吃必须在 100°C 沸汤中久煮 **10 分钟以上**彻底烂熟！",
    "safeConditionMd": "避开爆炒几十秒就出锅追求滑嫩的泡椒牛蛙馆子；用无刺鱼柳或鸡腿肉替代更稳妥。",
    "medicalRationaleMd": "曼氏裂头蚴需在 **100°C 持续煮沸至少 5 分钟以上**才能确保深层肌肉内虫体全部死亡，外熟里嫩的快炒牛蛙在孕期存在隐患。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "sea-eel-cooked",
    "canonicalName": "鳗鱼 / 日式蒲烧鳗鱼（全熟）",
    "aliases": [
      "鳗鱼",
      "蒲烧鳗鱼",
      "鳗鱼饭"
    ],
    "aliasesPinyin": "鳗鱼 / 日式蒲烧鳗鱼（全熟） 鳗鱼 蒲烧鳗鱼 鳗鱼饭 manyu my pushaomanyu psmy eel",
    "category": "水产海鲜",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 45,
    "mercuryRisk": "low",
    "keyNutrients": [
      "DHA",
      "维生素A",
      "维生素E",
      "钙"
    ],
    "oneLineVerdict": "🟡 富含 DHA 但维生素 A 与蒲烧酱糖盐偏高，复热全熟每次吃半份（≤80g）即可。",
    "safeConditionMd": "超市冷冻蒲烧鳗鱼须彻底加热至滚烫，注意挑净软细刺，酱汁少淋一半防控糖超标。",
    "medicalRationaleMd": "鳗鱼维生素 A 含量在鱼类中偏高（约 700–1000μg/100g），每周吃 1 次半条既补脑又远低于维 A 上限。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "sea-salted-dried-fish",
    "canonicalName": "咸鱼 / 虾米干 / 咸带鱼",
    "aliases": [
      "咸鱼",
      "中式咸鱼",
      "干虾仁",
      "海米"
    ],
    "aliasesPinyin": "咸鱼 / 虾米干 / 咸带鱼 咸鱼 中式咸鱼 干虾仁 海米 xianyu xy haimi hm xiami xm",
    "category": "水产海鲜",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [
      "钙(淡虾皮)"
    ],
    "oneLineVerdict": "🟡 中式高盐腌制咸鱼含亚硝胺致癌物建议避开；提鲜请改用「无盐淡干虾皮/海米」少量入汤。",
    "safeConditionMd": "买虾皮认准配料表无盐或低钠淡干品，用前温水淘洗一遍去浮盐。",
    "medicalRationaleMd": "中式咸鱼被 IARC 列为 1 类致癌物（含 N-亚硝基化合物）且高钠加重孕期高血压水肿风险；淡干小虾皮则安全补钙提鲜。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "sea-raw-sashimi",
    "canonicalName": "生鱼片 / 三文鱼刺身 / 日料刺身拼盘",
    "aliases": [
      "刺身",
      "生鱼片",
      "三文鱼刺身",
      "北极贝刺身",
      "甜虾刺身",
      "鱼生",
      "生食海鲜"
    ],
    "aliasesPinyin": "生鱼片 / 三文鱼刺身 / 日料刺身拼盘 刺身 生鱼片 三文鱼刺身 北极贝刺身 甜虾刺身 鱼生 生食海鲜 shengyupian syp cishen cs sanwenyucishen swycs yusheng ys sashimi",
    "category": "水产海鲜",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 孕期严禁任何生鱼片与刺身（芥末和酱油根本杀不死李斯特菌和异尖线虫）！",
    "safeConditionMd": "去日料店请改点**炙烤全熟三文鱼定食、盐烤鲭鱼、天妇罗、牛肉乌冬面（全熟蛋）或熟鳗鱼饭**。",
    "medicalRationaleMd": "生冷海鲜极易携带**单核细胞增生李斯特菌、副溶血性弧菌、诺如病毒及异尖线虫幼虫**。李斯特菌可通过胎盘引发绒毛膜羊膜炎、流产、死胎或新生儿败血症脑膜炎，ACOG / NHS / 中国膳食指南一致列为孕期绝对禁忌！",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "sea-raw-marinated-seafood",
    "canonicalName": "潮汕生腌虾蟹 / 生腌血蛤 / 酱油蟹",
    "aliases": [
      "生腌",
      "潮汕生腌",
      "生腌膏蟹",
      "生腌虾姑",
      "血蛤",
      "韩式酱蟹"
    ],
    "aliasesPinyin": "潮汕生腌虾蟹 / 生腌血蛤 / 酱油蟹 生腌 潮汕生腌 生腌膏蟹 生腌虾姑 血蛤 韩式酱蟹 shengyan sy chaoshanshengyan cssy xueham xuege xg jiangxie jx",
    "category": "水产海鲜",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 孕期头号饮食毒药级雷区！「高度白酒+蒜泥辣椒腌制」完全杀不死甲肝戊肝病毒与肺吸虫！",
    "safeConditionMd": "孕期与哺乳期 100% 严禁触碰任何生腌、半烫血蛤与韩式生酱蟹。",
    "medicalRationaleMd": "尤其是**戊型肝炎病毒（HEV）**与肺吸虫、创伤弧菌：普通人感染戊肝多自愈，但**孕妇感染戊型肝炎极易发展为重型暴发性肝衰竭，病死率高达 15%–25%**！生腌海鲜与未煮透贝类正是头号传播源。",
    "authorityRefs": "WHO / 中国疾控中心 / ACOG"
  },
  {
    "id": "sea-drunken-crab-shrimp",
    "canonicalName": "醉蟹 / 醉虾 / 醉泥螺 / 熟醉蟹",
    "aliases": [
      "醉蟹",
      "醉虾",
      "醉泥螺",
      "花雕熟醉蟹"
    ],
    "aliasesPinyin": "醉蟹 / 醉虾 / 醉泥螺 / 熟醉蟹 醉蟹 醉虾 醉泥螺 花雕熟醉蟹 zuixie zx zuixia zx zuiniluo znl shuzuixie szx",
    "category": "水产海鲜",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 5,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 生醉含「寄生虫+烈酒」双杀，即便是「熟醉蟹」也浸泡在高浓度花雕黄酒中，孕哺期严禁！",
    "safeConditionMd": "想吃螃蟹请选清蒸活大闸蟹蘸姜醋汁。",
    "medicalRationaleMd": "无论生醉还是熟醉，蟹肉均饱吸未挥发的乙醇（酒精），且冷浸储存易滋生李斯特菌。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "sea-raw-oyster",
    "canonicalName": "生食生蚝（刺身生蚝 / 柠檬汁冰镇生蚝）",
    "aliases": [
      "生吃生蚝",
      "法国吉拉多生蚝",
      "冰镇生蚝"
    ],
    "aliasesPinyin": "生食生蚝（刺身生蚝 / 柠檬汁冰镇生蚝） 生吃生蚝 法国吉拉多生蚝 冰镇生蚝 shengchishenghao scsh bingzhenshenghao bzsh rawoyster",
    "category": "水产海鲜",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 生蚝生吃极易感染诺如病毒、甲肝戊肝与致命创伤弧菌，孕期绝对严禁！",
    "safeConditionMd": "挤柠檬汁和塔巴斯科辣酱对病毒细菌毫无杀灭作用，必须高温炭烤或清蒸至彻底全熟。",
    "medicalRationaleMd": "滤食性双壳贝类会将海水中病原体浓缩数十倍，生食是食源性重度胃肠炎与败血症高危行为。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "sea-shark-fin",
    "canonicalName": "鲨鱼 / 鱼翅",
    "aliases": [
      "鲨鱼肉",
      "鱼翅",
      "鱼翅汤"
    ],
    "aliasesPinyin": "鲨鱼 / 鱼翅 鲨鱼肉 鱼翅 鱼翅汤 shayu sy yuchi yc shark",
    "category": "水产海鲜",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "high_avoid",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 海洋顶级掠食鱼类，富集极高浓度「甲基汞」损伤胎儿大脑神经元，孕哺期严禁！",
    "safeConditionMd": "用花胶/桃胶银耳羹或低汞真鳕鱼替代。",
    "medicalRationaleMd": "甲基汞（Methylmercury）极易穿透血脑屏障与胎盘屏障，不可逆地损害正在高速增殖迁移的胎儿大脑皮层与神经系统；FDA、NHS 与中国膳食指南均点名严禁孕妇食用鲨鱼及鱼翅。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-swordfish",
    "canonicalName": "剑鱼（Swordfish / 宽吻剑鱼）",
    "aliases": [
      "剑鱼",
      "剑旗鱼"
    ],
    "aliasesPinyin": "剑鱼（Swordfish / 宽吻剑鱼） 剑鱼 剑旗鱼 jianyu jy swordfish",
    "category": "水产海鲜",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "high_avoid",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 FDA 明令孕妇严禁食用的「最高汞风险四大掠食鱼」之一！",
    "safeConditionMd": "西餐厅或海鲜超市见到剑鱼排一律避开，改选三文鱼或银鳕鱼。",
    "medicalRationaleMd": "剑鱼寿命长、体型巨大，体内生物富集的有机甲基汞浓度是三文鱼的数十倍，对胎儿神经认知发育有明确毒性。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-tilefish",
    "canonicalName": "方头鱼（马头鱼 / Tilefish）",
    "aliases": [
      "方头鱼",
      "马头鱼",
      "甘鲷(墨西哥湾高汞种)"
    ],
    "aliasesPinyin": "方头鱼（马头鱼 / Tilefish） 方头鱼 马头鱼 甘鲷(墨西哥湾高汞种) fangtouyu fty matouyu mty tilefish",
    "category": "水产海鲜",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "high_avoid",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 属 FDA 点名高甲基汞禁食鱼种（尤其墨西哥湾方头鱼），孕哺期避开！",
    "safeConditionMd": "改吃低汞大黄鱼、小黄鱼或鲈鱼。",
    "medicalRationaleMd": "重金属甲基汞体内半衰期长达约 50–70 天，备孕、孕期与哺乳期均应规避高汞鱼类。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-bigeye-bluefin-tuna",
    "canonicalName": "大眼金枪鱼 / 蓝鳍金枪鱼（大脂 Toro）",
    "aliases": [
      "大眼金枪鱼",
      "蓝鳍金枪鱼",
      "金枪鱼大腹",
      "Toro"
    ],
    "aliasesPinyin": "大眼金枪鱼 / 蓝鳍金枪鱼（大脂 Toro） 大眼金枪鱼 蓝鳍金枪鱼 金枪鱼大腹 Toro dayanjinqiangyu dyjqy lanqijinqiangyu lqjqy toro",
    "category": "水产海鲜",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "high_avoid",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 体型庞大的顶级掠食金枪鱼高甲基汞（且常做生食刺身），孕哺期严禁！",
    "safeConditionMd": "若想吃熟金枪鱼，仅限选小型水浸鲣鱼（Skipjack）全熟罐头。",
    "medicalRationaleMd": "FDA「Choices to Avoid」明确点名大眼金枪鱼（Bigeye Tuna）甲基汞超标，叠加日料大腹生食风险，孕期双重红牌。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-marlin-king-mackerel",
    "canonicalName": "马林鱼（旗鱼）/ 国王鲭鱼（大耳马鲛）",
    "aliases": [
      "马林鱼",
      "旗鱼",
      "蓝枪鱼",
      "国王鲭"
    ],
    "aliasesPinyin": "马林鱼（旗鱼）/ 国王鲭鱼（大耳马鲛） 马林鱼 旗鱼 蓝枪鱼 国王鲭 malinyu mly qiyu qy guowangqing marlin",
    "category": "水产海鲜",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "high_avoid",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 高甲基汞大型远洋掠食鱼类，FDA 孕期禁食黑名单成员！",
    "safeConditionMd": "注意区分：小型大西洋鲭鱼/普通小鲐鱼低汞可熟吃，但巨型「国王鲭（King Mackerel）」与「马林鱼/旗鱼」严禁吃。",
    "medicalRationaleMd": "顶级海洋捕食者甲基汞蓄积超标，威胁胎儿听觉、视觉与运动协调发育。",
    "authorityRefs": "FDA/EPA Advice About Eating Fish / 中国居民膳食指南(2022)"
  },
  {
    "id": "sea-cold-smoked-salmon",
    "canonicalName": "冷熏三文鱼 / 烟熏鱼片（开袋冷食）",
    "aliases": [
      "烟熏三文鱼",
      "冷熏三文鱼",
      "烟熏鲑鱼贝果"
    ],
    "aliasesPinyin": "冷熏三文鱼 / 烟熏鱼片（开袋冷食） 烟熏三文鱼 冷熏三文鱼 烟熏鲑鱼贝果 yanxunsanwenyu yxswy lengxunsanwenyu lxswy smokedsalmon",
    "category": "水产海鲜",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 Brunch 店常见的贝果夹「冷熏三文鱼」未经高温杀菌，属李斯特菌高危食品，孕期禁冷吃！",
    "safeConditionMd": "除非将其放入披萨、意面或烤盘中彻底加热至滚烫冒气（≥75°C），否则直接冷食一律禁止！",
    "medicalRationaleMd": "冷熏（Cold-smoked，熏制温度仅 20–30°C）无法杀灭李斯特菌，NHS 与 FDA 均专门列出冷藏烟熏鱼为孕期禁冷食品。",
    "authorityRefs": "NHS / FDA Food Safety for Moms-to-Be"
  },
  {
    "id": "sea-river-snails",
    "canonicalName": "田螺 / 福寿螺",
    "aliases": [
      "田螺",
      "炒田螺",
      "螺蛳",
      "福寿螺"
    ],
    "aliasesPinyin": "田螺 / 福寿螺 田螺 炒田螺 螺蛳 福寿螺 tianluo tl fushouluo fsl chaotianluo ctl",
    "category": "水产海鲜",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 福寿螺与淡水螺极易携带「广州管圆线虫」且螺壳死角难彻底导热灭虫，孕期严禁冒险！",
    "safeConditionMd": "用干净海产花蛤或白灼虾替代夜宵炒田螺。",
    "medicalRationaleMd": "广州管圆线虫幼虫可侵入人体中枢神经系统引发嗜酸性粒细胞性脑膜炎，孕期一旦感染治疗用药极为棘手。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "sea-oilfish",
    "canonicalName": "油鱼（棘鳞蛇鲭 · 冒充银鳕鱼）",
    "aliases": [
      "油鱼",
      "假鳕鱼",
      "龙鳕鱼(部分混淆名)"
    ],
    "aliasesPinyin": "油鱼（棘鳞蛇鲭 · 冒充银鳕鱼） 油鱼 假鳕鱼 龙鳕鱼(部分混淆名) youyu yy jiaxueyu jxy oilfish",
    "category": "水产海鲜",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 0,
    "mercuryRisk": "medium",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 含人体无法消化的「蜡酯」，食用后引发尴尬漏油性腹泻与肠痉挛，孕期严禁！",
    "safeConditionMd": "买鳕鱼看单价（真银鳕鱼通常 >150元/斤，十几元一斤且皮黑粗鳞多为油鱼）及正规拉丁学名。",
    "medicalRationaleMd": "油鱼体内 40% 以上脂肪为蜡酯（Wax esters），会导致肠道滑泻甚至诱发孕妇腹痛不安。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "veg-spinach",
    "canonicalName": "菠菜（沸水焯烫去草酸）",
    "aliases": [
      "菠菜",
      "清炒菠菜",
      "蒜蓉菠菜",
      "菠菜汤"
    ],
    "aliasesPinyin": "菠菜（沸水焯烫去草酸） 菠菜 清炒菠菜 蒜蓉菠菜 菠菜汤 bocai bc suanrongbocai srbc spinach",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超高天然叶酸",
      "维生素K",
      "β-胡萝卜素",
      "镁",
      "膳食纤维"
    ],
    "oneLineVerdict": "🟢 天然「叶酸的名字来源（Folate 源自绿叶）」本尊！沸水焯烫 30 秒去草酸后安心多吃！",
    "safeConditionMd": "洗净后先在滚水中**焯烫 30–45 秒捞出**再凉拌（热拌）或快炒，即可去除 70% 以上草酸，完全不用担心影响钙铁吸收，每日绿叶菜推荐吃够 200–300g。",
    "medicalRationaleMd": "每 100g 鲜菠菜含天然叶酸高达约 **194μg**，是孕 5–12 周胚胎神经管闭合与全孕期造血、预防便秘的头牌深绿色叶菜（注：补铁主要靠牛肉鸭血，菠菜主打叶酸与维 C 维 K）。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-broccoli",
    "canonicalName": "西兰花（绿菜花）",
    "aliases": [
      "西兰花",
      "绿花菜",
      "蒜蓉西兰花",
      "白灼西兰花"
    ],
    "aliasesPinyin": "西兰花（绿菜花） 西兰花 绿花菜 蒜蓉西兰花 白灼西兰花 xilanhua xlh lvhuacai lhc broccoli",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "天然叶酸",
      "超高维生素C",
      "钙",
      "萝卜硫素",
      "膳食纤维"
    ],
    "oneLineVerdict": "🟢 十字花科营养全能王（叶酸 + 维C比橙子还高），孕全期满分蔬菜！",
    "safeConditionMd": "切小朵用流水冲净，沸水焯烫 **90 秒**或隔水蒸 **4 分钟**（避免久煮流失叶酸），淋少许橄榄油蒜末生抽即可。",
    "medicalRationaleMd": "每 100g 西兰花维生素 C 高达约 56mg（促进铁吸收），同时提供丰富天然叶酸、钙与膳食纤维，且气味清淡不挑孕吐胃。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-asparagus",
    "canonicalName": "芦笋（绿芦笋）",
    "aliases": [
      "芦笋",
      "白灼芦笋",
      "虾仁炒芦笋"
    ],
    "aliasesPinyin": "芦笋（绿芦笋） 芦笋 白灼芦笋 虾仁炒芦笋 lusun ls baizhuolusun bzls asparagus",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高含量天然叶酸",
      "天冬酰胺",
      "钾",
      "维生素K"
    ],
    "oneLineVerdict": "🟢 西方产科公认的「备孕早孕叶酸明星蔬菜」，脆嫩清香配虾仁绝佳。",
    "safeConditionMd": "削去根部老皮，焯水 1 分钟后快炒虾仁或煎熟三文鱼配菜。",
    "medicalRationaleMd": "天然叶酸密度极高且低糖高钾，有助于减轻孕期水钠潴留与疲劳。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-romaine-lettuce",
    "canonicalName": "油麦菜 / 生菜（熟吃或自洗净现吃）",
    "aliases": [
      "油麦菜",
      "生菜",
      "蚝油生菜",
      "球生菜"
    ],
    "aliasesPinyin": "油麦菜 / 生菜（熟吃或自洗净现吃） 油麦菜 生菜 蚝油生菜 球生菜 youmaicai ymc shengcai sc haoyoushengcai hysc",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "叶酸",
      "水分",
      "膳食纤维",
      "钙"
    ],
    "oneLineVerdict": "🟢 快火清炒或沸水白灼 20 秒最安心（孕期尽量少在外吃未加热生菜沙拉）。",
    "safeConditionMd": "蚝油生菜蚝油减半防高钠；彻底熟制可 100% 规避土壤弓形虫卵囊与李斯特菌。",
    "medicalRationaleMd": "深绿叶油麦菜钙与叶酸含量优于浅白球生菜，快烫熟吃爽脆又安全。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-bok-choy",
    "canonicalName": "上海青 / 小白菜 / 油菜",
    "aliases": [
      "小白菜",
      "上海青",
      "小油菜",
      "青菜",
      "鸡毛菜"
    ],
    "aliasesPinyin": "上海青 / 小白菜 / 油菜 小白菜 上海青 小油菜 青菜 鸡毛菜 xiaobaicai xbc shanghaiqing shq youcai yc qingcai qc",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高植物钙",
      "叶酸",
      "维生素C",
      "胡萝卜素"
    ],
    "oneLineVerdict": "🟢 绿叶菜中的「补钙高手」（每100g含钙约90–150mg），草酸低好吸收！",
    "safeConditionMd": "配香菇或北豆腐快炒，乳糖不耐受妈妈更要每天吃够半斤小油菜/小白菜。",
    "medicalRationaleMd": "十字花科芸薹属绿叶菜草酸含量极低，钙镁与维生素 K 协同帮助钙沉积入骨。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-choy-sum-kale",
    "canonicalName": "菜心 / 芥兰 / 羽衣甘蓝",
    "aliases": [
      "菜心",
      "广东菜心",
      "芥兰",
      "白灼菜心",
      "羽衣甘蓝"
    ],
    "aliasesPinyin": "菜心 / 芥兰 / 羽衣甘蓝 菜心 广东菜心 芥兰 白灼菜心 羽衣甘蓝 caixin cx jielan jl yuyiganlan yygl",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "钙",
      "叶酸",
      "维生素C",
      "铁"
    ],
    "oneLineVerdict": "🟢 白灼菜心与清炒芥兰清甜脆嫩，高钙高叶酸极适合孕妇。",
    "safeConditionMd": "洗净焯熟热食；羽衣甘蓝建议炒熟或打温热熟果蔬昔，避免未洗净生冷饮用。",
    "medicalRationaleMd": "高营养密度深绿蔬菜，稳血糖促排便。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-water-spinach",
    "canonicalName": "空心菜（蕹菜）",
    "aliases": [
      "空心菜",
      "通菜",
      "蕹菜",
      "蒜蓉空心菜"
    ],
    "aliasesPinyin": "空心菜（蕹菜） 空心菜 通菜 蕹菜 蒜蓉空心菜 kongxincai kxc tongcai tc wengcai wc",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高钾",
      "粗膳食纤维",
      "钙"
    ],
    "oneLineVerdict": "🟢 科学辟谣：吃空心菜绝对不会导致“抽筋”！焯水快炒通便极好。",
    "safeConditionMd": "草酸略高，建议先焯水 20 秒或搭配牛奶钙片错开餐次食用即可，完全无需忌口。",
    "medicalRationaleMd": "**辟谣“空心菜是抽筋菜”**：只要全天奶制品与维生素 D 充足，正常吃炒空心菜根本不会导致缺钙抽筋，其丰富粗纤维反而很助排便。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-crown-daisy",
    "canonicalName": "茼蒿（皇帝菜）",
    "aliases": [
      "茼蒿",
      "蒿子秆",
      "皇帝菜"
    ],
    "aliasesPinyin": "茼蒿（皇帝菜） 茼蒿 蒿子秆 皇帝菜 tonghao th haozigan hzg huangdicai hdc",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "挥发油清香开胃",
      "胡萝卜素",
      "钾",
      "叶酸"
    ],
    "oneLineVerdict": "🟢 自带天然柑橘菊科清香，开胃宽中安神，涮清汤锅或蒜炒皆宜。",
    "safeConditionMd": "流水洗净泥沙大火快炒熟透。",
    "medicalRationaleMd": "富含特殊芳香挥发油与胆碱、胡萝卜素，能温和增进孕期食欲。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-celery",
    "canonicalName": "芹菜 / 西芹",
    "aliases": [
      "芹菜",
      "西芹",
      "香芹",
      "西芹百合"
    ],
    "aliasesPinyin": "芹菜 / 西芹 芹菜 西芹 香芹 西芹百合 qincai qc xiqin xq xiangqin xq",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "不溶性膳食纤维",
      "钾",
      "芹菜素"
    ],
    "oneLineVerdict": "🟢 清爽脆嫩高钾低糖，西芹炒虾仁或百合腰果非常健康。",
    "safeConditionMd": "筋老可刮去粗丝切斜片快炒，便于孕期消化。",
    "medicalRationaleMd": "辅助平稳孕期血压、增加粪便体积防便秘。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-tomato",
    "canonicalName": "番茄（西红柿）",
    "aliases": [
      "西红柿",
      "番茄",
      "番茄炒蛋",
      "番茄汤"
    ],
    "aliasesPinyin": "番茄（西红柿） 西红柿 番茄 番茄炒蛋 番茄汤 fanqie fq xihongshi xhs tomato",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "番茄红素",
      "维生素C",
      "有机柠檬酸/苹果酸",
      "钾"
    ],
    "oneLineVerdict": "🟢 孕早期开胃止吐与控糖加餐双料王牌，生吃（洗净去皮）熟炒皆可！",
    "safeConditionMd": "生吃用开水烫掉外皮绝对卫生又低卡；熟炒番茄炒全熟蛋（少放白糖！）释放更多脂溶性番茄红素。",
    "medicalRationaleMd": "天然苹果酸与柠檬酸温和刺激消化液分泌、缓解早孕口苦恶心，且 GI 仅 15，半夜饿了吃一个大番茄完全零升糖压力。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-cucumber",
    "canonicalName": "黄瓜（青瓜）",
    "aliases": [
      "黄瓜",
      "青瓜",
      "水果黄瓜"
    ],
    "aliasesPinyin": "黄瓜（青瓜） 黄瓜 青瓜 水果黄瓜 huanggua hg qinggua qg cucumber",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "96%水分",
      "钾",
      "丙醇二酸"
    ],
    "oneLineVerdict": "🟢 孕中晚期与 GDM 糖妈妈两餐间最佳解馋“零升糖”脆爽加餐！",
    "safeConditionMd": "**生吃务必用洁净削皮刀削去外皮**（彻底杜绝表皮土壤农残与李斯特菌）且现削现吃；脾胃受凉腹泻时改吃木耳鸡蛋炒黄瓜片。",
    "medicalRationaleMd": "含糖量仅约 2%，脆爽清香解腻，完美替代薯片饼干。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-pumpkin",
    "canonicalName": "南瓜 / 贝贝南瓜",
    "aliases": [
      "南瓜",
      "贝贝南瓜",
      "板栗南瓜",
      "老南瓜"
    ],
    "aliasesPinyin": "南瓜 / 贝贝南瓜 南瓜 贝贝南瓜 板栗南瓜 老南瓜 nangua ng beibeinangua bbng",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "medium",
    "giValue": 65,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高β-胡萝卜素",
      "果胶",
      "钴与钾"
    ],
    "oneLineVerdict": "🟢 温润甜糯养胃（注意：粉糯贝贝南瓜淀粉高，吃一块要相应减米饭）！",
    "safeConditionMd": "水嫩老南瓜热量低当菜吃；粉糯贝贝南瓜碳水接近红薯，控糖妈妈每次吃 **80–100g** 替代半碗主食。",
    "medicalRationaleMd": "富含 β-胡萝卜素在体内按需安全转化为维生素 A（绝无动物肝脏维 A 中毒风险！）。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-winter-melon",
    "canonicalName": "冬瓜",
    "aliases": [
      "冬瓜",
      "冬瓜排骨汤",
      "海米冬瓜"
    ],
    "aliasesPinyin": "冬瓜 冬瓜 冬瓜排骨汤 海米冬瓜 donggua dg dongguatang dgt",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高钾极低钠",
      "充足水分",
      "膳食纤维"
    ],
    "oneLineVerdict": "🟢 孕中晚期下肢浮肿与控重妈妈的利水消肿功臣（绝无滑胎隐患）！",
    "safeConditionMd": "少盐清炖虾仁冬瓜汤或排骨冬瓜汤，清淡爽口。",
    "medicalRationaleMd": "高钾低钠特性帮助排出多余组织间隙钠水，热量极低。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-loofah-zucchini",
    "canonicalName": "丝瓜 / 西葫芦（嫩甜不发苦款）",
    "aliases": [
      "丝瓜",
      "西葫芦",
      "丝瓜汤",
      "西葫芦炒蛋"
    ],
    "aliasesPinyin": "丝瓜 / 西葫芦（嫩甜不发苦款） 丝瓜 西葫芦 丝瓜汤 西葫芦炒蛋 sigua sg xihulu xhl",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "B族维生素",
      "水溶性纤维",
      "钾"
    ],
    "oneLineVerdict": "🟢 清甜滑嫩超适合孕吐期做蛤蜊虾仁丝瓜汤！（**重要安全铁律：若尝出一丝发苦立即整盘吐掉丢弃！**）",
    "safeConditionMd": "新鲜清甜的丝瓜/西葫芦完全安心；**一旦葫芦科瓜菜（丝瓜、西葫芦、瓠子）带苦味，说明产生了剧毒「葫芦素」，100°C 煮熟也有毒，绝对不能吃**！",
    "medicalRationaleMd": "正常丝瓜柔和养胃促乳汁通畅；明确标注“苦丝瓜/苦瓠子葫芦素中毒”常识可守护全家餐桌安全。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "veg-carrot-radish",
    "canonicalName": "胡萝卜 / 白萝卜（熟制）",
    "aliases": [
      "胡萝卜",
      "红萝卜",
      "白萝卜",
      "萝卜牛腩汤"
    ],
    "aliasesPinyin": "胡萝卜 / 白萝卜（熟制） 胡萝卜 红萝卜 白萝卜 萝卜牛腩汤 huluobo hlb bailuobo blb luobo lb",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 25,
    "mercuryRisk": "low",
    "keyNutrients": [
      "β-胡萝卜素",
      "芥子油顺气",
      "维生素C"
    ],
    "oneLineVerdict": "🟢 胡萝卜护眼补维 A 前体，白萝卜炖汤顺气消食缓解孕期腹胀！",
    "safeConditionMd": "胡萝卜与肉类或少许油同炒炖吸收率最高；正在吃中药的妈妈按医嘱询问是否错开白萝卜即可。",
    "medicalRationaleMd": "植物源 β-胡萝卜素安全无过量致畸之忧，白萝卜淀粉酶助消化防胀气。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-lotus-root",
    "canonicalName": "莲藕（熟食）",
    "aliases": [
      "莲藕",
      "莲藕排骨汤",
      "清炒藕片"
    ],
    "aliasesPinyin": "莲藕（熟食） 莲藕 莲藕排骨汤 清炒藕片 lianou lo oupian op",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 38,
    "mercuryRisk": "low",
    "keyNutrients": [
      "维生素C",
      "钾",
      "多酚",
      "复合碳水"
    ],
    "oneLineVerdict": "🟢 清炒脆藕或粉藕煲汤皆宜（必须彻底做熟防姜片虫，淀粉较高算半个主食）。",
    "safeConditionMd": "严禁生吃水生鲜藕片（水生植物表面易附着布氏姜片吸虫囊蚴），去皮洗净彻底炒煮熟透即安全。",
    "medicalRationaleMd": "粉藕 GI 值仅约 38，替代部分精白米饭饱腹又稳糖。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "veg-bell-pepper",
    "canonicalName": "甜彩椒 / 青椒",
    "aliases": [
      "彩椒",
      "甜椒",
      "灯笼椒",
      "青椒"
    ],
    "aliasesPinyin": "甜彩椒 / 青椒 彩椒 甜椒 灯笼椒 青椒 caijiao cj tianjiao tj qingjiao qj",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "蔬菜界维生素C冠军(每100g>100mg)",
      "β-胡萝卜素",
      "叶酸"
    ],
    "oneLineVerdict": "🟢 不辣微甜的红黄彩椒维 C 含量是柠檬的 3–4 倍，配牛肉炒促铁吸收绝配！",
    "safeConditionMd": "大火急炒 1–2 分钟断生锁住维生素 C。",
    "medicalRationaleMd": "高浓度天然维生素 C 将三价铁还原为易吸收二价铁，并助力胶原蛋白合成。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-eggplant",
    "canonicalName": "茄子（清蒸手撕茄 / 少油焖茄）",
    "aliases": [
      "茄子",
      "蒸茄子",
      "紫茄"
    ],
    "aliasesPinyin": "茄子（清蒸手撕茄 / 少油焖茄） 茄子 蒸茄子 紫茄 qiezi qz zhengqiezi zqz",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "花青素(紫皮)",
      "维生素P(芦丁)",
      "钾"
    ],
    "oneLineVerdict": "🟢 连紫皮上锅清蒸手撕拌蒜泥少许生抽极健康（避开餐馆过油红烧茄子吸油海绵）！",
    "safeConditionMd": "隔水蒸 10 分钟软烂撕条，少油清爽不反酸。",
    "medicalRationaleMd": "茄子紫皮富含芦丁有助于维护毛细血管弹性，蒸吃避免了高油热量陷阱。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-okra",
    "canonicalName": "秋葵（白灼秋葵）",
    "aliases": [
      "秋葵",
      "黄秋葵",
      "白灼秋葵"
    ],
    "aliasesPinyin": "秋葵（白灼秋葵） 秋葵 黄秋葵 白灼秋葵 qiukui qk baizhuoqiukui bzqK",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高天然叶酸",
      "果胶黏液纤维",
      "钙",
      "镁"
    ],
    "oneLineVerdict": "🟢 被称为“绿色叶酸胶囊”，黏液果胶滑润肠道缓解孕期便秘极好！",
    "safeConditionMd": "整根沸水焯烫 2 分钟后再切段（锁住叶酸与果胶），淋少许减盐生抽。",
    "medicalRationaleMd": "天然叶酸与可溶性膳食纤维含量名列前茅，平缓餐后血糖效果显著。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-edamame-peas",
    "canonicalName": "毛豆 / 豌豆 / 荷兰豆（彻底煮熟）",
    "aliases": [
      "毛豆",
      "水煮毛豆",
      "青豆",
      "豌豆",
      "荷兰豆"
    ],
    "aliasesPinyin": "毛豆 / 豌豆 / 荷兰豆（彻底煮熟） 毛豆 水煮毛豆 青豆 豌豆 荷兰豆 maodou md wandou wd helandou hld",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 30,
    "mercuryRisk": "low",
    "keyNutrients": [
      "天然叶酸",
      "优质大豆蛋白",
      "钙",
      "铁",
      "B族维生素"
    ],
    "oneLineVerdict": "🟢 盐水煮毛豆是超棒的孕期高叶酸、高蛋白健康小零嘴（必须 100% 煮熟）！",
    "safeConditionMd": "少盐清水加一片香叶煮满 12–15 分钟熟透，避开重辣糟卤毛豆（含酒）。",
    "medicalRationaleMd": "鲜毛豆兼具蔬菜的叶酸维 C 与大豆的完全蛋白，低 GI 稳血糖。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-tofu-soy-curd",
    "canonicalName": "北豆腐 / 南豆腐 / 腐竹 / 豆干（非卤辣条）",
    "aliases": [
      "豆腐",
      "北豆腐",
      "老豆腐",
      "嫩豆腐",
      "内酯豆腐",
      "千张",
      "豆皮",
      "腐竹"
    ],
    "aliasesPinyin": "北豆腐 / 南豆腐 / 腐竹 / 豆干（非卤辣条） 豆腐 北豆腐 老豆腐 嫩豆腐 内酯豆腐 千张 豆皮 腐竹 doufu df beidoufu bdf laodoufu ldf fuzhu fz doupi dp tofu",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "高吸收钙(卤水/石膏豆腐)",
      "优质大豆蛋白",
      "大豆异黄酮(双向温和)"
    ],
    "oneLineVerdict": "🟢 乳糖不耐妈妈的补钙救星（每100g北豆腐含钙约105–138mg）！辟谣：大豆异黄酮绝不影响男宝女宝激素！",
    "safeConditionMd": "补钙首选石膏/卤水点制的**北豆腐、南豆腐、豆腐丝/千张**（葡萄糖酸内酯嫩豆腐口感滑适合孕吐但钙含量较低），每天 **100–150g** 彻底加热食用。",
    "medicalRationaleMd": "**权威辟谣**：天然豆制品中的大豆异黄酮活性仅为人体雌激素千分之一且呈温和双向调节，膳食指南明确建议孕妇每日摄入大豆制品补钙补蛋白！",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-mushrooms-cooked",
    "canonicalName": "香菇 / 平菇 / 金针菇 / 白玉菇 / 口蘑（全熟）",
    "aliases": [
      "香菇",
      "蘑菇",
      "金针菇",
      "平菇",
      "白玉菇",
      "杏鲍菇",
      "口蘑",
      "松茸"
    ],
    "aliasesPinyin": "香菇 / 平菇 / 金针菇 / 白玉菇 / 口蘑（全熟） 香菇 蘑菇 金针菇 平菇 白玉菇 杏鲍菇 口蘑 松茸 xianggu xg mogu mg jinzhengu jzg pinggu pg koumo km",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "菌菇多糖",
      "麦角硫因",
      "维生素D2(日晒香菇)",
      "膳食纤维"
    ],
    "oneLineVerdict": "🟢 人工栽培食用菌鲜美提味（天然味精替代品），彻底煮熟细嚼慢咽安心吃！",
    "safeConditionMd": "仅购买商超正规栽培菌菇（**严禁采食任何路边或云南不明野生杂菌**），金针菇切小段防噎难消化。",
    "medicalRationaleMd": "菌菇富含鸟苷酸鲜味物质与膳食纤维，少盐也能做出鲜美孕期靓汤。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-black-fungus-fresh-soaked",
    "canonicalName": "黑木耳 / 银耳（冷水短泡≤2小时 · 当餐现吃）",
    "aliases": [
      "黑木耳",
      "木耳",
      "银耳",
      "白木耳",
      "雪耳"
    ],
    "aliasesPinyin": "黑木耳 / 银耳（冷水短泡≤2小时 · 当餐现吃） 黑木耳 木耳 银耳 白木耳 雪耳 heimuer hme muer me yiner ye xueer xe",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "木耳多糖可溶性纤维",
      "植物铁",
      "润肠通便"
    ],
    "oneLineVerdict": "🟢 现泡现煮完全安全润燥通便！**安全红线：冷水泡发 ≤1–2 小时（或冰箱冷藏泡发），绝不吃泡发隔夜木耳！**",
    "safeConditionMd": "吃多少泡多少，开水焯透炒菜或现炖银耳羹当天喝完；**严禁室温隔夜久泡（见红灯词条米酵菌酸警示）**。",
    "medicalRationaleMd": "木耳银耳胶质清肠道防孕期便秘；辟谣“木耳活血滑胎”——正常当配菜吃几朵熟木耳完全无流产风险，真正致命风险只有久泡变质米酵菌酸。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "veg-shepherd-purse-amaranth",
    "canonicalName": "荠菜 / 紫背天葵 / 紫甘蓝（熟吃）",
    "aliases": [
      "荠菜",
      "荠菜馄饨",
      "紫甘蓝"
    ],
    "aliasesPinyin": "荠菜 / 紫背天葵 / 紫甘蓝（熟吃） 荠菜 荠菜馄饨 紫甘蓝 jicai jc ziganlan zgl",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "超高植物钙(荠菜294mg/100g)",
      "叶酸",
      "花青素"
    ],
    "oneLineVerdict": "🟢 人工种植荠菜钙含量比牛奶还高！焯水包猪肉虾仁馄饨鲜香安全。",
    "safeConditionMd": "购买超市净菜人工荠菜（勿去绿化带挖喷洒除草剂的野荠菜！），沸水焯烫剁馅彻底煮熟；紫甘蓝亦建议熟炒防生吃李斯特菌。",
    "medicalRationaleMd": "**辟谣“荠菜催产”**：少量早期动物实验用的是高倍浓缩醇提物静脉注射，日常吃十几个荠菜馄饨远无药理宫缩效应且高钙高叶酸。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-taro-konjac-bamboo",
    "canonicalName": "春笋 / 冬笋 / 茭白（焯水去草酸适量）",
    "aliases": [
      "竹笋",
      "春笋",
      "冬笋",
      "茭白"
    ],
    "aliasesPinyin": "春笋 / 冬笋 / 茭白（焯水去草酸适量） 竹笋 春笋 冬笋 茭白 zhusun zs chunsun cs dongsun ds jiaobai jb",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "粗纤维",
      "钾"
    ],
    "oneLineVerdict": "🟢 沸水焯煮 5 分钟去除涩口草酸后炒肉片很爽口，胃痛反酸期少吃粗硬笋丝。",
    "safeConditionMd": "每次 50–80g 细嚼慢咽；无胃溃疡者安心享用。",
    "medicalRationaleMd": "高纤维蔬菜，焯水后口感脆嫩无负担。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-kelp-sprouts-cooked",
    "canonicalName": "熟豆芽（绿豆芽 / 黄豆芽 · 100%彻底炒熟）",
    "aliases": [
      "绿豆芽",
      "黄豆芽",
      "炒豆芽"
    ],
    "aliasesPinyin": "熟豆芽（绿豆芽 / 黄豆芽 · 100%彻底炒熟） 绿豆芽 黄豆芽 炒豆芽 lvdouya ldy huangdouya hdy chaodouya cdy",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "维生素C",
      "膳食纤维",
      "天冬氨酸"
    ],
    "oneLineVerdict": "🟢 **彻底大火炒熟或沸水煮透**的豆芽清爽补维 C；但严禁吃夹在三明治/越南粉里的生豆芽！",
    "safeConditionMd": "选购无刺鼻漂白味正规盒装豆芽，下锅充分翻炒至完全变软熟透。",
    "medicalRationaleMd": "发芽过程使大豆绿豆原本几乎为 0 的维生素 C 激增，只要杜绝生食半生食（防沙门氏菌）即为平价好菜。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "veg-seaweed-wakame-soup",
    "canonicalName": "儿菜 / 娃娃菜 / 大白菜",
    "aliases": [
      "娃娃菜",
      "大白菜",
      "上汤娃娃菜",
      "白菜豆腐"
    ],
    "aliasesPinyin": "儿菜 / 娃娃菜 / 大白菜 娃娃菜 大白菜 上汤娃娃菜 白菜豆腐 wawacai wwc dabaicai dbc baicai bc",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "水分",
      "维生素C",
      "钾",
      "温和纤维"
    ],
    "oneLineVerdict": "🟢 甘甜软嫩零刺激，上汤虾仁娃娃菜或白菜炖北豆腐孕全期温和养胃。",
    "safeConditionMd": "叶帮洗净炖软，非常适合孕早期反胃与孕晚期控重。",
    "medicalRationaleMd": "性味极其平和，富含水分与维生素 C。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-yam-greens-pea-tips",
    "canonicalName": "豌豆尖 / 番薯叶 / 南瓜藤尖",
    "aliases": [
      "豌豆尖",
      "豌豆苗",
      "红薯叶",
      "番薯叶"
    ],
    "aliasesPinyin": "豌豆尖 / 番薯叶 / 南瓜藤尖 豌豆尖 豌豆苗 红薯叶 番薯叶 wandoujian wdj wandoumiao wdm hongshuye hsy fanshuye fsy",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "green",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "叶酸",
      "胡萝卜素",
      "钙",
      "叶绿素"
    ],
    "oneLineVerdict": "🟢 鲜嫩时令绿叶尖，烫清汤面 1 分钟即熟，叶酸与胡萝卜素极高！",
    "safeConditionMd": "流水洗净入沸汤烫熟食用。",
    "medicalRationaleMd": "红薯叶与豌豆尖是营养学界公认的高叶酸、高抗氧化绿叶佳品。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-bitter-melon",
    "canonicalName": "苦瓜（凉瓜 · 焯水少量家常吃）",
    "aliases": [
      "苦瓜",
      "凉瓜",
      "苦瓜炒蛋"
    ],
    "aliasesPinyin": "苦瓜（凉瓜 · 焯水少量家常吃） 苦瓜 凉瓜 苦瓜炒蛋 kugua kg lianggua lg kuguachaodan kgcd",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "维生素C",
      "钾"
    ],
    "oneLineVerdict": "🟡 切片盐腌焯水后炒全熟蛋**少量吃几口解暑无妨**，但不宜天天大量喝生苦瓜汁（含微量奎宁且伤脾胃）！",
    "safeConditionMd": "去尽白色苦瓤，沸水焯烫去除大部分苦味素后炒熟，每次 **≤50–80g**；脾胃虚寒腹泻者不吃。",
    "medicalRationaleMd": "苦瓜含极微量奎宁（远低于药用致宫缩剂量，家常炒半盘不会流产），但过量生榨苦瓜汁强烈刺激胃肠黏膜引起腹痛腹泻，控量熟吃最稳妥。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-chives",
    "canonicalName": "韭菜（韭菜炒蛋 / 韭菜盒子）",
    "aliases": [
      "韭菜",
      "韭菜炒鸡蛋",
      "韭菜饺子"
    ],
    "aliasesPinyin": "韭菜（韭菜炒蛋 / 韭菜盒子） 韭菜 韭菜炒鸡蛋 韭菜饺子 jiucai jc jiucaichaodan jccd",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "粗纤维",
      "硫化物",
      "胡萝卜素"
    ],
    "oneLineVerdict": "🟡 孕期少量吃熟韭菜饺子完全安全（主要注意易引发胃反酸烧心！）；哺乳期吃少量也并非绝对回奶。",
    "safeConditionMd": "农药易残留于根部需仔细浸泡冲洗，彻底做熟；孕吐与孕晚期烧心反酸严重时建议少吃。",
    "medicalRationaleMd": "韭菜含挥发性硫化物与粗硬纤维，会降低食管下括约肌张力加重孕期烧心泛酸；至于民间传言“一口韭菜回奶”并无高等级临床证据，观察个体反应即可。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-purslane-amaranth",
    "canonicalName": "马齿苋（野菜）",
    "aliases": [
      "马齿苋",
      "马齿菜",
      "蚂蚱菜"
    ],
    "aliasesPinyin": "马齿苋（野菜） 马齿苋 马齿菜 蚂蚱菜 machixian mcx machicai mcc",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "green",
    "lactationLevel": "green",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "Omega-3植物脂肪酸",
      "钾"
    ],
    "oneLineVerdict": "🟡 药典与传统经验提示大量马齿苋汁对子宫平滑肌有兴奋作用，孕期（尤孕早期与有先兆流产史者）建议避开不吃！",
    "safeConditionMd": "普通绿叶菜选择极多（菠菜、油麦菜、西兰花），孕期没必要专门挖食马齿苋。",
    "medicalRationaleMd": "动物实验表明马齿苋提取物可增强子宫收缩频率，遵循审慎安全原则列为孕期慎食/忌大量食用。",
    "authorityRefs": "中华医学会围产保健参考 / 中药学"
  },
  {
    "id": "veg-pickled-sauerkraut",
    "canonicalName": "酸菜 / 泡菜 / 榨菜 / 梅干菜",
    "aliases": [
      "酸菜",
      "老坛酸菜",
      "韩式泡菜",
      "涪陵榨菜",
      "橄榄菜",
      "雪里蕻"
    ],
    "aliasesPinyin": "酸菜 / 泡菜 / 榨菜 / 梅干菜 酸菜 老坛酸菜 韩式泡菜 涪陵榨菜 橄榄菜 雪里蕻 suancai sc paocai pc zhacai zc ganlancai glc",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [
      "开胃乳酸",
      "超高钠与亚硝酸盐预警"
    ],
    "oneLineVerdict": "🟡 孕早期没胃口配白粥夹**一小筷子正规袋装榨菜/腌透满30天的泡菜**完全可以，忌吃腌制 3–15 天“暴腌菜”！",
    "safeConditionMd": "每次不超过 **10–15g** 调味即可，当天菜里相应少放盐；**严禁吃自家刚腌几天半生不熟的暴腌咸菜（亚硝酸盐峰值期！）**，韩式冷藏生泡菜建议炒熟做泡菜豆腐汤再吃。",
    "medicalRationaleMd": "蔬菜腌制第 3–14 天亚硝酸盐达最高峰，20–30 天后被乳酸菌降解至安全低水平；正规大厂巴氏灭菌小包装榨菜偶吃一口开胃无害，仅需控钠防浮肿。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-konjac-snack",
    "canonicalName": "魔芋丝 / 魔芋爽辣味零食",
    "aliases": [
      "魔芋",
      "魔芋结",
      "魔芋丝",
      "魔芋爽"
    ],
    "aliasesPinyin": "魔芋丝 / 魔芋爽辣味零食 魔芋 魔芋结 魔芋丝 魔芋爽 moyu my moyusi mys moyushuang mys",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "yellow",
    "postpartumLevel": "yellow",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 10,
    "mercuryRisk": "low",
    "keyNutrients": [
      "葡甘露聚糖零卡纤维"
    ],
    "oneLineVerdict": "🟡 火锅清水魔芋结热量近乎 0 适合控糖饱腹（但几乎不含蛋白维生素）；重油重盐「魔芋爽辣条」少吃！",
    "safeConditionMd": "清水魔芋丝用流水冲洗碱水味后入番茄锅煮透每次 50–80g，不能用来替代正餐营养；辣味魔芋爽小包钠含量极高偶尝 1 小袋即可。",
    "medicalRationaleMd": "魔芋精粉膨胀系数大，适量通便控糖，过量空腹吃易胀气。",
    "authorityRefs": "中国居民膳食指南(2022)孕期版 / ACOG / NHS"
  },
  {
    "id": "veg-raw-sprouts-salad",
    "canonicalName": "生豆芽 / 生苜蓿芽 / 沙拉吧预拌冷生菜",
    "aliases": [
      "生豆芽",
      "苜蓿芽",
      "生蔬菜沙拉",
      "轻食冷沙拉"
    ],
    "aliasesPinyin": "生豆芽 / 生苜蓿芽 / 沙拉吧预拌冷生菜 生豆芽 苜蓿芽 生蔬菜沙拉 轻食冷沙拉 shengdouya sdy muxuya mxy shala sl salad",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "yellow",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 种子发芽温暖潮湿环境极易内部滋生沙门氏菌与大肠杆菌，餐厅冷柜预拌沙拉易染李斯特菌，孕期严禁生吃！",
    "safeConditionMd": "点外卖轻食请选**「全熟温热能量碗（烤南瓜+焯西兰花+全熟煎鸡胸/牛排+杂粮饭）」**，生芽苗菜一律要求加热煮熟！",
    "medicalRationaleMd": "FDA 与 NHS 均明确警告：生的苜蓿芽、绿豆芽、萝卜苗内部缝隙中的沙门氏菌、李斯特菌与 O157 大肠杆菌靠清水冲洗根本洗不掉，孕妇必须 100% 彻底加热熟吃。",
    "authorityRefs": "FDA / NHS Foods to Avoid in Pregnancy"
  },
  {
    "id": "veg-undercooked-green-beans",
    "canonicalName": "未炒熟四季豆 / 扁豆 / 刀豆",
    "aliases": [
      "半生四季豆",
      "扁豆",
      "芸豆角",
      "干煸四季豆(夹生)"
    ],
    "aliasesPinyin": "未炒熟四季豆 / 扁豆 / 刀豆 半生四季豆 扁豆 芸豆角 干煸四季豆(夹生) sijidou sjd biandou bd daodou dd",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 20,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 未彻底焖煮熟透的四季豆含皂苷与植物血凝素，引发剧烈呕吐腹痛食物中毒！",
    "safeConditionMd": "在家做四季豆必须**先沸水焯煮或加盖加水焖炖 10 分钟以上**，直至豆角彻底失去生绿色、无豆腥味方可食用；少点快餐大锅急炒干煸四季豆。",
    "medicalRationaleMd": "四季豆中毒是国内最常见的植物性急性食源中毒之一，剧烈呕吐脱水与腹痛宫缩对孕妇风险极大。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "veg-fresh-daylily",
    "canonicalName": "鲜黄花菜（未去蕊焯泡款）",
    "aliases": [
      "鲜黄花菜",
      "生金针菜"
    ],
    "aliasesPinyin": "鲜黄花菜（未去蕊焯泡款） 鲜黄花菜 生金针菜 xianhuanghuacai xhhc jinzhencai jzc",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": "low",
    "giValue": 15,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 新鲜黄花菜花蕊富含「秋水仙碱」，进入体内氧化成剧毒二秋水仙碱！请直接改买安全的「干黄花菜」！",
    "safeConditionMd": "想煲汤吃黄花菜请选经过蒸制晒干工艺脱毒的**干黄花菜（金针菜）**，泡发洗净煮熟即安全。",
    "medicalRationaleMd": "成人误食 50–100g 未经去蕊充分水焯浸泡的鲜黄花菜即可引发咽干、血尿、剧烈呕吐腹泻中毒，且秋水仙碱抑制细胞有丝分裂具明确胚胎致畸毒性！",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  },
  {
    "id": "veg-overnight-soaked-fungus",
    "canonicalName": "隔夜久泡黑木耳 / 银耳（室温泡发 >4小时）",
    "aliases": [
      "隔夜木耳",
      "久泡木耳",
      "发黏银耳"
    ],
    "aliasesPinyin": "隔夜久泡黑木耳 / 银耳（室温泡发 >4小时） 隔夜木耳 久泡木耳 发黏银耳 geiyemuer gyme jiupaomuer jpme",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 致命红线！室温久泡或隔夜泡发的木耳银耳可产生剧毒「米酵菌酸」，无特效解毒药且煮沸不灭活！",
    "safeConditionMd": "干木耳银耳用冷水现吃现泡 **1–2 小时**（夏天放冰箱冷藏室泡发），泡好立刻下锅当天吃完；一旦忘记在厨房泡了一夜，哪怕闻着没味也**整碗立刻扔掉**！",
    "medicalRationaleMd": "唐山椰毒假单胞菌产生的米酵菌酸耐 120°C 高温，直接破坏肝肾脑线粒体功能，是家庭厨房头号致命隐患。",
    "authorityRefs": "国家卫健委 / 市场监管总局食品安全警示"
  },
  {
    "id": "veg-wild-mushrooms",
    "canonicalName": "野生杂菌 / 见手青（牛肝菌未熟透）",
    "aliases": [
      "野生蘑菇",
      "野蘑菇",
      "见手青",
      "毒蘑菇"
    ],
    "aliasesPinyin": "野生杂菌 / 见手青（牛肝菌未熟透） 野生蘑菇 野蘑菇 见手青 毒蘑菇 yeshengmogu ysmg jianshouqing jsq",
    "category": "蔬菜菌菇",
    "pregnancyLevel": "red",
    "postpartumLevel": "red",
    "lactationLevel": "red",
    "giLevel": null,
    "giValue": null,
    "mercuryRisk": "low",
    "keyNutrients": [],
    "oneLineVerdict": "🔴 孕期严禁吃任何采摘野生菌及加工极易失误的见手青（致幻神经毒素与急性肝肾溶血风险）！",
    "safeConditionMd": "吃菌汤火锅请选人工栽培香菇、白玉菇、竹荪、羊肚菌（正规干品彻底炖煮 20 分钟以上）。",
    "medicalRationaleMd": "野生菌中毒无特效解药，哪怕轻微神经精神型毒素（如小美牛肝菌见手青炒制受热不均）也会危及母胎安全。",
    "authorityRefs": "WHO / FDA Food Safety for Moms-to-Be / 中国疾控中心"
  }
];
