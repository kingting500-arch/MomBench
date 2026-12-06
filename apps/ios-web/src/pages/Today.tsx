import { useEffect, useState } from 'react';
import type { PrenatalMilestone, SupplementType } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { sizeForWeek, todayISO, daysBetween, addDays } from '../lib/gestation';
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

/* ------------------------------------------------------------------ */
function HeroBaby() {
  const { gestation, profile } = useApp();
  const [flipped, setFlipped] = useState(false);
  const g = gestation.weekGuide;
  const s = sizeForWeek(gestation.weeks);
  const sizeName = g.babySizeComparison || s.name;
  const lengthLabel = g.babyLengthMm ? (g.babyLengthMm >= 10 ? `约 ${(g.babyLengthMm / 10).toFixed(1)}cm` : `约 ${g.babyLengthMm}mm`) : s.lengthLabel;

  return (
    <section className={`flip ${flipped ? 'is-flipped' : ''}`} aria-live="polite">
      <div className="flip-inner">
        {/* FRONT — Sunlit Sky Conservatory Watercolor Hero */}
        <div className="flip-face card hero" aria-hidden={flipped}>
          <div className="hero-wc-wrap">
            <BabyArt week={gestation.weeks} size={208} />
          </div>
          <div className="hero-editorial">
            <p className="hero-week-meta">第 {gestation.weeks} 周 · 宝宝本周像</p>
            <div className="hero-title-row">
              <h1 className="hero-title">{sizeName}</h1>
              <span className="hero-size-pill">{lengthLabel}</span>
            </div>
          </div>
          {g.fetalDevelopmentMd && (
            <details className="week-details">
              <summary>本周发育详情</summary>
              <div className="week-details-body">
                <Md text={g.fetalDevelopmentMd} className="hero-md" />
              </div>
            </details>
          )}
          {gestation.weeks <= 8 && (
            <div className="hero-focus">
              <span className="tag peach">🧬 本周焦点</span>
              <span className="small">{gestation.weeks <= 6 ? '神经管闭合关键窗口 · 每日叶酸别落下' : '心管搏动与器官雏形悄悄成形'}</span>
            </div>
          )}
          <div className="hero-progress">
            <div className="row between tiny muted">
              <span>
                孕 {gestation.weeks}+{gestation.days} · 已陪伴 {gestation.totalDays} 天
              </span>
              <span>{gestation.progressPercent}% · 40 周</span>
            </div>
            <div className="progress" aria-label={`孕期进度 ${gestation.progressPercent}%`}>
              <i style={{ width: `${Math.max(2, gestation.progressPercent)}%` }} />
            </div>
            <div className="trimester-ticks tiny faint">
              <span>孕早期</span>
              <span>孕中期 · 14 周</span>
              <span>孕晚期 · 28 周</span>
            </div>
          </div>
          <button className="btn soft-peach block" onClick={() => setFlipped(true)} style={{ marginTop: 14 }}>
            🤝 翻面 · 给{profile.dadNickname || '准爸爸'}的本周贴心提示
          </button>
        </div>

        {/* BACK */}
        <div className="flip-face card hero hero-back" aria-hidden={!flipped}>
          <div className="eyebrow">给{profile.dadNickname || '准爸爸'} · 第 {gestation.weeks} 周</div>
          <h2 className="hero-title" style={{ fontSize: 22 }}>
            这周你可以这样照顾她 🤍
          </h2>
          <Md text={g.dadActionTipMd} className="hero-md" />
          <div className="divider" style={{ margin: '12px 0' }} />
          <div className="eyebrow" style={{ marginBottom: 4 }}>
            她本周可能的身体变化
          </div>
          <Md text={g.momBodyChangesMd} className="hero-md" />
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
            翻回宝宝卡
          </button>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function Reassurance() {
  const { gestation, profile } = useApp();
  const g = gestation.weekGuide;
  if (!g.reassuranceTipMd) return null;
  const early = gestation.weeks <= 8;
  return (
    <section className="card reassure">
      <CardHead icon="🌿" title={early ? `孕 ${gestation.weeks} 周 · 防焦虑定心丸` : '本周温柔提醒'} sub="来自温和循证助产士" />
      <Md text={g.reassuranceTipMd} />
      {gestation.weeks >= 4 && gestation.weeks <= 8 && (
        <div className="reassure-steps">
          <div className="reassure-step">
            <b>孕 6–8 周</b>
            <span>首次 B 超看胎芽胎心</span>
          </div>
          <div className="reassure-step">
            <b>孕 6–7 周</b>
            <span>见胎心后抢约{profile.hospitalName || '心仪医院'}建档</span>
          </div>
          <div className="reassure-step">
            <b>11–13⁺⁶ 周</b>
            <span>NT 检查与正式建档抽血</span>
          </div>
        </div>
      )}
      {early && (
        <p className="tiny muted" style={{ marginTop: 10 }}>
          若出现阴道鲜红出血或单侧剧烈腹痛，点底部「➕」说一句，会立刻给出就医指引。
        </p>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
const SUPPS: Array<{ key: SupplementType; title: string; dose: string; t1: boolean }> = [
  { key: 'folate', title: '叶酸', dose: '400–800μg · 神经管守护', t1: true },
  { key: 'iron', title: '铁剂', dose: '遵医嘱 · 与钙错开 2h', t1: false },
  { key: 'calcium', title: '钙片', dose: '孕中期起 1000mg/日', t1: false },
  { key: 'dha', title: 'DHA', dose: '200mg/日 · 随餐', t1: false },
];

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
  const { daily, setDaily, gestation, toast, profile } = useApp();
  const { times, mark } = useSupTimes();
  const t1 = gestation.trimester === 1;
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
        toast(`💡 铁和钙相隔不到 2 小时，会互相抢吸收；下次可再隔约 ${mins} 分钟`);
      }
    }
    if (on && k === 'folate') toast('叶酸已打卡 🌱 小芝麻的神经管谢谢你');
  };

  const cups = daily.waterCups;
  const setCups = (n: number) => {
    softTap(500 + n * 40, 0.04);
    setDaily((d) => ({ ...d, waterCups: n }));
    if (n === 8) toast('8 杯温水达成 💧 今天身体喝饱啦');
  };

  const ironCal = times.iron && times.calcium ? Math.abs(times.iron - times.calcium) / 60000 : null;

  return (
    <section className="card">
      <CardHead icon="🌱" title="今日温柔微习惯" sub={t1 ? '孕早期只需守住最重要的一件事：叶酸' : '轻点即打卡，不用勉强全部完成'} />
      <div className="stack-sm">
        {SUPPS.filter((s) => s.t1).map((s) => (
          <Check
            key={s.key}
            checked={has(s.key)}
            onToggle={() => toggle(s.key)}
            title={
              <>
                {s.title} <span className="tag peach" style={{ marginLeft: 6 }}>孕早期头号</span>
              </>
            }
            sub={s.dose}
          />
        ))}
        <div className="supp-mini">
          {SUPPS.filter((s) => !s.t1).map((s) => (
            <button key={s.key} className="supp-chip" aria-pressed={has(s.key)} onClick={() => toggle(s.key)}>
              <b>{has(s.key) ? '✓ ' : ''}{s.title}</b>
              <span>{t1 && s.key !== 'dha' ? '按医嘱需要时' : s.dose}</span>
            </button>
          ))}
        </div>
        {(has('iron') || has('calcium')) && (
          <div className="tip-line">
            💡 铁剂与钙片 / 牛奶建议<b>错开 2 小时</b>服用，防止吸收竞争
            {ironCal !== null && ironCal < 120 ? `（今天只隔了 ${Math.round(ironCal)} 分钟）` : ''}；铁剂搭配橙子等维 C 更好吸收。
          </div>
        )}
      </div>

      <div className="water">
        <div className="row between">
          <div className="row" style={{ gap: 8 }}>
            <IconDrop style={{ width: 20, height: 20, color: 'var(--sage)' }} />
            <b className="small">温水 {cups}/8 杯</b>
          </div>
          <span className="tiny faint">每杯约 200ml · 少量多次</span>
        </div>
        <div className="cups" role="group" aria-label="饮水杯数">
          {Array.from({ length: 8 }, (_, i) => (
            <button
              key={i}
              className={`cup ripple-host ${i < cups ? 'full' : ''}`}
              aria-label={`第 ${i + 1} 杯`}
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
            <b>孕早期护胃防吐锦囊</b>
            <span className="tiny muted" style={{ display: 'block' }}>
              床头苏打饼干 · 柠檬生姜嗅闻 · 远离油烟
            </span>
          </span>
          <IconChevron style={{ width: 20, height: 20, color: 'var(--ink-3)' }} />
        </button>
      )}
    </section>
  );
}

function SicknessKit({ open, onClose }: { open: boolean; onClose: () => void }) {
  const items = [
    ['🍘', '床头苏打饼干 / 干馒头片', '醒来先吃两三片再起身，空腹最容易反胃；也能防空腹酮体。'],
    ['🍋', '鲜切柠檬 · 生姜片嗅闻', '放一小碟在床头或包里，闻一闻能缓解恶心；柠檬温水小口慢喝。'],
    ['🥣', '少食多餐 · 2–3 小时一小口', '清淡好消化的碳水优先：白粥、蒸南瓜、小馄饨、烤红薯。'],
    ['🚫', '远离厨房重油烟与浓汤', '孕早期宝宝靠卵黄囊供能，不需要浓腻鸡汤猪蹄汤，反而容易催吐。'],
    ['💊', '叶酸换到不反胃的时段', '如果早上吃叶酸会恶心，可以改在午饭后或睡前。'],
    ['🧊', '冷一点的食物更好入口', '常温或微凉的食物气味更淡（注意必须是彻底熟透、新鲜的）。'],
    ['🩺', '何时需要看医生', '24 小时几乎吃不下喝不进、尿少深色、头晕乏力，请当天就医补液，不用硬扛。'],
  ];
  return (
    <Sheet open={open} onClose={onClose} title="孕早期护胃防吐锦囊" icon="🍋" labelledBy="kit-title">
      <div className="stack-sm">
        <p className="small muted">孕吐通常在孕 6 周前后开始、12–14 周逐渐好转。能吃下就是胜利，不用逼自己吃“营养餐”。</p>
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
  const { boot, gestation, setTab } = useApp();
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
              <span>天后</span>
            </>
          ) : windowStartDays > 0 ? (
            <>
              <b>{windowStartDays}</b>
              <span>天后进窗口</span>
            </>
          ) : (
            <>
              <b>现在</b>
              <span>窗口期内</span>
            </>
          )}
        </div>
        <div className="grow">
          <div className="eyebrow">近期产检 · 孕 {m.gestationalWeekMin}–{m.gestationalWeekMax} 周</div>
          <div className="card-title" style={{ marginTop: 2 }}>
            {m.title}
          </div>
          <div className="row wrap" style={{ gap: 6, marginTop: 8 }}>
            {sched && <span className="tag">{fmtDate(sched)}</span>}
            {m.requiresFasting ? <span className="tag amber">需空腹 · 前晚 22:00 后禁食</span> : <span className="tag sage">无需空腹</span>}
            <span className="tag">带夫妻身份证 · 医保卡</span>
          </div>
        </div>
        <IconChevron style={{ width: 20, height: 20, color: 'var(--ink-3)', marginTop: 4 }} />
      </div>
    </button>
  );
}

function NourishMini() {
  const { boot, setTab, profile } = useApp();
  const n = boot?.todaySummary?.nourishment ?? {};
  return (
    <button className="card card-tap quick nourish-mini" onClick={() => setTab('diet')}>
      <div className="nm-ring">
        <NourishRing values={n} size={110} gentle={profile.morningSicknessMode} />
      </div>
      <div className="grow">
        <div className="eyebrow">今日滋养花瓣</div>
        <div className="card-title" style={{ marginTop: 2 }}>
          {profile.morningSicknessMode ? '宽容模式 · 不催营养缺口' : '六维温和滋养'}
        </div>
        <div className="small muted" style={{ marginTop: 4 }}>
          {profile.morningSicknessMode ? '今天吃得下什么就吃一点，饿了就加餐。' : '拍一下餐盘，花瓣会自动点亮。'}
        </div>
      </div>
    </button>
  );
}

function WishPeek() {
  const { wishes, profile } = useApp();
  const pending = wishes.filter((w) => w.status !== 'cooked');
  if (!pending.length) return null;
  const w = pending[0]!;
  const label = w.status === 'wished' ? '老公已收到心愿' : '老公正在买菜/烹饪中';
  return (
    <div className="card tint-peach row" style={{ padding: 14 }}>
      <span style={{ fontSize: 26 }}>💗</span>
      <div className="grow">
        <div className="strong">{w.dishName}</div>
        <div className="tiny muted">
          {label} · 共 {pending.length} 个待投喂心愿 · {profile.dadNickname} 端实时同步
        </div>
      </div>
      <span className={`tag ${w.status === 'wished' ? 'peach' : 'amber'}`}>{w.status === 'wished' ? '待买菜' : '烹饪中'}</span>
    </div>
  );
}

function StageTools({ onKick, onContraction }: { onKick: () => void; onContraction: () => void }) {
  const { gestation } = useApp();
  const kickLive = gestation.weeks >= 28;
  const ctxLive = gestation.weeks >= 36;
  return (
    <div className="grid-2">
      <button className={`card card-tap tool-card ${kickLive ? 'live' : ''}`} onClick={onKick}>
        <span className="card-icon" style={{ background: 'var(--peach-soft)', color: 'var(--peach)' }}>
          <IconFoot style={{ width: 22, height: 22 }} />
        </span>
        <b>👣 数胎动</b>
        <span className="tiny muted">{kickLive ? '5 分钟内连踢自动合并' : '孕 28 周后启用 · 可随时试用'}</span>
      </button>
      <button className={`card card-tap tool-card ${ctxLive ? 'live' : ''}`} onClick={onContraction}>
        <span className="card-icon" style={{ background: 'var(--sage-soft)', color: 'var(--sage)' }}>
          <IconTimer style={{ width: 22, height: 22 }} />
        </span>
        <b>⏱️ 宫缩计时</b>
        <span className="tiny muted">{ctxLive ? '5-1-1 规则自动判断' : '孕 36 周后启用 · 可随时试用'}</span>
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export default function TodayPage() {
  const { gestation, refresh } = useApp();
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
              <SectionHead title="随时可用的小工具" sub="会随孕周自动置顶" />
              {tools}
            </>
          )}
          <p className="tiny faint center" style={{ padding: '6px 12px' }}>
            内容参考《中国居民膳食指南（2022）》孕期版、ACOG 与 NHS，仅作温和科普，不替代产检医生意见。
            预产期 {addDays(todayISO(), gestation.daysUntilEdd)}
          </p>
        </div>
      </div>
      <SicknessKit open={kit} onClose={() => setKit(false)} />
      <CompanionChatSheet open={chatOpen} onClose={() => setChatOpen(false)} />
      <Sheet open={kick} onClose={() => setKick(false)} title="呼吸涟漪 · 数胎动" icon="👣" labelledBy="kick-title">
        {gestation.weeks < 28 && (
          <p className="small muted" style={{ marginBottom: 10 }}>
            现在才孕 {gestation.weeks} 周，宝宝还小，通常孕 18–20 周才能感到胎动，28 周后再规律计数。可以先试试手感 🌸
          </p>
        )}
        <KickCounter />
      </Sheet>
      <Sheet open={ctx} onClose={() => setCtx(false)} title="宫缩 5-1-1 计时器" icon="⏱️" labelledBy="ctx-title">
        {gestation.weeks < 36 && (
          <p className="small muted" style={{ marginBottom: 10 }}>
            现在离足月还早，这里先放着备用。孕 37 周前若出现规律宫缩（每小时≥4 次）请及时联系医院。
          </p>
        )}
        <ContractionTimer />
      </Sheet>
    </div>
  );
}
