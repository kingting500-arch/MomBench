#!/usr/bin/env python3
"""Pre-render 40 weeks of warm Chinese bedtime audio stories for MomBench.

Calls Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts:generateContent`) with voice
`Aoede`, encodes each week into compact 48kbps mono 24kHz MP3 (`week-01.mp3`..
`week-40.mp3`), and emits `apps/lan-server/audio/weeks/manifest.json`.

Security: NEVER prints, logs, or commits the API key.
Idempotency: Skips already-rendered valid MP3s unless `--force` is passed.
"""

from __future__ import annotations

import argparse
import base64
import concurrent.futures
import http.client
import io
import json
import os
import pathlib
import random
import re
import shutil
import ssl
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
import wave
from dataclasses import dataclass
from typing import Any

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
DEFAULT_KEY_FILE = REPO_ROOT / "data" / "private" / "aistudio-tts-temp.json"
DEFAULT_OUT_DIR = REPO_ROOT / "apps" / "lan-server" / "audio" / "weeks"
GESTATION_GUIDE_TS = REPO_ROOT / "packages" / "medical-knowledge" / "src" / "gestationGuide.ts"

TTS_ENDPOINT = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    "gemini-3.8-flash-tts:generateContent"
)
VOICE_NAME = "Aoede"

STYLE_INSTRUCTION = (
    "Speak in a soft, warm, gentle, smiling Mandarin Chinese female midwife voice, "
    "at a calm, unhurried, natural bedtime-storyteller pace with clear pronunciation "
    "and comfortable breathing pauses between sentences. "
    "Read ONLY the following Chinese text verbatim:"
)

MIN_MP3_BYTES = 40_000
MIN_DURATION_SEC = 20.0
MAX_DURATION_SEC = 65.0


@dataclass(frozen=True)
class WeekStory:
    week: int
    title: str
    script: str


