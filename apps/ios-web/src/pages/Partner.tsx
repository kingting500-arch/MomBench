import { useEffect, useMemo, useState } from 'react';
import type { PartnerWish, PartnerWishStatus } from '@mombench/shared-contract';
import { sendOrQueue } from '../api/client';
import { useApp } from '../state/store';
import { fmtGestBadge, fmtMomName, pick } from '../i18n';
import { Md } from '../lib/md';
import { fmtDate, relTime, softTap } from '../lib/ux';
import { CardHead, Empty, SectionHead, Sheet } from '../design-system/components';
import { useMilestones, windowLabel } from '../widgets/PrenatalTimeline';
import { HospitalBag, HospitalBagProgress } from '../widgets/HospitalBag';

const STATUS: Array<{
  key: PartnerWishStatus;
  label: [string, string, string];
  emoji: string;
  next?: PartnerWishStatus;
  action?: [string, string, string];
}> = [
  { key: 'wished', label: ['待买菜', 'To Buy', '待買餸'], emoji: '🛒', next: 'shopping', action: ['我去买菜 / 开始做', 'Start Shopping / Cooking', '我去買餸 / 開始煮'] },
  { key: 'shopping', label: ['烹饪中', 'Cooking', '煮緊飯'], emoji: '🍳', next: 'cooked', action: ['已投喂 ✓', 'Served ✓', '已投餵 ✓'] },
  { key: 'cooked', label: ['已投喂', 'Served', '已投餵'], emoji: '💗' },
];

function useChecked(id: string) {
  const key = `mb.shop.${id}`;
  const [set, setSet] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || '[]');
    } catch {
      return [];
    }
  });
  const toggle = (item: string) =>
    setSet((s) => {
      const n = s.includes(item) ? s.filter((x) => x !== item) : [...s, item];
      localStorage.setItem(key, JSON.stringify(n));
      return n;
    });
  return { set, toggle };
}

function WishCard({ w, onAdvance }: { w: PartnerWish; onAdvance: (w: PartnerWish, s: PartnerWishStatus) => void }) {
  const { locale } = useApp();
  const [open, setOpen] = useState(w.status !== 'cooked');
  const { set, toggle } = useChecked(w.id);
  const st = STATUS.find((s) => s.key === w.status) ?? STATUS[0]!;
  const items = w.shoppingItems ?? [];
  return (
    <article className={`wish wish-${w.status}`}>
      <button className="wish-head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="wish-emoji">{st.emoji}</span>
        <span className="grow">
          <b className="wish-name">{w.dishName}</b>
          <span className="tiny muted" style={{ display: 'block' }}>
            {relTime(w.createdAt)} · {pick(locale, '老婆点的', 'Requested by Mama', '老婆點嘅')}
          </span>
        </span>
        <span className={`tag ${w.status === 'wished' ? 'peach' : w.status === 'shopping' ? 'amber' : 'sage'}`}>
          {pick(locale, st.label[0], st.label[1], st.label[2])}
        </span>
      </button>
      {open && (
        <div className="wish-body">
          {items.length > 0 && (
            <div className="shop-list">
              <div className="eyebrow">
                {pick(locale, '买菜清单', 'Grocery List', '買餸清單')} · {set.length}/{items.length}
              </div>
              {items.map((it) => (
                <button key={it} className="shop-item" aria-pressed={set.includes(it)} onClick={() => toggle(it)}>
                  <span className="shop-box">{set.includes(it) ? '✓' : ''}</span>
                  {it}
                </button>
              ))}
            </div>
          )}
          {w.cookingSafetyNote && (
            <div className="tip-line warn">
              🛡️ {pick(locale, '孕期下厨避坑：', 'Kitchen safety note: ', '孕期下廚避坑：')}
              {w.cookingSafetyNote}
            </div>
          )}
          {w.recipeMd && (
            <details className="fold">
              <summary>📖 {pick(locale, '做法', 'Recipe Steps', '做法')}</summary>
              <Md text={w.recipeMd} />
            </details>
          )}
          {st.next && st.action && (
            <button className={`btn block ${w.status === 'wished' ? 'peach' : ''}`} onClick={() => onAdvance(w, st.next!)}>
              {pick(locale, st.action[0], st.action[1], st.action[2])}
            </button>
          )}
        </div>
      )}
    </article>
  );
}

