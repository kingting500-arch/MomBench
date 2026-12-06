import { useEffect, useState } from 'react';
import type { PrenatalMilestone, SupplementType } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { sizeForWeek, formatBabyLength, todayISO, daysBetween, addDays } from '../lib/gestation';
import { fmtDadName, fmtGestShort, pick, type Locale } from '../i18n';
import { Md } from '../lib/md';
import { softTap, spawnRipple, fmtDate } from '../lib/ux';
import { CardHead, Check, SectionHead, Sheet } from '../design-system/components';
import { IconChevron, IconDrop, IconFoot, IconTimer } from '../design-system/icons';
import { BabyArt } from '../widgets/BabyArt';
import { NourishRing } from '../widgets/NourishRing';
import { KickCounter } from '../widgets/KickCounter';
import { ContractionTimer } from '../widgets/ContractionTimer';
import { CompanionChat, CompanionChatSheet } from '../widgets/CompanionChat';
import { WeekAudioPlayer } from '../widgets/WeekAudioPlayer';

function weekDevFallback(locale: Locale, week: number, sizeName: string, lengthLabel: string): string {
  if (locale === 'en') {
    return `At **Week ${week}**, your baby is roughly the size of a **${sizeName}** (${lengthLabel}) and growing steadily each day. Switch to the audio card below to listen to the full Week ${week} bedtime story in English.`;
  }
  return `而家係 **第 ${week} 週**，BB 大約似一粒 **${sizeName}**（${lengthLabel}），每一日都穩穩長大緊。你可以點下面嘅語音故事卡，合埋眼聽第 ${week} 週嘅粵語睡前陪伴故事。`;
}

function reassuranceFallback(locale: Locale, week: number): string {
  if (locale === 'en') {
    if (week <= 10) {
      return 'Weeks 8–10 are often the peak before nausea begins easing as the placenta takes over. Small frequent snacks, gentle hydration, and guilt-free rest are more than enough.';
    }
    if (week < 28) {
      return 'Every baby grows at their own calm pace. Enjoy gentle walks, stay hydrated, and let your OB guide each routine checkup step by step.';
    }
    return 'You are in the home stretch. Rest on whichever side feels coziest, note your baby’s familiar daily kick rhythm, and keep your hospital bag handy.';
  }
  if (week <= 10) {
    return '孕 8–10 週往往係早孕反應最明顯嘅階段，捱過呢兩三週胎盤接手之後，反胃同疲累感就會慢慢退潮。食得落、飲夠暖水、攰就唞已經滿分。';
  }
  if (week < 28) {
    return '每個 BB 都有自己嘅成長節奏，唔使同網上數值比較，跟住醫生按步產檢、開開心心食同瞓就最穩陣。';
  }
  return '去到孕晚期喇，每日多唞一陣就係最好嘅安胎，留意 BB 熟悉嘅日常胎動節奏，走佬袋擺喺顯眼位就最安心。';
}

function dadTipFallback(locale: Locale, week: number): string {
  if (locale === 'en') {
    if (week <= 13) {
      return 'Keep plain crackers and fresh lemon slices by the bedside, handle kitchen smoke and heavy chores, and remind her gently about daily folic acid.';
    }
    return 'Join her for prenatal appointments, offer a warm foot soak or gentle calf rub before bed, and check her craving wishlist in Partner Hub.';
  }
  if (week <= 13) {
    return '床頭幫佢準備梳打餅、暖水同鮮切檸檬，承包煮飯油煙同倒垃圾，每日溫柔提佢食葉酸；唔使勉強煲肥膩老火湯。';
  }
  return '陪佢去產檢、夜晚幫佢用暖水浸腳同按鬆小腿，記得上「準爸爸陪護台」睇下佢今日有冇想食嘅心願單。';
}