# 40 handcrafted spoken-Chinese bedtime scripts grounded in gestationGuide.ts
# Each script: ~155-195 Chinese chars (~32-48s spoken), zero Markdown/emoji/awkward symbols.
WEEK_STORIES: list[WeekStory] = [
    WeekStory(
        week=1,
        title="第1周 · 奇妙起点",
        script=(
            "准妈妈晚上好，今晚轻轻闭上眼睛，深吸一口气，让身体慢慢放松下来。"
            "孕第一周，是生命最奇妙的起点。医学上从末次月经的第一天算起，"
            "此刻你的卵巢里，一颗优势卵泡正像春天的花苞一样温柔发育成熟，静静等待与另一半相遇的神奇时刻。"
            "不用纠结为什么现在就算孕第一周，这是全世界统一的贴心算法。"
            "从今天起，每天按时吃一粒叶酸，和准爸爸一起早睡规律作息就好。"
            "晚安，愿温柔的好梦陪伴你开启这段幸福旅程。"
        ),
    ),
    WeekStory(
        week=2,
        title="第2周 · 晶莹露珠",
        script=(
            "准妈妈晚上好，辛苦了一天，现在把思绪轻轻放空吧。"
            "孕第二周的希望，就像清晨叶片上一颗晶莹剔透的小露珠，大约零点一二毫米，是肉眼刚好能看见的一点微光。"
            "这周前后，成熟的卵子即将温柔启程，去赴一场跨越时空的生命之约，让属于你们的生命密码悄然合体。"
            "排卵的日子会随心情和睡眠自然浮动几天，千万别把它当成紧张的打卡任务，顺其自然就是最好的迎接。"
            "晚安，放轻松，今夜安心睡个好觉。"
        ),
    ),
    WeekStory(
        week=3,
        title="第3周 · 微米桑椹胚",
        script=(
            "准妈妈晚上好，拉好柔软的被子，听一听本周悄悄发生的奇迹。"
            "孕第三周，小生命已经化作一颗大约零点二毫米的微米桑椹胚，"
            "正沿着输卵管一路欢快地分裂成长，变成精致的小囊胚，寻找子宫里最温暖松软的角落准备安家。"
            "如果你这周不知情时喝过一口咖啡或走了很多路，完全不必自责恐慌，早期能稳稳留下的胚胎都拥有强大的自我修复力。"
            "从现在起吃全熟洁净的食物就好。晚安，小种子正在悄悄向你靠近，好梦。"
        ),
    ),
    WeekStory(
        week=4,
        title="第4周 · 小罂粟籽",
        script=(
            "准妈妈晚上好，先轻轻抱一抱自己，恭喜你开启准妈妈的奇妙旅程。"
            "孕第四周的宝宝，已经稳稳扎根在松软的子宫内膜里，大小只有大约一毫米，像一颗精致可爱的小罂粟籽。"
            "别看他这么迷你，外层的细胞已经在努力编织未来的胎盘与羊膜囊，为你源源不断送来好孕信号。"
            "这周早孕试纸出现浅浅的粉印非常正常，此时超声还看不见孕囊，不用急着跑医院，每天按时吃叶酸、把生活节奏放慢半拍就好。"
            "晚安，祝你和小罂粟籽今夜好梦。"
        ),
    ),
    WeekStory(
        week=5,
        title="第5周 · 小芝麻",
        script=(
            "准妈妈晚上好，把灯调暗，闭上眼睛静静感受腹中的小奇迹。"
            "孕第五周的宝宝大约两毫米长，就像一颗温润饱满的小芝麻。"
            "虽然小小一颗，这周却是生命蓝图最动人的时刻，未来会变成大脑和脊髓的神经管正在悄悄闭合，"
            "小小的原始心管也已隆起，正蓄足力气准备人生的第一次跳动。"
            "这周超声还没见到胎心完全正常，别去看焦虑网帖比拼数值，每天按时吃叶酸、床头备好苏打饼干、早点睡觉就是最好的安胎。"
            "晚安，小芝麻也在安静长大，好梦。"
        ),
    ),
    WeekStory(
        week=6,
        title="第6周 · 红石榴籽",
        script=(
            "准妈妈晚上好，今天有没有觉得胃口有点娇气呀，快躺下来好好歇一歇。"
            "孕第六周的宝宝长到了大约五毫米，像一颗晶莹圆润的红石榴籽。"
            "这周最让人心动的消息，是宝宝小小的原始心管开始有规律地跳动起来，每分钟一百到一百三十次，像一颗小小的种子发出了清脆节拍。"
            "如果开始反胃孕吐，别担心会饿着宝宝，早期他自带充足营养，只要吃得下、不反胃、少食多餐防空腹就已经满分了。"
            "晚安，愿今夜没有反胃打扰，安稳睡到天亮。"
        ),
    ),
    WeekStory(
        week=7,
        title="第7周 · 饱满蓝莓",
        script=(
            "准妈妈晚上好，卸下一整天的疲惫，听我轻声说说第七周的宝宝。"
            "现在的他大约十毫米长，已经长成一颗圆润饱满的小蓝莓啦。"
            "小蓝莓可勤快了，他的大脑皮层每分钟都在诞生数以万计的神经元，小手小脚也长出了像可爱小船桨一样的嫩芽。"
            "这段时间因为激素变化，你可能会特别敏感想哭或者对气味挑剔，这些都是身体在认真保护宝宝的表现，想委屈的时候就靠在准爸爸肩头歇一歇。"
            "晚安，你做得已经非常棒了，祝今夜甜梦。"
        ),
    ),
    WeekStory(
        week=8,
        title="第8周 · 娇嫩覆盆子",
        script=(
            "准妈妈晚上好，今晚把双腿放平，让暖暖的睡意包裹住你。"
            "孕第八周的宝宝长到大约十六毫米，就像一颗甜美可爱的覆盆子。"
            "他身后的小尾巴正在悄悄退化，手指和脚趾开始分节，小鼻尖和上嘴唇的轮廓也初现雏形，偶尔还会趁你不注意，在温暖的羊水里轻轻伸个小懒腰。"
            "见到胎心胎芽以后，就不用再反复抽血盯着激素翻倍自寻烦恼啦，超声里稳稳跳动的小生命才是最可靠的定心丸。"
            "晚安，愿你起夜少一点，一觉安睡到天明。"
        ),
    ),
    WeekStory(
        week=9,
        title="第9周 · 饱满红樱桃",
        script=(
            "准妈妈晚上好，轻轻摸一摸自己的肚子，给肚子里的宝贝道一声晚安。"
            "孕第九周的宝宝长到了大约二十三毫米，像一颗晶莹饱满的红樱桃。"
            "这周是个了不起的跨越，宝宝心脏的四个腔室已经基本分隔完成，从医学上讲，他正从胚胎期正式迈入真正的胎儿期啦。"
            "如果这几天依然觉得乏力或泛酸，请相信现在往往是早孕不适的黎明前小高峰，再挺过两三周，胎盘接管后胃口就会慢慢明朗起来。"
            "晚安，慢慢呼吸，祝你和红樱桃今夜好梦。"
        ),
    ),
    WeekStory(
        week=10,
        title="第10周 · 甜润小金桔",
        script=(
            "准妈妈晚上好，今晚请先在心里给自己点一个大大的赞。"
            "孕第十周的宝宝身长大约三十一毫米，像一颗圆鼓鼓、香气扑鼻的小金桔。"
            "经过这十周日夜不停的精雕细琢，宝宝的大脑、心脏、肝肾和胃肠都已经完成了基础搭建，连小小的乳牙牙蕾也悄悄埋在了牙龈下面。"
            "平安走过第十周，意味着最敏感的器官分化期已经稳稳跨越，未来的日子他主要负责快乐长高长胖。"
            "晚安，谢谢你如此温柔地守护他，今夜安心入梦吧。"
        ),
    ),
    WeekStory(
        week=11,
        title="第11周 · 软糯无花果",
        script=(
            "准妈妈晚上好，躺进熟悉的被窝里，一起听听第十一周的小惊喜。"
            "现在的宝宝大约四十一毫米长，像一颗清甜软糯的无花果。"
            "他的手指和脚趾已经彻底分开，小脑袋占了身长将近一半，聪明的大脑正飞快扩容，他会在温暖的羊水里握紧小拳头、伸懒腰，还会打嗝练习呼吸。"
            "这周开始迎来颈后透明层超声的黄金窗口，检查轻松又温和，不必紧张，准爸爸会提前替你带好温牛奶和早餐。"
            "晚安，放松心情，祝你今夜睡得香甜。"
        ),
    ),
    WeekStory(
        week=12,
        title="第12周 · 清香青柠",
        script=(
            "准妈妈晚上好，恭喜你即将顺利通关整个孕早期啦。"
            "孕第十二周的宝宝长到了大约五十四毫米，重约十四克，像一颗清新爽朗的青柠。"
            "这周胎盘正式全面上岗，稳稳接管了营养和激素的供给，宝宝不仅学会了吸吮反射，小小的肾脏也开始认真工作起来。"
            "折磨人的晨吐和极度嗜睡正像退潮一样慢慢散去，建档化验单上如果看到白细胞微微偏高，也多半是孕期正常的生理变化，安心交给医生核对就好。"
            "晚安，明天的胃口会更清爽，好梦。"
        ),
    ),
    WeekStory(
        week=13,
        title="第13周 · 水嫩蜜桃",
        script=(
            "准妈妈晚上好，今晚的空气格外温柔，因为美好的孕中期就在眼前啦。"
            "孕第十三周的宝宝长到了大约七十四毫米，就像一颗水嫩粉润的小蜜桃。"
            "最浪漫的是，他娇小的指肚上已经长出了全世界独一无二的指纹，声带开始萌芽，骨骼也正在悄悄变硬变结实。"
            "精力回升的夜晚，可以让准爸爸用温和的润肤霜替你轻轻呵护肚皮，顺便聊聊白天的趣事。"
            "晚安，愿你带着甜甜的微笑，和蜜桃宝宝一起进入梦乡。"
        ),
    ),
    WeekStory(
        week=14,
        title="第14周 · 饱满黄柠檬",
        script=(
            "准妈妈晚上好，欢迎来到整个孕期最轻松明朗的孕中期。"
            "孕第十四周的宝宝身长大约八点七厘米，像一颗阳光饱满的黄柠檬。"
            "他的皮肤上长出了一层细密柔软的小胎毛来给自己保暖，在暖呼呼的羊水里，他还会调皮地皱眉头、眯眼睛，练习各种可爱的微表情。"
            "现在胃口渐渐回暖，白天天气好时去树荫下温和散步二十分钟，既舒缓心情又助睡眠。"
            "晚安，让卧室柔和的夜色陪你安稳入睡，好梦。"
        ),
    ),
    WeekStory(
        week=15,
        title="第15周 · 脆甜苹果",
        script=(
            "准妈妈晚上好，侧过身找一个最舒服的姿势，垫好松软的抱枕。"
            "孕第十五周的宝宝已经长到大约十厘米，像一颗脆甜圆润的红富士苹果。"
            "他的小腿终于长过了手臂，全身小关节都能灵活弯曲，虽然眼皮还紧紧闭着，却已经能感受到外界透过肚皮照进来的柔和微光。"
            "近期不管是做中期唐筛还是无创产前检查，放宽心按部就班完成就好，绝大多数宝宝都像小苹果一样健康平安。"
            "晚安，把所有小担忧都交给夜风，好好睡吧。"
        ),
    ),
    WeekStory(
        week=16,
        title="第16周 · 软绵牛油果",
        script=(
            "准妈妈晚上好，今晚说话可以再轻柔一点，因为有位小听众正在认真听呢。"
            "孕第十六周的宝宝体重达到了一百克，像一颗温润饱满的牛油果。"
            "他耳朵里的小听骨正在硬化，已经能隐约听见妈妈扑通扑通的心跳声和轻声细语，闲着没事还会用小手抓住脐带当玩具玩耍。"
            "这周如果还没感觉到胎动完全正常，初产妈妈常常要到十八到二十周后才会清晰捕捉到那份惊喜。"
            "晚安，让准爸爸凑近肚皮道一声晚安，祝你们今夜好梦。"
        ),
    ),
    WeekStory(
        week=17,
        title="第17周 · 清甜秋月梨",
        script=(
            "准妈妈晚上好，辛苦带着宝贝走了一天，快让腰背在床上彻底舒展开。"
            "孕第十七周的宝宝大约十三厘米长，像一颗清甜多汁的秋月梨。"
            "这周他开始在皮下储存珍贵的褐色脂肪，那是出生后帮他抵御微凉空气的小暖炉，连接你们的脐带也变得更粗壮结实了。"
            "起身或翻身时下腹两侧偶尔闪过轻微牵拉感，多半是子宫韧带在温柔拉伸，慢一点换个姿势歇几十秒就好。"
            "晚安，今晚好好休息，祝你和秋月梨宝宝甜梦相连。"
        ),
    ),
    WeekStory(
        week=18,
        title="第18周 · 脆嫩甜彩椒",
        script=(
            "准妈妈晚上好，今晚不用为睡姿纠结，怎么舒服就怎么躺吧。"
            "孕第十八周的宝宝长到了大约十四到二十厘米，像一只饱满清甜的彩椒。"
            "他细密的神经纤维正裹上一层保护髓鞘，让大脑信号传递得又快又稳，而且他已经有了自己的睡眠与清醒小周期，醒着时伸腿翻身可带劲啦。"
            "很多妈妈担心必须整夜死板左侧卧，其实只要避免长时间纯平躺，左右侧卧交替睡完全安全，后背垫稳抱枕就能睡得很香。"
            "晚安，祝你一觉舒睡到天亮。"
        ),
    ),
    WeekStory(
        week=19,
        title="第19周 · 香甜大芒果",
        script=(
            "准妈妈晚上好，睡前有没有用温水泡泡脚呀，现在让双腿暖暖地舒展开吧。"
            "孕第十九周的宝宝长到了大约十五点三厘米，像一颗香气四溢的大芒果。"
            "神奇的是，他的皮肤表面开始分泌一层乳白色的天然保护霜，叫做胎脂，温柔护着他娇嫩的小皮肤，泡在羊水里也依然光滑细腻。"
            "如果夜里小腿肚偶尔有点抽筋，记得轻轻把脚尖往膝盖方向勾一勾，千万别绷直脚尖，或者叫醒准爸爸帮你温和揉按。"
            "晚安，愿今夜腿脚暖和舒展，好梦。"
        ),
    ),
    WeekStory(
        week=20,
        title="第20周 · 香甜香蕉",
        script=(
            "准妈妈晚上好，今天是一个值得悄悄庆祝的日子，十月怀胎已经正式走过一半啦。"
            "孕第二十周的宝宝从头顶到脚跟全长大约二十五厘米，重约三百克，像一根弧度可爱的香甜香蕉。"
            "他吞咽羊水的本领越来越熟练，灵敏的小味蕾甚至能尝出羊水里妈妈刚吃过的食物香气。"
            "即将迎来大排畸超声检查，既不用空腹也不用憋尿，如果检查时宝宝害羞趴着被叫出去散步吃块黑巧克力，那非常普遍，完全不必担心。"
            "晚安，为勇敢走过半程的自己道声辛苦了，好梦。"
        ),
    ),
    WeekStory(
        week=21,
        title="第21周 · 脆甜胡萝卜",
        script=(
            "准妈妈晚上好，如果傍晚脚踝有一点点发胀，今晚可以把小腿轻轻垫高一点休息。"
            "孕第二十一周的宝宝全长大约二十六点七厘米，像一根挺拔脆甜的胡萝卜。"
            "他精致的小眉毛和眼睑已经清晰分明，小小的骨髓也开始接棒成为造血主力军，肚皮里时不时传来咚咚的轻踢，是在骄傲地向你汇报他的好状态。"
            "如果超声报告上写着双顶径或股骨长相差几天，只是切面测量的小浮动，在正常范围内都是匀称漂亮的宝宝。"
            "晚安，祝今夜双腿轻盈，安稳好梦。"
        ),
    ),
    WeekStory(
        week=22,
        title="第22周 · 温润小木瓜",
        script=(
            "准妈妈晚上好，是不是白天你走路的时候宝宝很安静，一到晚上躺下他就开始轻轻开派对啦。"
            "孕第二十二周的宝宝全长大约二十七点八厘米，重约四百三十克，像一颗温润香甜的小木瓜。"
            "原来他内耳的平衡觉已经发育成熟，白天你的步伐像轻柔摇篮哄他入睡，夜里你一安静下来，他就精神抖擞地踢踢小脚找你聊天。"
            "再过两周要做糖耐量检查，平时不需要刻意饿肚子戒主食，把三分之一白米换成杂粮燕麦就很稳妥。"
            "晚安，和小木瓜约定好一起乖乖睡觉吧。"
        ),
    ),
    WeekStory(
        week=23,
        title="第23周 · 饱满西柚",
        script=(
            "准妈妈晚上好，今晚给你报一个沉甸甸的喜讯，你的宝宝正式突破一斤大关啦。"
            "孕第二十三周的他重约五百克，像一颗圆润饱满的红心西柚。"
            "他肺部细密的血管网正在飞快铺展，小耳朵也愈发灵敏，听到轻柔的音乐和爸爸妈妈熟悉的声音，常常会用轻轻一动来回应你。"
            "如果偶尔感觉肚子局部发紧十几秒，不痛，喝杯温水侧躺一会儿就散开，那是温和的假性宫缩在替子宫热身，不用紧张。"
            "晚安，愿你和西柚宝宝今夜安宁好梦。"
        ),
    ),
    WeekStory(
        week=24,
        title="第24周 · 金黄甜玉米",
        script=(
            "准妈妈晚上好，轻轻闭上眼，想象一下宝宝此刻的模样吧。"
            "孕第二十四周的他全长大约三十厘米，重约六百克，像一根金黄饱满的甜玉米棒。"
            "他那张小小脸蛋上的五官几乎已经和出生时一模一样，长出了纤细的睫毛，肺部的小气囊也在快速成型。"
            "这段时间迎来的糖耐量检查别有心理负担，检前三天正常吃主食，万一指标稍微偏高，绝大多数妈妈靠先菜再肉后杂粮饭和散步就能稳稳控好。"
            "晚安，深呼吸放松，祝今夜甜甜入眠。"
        ),
    ),
    WeekStory(
        week=25,
        title="第25周 · 嫩白花椰菜",
        script=(
            "准妈妈晚上好，如果晚饭后觉得胃里有点顶得慌，今晚可以把上半身的靠枕稍微垫高一点点。"
            "孕第二十五周的宝宝全长大约三十四点六厘米，像一朵蓬松可爱的嫩白花椰菜。"
            "随着皮下毛细血管充盈起来，他的小皮肤正从透明慢慢染上健康红润的粉色，小小鼻孔已经打通，正在羊水里认真练习有节奏的呼吸动作。"
            "孕中后期少食多餐、每顿七分饱，晚饭后稍微站立慢走一会儿再躺下，就能把反酸悄悄挡在门外。"
            "晚安，愿今夜胃里舒舒服服，一路好梦。"
        ),
    ),
    WeekStory(
        week=26,
        title="第26周 · 脆嫩生菜球",
        script=(
            "准妈妈晚上好，这周有一个特别温柔的瞬间，宝宝紧闭了几个月的小眼睛终于缓缓睁开啦。"
            "孕第二十六周的他全长大约三十五点六厘米，像一颗水灵脆嫩的生菜球。"
            "他的视网膜开始能够感知柔和光线，力气也越来越足，偶尔伸个小脚丫就能把妈妈的肚皮顶起一个俏皮的小鼓包。"
            "最近如果觉得睡眠变浅或者梦特别多，别担心，那是大脑在潜意识里温柔地预演当妈妈的角色，平时记得留意血压平稳就好。"
            "晚安，和睁开眼睛的小宝贝一起安心入睡吧。"
        ),
    ),
    WeekStory(
        week=27,
        title="第27周 · 圆润紫甘蓝",
        script=(
            "准妈妈晚上好，我们正站在孕中期的最后一站，回望一路走来真不容易呀。"
            "孕第二十七周的宝宝全长大约三十六点六厘米，重近九百克，像一颗圆润紧实的紫甘蓝。"
            "他聪明的大脑表面开始刻画出深浅不一的脑沟回，有时你还会感觉肚子里像小秒针一样，每隔两三秒轻轻一跳、持续好几分钟。"
            "别慌张，那完全不是缺氧，而是小家伙吞羊水太起劲打起了小嗝，正在努力锻炼膈肌呢，可以笑着摸摸肚皮陪他玩一会儿。"
            "晚安，祝你今夜舒心好梦。"
        ),
    ),
    WeekStory(
        week=28,
        title="第28周 · 紫亮大茄子",
        script=(
            "准妈妈晚上好，欢迎温柔迈入孕晚期，距离真正拥抱宝宝又近了一大步。"
            "孕第二十八周的宝宝体重正式突破了一公斤，像一颗紫亮饱满的大茄子。"
            "最浪漫的是，科学家发现这一周的宝宝在睡眠中已经出现了快速眼动，也就是说，此刻蜷缩在你温暖肚子里的他，正甜甜地做着属于自己的小美梦呢。"
            "从本周起可以养成晚饭后侧卧温和数胎动的习惯，五分钟里的连续翻动合并算一次，轻松又踏实。"
            "晚安，愿妈妈和宝宝今晚做同一个香甜的美梦。"
        ),
    ),
    WeekStory(
        week=29,
        title="第29周 · 奶油南瓜",
        script=(
            "准妈妈晚上好，侧卧下来在两膝之间夹一个柔软的枕头，让辛劳的腰背松一口气吧。"
            "孕第二十九周的宝宝重约一点一五公斤，像一只圆滚滚、甜丝丝的奶油南瓜。"
            "他皮下的白色脂肪和肌肉正在快速充盈，小脸蛋不再皱巴巴，踢腿和伸手肘的力气也越来越响亮有力。"
            "孕晚期如果肠道蠕动变慢，白天多吃绿叶菜、晨起喝一杯温水，晚上睡前让准爸爸端盆温水帮你泡泡脚、轻柔舒缓小腿肚，整个人都会轻松许多。"
            "晚安，祝你今夜浑身暖融融，好梦。"
        ),
    ),
    WeekStory(
        week=30,
        title="第30周 · 大圆包菜",
        script=(
            "准妈妈晚上好，白天爬楼梯或者说话急了是不是偶尔觉得有点微喘呀，快躺平缓一缓。"
            "孕第三十周的宝宝全长大约四十厘米，重约一点三公斤，像一颗饱满厚实的大圆包菜。"
            "现在的他特别独立，全身红细胞已经全部由自己的骨髓制造，细软的胎毛慢慢退去，小脑袋上的头发越长越浓密。"
            "即便这周超声显示胎位还不算头朝下也别焦虑，羊水空间还很宽裕，许多聪明的宝宝会在三十二到三十四周自己优雅地转过身来。"
            "晚安，慢慢呼吸，祝你今夜安稳好梦。"
        ),
    ),
    WeekStory(
        week=31,
        title="第31周 · 大青椰",
        script=(
            "准妈妈晚上好，今天有没有好好爱护自己的骨盆和腰背呀。"
            "孕第三十一周的宝宝体重长到了三斤，像一颗圆润清甜的大青椰。"
            "他的大脑神经突触正呈爆发式飞快连接，小小的瞳孔也已经能像大人一样，随着光线明暗自然收缩放大。"
            "如果翻身或起身时大腿根偶尔有点酸胀，记住几个护身小口诀，坐着穿鞋穿裤，上下床时像美人鱼一样并拢双膝一起转身，夜里两膝之间垫实厚枕头，会舒服很多。"
            "晚安，愿今夜翻身轻松，安心睡到天亮。"
        ),
    ),
    WeekStory(
        week=32,
        title="第32周 · 饱满哈密瓜",
        script=(
            "准妈妈晚上好，轻轻抚摸圆润的肚皮，感受掌心下温热的陪伴。"
            "孕第三十二周的宝宝全长大约四十二点四厘米，重约一点七公斤，像一颗香气浓郁的饱满哈密瓜。"
            "他细小的手指甲和脚趾甲已经稳稳长满指尖，大多数宝宝也开始优雅地调转方向，把小脑袋朝下准备迎接未来的入盆。"
            "这周起陆续要做胎心监护啦，提前半小时吃点小点心让宝宝醒着互动，哪怕他刚好贪睡需要延时重做，也完全不用紧张。"
            "晚安，祝你和哈密瓜宝宝今夜甜梦。"
        ),
    ),
    WeekStory(
        week=33,
        title="第33周 · 金黄凤梨",
        script=(
            "准妈妈晚上好，今晚要偷偷表扬你正在做一件超级伟大的事。"
            "孕第三十三周的宝宝重约一点九公斤，像一颗饱满香甜的金黄凤梨。"
            "此时此刻，你体内的免疫抗体正通过胎盘源源不断地传递给宝宝，为他出生后的前六个月，亲手织就人生第一件天然免疫保护铠甲。"
            "因为子宫空间变得紧凑，胎动从翻江倒海变成了沉稳的拱屁股和顶小脚，只要每天规律依旧在，就说明他安稳又舒心。"
            "晚安，伟大又温柔的妈妈，祝今夜好梦。"
        ),
    ),
    WeekStory(
        week=34,
        title="第34周 · 甜脆网纹瓜",
        script=(
            "准妈妈晚上好，先深吸一口安心的空气，满三十四周是一个特别踏实的安全里程碑。"
            "孕第三十四周的宝宝全长大约四十五厘米，体重超过四斤三两，像一颗精致甜脆的网纹瓜。"
            "他的中枢神经系统和肺部成熟度已经跨越了重要的安全门槛，厚厚的白色胎脂把小皮肤养得光滑粉嫩。"
            "待产包早已整整齐齐码放在家里显眼的地方，准爸爸也练熟了拿取顺序，心里有底的日子，每一晚都能睡得格外坦然。"
            "晚安，祝你和网纹瓜宝宝今夜安睡香甜。"
        ),
    ),
    WeekStory(
        week=35,
        title="第35周 · 蜜露甜瓜",
        script=(
            "准妈妈晚上好，到了孕晚期的冲刺阶段，每天多歇一歇都是对宝宝最好的疼爱。"
            "孕第三十五周的宝宝重约两点四公斤，像一颗饱满水润的蜜露甜瓜。"
            "他的小肾脏已经完全发育成熟，肝脏也能从容处理代谢产物，接下来这几周，他每天都会稳稳长肉二三十克，为初次见面积蓄满满元气。"
            "近期的链球菌筛查只需细棉签轻拭几秒，几乎毫无痛感，就算结果阳性，分娩时用上安全抗生素就能稳稳守护宝宝。"
            "晚安，卸下所有顾虑，今夜好好睡吧。"
        ),
    ),
    WeekStory(
        week=36,
        title="第36周 · 清爽大木瓜",
        script=(
            "准妈妈晚上好，这几天有没有觉得胸口忽然松快了许多，呼吸也比前阵子顺畅啦。"
            "孕第三十六周的宝宝全长大约四十七点四厘米，重约五斤二两，像一颗圆润丰满的大木瓜。"
            "许多初产妈妈的宝宝会在本周开始把小脑袋轻轻沉入骨盆入口，也就是大家常说的入盆，他正一步步往见面的起点靠拢呢。"
            "从现在起产检改为每周一次，准爸爸的手机也会全天候为你响铃待命，记住破水和规律宫缩信号，其余的只管安心吃睡。"
            "晚安，今夜祝你睡得安稳踏实。"
        ),
    ),
    WeekStory(
        week=37,
        title="第37周 · 清香冬瓜段",
        script=(
            "准妈妈晚上好，让我们在心底撒一把温柔的花瓣，恭喜你满三十七周，宝宝正式足月啦。"
            "现在的他全长大约四十八点六厘米，重近五斤七两，像一段圆实清香的小冬瓜。"
            "他的肺部、吞咽和体温调节系统都已经整装待发，安静的时候还在肚子里悠闲地练习吸吮大拇指和眨眼睛。"
            "即使超声提示脐带绕颈一周也别害怕，脐带富有弹性且十分常见，每天按时数好胎动、安心做胎监，静静等待瓜熟蒂落就好。"
            "晚安，足月的小宝贝，祝今夜好梦。"
        ),
    ),
    WeekStory(
        week=38,
        title="第38周 · 圆润小冬瓜",
        script=(
            "准妈妈晚上好，享受一下这段只属于你们母子合体独处的珍贵静谧时光吧。"
            "孕第三十八周的宝宝身长已经接近五十厘米，体重超过六斤，像一只圆润沉实的小冬瓜。"
            "他小小的声带已经发育完善，正悄悄练习发声，准备在来到世界的那一秒，用响亮清脆的哭声向爸爸妈妈问好。"
            "如果你这几天突然涌起把家里擦洗一遍的筑巢冲动，千万别爬高弯腰累着自己，把体力留给分娩，开心指挥准爸爸动手就好。"
            "晚安，养足满满精神，祝今夜好梦。"
        ),
    ),
    WeekStory(
        week=39,
        title="第39周 · 饱满小西瓜",
        script=(
            "准妈妈晚上好，欢迎来到三十九周完全足月的黄金周，宝宝随时可能挑个好日子来敲门啦。"
            "现在的他平均身长五十点七厘米，重约六斤半，像一颗圆鼓鼓的饱满小西瓜，皮下脂肪圆润可爱，大脑仍在飞速成长。"
            "如果亲戚朋友开始频频关心生了没有，请理直气壮把外交工作交给准爸爸，因为只有极少数宝宝刚好在预产期当天报到。"
            "睡前轻轻练习一下鼻吸四秒、像吹蜡烛一样缓缓呼气六秒的慢呼吸，心里立刻静下来。"
            "晚安，祝你今夜内心宁静，好梦。"
        ),
    ),
    WeekStory(
        week=40,
        title="第40周 · 甜蜜大西瓜",
        script=(
            "准妈妈晚上好，终于走到第四十周这个满怀期盼的重逢周啦。"
            "你的宝宝现在身长大约五十一厘米，重约六点八到七斤，像一颗沉甸甸的甜蜜大西瓜，全身器官都已准备就绪，正挑一个最合心意的吉时来见全世界最爱他的爸爸妈妈。"
            "就算到了预产期当天还没发动也完全安全，只要胎心监护、羊水和胎动都好，医生会稳稳陪你随访守护。"
            "你已经如此温柔勇敢地陪伴了他整整两百八十天，请相信自己的身体，安心睡个好觉，去迎接那声最美妙的初啼吧。晚安，好梦。"
        ),
    ),
]


