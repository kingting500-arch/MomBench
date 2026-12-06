#!/usr/bin/env python3
"""Pre-render 40 weeks of English (`en`) and Cantonese (`zh-HK`) bedtime audio stories for MomBench
using Google Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts`, voice `Aoede`) via the Gemini Batch API.

- Same studio-warm `Aoede` voice as the Mandarin 40-week stories.
- Submits all missing English + Cantonese weeks in a single asynchronous Batch job
  (`POST /v1beta/models/gemini-3.8-flash-tts:batchGenerateContent`) — 50% lower cost and
  isolated from synchronous daily RPD limits.
- Strictly passes clean verbatim transcript text (no director prose or `[clear]` tags).
- Encodes each take via `ffmpeg` to compact 48kbps mono 24kHz MP3 with zero personal metadata,
  and emits:
    * `apps/lan-server/audio/weeks/en/week-01.mp3` .. `week-40.mp3` + `en/manifest.json`
    * `apps/lan-server/audio/weeks/zh-HK/week-01.mp3` .. `week-40.mp3` + `zh-HK/manifest.json`

Security: NEVER prints, logs, or commits the API key. Reads `GEMINI_API_KEY` or `GOOGLE_API_KEY`
from the environment (or an explicit `--env-file` path).
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import pathlib
import re
import shutil
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from typing import Any

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
AUDIO_ROOT = REPO_ROOT / "apps" / "lan-server" / "audio" / "weeks"

API_BASE = "https://generativelanguage.googleapis.com"
MODEL = "gemini-3.8-flash-tts"
VOICE_NAME = "Aoede"

DONE_STATES = {"BATCH_STATE_SUCCEEDED", "JOB_STATE_SUCCEEDED"}
FAILED_STATES = {
    "BATCH_STATE_FAILED",
    "BATCH_STATE_CANCELLED",
    "BATCH_STATE_EXPIRED",
    "JOB_STATE_FAILED",
    "JOB_STATE_CANCELLED",
    "JOB_STATE_EXPIRED",
}

LANG_CONFIG: dict[str, dict[str, Any]] = {
    "en": {
        "subdir": "en",
        "url_prefix": "/audio/weeks/en",
        "language_code": "en-US",
    },
    "zh-HK": {
        "subdir": "zh-HK",
        "url_prefix": "/audio/weeks/zh-HK",
        "language_code": None,  # Auto-detect yields cleanest native Hong Kong Cantonese prosody
    },
}

MIN_MP3_BYTES = 28_000
MIN_DURATION_SEC = 15.0
MAX_DURATION_SEC = 85.0


@dataclass(frozen=True)
class WeekStory:
    week: int
    title: str
    script: str


EN_STORIES: list[WeekStory] = [
    WeekStory(1, "Week 1 · A Gentle Beginning", "Good evening, mama. Gently close your eyes and take a slow, comforting breath. Week one marks the very beginning of this remarkable journey. Medically, pregnancy starts from the first day of your last period, while a single ripening follicle prepares quietly inside you like a spring blossom waiting for dawn. No need to overthink the calendar, because every hospital around the world counts this way. Start your daily folic acid, get cozy rest, and let yourself drift into a peaceful sleep. Goodnight, sweet dreams."),
    WeekStory(2, "Week 2 · Morning Dewdrop", "Good evening, mama. Let the busyness of the day melt away as you settle into bed. Week two holds a tiny spark of hope, delicate as a crystal morning dewdrop resting on a leaf, just over a tenth of a millimeter wide. Around this week, a mature egg sets off on a quiet journey toward an extraordinary meeting. Ovulation naturally shifts a few days with sleep and mood, so treat these days with softness rather than pressure. Take a gentle breath and sleep deeply tonight. Goodnight."),
    WeekStory(3, "Week 3 · Tiny Berry Cluster", "Good evening, mama. Pull the soft blanket up and listen to the quiet miracle unfolding this week. At week three, new life has formed a microscopic cluster of cells, roughly zero point two millimeters across, gently tumbling toward a warm, welcoming corner of your uterus to nestle in. If you happened to sip coffee or take a brisk walk before knowing, please release any worry, because nature protects early embryos with remarkable resilience. From here on, simply choose thoroughly cooked, fresh meals. Goodnight, little seed, sweet dreams."),
    WeekStory(4, "Week 4 · Poppy Seed", "Good evening, mama. Give yourself a warm embrace tonight and welcome to this tender new chapter. At week four, your baby has nestled safely into the soft lining of your womb, tiny as a delicate poppy seed about one millimeter long. Even at this miniature size, outer cells are already busy weaving the future placenta and amniotic sac, sending out gentle hormones to nurture you both. A faint line on a test is completely normal right now, and it is still too early for an ultrasound to spot a sac. Keep taking folic acid and slow your pace. Goodnight."),
    WeekStory(5, "Week 5 · Sesame Seed", "Good evening, mama. Dim the lights, rest your hand softly over your belly, and breathe easy. At week five, your baby measures about two millimeters, just like a warm, plump sesame seed. Tiny as they are, this is one of the most wondrous weeks of all: the neural tube that will become the brain and spinal cord is gently closing, and a miniature heart tube is gathering strength for its very first beat. Not seeing a heartbeat yet on an early scan is completely normal. Skip anxious forum comparisons, take your folic acid, and rest well. Goodnight."),
    WeekStory(6, "Week 6 · Pomegranate Seed", "Good evening, mama. If your appetite felt a little picky today, curl up and let your body rest. At week six, your baby has grown to around five millimeters, like a jewel-like pomegranate seed. The sweetest milestone this week is that their tiny heart tube has begun beating in a steady, fluttering rhythm of one hundred to one hundred thirty beats a minute. If nausea starts visiting, do not worry about baby going hungry, because they have plenty of early nourishment. Small, gentle snacks and staying hydrated are already a ten out of ten. Goodnight."),
    WeekStory(7, "Week 7 · Plump Blueberry", "Good evening, mama. Set down the weight of the day and listen closely to week seven. Your baby is now about ten millimeters long, rounded and sweet like a plump blueberry. Inside that tiny space, thousands of brain cells are blooming every minute, and miniature buds that will become hands and feet are emerging like little paddles. Shifts in hormones may make scents feel sharper or bring sudden tears, and that is simply your body working hard to protect your little one. Lean on your partner when you need comfort. You are doing wonderfully. Goodnight."),
    WeekStory(8, "Week 8 · Tender Raspberry", "Good evening, mama. Stretch out your legs and let gentle drowsiness wrap around you. At week eight, your baby measures roughly sixteen millimeters, sweet and delicate like a fresh raspberry. Tiny fingers and toes are beginning to take shape, the tip of a little nose is appearing, and every so often your baby gives a soft wiggle in warm amniotic fluid. Once an ultrasound shows a steady heartbeat, you can retire from chasing lab numbers and trust that calm, rhythmic flicker. Wishing you fewer midnight wake-ups and a deep, restful sleep. Goodnight."),
    WeekStory(9, "Week 9 · Red Cherry", "Good evening, mama. Place a warm palm gently over your tummy and whisper goodnight to your little treasure. At week nine, your baby is about twenty-three millimeters long, glowing and plump like a sweet red cherry. This week marks a wonderful milestone: the four chambers of their heart have formed, and your little one officially graduates from embryo to fetus. If fatigue or queasiness still lingers, remember that weeks eight to ten are often the final hill before the placenta takes over and brighter days arrive. Breathe slowly and sleep peacefully. Goodnight."),
    WeekStory(10, "Week 10 · Sweet Kumquat", "Good evening, mama. Before you drift off, give yourself a heartfelt round of applause tonight. At week ten, your baby measures around thirty-one millimeters, round and bright like a fragrant little kumquat. Over these first ten weeks, all major organs, including the brain, heart, kidneys, liver, and tiny tooth buds beneath the gums, have laid their essential foundations. Reaching week ten means crossing the most delicate developmental bridge; from here on, your baby's main job is simply growing taller and stronger. Thank you for caring for them so tenderly. Goodnight."),
    WeekStory(11, "Week 11 · Soft Fig", "Good evening, mama. Snuggle into your pillow and hear what is new at week eleven. Your baby is now around forty-one millimeters long, soft and sweet like a ripe fig. Their tiny fingers and toes have separated completely, their clever brain is expanding rapidly, and inside the cozy womb they practice curling little fists, stretching, and even tiny hiccups. This week opens the calm window for the NT ultrasound, a gentle and painless peek at your baby. Let your partner pack a warm drink and breakfast for appointment morning. Goodnight, sleep sweetly."),
    WeekStory(12, "Week 12 · Fresh Lime", "Good evening, mama. Warm congratulations, because you are just steps away from finishing the entire first trimester. At week twelve, your baby measures about fifty-four millimeters and weighs around fourteen grams, bright and lively like a fresh green lime. The placenta is now taking full charge of nourishing your baby, while their little kidneys begin working and gentle sucking reflexes awaken. Heavy fatigue and morning nausea usually start ebbing away like a receding tide. Tomorrow will feel a little lighter and brighter. Rest deeply tonight. Goodnight."),
    WeekStory(13, "Week 13 · Velvety Peach", "Good evening, mama. Tonight feels extra peaceful, with the sunny second trimester right around the corner. At week thirteen, your baby has grown to about seventy-four millimeters, soft and rosy like a tender baby peach. Perhaps the most poetic detail of all: one-of-a-kind fingerprints have already formed on those tiny fingertips, vocal cords are budding, and delicate bones are steadily strengthening. As your energy begins to return, invite your partner to smooth warm lotion over your belly while you chat about your day. Goodnight, sweet dreams."),
    WeekStory(14, "Week 14 · Sunlit Lemon", "Good evening, mama. Welcome warmly to the second trimester, often the brightest and easiest stretch of pregnancy. At week fourteen, your baby is around eight point seven centimeters long, cheerful as a sunlit yellow lemon. A silky veil of fine hair called lanugo is growing to keep them cozy, and in the quiet warmth of the womb they practice playful little frowns and squints. With your appetite brightening, a relaxed twenty-minute stroll under shady trees during the day can lift your mood and deepen your sleep. Goodnight."),
    WeekStory(15, "Week 15 · Crisp Apple", "Good evening, mama. Turn gently onto your side and tuck a soft pillow wherever it feels coziest. At week fifteen, your baby has reached about ten centimeters, crisp and round like a sweet orchard apple. Their legs have finally grown longer than their arms, tiny joints bend gracefully, and though their eyelids stay shut, they can already sense soft light filtering through your belly. As routine mid-pregnancy screenings come up, move through them at a calm pace, because almost every little apple is thriving steadily. Goodnight."),
    WeekStory(16, "Week 16 · Creamy Avocado", "Good evening, mama. Keep your voice soft and warm tonight, because a tiny listener is tuning in. At week sixteen, your baby weighs around one hundred grams, smooth and nourishing like a ripe avocado. Delicate bones inside their ears are hardening, allowing them to catch the comforting rhythm of your heartbeat and the gentle murmur of your voice. If you have not felt kicks yet, that is completely normal; first-time moms often notice those fluttery bubbles between weeks eighteen and twenty. Have your partner whisper goodnight too. Sleep well."),
    WeekStory(17, "Week 17 · Sweet Pear", "Good evening, mama. You carried your little one all day long, and now it is time to let your shoulders and back completely unwind. At week seventeen, your baby is roughly thirteen centimeters long, sweet and juicy like an autumn pear. This week they begin storing special brown fat beneath their skin, a natural little heater that will keep them cozy after birth, while the umbilical cord grows stronger and thicker. If a brief tug flickers along your lower sides when standing up, that is usually just ligaments stretching gently. Slow down and rest well. Goodnight."),
    WeekStory(18, "Week 18 · Sweet Bell Pepper", "Good evening, mama. Tonight, let go of worrying about the perfect sleep position and settle however you feel most comfortable. At week eighteen, your baby measures about fourteen centimeters head to bottom, vibrant like a crisp sweet bell pepper. Protective myelin is wrapping around their nerve fibers so brain messages travel swiftly, and they now follow their own playful cycles of naps and stretches. Alternating softly between your left and right sides with a supportive pillow behind your back is safe and restful. Sleep peacefully until morning. Goodnight."),
    WeekStory(19, "Week 19 · Golden Mango", "Good evening, mama. Stretch your calves gently and let warm comfort settle into your legs. At week nineteen, your baby has grown to about fifteen point three centimeters, lush and golden like a ripe mango. Nature has gifted them a silky white lotion called vernix caseosa, shielding their delicate skin so it stays soft and smooth inside the amniotic fluid. If a calf cramp ever visits at night, gently flex your toes upward toward your knee rather than pointing them, or ask your partner for a slow warm massage. Goodnight."),
    WeekStory(20, "Week 20 · Sweet Banana", "Good evening, mama. Tonight calls for a quiet celebration, because you have officially reached the halfway mark of pregnancy. At week twenty, measured head to heel, your baby is about twenty-five centimeters long and weighs three hundred grams, curved gently like a sweet banana. Their swallowing practice is getting stronger, and tiny taste buds can even sample subtle hints of what you enjoyed for dinner. Your upcoming anatomy scan needs no fasting, and if baby turns shy and asks for a short walk, that happens all the time. Well done, mama. Goodnight."),
    WeekStory(21, "Week 21 · Crisp Carrot", "Good evening, mama. If your ankles felt slightly puffy this evening, prop your calves up on a soft cushion while you rest. At week twenty-one, your baby stretches about twenty-six point seven centimeters long, slender and bright like a fresh carrot. Fine eyebrows and eyelids are beautifully defined, their bone marrow is now helping produce blood cells, and those little thumps against your belly are baby proudly saying hello. Minor millimeter variations on scan measurements are just normal human individuality. Wishing you light legs and deep sleep. Goodnight."),
    WeekStory(22, "Week 22 · Warm Papaya", "Good evening, mama. Have you noticed how quiet baby stays while you walk during the day, only to start a cheerful little dance the moment you lie down? At week twenty-two, your baby is about twenty-seven point eight centimeters long and weighs four hundred thirty grams, warm and tender like a ripe papaya. Your daytime footsteps rock them gently to sleep like a cozy cradle, so when you grow still at night, they wake up eager to chat with soft kicks. Whisper goodnight and invite them to drift off with you. Goodnight."),
    WeekStory(23, "Week 23 · Ruby Grapefruit", "Good evening, mama. Here is a heartwarming milestone tonight: your baby has officially passed the half-kilogram mark. At week twenty-three, weighing around five hundred grams, they are plump and joyful like a ruby grapefruit. Intricate blood vessels are branching across their developing lungs, and their keen little ears respond with tiny nudges to gentle music and familiar family voices. If your belly occasionally tightens briefly without pain and softens after resting with warm water, that is simply your uterus gently rehearsing. Goodnight."),
    WeekStory(24, "Week 24 · Sweet Corn", "Good evening, mama. Close your eyes and picture your little one resting peacefully inside. At week twenty-four, your baby measures about thirty centimeters long and weighs six hundred grams, golden and sweet like a fresh ear of corn. Their facial features already look wonderfully close to how they will appear at birth, complete with delicate eyelashes, while tiny air sacs multiply inside their lungs. As glucose screening approaches, eat balanced everyday meals without stress; steady vegetables, protein, and relaxed evening walks keep things smooth. Goodnight."),
    WeekStory(25, "Week 25 · Tender Cauliflower", "Good evening, mama. If dinner left your stomach feeling slightly full, prop an extra soft pillow behind your upper back tonight. At week twenty-five, your baby is around thirty-four point six centimeters long, fluffy and sweet like a head of tender cauliflower. Tiny capillaries are filling beneath their skin, lending them a healthy rosy blush, and their nostrils have opened to practice rhythmic breathing motions in warm fluid. Smaller, unhurried meals and a short stroll after dinner help keep heartburn far away. Sleep comfortably tonight. Goodnight."),
    WeekStory(26, "Week 26 · Crisp Lettuce", "Good evening, mama. A truly magical moment arrives this week: after months gently closed, your baby's eyelids are softly opening for the very first time. At week twenty-six, measuring about thirty-five point six centimeters, they are fresh and full like a crisp head of lettuce. Their retinas can sense gentle glows of light, and their growing legs sometimes press a playful little bump right against your hand. Vivid dreams or lighter sleep are simply your mind preparing warmly for motherhood. Rest easy together tonight. Goodnight."),
    WeekStory(27, "Week 27 · Round Red Cabbage", "Good evening, mama. You have arrived at the closing week of the second trimester; look how gracefully you have come this far. At week twenty-seven, your baby measures around thirty-six point six centimeters and nears nine hundred grams, snug and sturdy like a round red cabbage. Graceful folds are deepening across their clever brain, and you may occasionally feel soft rhythmic taps every few seconds for several minutes. Do not worry, because those are harmless little baby hiccups strengthening their tiny diaphragm. Smile softly and enjoy the moment. Goodnight."),
    WeekStory(28, "Week 28 · Glossy Eggplant", "Good evening, mama. Welcome gently into the third trimester, the final stretch before holding your baby in your arms. At week twenty-eight, your little one has crossed the one-kilogram milestone, smooth and plump like a glossy eggplant. Even more enchanting, scientists know babies now experience rapid eye movement sleep, meaning your baby curled warmly inside you is already dreaming sweet little dreams of their own. From this week on, a calm evening kick count after dinner becomes a comforting daily ritual. Sweet dreams to you both. Goodnight."),
    WeekStory(29, "Week 29 · Honey Pumpkin", "Good evening, mama. Lie comfortably on your side and tuck a soft pillow between your knees so your hips and lower back can truly relax. At week twenty-nine, your baby weighs around one point one five kilograms, round and sweet like a little honey pumpkin. Soft fat and sturdy muscles are rounding out their cheeks and limbs, making their stretches and nudges feel stronger every day. A warm foot soak and a gentle calf rub from your partner before bed will melt away evening heaviness. Sleep warm and cozy tonight. Goodnight."),
    WeekStory(30, "Week 30 · Garden Cabbage", "Good evening, mama. If stairs or quick conversations leave you catching your breath a little lately, sink back into your pillows and take it slow. At week thirty, your baby is about forty centimeters long and weighs roughly one point three kilograms, full and cozy like a garden cabbage. Their bone marrow has fully taken over making red blood cells, fine lanugo is fading, and soft hair continues growing on their little head. Even if baby is not head-down yet, plenty of roomy fluid gives them weeks to turn gracefully on their own. Goodnight."),
    WeekStory(31, "Week 31 · Young Coconut", "Good evening, mama. Let us give your hard-working hips and back some extra kindness tonight. At week thirty-one, your baby weighs about one point five kilograms, sturdy and sweet like a young green coconut. Billions of tiny connections are sparkling across their brain, and their little pupils now widen and narrow smoothly in response to light. Keeping your knees gently together when rolling over in bed, with a supportive pillow between them, makes turning feel much smoother. Wishing you effortless rest until dawn. Goodnight."),
    WeekStory(32, "Week 32 · Sweet Cantaloupe", "Good evening, mama. Rest both hands lightly on your round belly and feel the warm stillness beneath your palms. At week thirty-two, your baby measures around forty-two point four centimeters and weighs about one point seven kilograms, fragrant and round like a ripe cantaloupe. Tiny fingernails and toenails have grown right to the tips, and many babies begin settling gently head-down. Before fetal monitoring appointments, a light snack thirty minutes ahead helps wake baby up for happy wiggles. Rest softly tonight. Goodnight."),
    WeekStory(33, "Week 33 · Golden Pineapple", "Good evening, mama. Tonight, pause for a quiet moment to admire something extraordinary you are doing without even trying. At week thirty-three, weighing nearly one point nine kilograms like a sunny golden pineapple, your baby is receiving precious immune antibodies directly from you across the placenta, hand-weaving their very first shield of protection for their earliest months in the world. With cozier space inside, big somersaults shift into steady rolls and gentle pushes. As long as their daily rhythm stays familiar, all is calm and well. Goodnight."),
    WeekStory(34, "Week 34 · Honeydew Melon", "Good evening, mama. Breathe in a deep sense of peace tonight, because reaching thirty-four weeks is a wonderfully reassuring milestone. Your baby measures about forty-five centimeters and weighs over two point one kilograms, sweet and smooth like a netted melon. Their nervous system and lungs have crossed a major threshold of maturity, and soft white vernix keeps their skin velvety smooth. With your hospital bag packed neatly and ready by the door, you can rest each evening with a calm, unhurried heart. Goodnight."),
    WeekStory(35, "Week 35 · Dewy Melon", "Good evening, mama. Here in the home stretch, every extra nap and unhurried rest is pure love for your baby. At week thirty-five, weighing around two point four kilograms like a ripe honeydew melon, your baby's kidneys are fully mature and their little liver is ready for action. Over these final weeks, they will gain roughly twenty to thirty grams every single day, filling out those adorable chubby cheeks. Routine late swabs take only seconds and are painless, keeping birth day protected and smooth. Rest peacefully tonight. Goodnight."),
    WeekStory(36, "Week 36 · Ripe Papaya", "Good evening, mama. Have you noticed your breathing feeling slightly easier over the last few days? At week thirty-six, your baby stretches around forty-seven point four centimeters and weighs about two point six kilograms, full and lovely like a large ripe papaya. Many first babies begin settling lower into the pelvis around this week, stepping gently toward the starting line to meet you. Weekly checkups now keep close, caring watch, and your partner's phone stays close on full volume. Simply eat gently, rest deeply, and trust the journey. Goodnight."),
    WeekStory(37, "Week 37 · Sweet Winter Melon", "Good evening, mama. Scatter a handful of quiet celebration petals in your heart tonight, because at thirty-seven weeks, your baby is officially early term. Measuring around forty-eight point six centimeters and weighing close to two point nine kilograms, their lungs, swallowing, and temperature regulation are ready for the world, while they pass calm moments practicing thumb-sucking and blinking. Even if a scan notes a loose loop of cord near the neck, cords are springy and very common; steady daily kicks and regular checkups keep you well protected. Goodnight."),
    WeekStory(38, "Week 38 · Plump Squash", "Good evening, mama. Savor these precious quiet evenings while you and your little one still share the very same heartbeat. At week thirty-eight, your baby approaches fifty centimeters and weighs over three kilograms, snug and rosy. Their tiny vocal cords are completely ready to greet you and your partner with a bright, clear hello on arrival day. If a sudden nesting urge inspires you to organize the whole house, save your precious energy for birth and cheerfully direct your partner instead. Rest up and sleep sweetly. Goodnight."),
    WeekStory(39, "Week 39 · Baby Watermelon", "Good evening, mama. Welcome to thirty-nine weeks, full term and golden, when your baby may choose any sunny day or starry night to knock on the door. Averaging fifty centimeters and roughly three point two kilograms, round and sweet like a baby watermelon, their cheeks are plump and their brain keeps blooming. If friends keep asking for updates, hand messaging duty gladly to your partner, because most babies arrive on their own thoughtful schedule. Try a slow breath in for four seconds and out for six. Calm heart, sweet dreams. Goodnight."),
    WeekStory(40, "Week 40 · Sweet Watermelon", "Good evening, mama. You have arrived at week forty, the long-awaited week of meeting your little one face to face. Around fifty-one centimeters long and roughly three point four kilograms, full and joyful like a sweet summer watermelon, every single organ is ready as baby picks their favorite moment to meet the parents who love them most. Even if your due date passes quietly, good monitoring and steady kicks mean baby is completely safe. You have carried and loved them through two hundred eighty tender days. Trust your body, sleep deeply, and dream of that first sweet hello. Goodnight."),
]

YUE_STORIES: list[WeekStory] = [
    WeekStory(1, "第1週 · 奇妙起點", "準媽媽晚安，今晚輕輕合埋對眼，深呼吸一口氣，等成個人慢慢放鬆落嚟。懷孕第一週，係生命最奇妙嘅起點。醫學上會由上一次嚟經嘅第一日開始計，呢一刻你嘅卵巢入面，有一粒優勢卵泡正似春天嘅花蕾咁溫柔成長，靜靜等待同另一半相遇嘅神奇一刻。唔使糾結點解而家就計第一週，全世界醫院都係咁樣貼心計數。由今日開始，每日記得食一粒葉酸，同準爸爸一齊早啲瞓就最夠啦。早啲瞓啦，祝你今晚發個甜夢。"),
    WeekStory(2, "第2週 · 晶瑩露珠", "準媽媽晚安，忙咗成日辛苦啦，而家將腦入面嘅煩惱輕輕放低先。懷孕第二週嘅希望，就好似朝早樹葉上面一粒晶瑩剔透嘅小露珠，大約零點一二毫米，剛剛好係肉眼睇到嘅一點微光。呢個星期前後，成熟嘅卵子就會溫柔啟程，赴一場跨越時空嘅生命約會，令屬於你哋嘅生命密碼悄悄結合。排卵日子會跟住睡眠同心情自然郁動幾日，千萬唔好當成緊張功課，順其自然就係最好嘅迎接。早啲瞓啦，放鬆心情，今晚安心瞓個靚覺。"),
    WeekStory(3, "第3週 · 微米桑椹胚", "準媽媽晚安，冚好張暖笠笠嘅被，聽下今個星期悄悄發生嘅小奇蹟啦。懷孕第三週，小生命已經化成一粒大約零點二毫米嘅微米桑椹胚，正沿住輸卵管開開心心咁分裂成長，變成精緻嘅小囊胚，喺子宮入面搵緊最溫暖鬆軟嘅角落準備安家。如果你呢個星期未知懷孕前飲過一啖咖啡或者行咗好多路，千祈唔好自責緊張，早期穩穩留低嘅胚胎都有好強嘅自我修復力。由而家起食全熟乾淨嘅食物就得啦。早啲瞓啦，小種子正悄悄行近你，好夢。"),
    WeekStory(4, "第4週 · 小罌粟籽", "準媽媽晚安，先輕輕攬一攬自己，恭喜你正式展開準媽媽嘅奇妙旅程。懷孕第四週嘅 BB，已經穩穩紮根喺鬆軟嘅子宮內膜入面，大細得大約一毫米，好似一粒精緻可愛嘅小罌粟籽。唔好睇佢咁細粒，外層細胞已經好勤力咁編織緊將來嘅胎盤同羊膜囊，源源不斷送嚟好孕訊號。呢個星期驗孕棒見到淺淺粉紅印好正常，而家照超聲波仲未睇到孕囊，唔使急住撲去醫院，每日準時食葉酸、將生活節奏放慢半拍就最舒服。早啲瞓啦，祝你今晚好夢。"),
    WeekStory(5, "第5週 · 小芝麻", "準媽媽晚安，將燈光校暗少少，合埋眼靜靜感受肚入面嘅小奇蹟。懷孕第五週嘅 BB 大約兩毫米長，就好似一粒飽滿溫潤嘅小芝麻。雖然細細粒，但呢個星期係生命藍圖最動人嘅時刻，將來會變成大腦同脊髓嘅神經管正悄悄閉合，細細條原始心管亦已經隆起，儲緊力氣準備人生第一次心跳。呢個星期照超聲波未見到胎心完全正常，唔好上網睇啲嚇人帖比較數值，每日準時食葉酸、床頭擺啲梳打餅、早啲瞓就係最好嘅安胎。早啲瞓啦，好夢。"),
    WeekStory(6, "第6週 · 紅石榴籽", "準媽媽晚安，今日胃口係咪有少少挑剔呀，快啲攤落床好好休息一陣啦。懷孕第六週嘅 BB 長到大約五毫米，好似一粒晶瑩圓潤嘅紅石榴籽。呢個星期最令媽咪心動嘅好消息，係 BB 細細粒嘅原始心管開始有規律咁跳動，每分鐘一百到一百三十次，就好似一粒小種子發出清脆節拍。如果開始作悶孕吐，唔使擔心會餓親 BB，早期佢自帶好充足嘅營養，只要食得落、少食多餐唔好空肚就已經滿分啦。早啲瞓啦，願今晚舒舒服服一覺瞓到天光。"),
    WeekStory(7, "第7週 · 飽滿藍莓", "準媽媽晚安，放低成日嘅疲累，聽我輕輕講下第七週嘅 BB。而家嘅佢大約十毫米長，已經大到似一粒圓碌碌、飽滿嘅小藍莓啦。小藍莓好勤力㗎，佢嘅大腦皮層每分鐘都誕生緊以萬計嘅神經元，小手仔同小腳仔亦長出咗似得意小船槳咁嘅嫩芽。呢段時間因為荷爾蒙變化，你可能會容易眼濕濕或者對氣味好敏感，呢啲都係身體認真保護 BB 嘅表現，覺得委屈就挨喺準爸爸膊頭休息陣啦。早啲瞓啦，你已經做得好叻，祝今晚甜夢。"),
    WeekStory(8, "第8週 · 嬌嫩覆盆子", "準媽媽晚安，今晚將對腳伸直放平，等暖笠笠嘅睡意包住你。懷孕第八週嘅 BB 長到大約十六毫米，就好似一粒甜美可愛嘅覆盆子。佢後面條小尾巴正悄悄退化，手指仔同腳趾仔開始分節，小鼻尖同上嘴唇嘅輪廓都慢慢現形，間唔中仲會趁你唔覺意，喺暖暖嘅羊水入面輕輕伸個懶腰。見到胎心胎芽之後，就唔使再係咁抽血盯住數值嚇自己啦，超聲波入面穩穩跳動嘅小生命先係最可靠嘅定心丸。早啲瞓啦，祝你今晚一覺好眠到天光。"),
    WeekStory(9, "第9週 · 飽滿紅車厘子", "準媽媽晚安，輕輕摸一摸自己個肚，同肚入面嘅寶貝講聲晚安啦。懷孕第九週嘅 BB 已經長到大約二十三毫米，好似一粒晶瑩飽滿嘅紅車厘子咁可愛。呢個星期係一個好犀利嘅里程碑，BB 心臟四個心室已經基本分隔完成，喺醫學上，佢正式由胚胎期邁入真正嘅胎兒期啦。如果呢幾日仲係覺得好攰或者有少少反胃，記得八到十週往往係早孕不適嘅最後一個小高峰，捱多兩三個星期，胎盤接手後胃口就會慢慢好返。早啲瞓啦，同紅車厘子一齊發個好夢。"),
    WeekStory(10, "第10週 · 甜潤小柑桔", "準媽媽晚安，今晚臨瞓前先喺心入面俾個大讚自己啦。懷孕第十週嘅 BB 身長大約三十一毫米，好似一粒圓鼓鼓、香噴噴嘅小柑桔。經過呢十個星期日夜不停嘅精雕細琢，BB 嘅大腦、心臟、肝腎同腸胃都已經完成咗基礎搭建，連細細粒嘅乳牙牙蕾都悄悄收埋喺牙肉下面。平安行過第十週，代表最敏感嘅器官分化期已經穩穩過關，之後嘅日子佢主要負責開開心心咁長高長肉。早啲瞓啦，多謝你咁溫柔守護佢，今晚安心入夢啦。"),
    WeekStory(11, "第11週 · 軟糯無花果", "準媽媽晚安，捐入熟識嘅被竇入面，一齊聽下第十一週嘅小驚喜。而家嘅 BB 大約四十一毫米長，似一粒清甜軟糯嘅無花果。佢嘅手指同腳趾已經完全分開，小頭仔佔咗身長差唔多一半，聰明嘅大腦飛快成長，佢會喺暖洋洋嘅羊水度握實小拳頭、伸懶腰，仲會打思噎練習呼吸。今個星期開始迎來頸皮超聲波嘅黃金窗口，檢查輕鬆又唔痛，唔使緊張，準爸爸會提早幫你預備好暖奶同早餐。早啲瞓啦，放鬆心情，今晚瞓得香甜啲。"),
    WeekStory(12, "第12週 · 清香青檸", "準媽媽晚安，恭喜你好快就順利通關成個孕早期啦。懷孕第十二週嘅 BB 長到大約五十四毫米，重約十四克，似一粒清新爽朗嘅青檸。呢個星期胎盤正式全面上崗，穩穩接管營養同荷爾蒙供給，BB 唔單止學識咗吸吮反射，細細個腎臟亦開始認真開工。以前好辛苦嘅晨吐同極度眼瞓，正似退潮咁慢慢散去，建檔驗血報告如果見到白血球微高，多數係孕期正常生理變化，安心交俾醫生核對就得。早啲瞓啦，聽日胃口會更清爽，好夢。"),
    WeekStory(13, "第13週 · 水嫩蜜桃", "準媽媽晚安，今晚嘅空氣份外溫柔，因為最舒服嘅孕中期就喺眼前啦。懷孕第十三週嘅 BB 長到大約七十四毫米，就好似一粒水嫩粉潤嘅小蜜桃。最浪漫嘅係，佢嬌小嘅手指頭上面已經生出咗全世界獨一無二嘅指紋，聲帶開始萌芽，骨頭亦慢慢變硬變結實。精神開始返嚟嘅夜晚，可以叫準爸爸用溫和潤膚露幫你輕輕搽下肚皮，順便傾下日頭嘅開心事。早啲瞓啦，帶住甜甜嘅笑容，同蜜桃 BB 一齊入夢鄉啦。"),
    WeekStory(14, "第14週 · 飽滿黃檸檬", "準媽媽晚安，歡迎正式踏入成個孕期最輕鬆明朗嘅孕中期。懷孕第十四週嘅 BB 身長大約八點七厘米，似一粒陽光飽滿嘅黃檸檬。佢皮膚上面生咗一層又幼又軟嘅小胎毛幫自己保暖，喺暖呼呼嘅羊水入面，佢仲會好百厭咁皺眉頭、瞇下眼，練習各種得意嘅小表情。而家胃口慢慢回暖，日頭天氣好去樹蔭下面慢行二十分鐘，既舒緩心情又幫到夜晚瞓得好。早啲瞓啦，等溫柔夜色陪你安穩入睡，好夢。"),
    WeekStory(15, "第15週 · 脆甜蘋果", "準媽媽晚安，打側身搵個最舒服嘅姿勢，攝好鬆軟嘅攬枕先。懷孕第十五週嘅 BB 已經長到大約十厘米，好似一粒脆甜圓潤嘅紅富士蘋果。佢對小腿終於長過手臂，全身小關節都可以靈活郁動，雖然眼皮仲緊緊合埋，但已經感受到外面透過肚皮照入嚟嘅柔和微光。近期無論做中期唐篩定無創檢查，放寬心跟步驟完成就得，絕大多數 BB 都似小蘋果咁健康平安。早啲瞓啦，將所有小擔心交俾夜風，好好瞓啦。"),
    WeekStory(16, "第16週 · 軟綿牛油果", "準媽媽晚安，今晚講嘢可以再輕柔啲，因為有位小小聽眾正豎起耳仔認真聽緊。懷孕第十六週嘅 BB 體重去到一百克，似一粒溫潤飽滿嘅牛油果。佢耳仔入面嘅聽小骨正慢慢硬化，已經隱隱約約聽到媽咪撲通撲通嘅心跳聲同溫柔說話，得閒冇事做仲會伸小手捉住臍帶當玩具玩。呢個星期未感覺到胎動完全正常，第一胎媽咪多數要十八到二十週先會清晰捉到嗰份小驚喜。早啲瞓啦，叫準爸爸挨近肚皮講聲晚安啦，好夢。"),
    WeekStory(17, "第17週 · 清甜秋月梨", "準媽媽晚安，辛苦帶住寶貝行咗成日，快啲等腰背喺床上徹底放鬆舒展開啦。懷孕第十七週嘅 BB 大約十三厘米長，似一粒清甜多汁嘅秋月梨。呢個星期佢開始喺皮下儲起珍貴嘅褐色脂肪，係出世之後幫佢保暖嘅小小暖爐，連住你哋嘅臍帶亦變得更粗壯結實。起身或者轉身時下腹兩側間唔中覺得有少少拉扯感，多數係子宮韌帶溫柔拉伸緊，動作慢少少換個姿勢休息幾十秒就無事。早啲瞓啦，今晚好好休息，好夢。"),
    WeekStory(18, "第18週 · 脆嫩甜彩椒", "準媽媽晚安，今晚唔使為睡姿煩惱，點樣舒服就點樣瞓啦。懷孕第十八週嘅 BB 長到大約十四厘米，好似一隻飽滿清甜嘅彩椒。佢幼細嘅神經纖維正包上一層保護髓鞘，令大腦訊號傳得又快又穩，而且佢已經有自己嘅瞓覺同醒覺小規律，醒住嗰陣伸腿轉身不知幾精靈。好多媽咪以為一定要成晚死板向左側睡，其實只要避免長時間平躺，左右側交替瞓完全安全，背後墊實攬枕就瞓得好香。早啲瞓啦，一覺瞓到天光。"),
    WeekStory(19, "第19週 · 香甜大芒果", "準媽媽晚安，臨瞓前有冇用暖水浸下腳呀，而家等對腳暖笠笠咁舒展開啦。懷孕第十九週嘅 BB 長到大約十五點三厘米，似一粒香氣四溢嘅大芒果。神奇嘅係，佢皮膚表面開始分泌一層乳白色嘅天然保護霜，叫做胎脂，溫柔保護佢幼嫩嘅皮膚，浸喺羊水入面都依然滑溜溜。如果半夜小腿肚間唔中抽筋，記得輕輕將腳尖向膝頭方向勾返起，千祈唔好繃直腳尖，或者拍醒準爸爸幫你溫柔按摩。早啲瞓啦，好夢。"),
    WeekStory(20, "第20週 · 香甜香蕉", "準媽媽晚安，今日係一個值得靜靜慶祝嘅好日子，十月懷胎正式行過一半啦。懷孕第二十週嘅 BB 由頭頂到腳跟全長大約二十五厘米，重約三百克，好似一條弧度得意嘅香甜香蕉。佢吞羊水嘅本領越嚟越熟練，靈敏嘅小味蕾甚至嚐得出羊水入面媽咪啱啱食過嘅食物香氣。好快就做結構超聲波，唔使空肚亦唔使忍尿，如果檢查時 BB 怕醜趴低要出去行個圈食粒黑朱古力，好常見㗎，完全唔使擔心。早啲瞓啦，辛苦你啦，好夢。"),
    WeekStory(21, "第21週 · 脆甜紅蘿蔔", "準媽媽晚安，如果傍晚覺得腳眼有少少腫脹，今晚可以用軟枕頭墊高少少小腿休息。懷孕第二十一週嘅 BB 全長大約二十六點七厘米，似一條挺拔脆甜嘅紅蘿蔔。佢精緻嘅眉毛仔同眼皮已經清清楚楚，小小骨髓亦開始接棒做造血主力，肚皮入面唔時傳嚟輕輕一踢，係 BB 驕傲咁向你報平安。超聲波報告如果見到頭圍或腿骨相差幾日，只係切面量度嘅正常浮動，喺範圍入面都係勻稱靚 BB。早啲瞓啦，祝今晚雙腿輕盈好夢。"),
    WeekStory(22, "第22週 · 溫潤小木瓜", "準媽媽晚安，係咪日頭你行街嗰陣 BB 好乖好靜，一到夜晚你攤落床佢就開始開小小派對呢。懷孕第二十二週嘅 BB 全長大約二十七點八厘米，重約四百三十克，似一粒溫潤香甜嘅小木瓜。原來佢內耳平衡覺已經成熟，日頭你走路嘅節奏似輕輕搖籃哄到佢瞓著，夜晚你一停落嚟，佢就精靈咁踢下小腳搵媽咪傾偈。再過兩週做飲糖水測試，平時唔使刻意餓肚戒飯，將三分一白米換成糙米燕麥就好穩陣。早啲瞓啦，好夢。"),
    WeekStory(23, "第23週 · 飽滿紅西柚", "準媽媽晚安，今晚同你報一個好有份量嘅喜訊，你嘅 BB 正式突破一斤大關啦。懷孕第二十三週嘅佢重約五百克，好似一粒圓潤飽滿嘅紅心西柚。佢肺部幼密嘅血管網正飛快鋪開，對耳仔越嚟越靈敏，聽到輕柔音樂同爸爸媽媽熟悉嘅聲音，成日都會輕輕郁一下回應你。如果偶爾覺得個肚局部繃緊十幾秒，唔痛，飲啖暖水打側休息陣就鬆返，嗰啲係溫和嘅假性宮縮幫子宮熱身，唔使緊張。早啲瞓啦，好夢。"),
    WeekStory(24, "第24週 · 金黃甜粟米", "準媽媽晚安，輕輕合埋眼，想像一下 BB 而家嘅得意樣啦。懷孕第二十四週嘅佢全長大約三十厘米，重約六百克，好似一條金黃飽滿嘅甜粟米。佢塊細細塊臉蛋上面嘅五官差唔多同出世時一模一樣，生咗幼幼嘅眼睫毛，肺部小氣囊亦加速成型。呢段時間做糖耐量測試唔好有心理負擔，驗前三日照常食飯，就算指數微微偏高，絕大多數媽咪靠先菜再肉後雜糧飯加飯後散步都能夠穩穩控好。早啲瞓啦，深深放鬆入眠啦。"),
    WeekStory(25, "第25週 · 嫩白椰菜花", "準媽媽晚安，如果食完晚飯覺得個胃有少少頂住，今晚可以將上半身嘅枕頭墊高少少瞓。懷孕第二十五週嘅 BB 全長大約三十四點六厘米，似一朵鬆軟可愛嘅嫩白椰菜花。隨住皮下微絲血管充盈起嚟，佢嘅皮膚由透明慢慢染上健康紅潤嘅粉紅色，小小鼻窿已經暢通，喺羊水度認真練習有節奏嘅呼吸動作。孕中後期少食多餐、每餐七分飽，飯後稍微企陣慢行一陣先攤低，就可以將火燒心擋喺門外。早啲瞓啦，好夢。"),
    WeekStory(26, "第26週 · 脆嫩西生菜", "準媽媽晚安，今個星期有一個特別溫柔嘅時刻，BB 合埋咗幾個月嘅小眼睛終於慢慢睜開啦。懷孕第二十六週嘅佢全長大約三十五點六厘米，似一棵水靈脆嫩嘅西生菜。佢嘅視網膜開始感受到柔和光線，力氣亦越嚟越足，間唔中伸一伸小腳板就會將媽咪肚皮頂起一個得意小包。最近如果覺得瞓得淺啲或者特別多夢，唔使擔心，係大腦喺潛意識度溫柔預演緊做媽咪嘅角色，平時留意血壓平穩就得。早啲瞓啦，好夢。"),
    WeekStory(27, "第27週 · 圓潤紫椰菜", "準媽媽晚安，我哋正企喺孕中期最後一站，回頭睇一路行過嚟真係好唔容易。懷孕第二十七週嘅 BB 全長大約三十六點六厘米，重近九百克，似一粒圓潤實淨嘅紫椰菜。佢聰明嘅大腦表面開始刻畫出深淺不一嘅腦溝回，有時你仲會覺得肚入面好似小秒針咁，每隔兩三秒輕輕跳一下、持續幾分鐘。唔使驚，完全唔係缺氧，只係小傢伙飲羊水太落力打起思噎，正努力鍛鍊緊膈肌，笑住摸下肚皮陪佢玩陣啦。早啲瞓啦，好夢。"),
    WeekStory(28, "第28週 · 紫亮大茄子", "準媽媽晚安，歡迎溫柔踏入孕晚期，距離真正攬實 BB 又行近咗一大步。懷孕第二十八週嘅 BB 體重正式突破一公斤，似一隻紫亮飽滿嘅大茄子。最浪漫嘅係，科學家發現呢個星期嘅 BB 喺瞓覺時已經出現快速眼動期，換句話講，呢一刻捲喺你暖暖肚入面嘅佢，正甜甜咁發緊屬於自己嘅小美夢。由今個星期起可以養成晚飯後打側溫柔數胎動嘅習慣，五分鐘內連續郁動合併算一次，輕鬆又安心。早啲瞓啦，願母子今晚發同一個好夢。"),
    WeekStory(29, "第29週 · 奶油小南瓜", "準媽媽晚安，打側身喺兩個膝頭之間夾個軟枕頭，等辛勞咗成日嘅腰背鬆一口大氣啦。懷孕第二十九週嘅 BB 重約一點一五公斤，似一隻圓滾滾、甜絲絲嘅奶油南瓜。佢皮下嘅白色脂肪同肌肉正飛快充盈，塊臉仔唔再皺巴巴，踢腳同伸手踭嘅力氣亦越嚟越有勁。孕晚期腸胃郁動慢咗，日頭多食綠葉菜、朝早飲杯暖水，夜晚叫準爸爸準備盆暖水幫你浸下腳、輕輕按鬆小腿肚，成個人都會輕鬆好多。早啲瞓啦，好夢。"),
    WeekStory(30, "第30週 · 大圓椰菜", "準媽媽晚安，日頭行樓梯或者講嘢急咗少少，係咪偶爾覺得有啲喘氣呢，快啲攤低緩一緩啦。懷孕第三十週嘅 BB 全長大約四十厘米，重約一點三公斤，似一棵飽滿厚實嘅大圓椰菜。而家嘅佢好獨立，全身紅血球已經全部由自己骨髓製造，幼軟嘅胎毛慢慢退去，小頭仔上面嘅頭髮越生越濃密。就算今個星期照超聲波胎位未算頭向下都唔使焦慮，羊水空間仲好充裕，好多聰明 BB 會喺三十二到三十四週自己優雅轉身。早啲瞓啦，好夢。"),
    WeekStory(31, "第31週 · 清甜大青椰", "準媽媽晚安，今日有冇好好錫住自己嘅骨盆同腰背呀。懷孕第三十一週嘅 BB 體重長到三斤，似一粒圓潤清甜嘅大青椰。佢大腦神經突觸正爆發式飛快連接，細細粒瞳孔亦已經好似大人咁，隨住光線明暗自然收縮放大。如果轉身或者落床時大髀罅有少少痠軟，記住幾個護身小口訣：坐低著鞋著褲，落床時好似美人魚咁合埋雙膝一齊轉身，夜晚兩膝之間攝實厚枕頭，會舒服好多。早啲瞓啦，願今晚轉身輕鬆，一覺到天光。"),
    WeekStory(32, "第32週 · 飽滿哈密瓜", "準媽媽晚安，輕輕撫摸圓潤嘅肚皮，感受掌心下面暖笠笠嘅陪伴。懷孕第三十二週嘅 BB 全長大約四十二點四厘米，重約一點七公斤，似一粒香氣濃郁嘅飽滿哈密瓜。佢幼細嘅手指甲同腳趾甲已經穩穩生滿指尖，大多數 BB 亦開始優雅轉身，將小頭仔向下準備將來入盆。由呢個星期起會陸續做胎心監護，提早半個鐘食少少茶點令 BB 醒住互動，就算佢咁啱貪睡要加時重做，都完全唔使緊張。早啲瞓啦，祝你同哈密瓜 BB 今晚甜夢。"),
    WeekStory(33, "第33週 · 金黃大菠蘿", "準媽媽晚安，今晚要靜靜讚下你，因為你正做緊一件超級偉大嘅事。懷孕第三十三週嘅 BB 重約一點九公斤，似一個飽滿香甜嘅金黃菠蘿。就喺呢一刻，你體內嘅免疫抗體正透過胎盤源源不絕傳俾 BB，為佢出世後頭六個月，親手織好人生第一件天然免疫保護鎧甲。因為子宮空間變緊湊，胎動由大翻滾變成沉穩嘅頂屁股同推小腳，只要每日節奏如常，就代表佢舒服又安穩。早啲瞓啦，偉大又溫柔嘅媽咪，好夢。"),
    WeekStory(34, "第34週 · 甜脆網紋瓜", "準媽媽晚安，先深吸一口安心嘅空氣，滿三十四週係一個特別踏實嘅安全里程碑。懷孕第三十四週嘅 BB 全長大約四十五厘米，體重超過四斤三兩，似一粒精緻甜脆嘅網紋瓜。佢嘅中樞神經系統同肺部成熟度已經跨過重要門檻，厚厚嘅白色胎脂將佢皮膚養到滑溜粉嫩。走佬袋早就整整齊齊執好擺喺屋企顯眼位，準爸爸亦練熟晒點拎，心入面有底嘅日子，每一晚都可以瞓得份外坦然。早啲瞓啦，今夜安睡香甜。"),
    WeekStory(35, "第35週 · 蜜露甜瓜", "準媽媽晚安，去到孕晚期嘅衝刺階段，每日多休息一陣都係對 BB 最好嘅愛惜。懷孕第三十五週嘅 BB 重約兩點四公斤，似一粒飽滿水潤嘅蜜露甜瓜。佢嘅小腎臟已經完全發育成熟，肝臟亦從容處理代謝物，接落嚟呢幾個星期，佢每日會穩穩長肉二三十克，為第一次見面儲滿元氣。近期嘅鏈球菌篩查只係幼棉棒輕拭幾秒，完全唔痛，就算結果陽性，分娩時用安全抗生素就能穩穩守護 BB。早啲瞓啦，放低顧慮，今晚好好瞓啦。"),
    WeekStory(36, "第36週 · 清爽大木瓜", "準媽媽晚安，呢幾日係咪覺得胸口忽然鬆快咗好多，呼吸都比前陣子順暢咗呢。懷孕第三十六週嘅 BB 全長大約四十七點四厘米，重約五斤二兩，似一個圓潤豐滿嘅大木瓜。好多第一胎 BB 會喺今個星期開始將小頭仔輕輕沉入骨盆入口，即係大家常講嘅入盆，佢正一步步向見面起點行近。由而家起產檢改成每週一次，準爸爸部電話亦會全天候開聲待命，記住穿水同規律陣痛訊號，其餘只管安心食瞓。早啲瞓啦，好夢。"),
    WeekStory(37, "第37週 · 清香小冬瓜", "準媽媽晚安，喺心底撒一把溫柔花瓣啦，恭喜你滿三十七週，BB 正式足月啦。而家嘅佢全長大約四十八點六厘米，重近五斤七兩，似一段圓實清香嘅小冬瓜。佢嘅肺部、吞嚥同體溫調節系統已經準備就緒，靜靜地嗰陣仲會喺肚入面嘆世界，練習啜手指公同眨眼睛。就算超聲波話臍帶繞頸一圈都唔使驚，臍帶有彈性又好常見，每日準時數好胎動、安心做胎監，靜靜等瓜熟蒂落就得。早啲瞓啦，足月小寶貝，好夢。"),
    WeekStory(38, "第38週 · 圓潤小冬瓜", "準媽媽晚安，好好享受下呢段只屬於你哋母子合體獨處嘅珍貴寧靜時光啦。懷孕第三十八週嘅 BB 身長已經接近五十厘米，體重超過六斤，似一隻圓潤沉實嘅小冬瓜。佢細細條聲帶已經發育完善，正悄悄練習發聲，準備嚟到呢個世界嘅第一秒，用響亮清脆嘅喊聲同爸爸媽媽打招呼。如果呢幾日突然好想將屋企執到立立令，千祈唔好爬高彎腰整親自己，留返體力生 BB，開開心心指揮準爸爸郁手就最啱。早啲瞓啦，養足精神，好夢。"),
    WeekStory(39, "第39週 · 飽滿小西瓜", "準媽媽晚安，歡迎嚟到三十九週完全足月嘅黃金週，BB 隨時可能會揀個靚日子嚟拍門啦。而家嘅佢平均身長五十點七厘米，重約六斤半，似一個圓鼓鼓嘅飽滿小西瓜，皮下脂肪圓潤可愛，大腦仲係飛快成長緊。如果親戚朋友開始係咁問生咗未，大大方方將公關工作交俾準爸爸處理啦，因為只有極少數 BB 啱啱好喺預產期當日出世。臨瞓輕輕練下鼻吸四秒、似吹蠟燭咁慢呼六秒嘅深呼吸，個心即刻靜落嚟。早啲瞓啦，好夢。"),
    WeekStory(40, "第40週 · 甜蜜大西瓜", "準媽媽晚安，終於行到第四十週呢個滿懷期盼嘅重逢週啦。你嘅 BB 而家身長大約五十一厘米，重約六點八到七斤，似一個沉甸甸嘅甜蜜大西瓜，全身器官都已經準備妥當，正揀一個最合心意嘅良辰吉時，嚟見全世界最錫佢嘅爸爸媽媽。就算去到預產期當日仲未作動都完全安全，只要胎心監護、羊水同胎動都正常，醫生會穩穩陪你跟進守護。你已經咁溫柔勇敢咁陪咗佢足足二百八十日，信自己嘅身體，今晚安心瞓個好覺，迎接嗰聲最美妙嘅初啼啦。早啲瞓啦，好夢。"),
]

STORIES_BY_LANG: dict[str, list[WeekStory]] = {
    "en": EN_STORIES,
    "zh-HK": YUE_STORIES,
}


def load_api_key(env_file: pathlib.Path | None) -> str:
    for var in ("MOMBENCH_TTS_API_KEY", "GEMINI_API_KEY", "GOOGLE_API_KEY"):
        val = os.environ.get(var, "").strip()
        if val:
            return val
    if env_file and env_file.is_file():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            for prefix in ("GEMINI_API_KEY=", "GOOGLE_API_KEY=", "MOMBENCH_TTS_API_KEY="):
                if line.startswith(prefix):
                    v = line.split("=", 1)[1].strip().strip('"').strip("'")
                    if v:
                        return v
    raise RuntimeError(
        "Missing Gemini API key. Set GEMINI_API_KEY or GOOGLE_API_KEY in the environment or pass --env-file."
    )


def find_ffmpeg_and_ffprobe() -> tuple[str, str | None]:
    ffmpeg_path = shutil.which("ffmpeg")
    if not ffmpeg_path:
        raise RuntimeError("ffmpeg not found on PATH")
    ffprobe_path = shutil.which("ffprobe")
    if not ffprobe_path:
        cand = pathlib.Path(ffmpeg_path).with_name("ffprobe.exe" if os.name == "nt" else "ffprobe")
        if cand.exists():
            ffprobe_path = str(cand)
    return ffmpeg_path, ffprobe_path


def probe_duration(mp3_path: pathlib.Path, ffmpeg_path: str, ffprobe_path: str | None) -> float:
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
        if proc.returncode == 0 and proc.stdout.strip():
            return float(proc.stdout.strip())
    proc = subprocess.run(
        [ffmpeg_path, "-hide_banner", "-i", str(mp3_path)],
        capture_output=True,
        text=True,
        check=False,
    )
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", proc.stderr)
    if m:
        return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
    raise RuntimeError(f"Could not probe duration of {mp3_path}")


def is_valid_mp3(mp3_path: pathlib.Path, ffmpeg_path: str, ffprobe_path: str | None) -> tuple[bool, float, int]:
    if not mp3_path.exists():
        return False, 0.0, 0
    size = mp3_path.stat().st_size
    if size < MIN_MP3_BYTES:
        return False, 0.0, size
    try:
        dur = probe_duration(mp3_path, ffmpeg_path, ffprobe_path)
    except Exception:
        return False, 0.0, size
    if not (MIN_DURATION_SEC <= dur <= MAX_DURATION_SEC):
        return False, dur, size
    return True, dur, size


def build_generate_request(story: WeekStory, lang: str) -> dict[str, Any]:
    cfg = LANG_CONFIG[lang]
    speech_cfg: dict[str, Any] = {
        "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE_NAME}},
    }
    if cfg["language_code"]:
        speech_cfg["languageCode"] = cfg["language_code"]
    return {
        "contents": [{"role": "user", "parts": [{"text": story.script}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": speech_cfg,
        },
    }


def encode_raw_audio_to_mp3(
    raw_audio: bytes,
    mime_type: str,
    out_mp3: pathlib.Path,
    title: str,
    ffmpeg_path: str,
) -> None:
    is_wav = raw_audio[:4] == b"RIFF" and raw_audio[8:12] == b"WAVE"
    rate_match = re.search(r"rate=(\d+)", mime_type, flags=re.IGNORECASE)
    sample_rate = int(rate_match.group(1)) if rate_match else 24000

    with tempfile.NamedTemporaryFile(suffix=".raw", delete=False) as tf:
        raw_path = pathlib.Path(tf.name)
        tf.write(raw_audio)

    tmp_out = out_mp3.with_name(f".{out_mp3.stem}.tmp.mp3")
    try:
        in_args = ["-i", str(raw_path)] if is_wav else ["-f", "s16le", "-ar", str(sample_rate), "-ac", "1", "-i", str(raw_path)]
        # Gentle silence trimming on outer edges only, 48kbps mono 24kHz MP3, zero personal metadata
        proc = subprocess.run(
            [
                ffmpeg_path,
                "-y",
                "-v",
                "error",
                *in_args,
                "-vn",
                "-af",
                "silenceremove=start_periods=1:start_silence=0.08:start_threshold=-42dB",
                "-c:a",
                "libmp3lame",
                "-b:a",
                "48k",
                "-ac",
                "1",
                "-ar",
                "24000",
                "-map_metadata",
                "-1",
                "-metadata",
                f"title={title}",
                "-metadata",
                "artist=MomBench",
                str(tmp_out),
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        if proc.returncode != 0:
            raise RuntimeError(f"ffmpeg failed for {out_mp3.name}: {proc.stderr[:240]}")
        tmp_out.replace(out_mp3)
    finally:
        raw_path.unlink(missing_ok=True)
        if tmp_out.exists():
            tmp_out.unlink(missing_ok=True)


def http_json(url: str, api_key: str, method: str = "GET", payload: dict[str, Any] | None = None, extra_headers: dict[str, str] | None = None, timeout: int = 120) -> tuple[dict[str, Any], dict[str, str]]:
    headers = {"x-goog-api-key": api_key}
    if extra_headers:
        headers.update(extra_headers)
    data = None
    if payload is not None:
        headers.setdefault("Content-Type", "application/json")
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            hdrs = {k.lower(): v for k, v in resp.headers.items()}
            body = resp.read().decode("utf-8")
            return (json.loads(body) if body.strip() else {}), hdrs
    except urllib.error.HTTPError as exc:
        err = exc.read().decode("utf-8", errors="replace")[:500]
        raise RuntimeError(f"{method} {url} -> HTTP {exc.code}: {err}") from None


def upload_jsonl_file(jsonl_path: pathlib.Path, display_name: str, api_key: str) -> str:
    size = jsonl_path.stat().st_size
    _, hdrs = http_json(
        f"{API_BASE}/upload/v1beta/files",
        api_key=api_key,
        method="POST",
        payload={"file": {"display_name": display_name}},
        extra_headers={
            "X-Goog-Upload-Protocol": "resumable",
            "X-Goog-Upload-Command": "start",
            "X-Goog-Upload-Header-Content-Length": str(size),
            "X-Goog-Upload-Header-Content-Type": "application/jsonl",
        },
        timeout=60,
    )
    upload_url = hdrs.get("x-goog-upload-url")
    if not upload_url:
        raise RuntimeError("Missing x-goog-upload-url header from Files API")
    raw_bytes = jsonl_path.read_bytes()
    req = urllib.request.Request(
        upload_url,
        data=raw_bytes,
        headers={
            "X-Goog-Upload-Command": "upload, finalize",
            "X-Goog-Upload-Offset": "0",
            "Content-Length": str(size),
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=180) as resp:
        res = json.loads(resp.read().decode("utf-8"))
    return str(res["file"]["name"])


def extract_responses_file(batch_obj: dict[str, Any]) -> str | None:
    meta = batch_obj.get("metadata") or {}
    resp = batch_obj.get("response") or {}
    for src in (resp, meta, meta.get("output") or {}, resp.get("output") or {}):
        if isinstance(src, dict):
            for k in ("responsesFile", "responses_file"):
                if src.get(k):
                    return str(src[k])
    return None


def download_batch_responses(responses_file: str, api_key: str, dest: pathlib.Path) -> None:
    url = f"{API_BASE}/download/v1beta/{responses_file}:download?alt=media"
    req = urllib.request.Request(url, headers={"x-goog-api-key": api_key}, method="GET")
    with urllib.request.urlopen(req, timeout=600) as resp, dest.open("wb") as out:
        while True:
            chunk = resp.read(1 << 20)
            if not chunk:
                break
            out.write(chunk)


def run_batch(
    langs: list[str],
    api_key: str,
    ffmpeg_path: str,
    ffprobe_path: str | None,
    force: bool,
    poll_sec: int,
) -> None:
    pending: dict[str, tuple[str, WeekStory, pathlib.Path]] = {}
    for lang in langs:
        cfg = LANG_CONFIG[lang]
        out_dir = AUDIO_ROOT / cfg["subdir"]
        out_dir.mkdir(parents=True, exist_ok=True)
        for st in STORIES_BY_LANG[lang]:
            mp3_path = out_dir / f"week-{st.week:02d}.mp3"
            if not force:
                ok, _, _ = is_valid_mp3(mp3_path, ffmpeg_path, ffprobe_path)
                if ok:
                    continue
            key = f"{lang}-w{st.week:02d}"
            pending[key] = (lang, st, mp3_path)

    if pending:
        stamp = time.strftime("%Y%m%d-%H%M%S")
        with tempfile.TemporaryDirectory(prefix="mombench-tts-batch-") as td:
            work = pathlib.Path(td)
            req_jsonl = work / "requests.jsonl"
            with req_jsonl.open("w", encoding="utf-8") as f:
                for key, (lang, st, _) in pending.items():
                    rec = {"key": key, "request": build_generate_request(st, lang)}
                    f.write(json.dumps(rec, ensure_ascii=False) + "\n")

            display = f"mombench-tts-{stamp}"
            file_name = upload_jsonl_file(req_jsonl, display, api_key)
            batch_res, _ = http_json(
                f"{API_BASE}/v1beta/models/{MODEL}:batchGenerateContent",
                api_key=api_key,
                method="POST",
                payload={"batch": {"display_name": display, "input_config": {"file_name": file_name}}},
                timeout=60,
            )
            batch_name = str(batch_res["name"])
            print(f"[batch] Submitted {len(pending)} stories to {MODEL} ({VOICE_NAME}): {batch_name}", flush=True)

            batch_obj: dict[str, Any] = {}
            while True:
                batch_obj, _ = http_json(f"{API_BASE}/v1beta/{batch_name}", api_key=api_key, timeout=60)
                meta = batch_obj.get("metadata") or batch_obj
                state = str(meta.get("state") or batch_obj.get("state") or "UNKNOWN")
                stats = meta.get("batchStats") or meta.get("batch_stats") or {}
                print(f"[batch {time.strftime('%H:%M:%S')}] {state} {json.dumps(stats)}", flush=True)
                if state in DONE_STATES:
                    break
                if state in FAILED_STATES:
                    raise RuntimeError(f"Batch ended with state={state}: {json.dumps(batch_obj.get('error', {}))[:400]}")
                time.sleep(poll_sec)

            rf = extract_responses_file(batch_obj)
            if not rf:
                raise RuntimeError("Batch succeeded but responsesFile missing in response payload")
            resp_jsonl = work / "responses.jsonl"
            download_batch_responses(rf, api_key, resp_jsonl)

            ok_count = 0
            failed_keys: list[str] = []
            with resp_jsonl.open("r", encoding="utf-8") as f:
                for line in f:
                    if not line.strip():
                        continue
                    rec = json.loads(line)
                    key = str(rec.get("key") or "")
                    if key not in pending:
                        continue
                    lang, st, mp3_path = pending[key]
                    try:
                        parts = rec["response"]["candidates"][0]["content"]["parts"]
                        chunks: list[bytes] = []
                        mime = ""
                        for p in parts:
                            inl = p.get("inlineData")
                            if inl and inl.get("data"):
                                if not mime:
                                    mime = str(inl.get("mimeType") or "")
                                chunks.append(base64.b64decode(inl["data"]))
                        raw = b"".join(chunks)
                        if len(raw) < 8_000:
                            raise RuntimeError(f"Audio payload too short ({len(raw)} bytes)")
                        encode_raw_audio_to_mp3(raw, mime, mp3_path, st.title, ffmpeg_path)
                        valid, dur, sz = is_valid_mp3(mp3_path, ffmpeg_path, ffprobe_path)
                        if not valid:
                            raise RuntimeError(f"Encoded MP3 failed check: dur={dur:.1f}s bytes={sz}")
                        ok_count += 1
                        print(f"[{lang}] W{st.week:02d} OK | {dur:4.1f}s | {sz/1024:5.1f} KB | {st.title}", flush=True)
                    except Exception as exc:
                        failed_keys.append(f"{key}: {exc}")

            print(f"[batch] Encoded {ok_count}/{len(pending)} stories cleanly.", flush=True)
            if failed_keys:
                print("[batch] Retrying failed items synchronously:", failed_keys, flush=True)
                for fk in failed_keys:
                    key = fk.split(":", 1)[0]
                    lang, st, mp3_path = pending[key]
                    res, _ = http_json(
                        f"{API_BASE}/v1beta/models/{MODEL}:generateContent",
                        api_key=api_key,
                        method="POST",
                        payload=build_generate_request(st, lang),
                        timeout=120,
                    )
                    part = res["candidates"][0]["content"]["parts"][0]["inlineData"]
                    raw = base64.b64decode(part["data"])
                    encode_raw_audio_to_mp3(raw, str(part.get("mimeType") or ""), mp3_path, st.title, ffmpeg_path)
                    valid, dur, sz = is_valid_mp3(mp3_path, ffmpeg_path, ffprobe_path)
                    if not valid:
                        raise RuntimeError(f"Sync retry failed validation for {key}")
                    print(f"[sync-retry {lang}] W{st.week:02d} OK | {dur:4.1f}s | {sz/1024:5.1f} KB", flush=True)

    # Emit clean manifests for each requested language
    for lang in langs:
        cfg = LANG_CONFIG[lang]
        out_dir = AUDIO_ROOT / cfg["subdir"]
        items: list[dict[str, Any]] = []
        for st in STORIES_BY_LANG[lang]:
            fn = f"week-{st.week:02d}.mp3"
            mp3_path = out_dir / fn
            valid, dur, sz = is_valid_mp3(mp3_path, ffmpeg_path, ffprobe_path)
            if not valid:
                raise RuntimeError(f"Missing or invalid MP3 after run: {mp3_path}")
            items.append(
                {
                    "week": st.week,
                    "title": st.title,
                    "url": f"{cfg['url_prefix']}/{fn}",
                    "durationSec": round(dur, 1),
                    "bytes": sz,
                    "scriptPreview": st.script[:68] + ("…" if len(st.script) > 68 else ""),
                }
            )
        manifest_path = out_dir / "manifest.json"
        manifest_path.write_text(
            json.dumps({"lang": lang, "model": MODEL, "voice": VOICE_NAME, "total": len(items), "items": items}, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        total_mb = sum(int(i["bytes"]) for i in items) / 1024 / 1024
        print(f"=== [{lang}] MANIFEST READY: 40/40 weeks | {total_mb:.2f} MB | {manifest_path} ===", flush=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", choices=["en", "zh-HK", "all"], default="all")
    ap.add_argument("--env-file", type=pathlib.Path, default=None)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--poll-sec", type=int, default=15)
    args = ap.parse_args()

    api_key = load_api_key(args.env_file)
    ffmpeg_path, ffprobe_path = find_ffmpeg_and_ffprobe()
    langs = ["en", "zh-HK"] if args.lang == "all" else [args.lang]
    run_batch(langs, api_key, ffmpeg_path, ffprobe_path, args.force, args.poll_sec)


if __name__ == "__main__":
    main()