/* ------------------------------------------------------------------ */
function HeroBaby() {
  const { gestation, profile, locale } = useApp();
  const [flipped, setFlipped] = useState(false);
  const g = gestation.weekGuide;
  const s = sizeForWeek(gestation.weeks, locale);
  const sizeName = locale === 'zh-CN' ? g.babySizeComparison || s.name : s.name;
  const lengthLabel = formatBabyLength(locale, g.babyLengthMm, s.lengthLabel);
  const dadName = fmtDadName(locale, profile.dadNickname);
  const devMd =
    locale === 'zh-CN'
      ? g.fetalDevelopmentMd
      : weekDevFallback(locale, gestation.weeks, sizeName, lengthLabel);
  const dadMd = locale === 'zh-CN' ? g.dadActionTipMd : dadTipFallback(locale, gestation.weeks);
  const momChangesMd =
    locale === 'zh-CN'
      ? g.momBodyChangesMd
      : pick(
          locale,
          g.momBodyChangesMd,
          'Your body is working gently around the clock to nurture new life—fatigue, heightened scents, or mild stretching sensations are normal hormonal shifts. Rest whenever you need.',
          '身體正日夜溫柔適應新生命，覺得容易攰、對氣味敏感或者下腹有輕微拉扯感都係正常荷爾蒙變化，攰就安心唞陣。',
        );

  return (
    <section className={`flip ${flipped ? 'is-flipped' : ''}`} aria-live="polite">
      <div className="flip-inner">
        {/* FRONT — Sunlit Sky Conservatory Watercolor Hero */}
        <div className="flip-face card hero" aria-hidden={flipped}>
          <div className="hero-wc-wrap">
            <BabyArt week={gestation.weeks} size={208} />
          </div>
          <div className="hero-editorial">
            <p className="hero-week-meta">
              {pick(
                locale,
                `第 ${gestation.weeks} 周 · 宝宝本周像`,
                `Week ${gestation.weeks} · Baby is the size of a`,
                `第 ${gestation.weeks} 週 · BB 今週似`,
              )}
            </p>
            <div className="hero-title-row">
              <h1 className="hero-title">{sizeName}</h1>
              <span className="hero-size-pill">{lengthLabel}</span>
            </div>
          </div>
          {devMd && (
            <details className="week-details">
              <summary>{pick(locale, '本周发育详情', 'Weekly growth notes', '今週發育詳情')}</summary>
              <div className="week-details-body">
                <Md text={devMd} className="hero-md" />
              </div>
            </details>
          )}
          {gestation.weeks <= 8 && (
            <div className="hero-focus">
              <span className="tag peach">{pick(locale, '🧬 本周焦点', '🧬 Focus', '🧬 今週焦點')}</span>
              <span className="small">
                {gestation.weeks <= 6
                  ? pick(
                      locale,
                      '神经管闭合关键窗口 · 每日叶酸别落下',
                      'Key neural-tube window · Keep daily folic acid steady',
                      '神經管閉合關鍵期 · 每日葉酸唔好漏食',
                    )
                  : pick(
                      locale,
                      '心管搏动与器官雏形悄悄成形',
                      'Tiny heartbeat and early organ foundations are taking shape',
                      '原始心管搏動同器官雛形正悄悄成形',
                    )}
              </span>
            </div>
          )}
          <div className="hero-progress">
            <div className="row between tiny muted">
              <span>
                {fmtGestShort(locale, gestation.weeks, gestation.days)} ·{' '}
                {pick(
                  locale,
                  `已陪伴 ${gestation.totalDays} 天`,
                  `Day ${gestation.totalDays} together`,
                  `已陪伴 ${gestation.totalDays} 日`,
                )}
              </span>
              <span>
                {gestation.progressPercent}% · {pick(locale, '40 周', '40 Weeks', '40 週')}
              </span>
            </div>
            <div
              className="progress"
              aria-label={pick(
                locale,
                `孕期进度 ${gestation.progressPercent}%`,
                `Pregnancy progress ${gestation.progressPercent}%`,
                `孕期進度 ${gestation.progressPercent}%`,
              )}
            >
              <i style={{ width: `${Math.max(2, gestation.progressPercent)}%` }} />
            </div>
            <div className="trimester-ticks tiny faint">
              <span>{pick(locale, '孕早期', 'Trimester 1', '孕早期')}</span>
              <span>{pick(locale, '孕中期 · 14 周', 'Tri 2 · W14', '孕中期 · 14 週')}</span>
              <span>{pick(locale, '孕晚期 · 28 周', 'Tri 3 · W28', '孕晚期 · 28 週')}</span>
            </div>
          </div>
          <button className="btn soft-peach block" onClick={() => setFlipped(true)} style={{ marginTop: 14 }}>
            {pick(
              locale,
              `🤝 翻面 · 给${dadName}的本周贴心提示`,
              `🤝 Flip · Weekly Tips for ${dadName}`,
              `🤝 翻面 · 俾${dadName}嘅今週貼心提示`,
            )}
          </button>
        </div>

        {/* BACK */}
        <div className="flip-face card hero hero-back" aria-hidden={!flipped}>
          <div className="eyebrow">
            {pick(
              locale,
              `给${dadName} · 第 ${gestation.weeks} 周`,
              `For ${dadName} · Week ${gestation.weeks}`,
              `俾${dadName} · 第 ${gestation.weeks} 週`,
            )}
          </div>
          <h2 className="hero-title" style={{ fontSize: 22 }}>
            {pick(locale, '这周你可以这样照顾她 🤍', 'How to care for her this week 🤍', '今個星期你可以咁樣照顧佢 🤍')}
          </h2>
          <Md text={dadMd} className="hero-md" />
          <div className="divider" style={{ margin: '12px 0' }} />
          <div className="eyebrow" style={{ marginBottom: 4 }}>
            {pick(locale, '她本周可能的身体变化', 'What she may feel this week', '佢今週可能有嘅身體變化')}
          </div>
          <Md text={momChangesMd} className="hero-md" />
          {g.focusNutrients?.length > 0 && (
            <div className="row wrap" style={{ marginTop: 10, gap: 6 }}>
              {g.focusNutrients.map((n) => (
                <span key={n} className="tag sage">
                  {n}
                </span>
              ))}
            </div>
          )}
          <button className="btn ghost block" onClick={() => setFlipped(false)} style={{ marginTop: 14 }}>
            {pick(locale, '翻回宝宝卡', 'Back to Baby Card', '翻返去 BB 卡')}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function Reassurance() {
  const { gestation, profile, locale } = useApp();
  const g = gestation.weekGuide;
  const text = locale === 'zh-CN' ? g.reassuranceTipMd : reassuranceFallback(locale, gestation.weeks);
  if (!text) return null;
  const early = gestation.weeks <= 8;
  return (
    <section className="card reassure">
      <CardHead
        icon="🌿"
        title={
          early
            ? pick(locale, `孕 ${gestation.weeks} 周 · 防焦虑定心丸`, `Week ${gestation.weeks} · Calm Reassurance`, `孕 ${gestation.weeks} 週 · 防焦慮定心丸`)
            : pick(locale, '本周温柔提醒', 'Weekly Gentle Note', '今週溫柔提醒')
        }
        sub={pick(locale, '来自温和循证助产士', 'From your evidence-based midwife', '嚟自溫和循證助產士')}
      />
      <Md text={text} />
      {gestation.weeks >= 4 && gestation.weeks <= 8 && (
        <div className="reassure-steps">
          <div className="reassure-step">
            <b>{pick(locale, '孕 6–8 周', 'Weeks 6–8', '孕 6–8 週')}</b>
            <span>{pick(locale, '首次 B 超看胎芽胎心', 'First scan for heartbeat', '首次超聲波睇胎芽胎心')}</span>
          </div>
          <div className="reassure-step">
            <b>{pick(locale, '孕 6–7 周', 'Weeks 6–7', '孕 6–7 週')}</b>
            <span>
              {pick(
                locale,
                `见胎心后抢约${profile.hospitalName || '心仪医院'}建档`,
                'Book your OB clinic registration',
                `見胎心後預約${profile.hospitalName || '心儀醫院'}產檢`,
              )}
            </span>
          </div>
          <div className="reassure-step">
            <b>{pick(locale, '11–13⁺⁶ 周', 'Weeks 11–13⁺⁶', '11–13⁺⁶ 週')}</b>
            <span>{pick(locale, 'NT 检查与正式建档抽血', 'NT scan & baseline blood panel', '頸皮超聲波同正式抽血')}</span>
          </div>
        </div>
      )}
      {early && (
        <p className="tiny muted" style={{ marginTop: 10 }}>
          {pick(
            locale,
            '若出现阴道鲜红出血或单侧剧烈腹痛，点底部「➕」说一句，会立刻给出就医指引。',
            'If bright red bleeding or severe one-sided pelvic pain occurs, tap “➕” below for immediate care guidance.',
            '若果出現鮮紅出血或者單側劇烈肚痛，即刻點底部「➕」寫一句，會即時俾出就醫指引。',
          )}
        </p>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
function getSupps(locale: Locale): Array<{ key: SupplementType; title: string; dose: string; t1: boolean }> {
  return [
    {
      key: 'folate',
      title: pick(locale, '叶酸', 'Folic Acid', '葉酸'),
      dose: pick(locale, '400–800μg · 神经管守护', '400–800μg · Neural-tube care', '400–800μg · 神經管守護'),
      t1: true,
    },
    {
      key: 'iron',
      title: pick(locale, '铁剂', 'Iron', '鐵劑'),
      dose: pick(locale, '遵医嘱 · 与钙错开 2h', 'As advised · 2h apart from calcium', '遵醫囑 · 同鈣隔開 2h'),
      t1: false,
    },
    {
      key: 'calcium',
      title: pick(locale, '钙片', 'Calcium', '鈣片'),
      dose: pick(locale, '孕中期起 1000mg/日', '1000mg/day from Tri 2', '孕中期起 1000mg/日'),
      t1: false,
    },
    {
      key: 'dha',
      title: 'DHA',
      dose: pick(locale, '200mg/日 · 随餐', '200mg/day · With meal', '200mg/日 · 隨餐食'),
      t1: false,
    },
  ];
}

function useSupTimes() {
  const key = `mb.supTimes.${todayISO()}`;
  const [times, setTimes] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || '{}');
    } catch {
      return {};
    }
  });
  const mark = (k: string, on: boolean) => {
    setTimes((t) => {
      const n = { ...t };
      if (on) n[k] = Date.now();
      else delete n[k];
      localStorage.setItem(key, JSON.stringify(n));
      return n;
    });
  };
  return { times, mark };
}

function Habits({ onKit }: { onKit: () => void }) {
  const { daily, setDaily, gestation, toast, profile, locale } = useApp();
  const { times, mark } = useSupTimes();
  const t1 = gestation.trimester === 1;
  const supps = getSupps(locale);
  const has = (k: SupplementType) => daily.supplements.includes(k);

  const toggle = (k: SupplementType) => {
    const on = !has(k);
    softTap(on ? 740 : 520);
    setDaily((d) => ({ ...d, supplements: on ? [...d.supplements, k] : d.supplements.filter((x) => x !== k) }));
    mark(k, on);
    if (on && (k === 'iron' || k === 'calcium')) {
      const other = k === 'iron' ? 'calcium' : 'iron';
      const ot = times[other];
      if (ot && Date.now() - ot < 2 * 3600 * 1000) {
        const mins = Math.round((2 * 3600 * 1000 - (Date.now() - ot)) / 60000);
        toast(
          pick(
            locale,
            `💡 铁和钙相隔不到 2 小时，会互相抢吸收；下次可再隔约 ${mins} 分钟`,
            `💡 Iron & calcium compete for absorption—try spacing them ~${mins} min further apart next time`,
            `💡 鐵同鈣隔唔夠 2 個鐘會爭吸收；下次記得隔多約 ${mins} 分鐘呀`,
          ),
        );
      }
    }
    if (on && k === 'folate') {
      toast(
        pick(
          locale,
          '叶酸已打卡 🌱 宝宝谢谢你',
          'Folic acid logged 🌱 Baby thanks you!',
          '葉酸已打卡 🌱 BB 多謝你！',
        ),
      );
    }
  };

  const cups = daily.waterCups;
  const setCups = (n: number) => {
    softTap(500 + n * 40, 0.04);
    setDaily((d) => ({ ...d, waterCups: n }));
    if (n === 8) {
      toast(
        pick(
          locale,
          '8 杯温水达成 💧 今天身体喝饱啦',
          '8 cups of warm water reached 💧 Nicely hydrated!',
          '飲夠 8 杯暖水啦 💧 今日身體好滋潤',
        ),
      );
    }
  };

  const ironCal = times.iron && times.calcium ? Math.abs(times.iron - times.calcium) / 60000 : null;

  return (
    <section className="card">
      <CardHead
        icon="🌱"
        title={pick(locale, '今日温柔微习惯', 'Gentle Daily Habits', '今日溫柔微習慣')}
        sub={
          t1
            ? pick(locale, '孕早期只需守住最重要的一件事：叶酸', 'First trimester priority #1: daily folic acid', '孕早期只需守住最重要一件事：葉酸')
            : pick(locale, '轻点即打卡，不用勉强全部完成', 'Tap to check off — zero pressure', '輕點即打卡，唔使勉強全部做晒')
        }
      />
      <div className="stack-sm">
        {supps.filter((s) => s.t1).map((s) => (
          <Check
            key={s.key}
            checked={has(s.key)}
            onToggle={() => toggle(s.key)}
            title={
              <>
                {s.title}{' '}
                <span className="tag peach" style={{ marginLeft: 6 }}>
                  {pick(locale, '孕早期头号', 'Tri-1 Priority', '孕早期頭號')}
                </span>
              </>
            }
            sub={s.dose}
          />
        ))}
        <div className="supp-mini">
          {supps.filter((s) => !s.t1).map((s) => (
            <button key={s.key} className="supp-chip" aria-pressed={has(s.key)} onClick={() => toggle(s.key)}>
              <b>
                {has(s.key) ? '✓ ' : ''}
                {s.title}
              </b>
              <span>
                {t1 && s.key !== 'dha'
                  ? pick(locale, '按医嘱需要时', 'When OB advises', '按醫生需要時')
                  : s.dose}
              </span>
            </button>
          ))}
        </div>
        {(has('iron') || has('calcium')) && (
          <div className="tip-line">
            {pick(
              locale,
              `💡 铁剂与钙片 / 牛奶建议错开 2 小时服用，防止吸收竞争${ironCal !== null && ironCal < 120 ? `（今天只隔了 ${Math.round(ironCal)} 分钟）` : ''}；铁剂搭配橙子等维 C 更好吸收。`,
              `💡 Space iron and calcium/milk at least 2 hours apart for best absorption${ironCal !== null && ironCal < 120 ? ` (${Math.round(ironCal)} min apart today)` : ''}; pair iron with vitamin C.`,
              `💡 鐵劑同鈣片/牛奶建議隔開 2 個鐘食，避免互爭吸收${ironCal !== null && ironCal < 120 ? `（今日只係隔咗 ${Math.round(ironCal)} 分鐘）` : ''}；配橙等維 C 更易吸收。`,
            )}
          </div>
        )}
      </div>

      <div className="water">
        <div className="row between">
          <div className="row" style={{ gap: 8 }}>
            <IconDrop style={{ width: 20, height: 20, color: 'var(--sage)' }} />
            <b className="small">
              {pick(locale, `温水 ${cups}/8 杯`, `Warm Water ${cups}/8 cups`, `暖水 ${cups}/8 杯`)}
            </b>
          </div>
          <span className="tiny faint">
            {pick(locale, '每杯约 200ml · 少量多次', '~200 ml each · Small sips', '每杯約 200ml · 少量多次')}
          </span>
        </div>
        <div className="cups" role="group" aria-label={pick(locale, '饮水杯数', 'Water cups', '飲水杯數')}>
          {Array.from({ length: 8 }, (_, i) => (
            <button
              key={i}
              className={`cup ripple-host ${i < cups ? 'full' : ''}`}
              aria-label={pick(locale, `第 ${i + 1} 杯`, `Cup ${i + 1}`, `第 ${i + 1} 杯`)}
              aria-pressed={i < cups}
              onClick={(e) => {
                spawnRipple(e);
                setCups(i < cups && i === cups - 1 ? i : i + 1);
              }}
            >
              <span className="cup-water" />
            </button>
          ))}
        </div>
      </div>

      {(t1 || profile.morningSicknessMode) && (
        <button className="kit-entry" onClick={onKit}>
          <span className="card-icon" style={{ background: 'var(--peach-soft)' }}>
            🍋
          </span>
          <span className="grow">
            <b>{pick(locale, '孕早期护胃防吐锦囊', 'Morning-Sickness Comfort Kit', '孕早期護胃防嘔錦囊')}</b>
            <span className="tiny muted" style={{ display: 'block' }}>
              {pick(
                locale,
                '床头苏打饼干 · 柠檬生姜嗅闻 · 远离油烟',
                'Bedside crackers · Fresh lemon & ginger · Skip kitchen fumes',
                '床頭梳打餅 · 聞鮮檸檬生薑 · 遠離油煙',
              )}
            </span>
          </span>
          <IconChevron style={{ width: 20, height: 20, color: 'var(--ink-3)' }} />
        </button>
      )}
    </section>
  );
}

function SicknessKit({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { locale } = useApp();
  const items =
    locale === 'en'
      ? [
          ['🍘', 'Bedside plain crackers', 'Eat 2–3 crackers before standing up—an empty stomach triggers nausea fastest.'],
          ['🍋', 'Fresh lemon or ginger scent', 'Keep a slice nearby to sniff whenever smells feel overwhelming; sip warm lemon water slowly.'],
          ['🥣', 'Small frequent bites every 2–3h', 'Gentle carbs win: congee, steamed squash, light noodle soup, or toast.'],
          ['🚫', 'Avoid heavy greasy broths & fumes', 'In early pregnancy baby draws from the yolk sac—skip heavy oily soups that worsen nausea.'],
          ['💊', 'Shift folic acid to your calmest hour', 'If morning tablets upset your stomach, take folic acid after lunch or at bedtime.'],
          ['🩺', 'When to call your doctor', 'If you cannot keep fluids down for 24h, have dark scant urine, or feel dizzy, seek IV hydration promptly.'],
        ]
      : locale === 'zh-HK'
        ? [
            ['🍘', '床頭梳打餅 / 乾麵包片', '瞓醒先食兩三塊先落床，空肚最容易作悶反胃。'],
            ['🍋', '鮮切檸檬 · 薑片聞一聞', '放一小碟喺床頭或袋度，聞一聞好快紓緩噁心；暖檸檬水細口慢飲。'],
            ['🥣', '少食多餐 · 每 2–3 個鐘食少少', '清淡易消化碳水優先：白粥、蒸南瓜、清湯雲吞、多士。'],
            ['🚫', '遠離廚房油煙同肥膩濃湯', '孕早期 BB 靠卵黃囊供能，唔使飲肥膩雞湯豬腳湯，反而容易頂胃。'],
            ['💊', '葉酸改去唔作悶嘅時段食', '如果朝早食葉酸想嘔，可以改去午飯後或者臨瞓前。'],
            ['🩺', '幾時要睇醫生', '24 個鐘幾乎食唔落飲唔到、小便少兼深色、頭暈無力，記得當日睇醫生補液，唔好硬撐。'],
          ]
        : [
            ['🍘', '床头苏打饼干 / 干馒头片', '醒来先吃两三片再起身，空腹最容易反胃；也能防空腹酮体。'],
            ['🍋', '鲜切柠檬 · 生姜片嗅闻', '放一小碟在床头或包里，闻一闻能缓解恶心；柠檬温水小口慢喝。'],
            ['🥣', '少食多餐 · 2–3 小时一小口', '清淡好消化的碳水优先：白粥、蒸南瓜、小馄饨、烤红薯。'],
            ['🚫', '远离厨房重油烟与浓汤', '孕早期宝宝靠卵黄囊供能，不需要浓腻鸡汤猪蹄汤，反而容易催吐。'],
            ['💊', '叶酸换到不反胃的时段', '如果早上吃叶酸会恶心，可以改在午饭后或睡前。'],
            ['🧊', '冷一点的食物更好入口', '常温或微凉的食物气味更淡（注意必须是彻底熟透、新鲜的）。'],
            ['🩺', '何时需要看医生', '24 小时几乎吃不下喝不进、尿少深色、头晕乏力，请当天就医补液，不用硬扛。'],
          ];
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={pick(locale, '孕早期护胃防吐锦囊', 'Morning-Sickness Comfort Kit', '孕早期護胃防嘔錦囊')}
      icon="🍋"
      labelledBy="kit-title"
    >
      <div className="stack-sm">
        <p className="small muted">
          {pick(
            locale,
            '孕吐通常在孕 6 周前后开始、12–14 周逐渐好转。能吃下就是胜利，不用逼自己吃“营养餐”。',
            'Morning sickness usually starts around week 6 and eases by weeks 12–14. Keeping gentle bites down is already a victory.',
            '孕吐一般喺第 6 週前後開始、12–14 週慢慢好轉。食得落就係勝利，唔使逼自己食大餐。',
          )}
        </p>
        {items.map(([e, t, d]) => (
          <div key={t} className="card sunk row top" style={{ padding: 14 }}>
            <span style={{ fontSize: 24 }}>{e}</span>
            <div>
              <div className="strong">{t}</div>
              <div className="small muted">{d}</div>
            </div>
          </div>
        ))}
      </div>
    </Sheet>
  );
}

/* ------------------------------------------------------------------ */
const FALLBACK_NEXT: Record<string, Partial<PrenatalMilestone>> = {
  early: { title: '早孕超声：确认宫内孕与胎芽胎心', gestationalWeekMin: 6, gestationalWeekMax: 8, requiresFasting: false, prepChecklistMd: '带身份证、医保卡与之前的 HCG 报告；经阴道超声无需憋尿。' },
};

function NextCheckup() {
  const { boot, gestation, setTab, locale } = useApp();
  const m = boot?.todaySummary?.nextMilestone ?? (gestation.weeks < 8 ? (FALLBACK_NEXT.early as PrenatalMilestone) : null);
  if (!m) return null;
  const sched = m.scheduledDate;
  const days = sched ? daysBetween(todayISO(), sched) : null;
  const windowStartDays = (m.gestationalWeekMin ?? 0) * 7 - gestation.totalDays;
  return (
    <button className="card card-tap quick next-check" onClick={() => setTab('health')}>
      <div className="row top">
        <div className="countdown">
          {days !== null ? (
            <>
              <b>{Math.max(0, days)}</b>
              <span>{pick(locale, '天后', 'days', '日後')}</span>
            </>
          ) : windowStartDays > 0 ? (
            <>
              <b>{windowStartDays}</b>
              <span>{pick(locale, '天后进窗口', 'd to window', '日後進窗口')}</span>
            </>
          ) : (
            <>
              <b>{pick(locale, '现在', 'Now', '而家')}</b>
              <span>{pick(locale, '窗口期内', 'In window', '窗口期內')}</span>
            </>
          )}
        </div>
        <div className="grow">
          <div className="eyebrow">
            {pick(
              locale,
              `近期产检 · 孕 ${m.gestationalWeekMin}–${m.gestationalWeekMax} 周`,
              `Next Checkup · Weeks ${m.gestationalWeekMin}–${m.gestationalWeekMax}`,
              `近期產檢 · 孕 ${m.gestationalWeekMin}–${m.gestationalWeekMax} 週`,
            )}
          </div>
          <div className="card-title" style={{ marginTop: 2 }}>
            {m.title}
          </div>
          <div className="row wrap" style={{ gap: 6, marginTop: 8 }}>
            {sched && <span className="tag">{fmtDate(sched)}</span>}
            {m.requiresFasting ? (
              <span className="tag amber">{pick(locale, '需空腹 · 前晚 22:00 后禁食', 'Fasting after 22:00', '需空肚 · 前晚 22:00 後禁食')}</span>
            ) : (
              <span className="tag sage">{pick(locale, '无需空腹', 'No fasting', '唔使空肚')}</span>
            )}
            <span className="tag">{pick(locale, '带夫妻身份证 · 医保卡', 'Bring ID & Insurance Card', '帶身份證 · 醫療證件')}</span>
          </div>
        </div>
        <IconChevron style={{ width: 20, height: 20, color: 'var(--ink-3)', marginTop: 4 }} />
      </div>
    </button>
  );
}

function NourishMini() {
  const { boot, setTab, profile, locale } = useApp();
  const n = boot?.todaySummary?.nourishment ?? {};
  return (
    <button className="card card-tap quick nourish-mini" onClick={() => setTab('diet')}>
      <div className="nm-ring">
        <NourishRing values={n} size={110} gentle={profile.morningSicknessMode} />
      </div>
      <div className="grow">
        <div className="eyebrow">{pick(locale, '今日滋养花瓣', 'Daily Nourish Petals', '今日滋養花瓣')}</div>
        <div className="card-title" style={{ marginTop: 2 }}>
          {profile.morningSicknessMode
            ? pick(locale, '宽容模式 · 不催营养缺口', 'Gentle Mode · Zero Pressure', '寬容模式 · 唔催營養缺口')
            : pick(locale, '六维温和滋养', '6-Petal Gentle Nourishment', '六維溫和滋養')}
        </div>
        <div className="small muted" style={{ marginTop: 4 }}>
          {profile.morningSicknessMode
            ? pick(locale, '今天吃得下什么就吃一点，饿了就加餐。', 'Eat whatever feels gentle today—small snacks count.', '今日食得落咩就食少少，肚餓就加餐。')
            : pick(locale, '拍一下餐盘，花瓣会自动点亮。', 'Snap a meal photo to gently illuminate your petals.', '影一影餐盤，花瓣會自動點亮。')}
        </div>
      </div>
    </button>
  );
}

function WishPeek() {
  const { wishes, profile, locale } = useApp();
  const pending = wishes.filter((w) => w.status !== 'cooked');
  if (!pending.length) return null;
  const w = pending[0]!;
  const dad = fmtDadName(locale, profile.dadNickname);
  const label =
    w.status === 'wished'
      ? pick(locale, `${dad}已收到心愿`, `${dad} received your craving`, `${dad}已收到心願`)
      : pick(locale, `${dad}正在买菜/烹饪中`, `${dad} is shopping / cooking`, `${dad}正買餸／煮緊`);
  return (
    <div className="card tint-peach row" style={{ padding: 14 }}>
      <span style={{ fontSize: 26 }}>💗</span>
      <div className="grow">
        <div className="strong">{w.dishName}</div>
        <div className="tiny muted">
          {label} · {pick(locale, `共 ${pending.length} 个待投喂心愿`, `${pending.length} active wishes synced`, `共 ${pending.length} 個心願同步中`)}
        </div>
      </div>
      <span className={`tag ${w.status === 'wished' ? 'peach' : 'amber'}`}>
        {w.status === 'wished'
          ? pick(locale, '待买菜', 'Queued', '待買餸')
          : pick(locale, '烹饪中', 'Cooking', '煮緊')}
      </span>
    </div>
  );
}

function StageTools({ onKick, onContraction }: { onKick: () => void; onContraction: () => void }) {
  const { gestation, locale } = useApp();
  const kickLive = gestation.weeks >= 28;
  const ctxLive = gestation.weeks >= 36;
  return (
    <div className="grid-2">
      <button className={`card card-tap tool-card ${kickLive ? 'live' : ''}`} onClick={onKick}>
        <span className="card-icon" style={{ background: 'var(--peach-soft)', color: 'var(--peach)' }}>
          <IconFoot style={{ width: 22, height: 22 }} />
        </span>
        <b>{pick(locale, '👣 数胎动', '👣 Kick Counter', '👣 數胎動')}</b>
        <span className="tiny muted">
          {kickLive
            ? pick(locale, '5 分钟内连踢自动合并', 'Auto-merges taps within 5 min', '5 分鐘內連踢自動合併')
            : pick(locale, '孕 28 周后启用 · 可随时试用', 'Active at W28+ · Try anytime', '孕 28 週後啟用 · 可隨時試用')}
        </span>
      </button>
      <button className={`card card-tap tool-card ${ctxLive ? 'live' : ''}`} onClick={onContraction}>
        <span className="card-icon" style={{ background: 'var(--sage-soft)', color: 'var(--sage)' }}>
          <IconTimer style={{ width: 22, height: 22 }} />
        </span>
        <b>{pick(locale, '⏱️ 宫缩计时', '⏱️ Contractions', '⏱️ 宮縮計時')}</b>
        <span className="tiny muted">
          {ctxLive
            ? pick(locale, '5-1-1 规则自动判断', 'Auto 5-1-1 labor check', '5-1-1 規則自動判斷')
            : pick(locale, '孕 36 周后启用 · 可随时试用', 'Active at W36+ · Try anytime', '孕 36 週後啟用 · 可隨時試用')}
        </span>
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export default function TodayPage() {
  const { gestation, refresh, locale } = useApp();
  const [kit, setKit] = useState(false);
  const [kick, setKick] = useState(false);
  const [ctx, setCtx] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const pinTools = gestation.weeks >= 28;
  const tools = <StageTools onKick={() => setKick(true)} onContraction={() => setCtx(true)} />;

  return (
    <div className="page">
      <div className="page-grid two">
        <div className="col">
          {pinTools && tools}
          <HeroBaby />
          <WeekAudioPlayer currentWeek={gestation.weeks} />
          <Reassurance />
          <CompanionChat onExpand={() => setChatOpen(true)} />
        </div>
        <div className="col">
          <WishPeek />
          <NextCheckup />
          <Habits onKit={() => setKit(true)} />
          <NourishMini />
          {!pinTools && (
            <>
              <SectionHead
                title={pick(locale, '随时可用的小工具', 'Handy Pregnancy Tools', '隨時可用嘅小工具')}
                sub={pick(locale, '会随孕周自动置顶', 'Auto-pins by gestational week', '會隨孕週自動置頂')}
              />
              {tools}
            </>
          )}
          <p className="tiny faint center" style={{ padding: '6px 12px' }}>
            {pick(
              locale,
              `内容参考《中国居民膳食指南（2022）》孕期版、ACOG 与 NHS，仅作温和科普，不替代产检医生意见。预产期 ${addDays(todayISO(), gestation.daysUntilEdd)}`,
              `Evidence references: ACOG, NHS & Dietary Guidelines. For gentle education only—never replaces your OB/GYN. EDD ${addDays(todayISO(), gestation.daysUntilEdd)}`,
              `內容參考《中國居民膳食指南》、ACOG 與 NHS，僅供溫和科普，唔替代產檢醫生意見。預產期 ${addDays(todayISO(), gestation.daysUntilEdd)}`,
            )}
          </p>
        </div>
      </div>
      <SicknessKit open={kit} onClose={() => setKit(false)} />
      <CompanionChatSheet open={chatOpen} onClose={() => setChatOpen(false)} />
      <Sheet
        open={kick}
        onClose={() => setKick(false)}
        title={pick(locale, '呼吸涟漪 · 数胎动', 'Ripple Kick Counter', '呼吸漣漪 · 數胎動')}
        icon="👣"
        labelledBy="kick-title"
      >
        {gestation.weeks < 28 && (
          <p className="small muted" style={{ marginBottom: 10 }}>
            {pick(
              locale,
              `现在才孕 ${gestation.weeks} 周，宝宝还小，通常孕 18–20 周才能感到胎动，28 周后再规律计数。可以先试试手感 🌸`,
              `At Week ${gestation.weeks}, baby is still tiny—first flutters usually appear around weeks 18–20 and regular counting starts at week 28. Feel free to practice 🌸`,
              `而家先孕 ${gestation.weeks} 週，BB 仲細，通常 18–20 週先會感覺到胎動，28 週後先規律計數。可以先試下手感 🌸`,
            )}
          </p>
        )}
        <KickCounter />
      </Sheet>
      <Sheet
        open={ctx}
        onClose={() => setCtx(false)}
        title={pick(locale, '宫缩 5-1-1 计时器', '5-1-1 Contraction Timer', '宮縮 5-1-1 計時器')}
        icon="⏱️"
        labelledBy="ctx-title"
      >
        {gestation.weeks < 36 && (
          <p className="small muted" style={{ marginBottom: 10 }}>
            {pick(
              locale,
              '现在离足月还早，这里先放着备用。孕 37 周前若出现规律宫缩（每小时≥4 次）请及时联系医院。',
              'Early practice mode. Before 37 weeks, contact your clinic promptly if you notice 4+ regular contractions per hour.',
              '而家離足月仲早，擺喺度備用先。孕 37 週前如果出現規律宮縮（每小時 ≥4 次）請即時聯絡醫院。',
            )}
          </p>
        )}
        <ContractionTimer />
      </Sheet>
    </div>
  );
}