def clean_spoken_text(raw: str) -> str:
    """Strip Markdown symbols, bullets, asterisks, emojis, and normalize spacing."""
    text = raw
    # Strip markdown formatting tokens if any ever creep in
    text = re.sub(r"[*_`~#>|\[\]]+", "", text)
    # Strip emoji/pictograph ranges while preserving CJK, ASCII letters/digits, and standard punctuation
    text = re.sub(
        r"[\U0001F300-\U0001FAFF\U00002600-\U000027BF\uFE0F\u200D]+",
        "",
        text,
    )
    text = re.sub(r"\s+", "", text).strip()
    return text


def count_chinese_chars(text: str) -> int:
    return len(re.findall(r"[\u4e00-\u9fff]", text))


def validate_scripts() -> None:
    if len(WEEK_STORIES) != 40:
        raise ValueError(f"Expected 40 week stories, got {len(WEEK_STORIES)}")
    seen: set[int] = set()
    for item in WEEK_STORIES:
        if item.week in seen or not (1 <= item.week <= 40):
            raise ValueError(f"Invalid or duplicate week number: {item.week}")
        seen.add(item.week)
        cleaned = clean_spoken_text(item.script)
        if cleaned != item.script:
            raise ValueError(f"Week {item.week} script contains unclean markdown/emoji/whitespace")
        cjk_len = count_chinese_chars(cleaned)
        if not (140 <= cjk_len <= 220):
            raise ValueError(
                f"Week {item.week} Chinese char count {cjk_len} outside target range [140, 220]"
            )