const DOS_T1: Array<[string, [string, string, string]]> = [
  ['✅', ['每天提醒她吃叶酸（400–800μg），放在床头或手机闹钟', 'Remind her to take daily folate (400–800μg) — keep it by the nightstand', '每日提醒佢食葉酸（400–800μg），放床頭或者較好手機鬧鐘']],
  ['✅', ['床头备苏打饼干、温水和鲜切柠檬，早上先吃两片再起床', 'Keep plain crackers, warm water, and fresh lemon by the bed for mornings', '床頭備好梳打餅、暖水同新鮮檸檬，朝早食兩塊先落床']],
  ['✅', ['承包厨房油烟、倒垃圾、猫砂（弓形虫风险）和重物搬运', 'Take over kitchen fumes, trash, cat litter (toxoplasmosis), and heavy lifting', '包辦廚房油煙、倒垃圾、執貓砂（弓形蟲風險）同搬重嘢']],
  ['✅', ['孕 6–8 周陪她做首次 B 超，见胎心后第一时间一起预约建档', 'Join her 6–8w first ultrasound and register prenatal care once heartbeat is seen', '孕 6–8 週陪佢照第一次超聲波，見到胎心就一齊預約產檢建檔']],
  ['✅', ['多听她说，少讲道理；累了困了就让她睡', 'Listen warmly, lecture less; whenever she is tired, let her nap', '多啲聽佢講，少啲講道理；攰咗眼瞓就由佢好好瞓']],
];
const DONTS_T1: Array<[string, [string, string, string]]> = [
  ['🚫', ['别熬浓腻鸡汤猪蹄汤：前 3 个月宝宝靠卵黄囊供能，油腻反而催吐', 'Skip greasy heavy broths: early baby runs on yolk sac; grease worsens nausea', '唔好煲油膩老火雞湯豬腳湯：頭 3 個月 BB 靠卵黃囊供能，油膩反而易作嘔']],
  ['🚫', ['别在家里抽烟（含二手烟、三手烟）', 'Zero smoking indoors (including second- & third-hand smoke)', '唔好喺屋企食煙（包括二手煙、三手煙）']],
  ['🚫', ['别拿网上的 HCG 数值和她比较，徒增焦虑', 'Never compare online HCG charts — every healthy pregnancy varies widely', '唔好拎網上啲 HCG 數值同佢比較，徒增焦慮']],
  ['🚫', ['别买生腌、刺身、溏心蛋、半熟牛排回家', 'Keep sashimi, raw marinated seafood, runny eggs, and rare steak off the table', '唔好買生醃、魚生刺身、流心蛋、半生熟牛扒返屋企']],
];
const DOS_LATER: Array<[string, [string, string, string]]> = [
  ['✅', ['晚上帮她按摩小腿、泡脚（水温≤40°C，10 分钟）防抽筋水肿', 'Evening calf massage & warm foot soak (≤40°C, 10 min) to ease cramps & swelling', '夜晚幫佢按鬆小腿、暖水浸腳（水溫≤40°C，10 分鐘）防抽筋水腫']],
  ['✅', ['提前请好陪检假：大排畸、糖耐、胎心监护', 'Book time off ahead for anatomy scan, OGTT glucose test, and NST monitoring', '提早請好陪檢假：結構超聲波、飲糖水測試、胎心監護']],
  ['✅', ['记住待产包放在哪里，熟悉去医院的路线和停车', 'Know exactly where the hospital bag sits plus hospital route & parking', '記住走佬袋擺喺邊，行熟去醫院嘅路線同泊車位']],
  ['✅', ['学会数胎动和 5-1-1 宫缩规则', 'Learn fetal kick counting and the 5-1-1 labor contraction rule', '學識數胎動同 5-1-1 規律宮縮規則']],
];