def find_ffmpeg_and_ffprobe() -> tuple[str, str | None]:
    ffmpeg_path = shutil.which("ffmpeg")
    if not ffmpeg_path:
        try:
            import imageio_ffmpeg  # type: ignore

            ffmpeg_path = imageio_ffmpeg.get_ffmpeg_exe()
        except Exception as exc:
            raise RuntimeError(
                "ffmpeg not found on PATH and imageio-ffmpeg is not installed. "
                "Install ffmpeg or run via `uv run --with imageio-ffmpeg python scripts/generate_week_audio.py`."
            ) from exc

    ffprobe_path = shutil.which("ffprobe")
    if not ffprobe_path and ffmpeg_path:
        candidate = pathlib.Path(ffmpeg_path).with_name(
            "ffprobe.exe" if os.name == "nt" else "ffprobe"
        )
        if candidate.exists():
            ffprobe_path = str(candidate)
    return ffmpeg_path, ffprobe_path


def load_api_key(key_file: pathlib.Path) -> str:
    env_key = os.environ.get("MOMBENCH_TTS_API_KEY", "").strip()
    if env_key:
        return env_key
    if not key_file.exists():
        raise FileNotFoundError(
            f"API key file not found at {key_file} and MOMBENCH_TTS_API_KEY env var is unset."
        )
    data = json.loads(key_file.read_text(encoding="utf-8"))
    if isinstance(data, str) and data.strip():
        return data.strip()
    if isinstance(data, dict):
        for field in ("apiKey", "api_key", "key", "GEMINI_API_KEY"):
            val = data.get(field)
            if isinstance(val, str) and val.strip():
                return val.strip()
    raise ValueError("API key JSON did not contain a non-empty apiKey field.")


def has_valid_mp3_header(path: pathlib.Path) -> bool:
    if not path.exists() or path.stat().st_size < 128:
        return False
    with path.open("rb") as f:
        head = f.read(16)
    if head.startswith(b"ID3"):
        return True
    # MPEG Layer III frame sync (11 set bits: 0xFF followed by 0xE0 mask)
    if len(head) >= 2 and head[0] == 0xFF and (head[1] & 0xE0) == 0xE0:
        return True
    return False


def probe_mp3_duration(
    mp3_path: pathlib.Path, ffmpeg_path: str, ffprobe_path: str | None
) -> float:
    if ffprobe_path:
        proc = subprocess.run(
            [
                ffprobe_path,
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(mp3_path),
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        if proc.returncode == 0:
            val = proc.stdout.strip()
            if val:
                return float(val)

    # Fallback: parse Duration from ffmpeg -i stderr
    proc = subprocess.run(
        [ffmpeg_path, "-hide_banner", "-i", str(mp3_path)],
        capture_output=True,
        text=True,
        check=False,
    )
    match = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", proc.stderr)
    if match:
        h, m, s = int(match.group(1)), int(match.group(2)), float(match.group(3))
        return h * 3600 + m * 60 + s
    raise RuntimeError(f"Unable to probe duration for {mp3_path.name}")


def is_existing_mp3_valid(
    mp3_path: pathlib.Path, ffmpeg_path: str, ffprobe_path: str | None
) -> tuple[bool, float, int]:
    if not mp3_path.exists():
        return False, 0.0, 0
    size = mp3_path.stat().st_size
    if size < MIN_MP3_BYTES or not has_valid_mp3_header(mp3_path):
        return False, 0.0, size
    try:
        dur = probe_mp3_duration(mp3_path, ffmpeg_path, ffprobe_path)
    except Exception:
        return False, 0.0, size
    if not (MIN_DURATION_SEC <= dur <= MAX_DURATION_SEC):
        return False, dur, size
    return True, dur, size


def parse_pcm_rate(mime_type: str, default: int = 24000) -> int:
    match = re.search(r"rate=(\d+)", mime_type, flags=re.IGNORECASE)
    return int(match.group(1)) if match else default


def call_gemini_tts(
    api_key: str,
    story: WeekStory,
    payload_mode: str = "inline",
    max_attempts: int = 6,
) -> tuple[bytes, str]:
    clean_text = clean_spoken_text(story.script)
    if payload_mode == "system":
        payload: dict[str, Any] = {
            "systemInstruction": {"parts": [{"text": STYLE_INSTRUCTION}]},
            "contents": [{"parts": [{"text": clean_text}]}],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {
                    "voiceConfig": {
                        "prebuiltVoiceConfig": {"voiceName": VOICE_NAME},
                    }
                },
            },
        }
    else:
        payload = {
            "contents": [
                {
                    "parts": [
                        {
                            "text": f"{STYLE_INSTRUCTION}\n{clean_text}",
                        }
                    ]
                }
            ],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {
                    "voiceConfig": {
                        "prebuiltVoiceConfig": {"voiceName": VOICE_NAME},
                    }
                },
            },
        }

    body_bytes = json.dumps(payload, ensure_ascii=False).encode("utf-8")

    for attempt in range(1, max_attempts + 1):
        req = urllib.request.Request(
            TTS_ENDPOINT,
            data=body_bytes,
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": api_key,
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                resp_data = json.loads(resp.read().decode("utf-8"))

            candidates = resp_data.get("candidates") or []
            if not candidates:
                raise RuntimeError("TTS response contained no candidates")
            parts = (candidates[0].get("content") or {}).get("parts") or []
            audio_chunks: list[bytes] = []
            mime_type = ""
            for part in parts:
                inline = part.get("inlineData")
                if inline and inline.get("data"):
                    if not mime_type:
                        mime_type = str(inline.get("mimeType") or "")
                    audio_chunks.append(base64.b64decode(inline["data"]))
            if not audio_chunks:
                raise RuntimeError("TTS response had no inlineData audio payload")
            raw_audio = b"".join(audio_chunks)
            if len(raw_audio) < 8_000:
                raise RuntimeError(f"TTS returned unexpectedly short audio ({len(raw_audio)} bytes)")
            return raw_audio, mime_type

        except urllib.error.HTTPError as exc:
            status = exc.code
            try:
                err_snippet = exc.read().decode("utf-8", errors="replace")[:300]
            except Exception:
                err_snippet = ""
            retryable = status in (429, 500, 502, 503, 504)
            if not retryable or attempt == max_attempts:
                raise RuntimeError(
                    f"Week {story.week:02d} HTTP {status} after {attempt} attempt(s): {err_snippet}"
                ) from None
            delay = min(45.0, (2.0 ** attempt) + random.uniform(0.3, 1.8))
            time.sleep(delay)

        except (
            urllib.error.URLError,
            ssl.SSLError,
            TimeoutError,
            http.client.HTTPException,
            ConnectionError,
            RuntimeError,
        ) as exc:
            if attempt == max_attempts:
                raise RuntimeError(
                    f"Week {story.week:02d} failed after {attempt} attempts: {type(exc).__name__}: {exc}"
                ) from None
            delay = min(45.0, (2.0 ** attempt) + random.uniform(0.3, 1.8))
            time.sleep(delay)

    raise RuntimeError(f"Week {story.week:02d} exhausted retries")


def encode_to_mp3(
    raw_audio: bytes,
    mime_type: str,
    out_mp3: pathlib.Path,
    story: WeekStory,
    ffmpeg_path: str,
) -> None:
    mt_lower = mime_type.lower()
    is_riff_wav = raw_audio[:4] == b"RIFF" and raw_audio[8:12] == b"WAVE"

    with tempfile.NamedTemporaryFile(delete=False) as tf:
        temp_in = pathlib.Path(tf.name)
        tf.write(raw_audio)

    temp_out = out_mp3.with_name(f".{out_mp3.stem}.tmp.mp3")
    try:
        input_args: list[str]
        if is_riff_wav or "wav" in mt_lower:
            input_args = ["-f", "wav", "-i", str(temp_in)]
        elif "l16" in mt_lower or "pcm" in mt_lower or not mt_lower:
            sample_rate = parse_pcm_rate(mime_type, default=24000)
            input_args = ["-f", "s16le", "-ar", str(sample_rate), "-ac", "1", "-i", str(temp_in)]
        else:
            # Let ffmpeg auto-detect container (e.g., mp3/ogg/flac)
            input_args = ["-i", str(temp_in)]

        cmd = [
            ffmpeg_path,
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            *input_args,
            "-vn",
            "-ac",
            "1",
            "-ar",
            "24000",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "48k",
            "-id3v2_version",
            "3",
            "-metadata",
            f"title={story.title}",
            "-metadata",
            "artist=MomBench 温柔助产士",
            "-metadata",
            "album=孕期40周睡前宝宝故事",
            "-metadata",
            f"track={story.week}/40",
            "-f",
            "mp3",
            str(temp_out),
        ]
        proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
        if proc.returncode != 0:
            raise RuntimeError(
                f"ffmpeg failed for week {story.week:02d}: {proc.stderr.strip()[:300]}"
            )
        if not has_valid_mp3_header(temp_out):
            raise RuntimeError(f"Encoded MP3 for week {story.week:02d} lacks valid MP3/ID3 header")
        os.replace(temp_out, out_mp3)
    finally:
        if temp_in.exists():
            temp_in.unlink(missing_ok=True)
        if temp_out.exists():
            temp_out.unlink(missing_ok=True)


def make_script_preview(script: str, max_chars: int = 72) -> str:
    clean = clean_spoken_text(script)
    if len(clean) <= max_chars:
        return clean
    return clean[:max_chars].rstrip("，、") + "…"


def render_week(
    story: WeekStory,
    api_key: str,
    out_dir: pathlib.Path,
    ffmpeg_path: str,
    ffprobe_path: str | None,
    payload_mode: str,
    force: bool,
    print_lock: threading.Lock,
) -> dict[str, Any]:
    filename = f"week-{story.week:02d}.mp3"
    out_mp3 = out_dir / filename

    if not force:
        ok, dur, size = is_existing_mp3_valid(out_mp3, ffmpeg_path, ffprobe_path)
        if ok:
            with print_lock:
                print(
                    f"[SKIP] week-{story.week:02d}.mp3 valid ({size:,} B, {dur:.1f}s)",
                    flush=True,
                )
            return {
                "week": story.week,
                "title": story.title,
                "url": f"/audio/weeks/{filename}",
                "durationSec": round(dur, 1),
                "bytes": size,
                "scriptPreview": make_script_preview(story.script),
            }

    t0 = time.monotonic()
    raw_audio, mime_type = call_gemini_tts(api_key, story, payload_mode=payload_mode)
    encode_to_mp3(raw_audio, mime_type, out_mp3, story, ffmpeg_path)
    dur = probe_mp3_duration(out_mp3, ffmpeg_path, ffprobe_path)
    size = out_mp3.stat().st_size

    # If the model somehow produced clipped/anomalous length, retry once cleanly
    if size < MIN_MP3_BYTES or not (MIN_DURATION_SEC <= dur <= MAX_DURATION_SEC):
        with print_lock:
            print(
                f"[RETRY] week-{story.week:02d}.mp3 anomalous ({size:,} B, {dur:.1f}s) — regenerating once",
                flush=True,
            )
        raw_audio, mime_type = call_gemini_tts(api_key, story, payload_mode=payload_mode)
        encode_to_mp3(raw_audio, mime_type, out_mp3, story, ffmpeg_path)
        dur = probe_mp3_duration(out_mp3, ffmpeg_path, ffprobe_path)
        size = out_mp3.stat().st_size

    elapsed = time.monotonic() - t0
    with print_lock:
        print(
            f"[DONE] week-{story.week:02d}.mp3 | mime={mime_type or 'pcm'} | "
            f"{size:,} B | {dur:.1f}s | {elapsed:.1f}s wall",
            flush=True,
        )

    return {
        "week": story.week,
        "title": story.title,
        "url": f"/audio/weeks/{filename}",
        "durationSec": round(dur, 1),
        "bytes": size,
        "scriptPreview": make_script_preview(story.script),
    }


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Pre-render 40-week MomBench Chinese bedtime audio stories."
    )
    parser.add_argument("--key-file", type=pathlib.Path, default=DEFAULT_KEY_FILE)
    parser.add_argument("--out-dir", type=pathlib.Path, default=DEFAULT_OUT_DIR)
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--weeks", type=str, default="", help="Comma-separated subset, e.g. 1,5,20")
    parser.add_argument("--payload-mode", choices=("inline", "system"), default="inline")
    parser.add_argument("--force", action="store_true", help="Re-render even if valid MP3 exists")
    parser.add_argument("--check-scripts", action="store_true", help="Validate scripts only and exit")
    args = parser.parse_args()

    validate_scripts()
    if args.check_scripts:
        counts = [count_chinese_chars(s.script) for s in WEEK_STORIES]
        print(
            f"All 40 scripts valid. Chinese chars: min={min(counts)}, max={max(counts)}, "
            f"avg={sum(counts)/len(counts):.1f}"
        )
        return 0

    ffmpeg_path, ffprobe_path = find_ffmpeg_and_ffprobe()
    api_key = load_api_key(args.key_file)
    args.out_dir.mkdir(parents=True, exist_ok=True)

    target_weeks: list[WeekStory]
    if args.weeks.strip():
        wanted = {int(x.strip()) for x in args.weeks.split(",") if x.strip()}
        target_weeks = [s for s in WEEK_STORIES if s.week in wanted]
    else:
        target_weeks = list(WEEK_STORIES)

    print(
        f"Rendering {len(target_weeks)} week(s) -> {args.out_dir} "
        f"(workers={args.workers}, voice={VOICE_NAME}, mode={args.payload_mode})",
        flush=True,
    )

    print_lock = threading.Lock()
    results_by_week: dict[int, dict[str, Any]] = {}
    errors: list[str] = []

    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, args.workers)) as pool:
        future_map = {
            pool.submit(
                render_week,
                story,
                api_key,
                args.out_dir,
                ffmpeg_path,
                ffprobe_path,
                args.payload_mode,
                args.force,
                print_lock,
            ): story.week
            for story in target_weeks
        }
        for fut in concurrent.futures.as_completed(future_map):
            w = future_map[fut]
            try:
                results_by_week[w] = fut.result()
            except Exception as exc:
                errors.append(f"week-{w:02d}: {exc}")
                with print_lock:
                    print(f"[ERROR] week-{w:02d}: {exc}", file=sys.stderr, flush=True)

    # Rebuild full manifest whenever all 40 valid MP3 files exist
    manifest_items: list[dict[str, Any]] = []
    missing_weeks: list[int] = []
    for story in WEEK_STORIES:
        if story.week in results_by_week:
            manifest_items.append(results_by_week[story.week])
            continue
        filename = f"week-{story.week:02d}.mp3"
        mp3_path = args.out_dir / filename
        ok, dur, size = is_existing_mp3_valid(mp3_path, ffmpeg_path, ffprobe_path)
        if ok:
            manifest_items.append(
                {
                    "week": story.week,
                    "title": story.title,
                    "url": f"/audio/weeks/{filename}",
                    "durationSec": round(dur, 1),
                    "bytes": size,
                    "scriptPreview": make_script_preview(story.script),
                }
            )
        else:
            missing_weeks.append(story.week)

    if len(manifest_items) == 40:
        manifest_path = args.out_dir / "manifest.json"
        tmp_manifest = manifest_path.with_suffix(".json.tmp")
        tmp_manifest.write_text(
            json.dumps(manifest_items, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        os.replace(tmp_manifest, manifest_path)
        total_bytes = sum(x["bytes"] for x in manifest_items)
        avg_dur = sum(x["durationSec"] for x in manifest_items) / 40.0
        print(
            f"[MANIFEST] Wrote {manifest_path} (40 items, total {total_bytes/1024/1024:.2f} MB, "
            f"avg {avg_dur:.1f}s)",
            flush=True,
        )
    else:
        print(
            f"[PARTIAL] {len(manifest_items)}/40 valid MP3s present; missing weeks: {missing_weeks}",
            flush=True,
        )

    if errors:
        print(f"Completed with {len(errors)} error(s).", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