export default function PartnerPage() {
  const { wishes, setWishes, reloadWishes, gestation, profile, boot, toast, lastEvent, locale } = useApp();
  const { list: milestones } = useMilestones();
  const [bagOpen, setBagOpen] = useState(false);
  const [filter, setFilter] = useState<PartnerWishStatus | 'active'>('active');
  const momName = fmtMomName(locale, profile.momNickname);

  useEffect(() => {
    void reloadWishes();
  }, [reloadWishes]);

  const advance = async (w: PartnerWish, s: PartnerWishStatus) => {
    softTap(s === 'cooked' ? 880 : 660);
    setWishes((list) => list.map((x) => (x.id === w.id ? { ...x, status: s } : x)));
    if (s === 'cooked') {
      toast(
        pick(
          locale,
          `💗 ${w.dishName} 已投喂，老婆那边会收到通知`,
          `💗 ${w.dishName} marked served — Mama will be notified`,
          `💗 ${w.dishName} 已投餵，老婆嗰邊會收到通知`,
        ),
      );
    }
    if (w.id.startsWith('tmp-')) return;
    try {
      await sendOrQueue('PATCH', `/api/wishes/${encodeURIComponent(w.id)}`, { status: s }, `心愿状态：${w.dishName}`);
    } catch {
      toast(pick(locale, '状态没同步上，稍后会再试', 'Sync paused — will retry shortly', '狀態未同步到，稍後會再試'));
    }
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = { wished: 0, shopping: 0, cooked: 0 };
    wishes.forEach((w) => (c[w.status] = (c[w.status] ?? 0) + 1));
    return c;
  }, [wishes]);

  const shown = wishes.filter((w) => (filter === 'active' ? w.status !== 'cooked' : w.status === filter));
  const upcoming = (milestones ?? [])
    .filter((m) => m.status === 'upcoming' && m.gestationalWeekMax >= gestation.weeks)
    .sort((a, b) => a.gestationalWeekMin - b.gestationalWeekMin)
    .slice(0, 3);
  const t1 = gestation.trimester === 1;
  const vitals = boot?.todaySummary?.vitals;
  const meals = boot?.todaySummary?.mealLogs?.length ?? 0;
  const caldav = `webcal://${location.host}/caldav/calendars/family/prenatal/prenatal.ics`;

  // keep 'lastEvent' referenced so a WS wish event re-renders immediately
  void lastEvent;

  return (
    <div className="page">
      <div className="page-grid two">
        <div className="col">
          <section className="card dad-hero">
            <div className="eyebrow">
              {pick(locale, '准爸爸陪护台', 'Partner Care Desk', '準爸爸陪護台')} · {fmtGestBadge(locale, gestation.weeks, gestation.days)}
            </div>
            <h1 className="dad-title">
              {counts.wished ? (
                pick(
                  locale,
                  <>
                    {momName}有 <b>{counts.wished}</b> 个新心愿等你 💗
                  </>,
                  <>
                    {momName} has <b>{counts.wished}</b> new craving wish{counts.wished > 1 ? 'es' : ''} 💗
                  </>,
                  <>
                    {momName}有 <b>{counts.wished}</b> 個新點菜心願等你 💗
                  </>,
                )
              ) : counts.shopping ? (
                pick(
                  locale,
                  <>正在为{momName}下厨 · {counts.shopping} 道 🍳</>,
                  <>Cooking for {momName} · {counts.shopping} dish{counts.shopping > 1 ? 'es' : ''} 🍳</>,
                  <>正喺度為{momName}下廚 · {counts.shopping} 道 🍳</>,
                )
              ) : (
                pick(locale, <>今天也在好好守护她 🤝</>, <>Caring for her smoothly today 🤝</>, <>今日都好好守護佢 🤝</>)
              )}
            </h1>
            <div className="dad-stats">
              <div>
                <b>{vitals?.supplementsTaken?.includes('folate') ? '✓' : '—'}</b>
                <span>{pick(locale, '叶酸', 'Folate', '葉酸')}</span>
              </div>
              <div>
                <b>{vitals?.waterCups ?? 0}/8</b>
                <span>{pick(locale, '喝水', 'Water', '飲水')}</span>
              </div>
              <div>
                <b>{meals}</b>
                <span>{pick(locale, '已记餐', 'Meals', '已記餐')}</span>
              </div>
              <div>
                <b>{boot?.todaySummary?.effectiveKicksToday ?? 0}</b>
                <span>{pick(locale, '胎动', 'Kicks', '胎動')}</span>
              </div>
            </div>
            {gestation.weekGuide.dadActionTipMd && (
              <div className="dad-tip">
                <div className="eyebrow" style={{ marginBottom: 4 }}>
                  {pick(locale, '本周你可以', 'This Week You Can', '今個星期你可以')}
                </div>
                <Md text={gestation.weekGuide.dadActionTipMd} />
              </div>
            )}
          </section>

          <SectionHead
            title={pick(locale, '老婆的点菜心愿单', "Mama's Craving Wish List", '老婆嘅點菜心願單')}
            sub={pick(locale, '实时同步 · 待买菜 → 烹饪中 → 已投喂', 'Live sync · To Buy → Cooking → Served', '即時同步 · 待買餸 → 煮緊飯 → 已投餵')}
          />
          <div className="hscroll" role="group" aria-label={pick(locale, '心愿筛选', 'Wish filter', '心願篩選')}>
            <button className="chip" aria-pressed={filter === 'active'} onClick={() => setFilter('active')}>
              {pick(locale, '进行中', 'Active', '進行中')} {counts.wished + counts.shopping}
            </button>
            {STATUS.map((s) => (
              <button key={s.key} className="chip" aria-pressed={filter === s.key} onClick={() => setFilter(s.key)}>
                {s.emoji} {pick(locale, s.label[0], s.label[1], s.label[2])} {counts[s.key] ?? 0}
              </button>
            ))}
          </div>
          <div className="stack">
            {shown.length ? (
              shown.map((w) => <WishCard key={w.id} w={w} onAdvance={advance} />)
            ) : (
              <div className="card">
                <Empty emoji="🍲">
                  {filter === 'cooked'
                    ? pick(locale, '还没有已投喂的记录', 'No served dishes logged yet', '仲未有已投餵記錄')
                    : pick(
                        locale,
                        '老婆暂时没有新心愿，可以主动问问她今天想吃什么～',
                        'No new craving wishes yet — ask her what sounds comforting today!',
                        '老婆暫時未有新心願，可以主動問下佢今日想食啲乜～',
                      )}
                </Empty>
              </div>
            )}
          </div>
        </div>

        <div className="col">
          <section className="card">
            <CardHead
              icon={t1 ? '🌱' : '🤍'}
              title={
                t1
                  ? pick(locale, '孕早期准爸爸 · 该做与别做', "1st Trimester Partner · Do's & Don'ts", '孕早期準爸爸 · 應該做同千祈唔好做')
                  : pick(locale, '这个阶段的准爸爸清单', 'Partner Checklist for This Stage', '呢個階段嘅準爸爸清單')
              }
              sub={
                t1
                  ? pick(locale, '前 3 个月最需要你的地方', 'Where she needs you most in months 1–3', '頭 3 個月最需要你嘅地方')
                  : pick(locale, '陪伴比什么都重要', 'Showing up calmly means everything', '陪伴比咩都重要')
              }
            />
            <div className="stack-sm">
              {(t1 ? DOS_T1 : DOS_LATER).map(([e, t], idx) => (
                <div key={idx} className="do-row">
                  <span>{e}</span>
                  <span className="small">{pick(locale, t[0], t[1], t[2])}</span>
                </div>
              ))}
              {t1 &&
                DONTS_T1.map(([e, t], idx) => (
                  <div key={idx} className="do-row dont">
                    <span>{e}</span>
                    <span className="small">{pick(locale, t[0], t[1], t[2])}</span>
                  </div>
                ))}
            </div>
          </section>

          <section className="card">
            <CardHead
              icon="🗓️"
              title={pick(locale, '接下来陪她去产检', 'Upcoming Prenatal Visits Together', '嚟緊陪佢去做產檢')}
              sub={pick(locale, '锁死日程，提前请假', 'Block your calendar early', '鎖實日程，提早請假')}
            />
            {upcoming.length ? (
              <div className="list">
                {upcoming.map((m) => (
                  <div key={m.id} className="list-row">
                    <span className="week-pill">{windowLabel(m)}</span>
                    <span className="grow">
                      <b className="small" style={{ display: 'block' }}>
                        {m.title}
                      </b>
                      <span className="tiny muted">
                        {m.scheduledDate
                          ? pick(locale, `已约 ${fmtDate(m.scheduledDate)}`, `Booked ${fmtDate(m.scheduledDate)}`, `已約 ${fmtDate(m.scheduledDate)}`)
                          : pick(locale, '待预约', 'To be scheduled', '待預約')}
                        {m.requiresFasting
                          ? pick(locale, ' · 需空腹，前晚 22:00 后禁食', ' · Fasting required after 22:00 night before', ' · 需空肚，前一晚 22:00 後禁食')
                          : ''}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <Empty emoji="🌿">{pick(locale, '暂无近期产检', 'No upcoming visits scheduled', '暫無近期產檢')}</Empty>
            )}
            <a className="btn soft block" href={caldav} style={{ marginTop: 10 }}>
              📅 {pick(locale, '订阅到手机日历（CalDAV）', 'Subscribe in iPhone Calendar (CalDAV)', '訂閱到手機日曆（CalDAV）')}
            </a>
          </section>

          <section className="card">
            <CardHead
              icon="👜"
              title={pick(locale, '入院待产包准备度', 'Hospital Bag Readiness', '入院走佬袋準備度')}
              sub={pick(locale, '知道每样东西放在哪里，发动时不慌', 'Know where every pouch lives before labor starts', '知道每樣嘢擺喺邊，作動嗰陣唔會慌')}
            />
            <HospitalBagProgress onOpen={() => setBagOpen(true)} />
          </section>

          <p className="tiny faint center" style={{ padding: '0 12px' }}>
            {pick(
              locale,
              '若老婆在她的手机上触发紧急求助，这里会立刻弹出红色提醒卡。',
              'If Mama triggers an urgent alert on her phone, a red banner pops up here immediately.',
              '如果老婆喺佢手機觸發緊急求助，呢度會即刻彈出紅色提醒卡。',
            )}
          </p>
        </div>
      </div>
      <Sheet
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        title={pick(locale, '三袋式入院待产包', '3-Bag Hospital Checklist', '三袋式入院走佬袋')}
        icon="👜"
        labelledBy="bag-title"
      >
        <HospitalBag />
      </Sheet>
    </div>
  );
}
