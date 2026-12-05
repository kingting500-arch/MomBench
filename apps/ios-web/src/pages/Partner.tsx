import { useEffect, useMemo, useState } from 'react';
import type { PartnerWish, PartnerWishStatus } from '@mombench/shared-contract';
import { sendOrQueue } from '../api/client';
import { useApp } from '../state/store';
import { Md } from '../lib/md';
import { fmtDate, relTime, softTap } from '../lib/ux';
import { CardHead, Empty, SectionHead, Sheet } from '../design-system/components';
import { useMilestones, windowLabel } from '../widgets/PrenatalTimeline';
import { HospitalBag, HospitalBagProgress } from '../widgets/HospitalBag';

const STATUS: Array<{ key: PartnerWishStatus; label: string; emoji: string; next?: PartnerWishStatus; action?: string }> = [
  { key: 'wished', label: '待买菜', emoji: '🛒', next: 'shopping', action: '我去买菜 / 开始做' },
  { key: 'shopping', label: '烹饪中', emoji: '🍳', next: 'cooked', action: '已投喂 ✓' },
  { key: 'cooked', label: '已投喂', emoji: '💗' },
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
            {relTime(w.createdAt)} · 老婆点的
          </span>
        </span>
        <span className={`tag ${w.status === 'wished' ? 'peach' : w.status === 'shopping' ? 'amber' : 'sage'}`}>{st.label}</span>
      </button>
      {open && (
        <div className="wish-body">
          {items.length > 0 && (
            <div className="shop-list">
              <div className="eyebrow">买菜清单 · {set.length}/{items.length}</div>
              {items.map((it) => (
                <button key={it} className="shop-item" aria-pressed={set.includes(it)} onClick={() => toggle(it)}>
                  <span className="shop-box">{set.includes(it) ? '✓' : ''}</span>
                  {it}
                </button>
              ))}
            </div>
          )}
          {w.cookingSafetyNote && <div className="tip-line warn">🛡️ 孕期下厨避坑：{w.cookingSafetyNote}</div>}
          {w.recipeMd && (
            <details className="fold">
              <summary>📖 做法</summary>
              <Md text={w.recipeMd} />
            </details>
          )}
          {st.next && (
            <button className={`btn block ${w.status === 'wished' ? 'peach' : ''}`} onClick={() => onAdvance(w, st.next!)}>
              {st.action}
            </button>
          )}
        </div>
      )}
    </article>
  );
}

const DOS_T1 = [
  ['✅', '每天提醒她吃叶酸（400–800μg），放在床头或手机闹钟'],
  ['✅', '床头备苏打饼干、温水和鲜切柠檬，早上先吃两片再起床'],
  ['✅', '承包厨房油烟、倒垃圾、猫砂（弓形虫风险）和重物搬运'],
  ['✅', '孕 6–8 周陪她做首次 B 超，见胎心后第一时间一起预约建档'],
  ['✅', '多听她说，少讲道理；累了困了就让她睡'],
];
const DONTS_T1 = [
  ['🚫', '别熬浓腻鸡汤猪蹄汤：前 3 个月宝宝靠卵黄囊供能，油腻反而催吐'],
  ['🚫', '别在家里抽烟（含二手烟、三手烟）'],
  ['🚫', '别拿网上的 HCG 数值和她比较，徒增焦虑'],
  ['🚫', '别买生腌、刺身、溏心蛋、半熟牛排回家'],
];
const DOS_LATER = [
  ['✅', '晚上帮她按摩小腿、泡脚（水温≤40°C，10 分钟）防抽筋水肿'],
  ['✅', '提前请好陪检假：大排畸、糖耐、胎心监护'],
  ['✅', '记住待产包放在哪里，熟悉去医院的路线和停车'],
  ['✅', '学会数胎动和 5-1-1 宫缩规则'],
];

export default function PartnerPage() {
  const { wishes, setWishes, reloadWishes, gestation, profile, boot, toast, lastEvent } = useApp();
  const { list: milestones } = useMilestones();
  const [bagOpen, setBagOpen] = useState(false);
  const [filter, setFilter] = useState<PartnerWishStatus | 'active'>('active');

  useEffect(() => {
    void reloadWishes();
  }, [reloadWishes]);

  const advance = async (w: PartnerWish, s: PartnerWishStatus) => {
    softTap(s === 'cooked' ? 880 : 660);
    setWishes((list) => list.map((x) => (x.id === w.id ? { ...x, status: s } : x)));
    if (s === 'cooked') toast(`💗 ${w.dishName} 已投喂，老婆那边会收到通知`);
    if (w.id.startsWith('tmp-')) return;
    try {
      await sendOrQueue('PATCH', `/api/wishes/${encodeURIComponent(w.id)}`, { status: s }, `心愿状态：${w.dishName}`);
    } catch {
      toast('状态没同步上，稍后会再试');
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
            <div className="eyebrow">准爸爸陪护台 · 孕 {gestation.weeks} 周 + {gestation.days} 天</div>
            <h1 className="dad-title">
              {counts.wished ? (
                <>
                  {profile.momNickname}有 <b>{counts.wished}</b> 个新心愿等你 💗
                </>
              ) : counts.shopping ? (
                <>正在为{profile.momNickname}下厨 · {counts.shopping} 道 🍳</>
              ) : (
                <>今天也在好好守护她 🤝</>
              )}
            </h1>
            <div className="dad-stats">
              <div>
                <b>{vitals?.supplementsTaken?.includes('folate') ? '✓' : '—'}</b>
                <span>叶酸</span>
              </div>
              <div>
                <b>{vitals?.waterCups ?? 0}/8</b>
                <span>喝水</span>
              </div>
              <div>
                <b>{meals}</b>
                <span>已记餐</span>
              </div>
              <div>
                <b>{boot?.todaySummary?.effectiveKicksToday ?? 0}</b>
                <span>胎动</span>
              </div>
            </div>
            {gestation.weekGuide.dadActionTipMd && (
              <div className="dad-tip">
                <div className="eyebrow" style={{ marginBottom: 4 }}>
                  本周你可以
                </div>
                <Md text={gestation.weekGuide.dadActionTipMd} />
              </div>
            )}
          </section>

          <SectionHead title="老婆的点菜心愿单" sub="实时同步 · 待买菜 → 烹饪中 → 已投喂" />
          <div className="hscroll" role="group" aria-label="心愿筛选">
            <button className="chip" aria-pressed={filter === 'active'} onClick={() => setFilter('active')}>
              进行中 {counts.wished + counts.shopping}
            </button>
            {STATUS.map((s) => (
              <button key={s.key} className="chip" aria-pressed={filter === s.key} onClick={() => setFilter(s.key)}>
                {s.emoji} {s.label} {counts[s.key] ?? 0}
              </button>
            ))}
          </div>
          <div className="stack">
            {shown.length ? (
              shown.map((w) => <WishCard key={w.id} w={w} onAdvance={advance} />)
            ) : (
              <div className="card">
                <Empty emoji="🍲">{filter === 'cooked' ? '还没有已投喂的记录' : '老婆暂时没有新心愿，可以主动问问她今天想吃什么～'}</Empty>
              </div>
            )}
          </div>
        </div>

        <div className="col">
          <section className="card">
            <CardHead icon={t1 ? '🌱' : '🤍'} title={t1 ? '孕早期准爸爸 · 该做与别做' : '这个阶段的准爸爸清单'} sub={t1 ? '前 3 个月最需要你的地方' : '陪伴比什么都重要'} />
            <div className="stack-sm">
              {(t1 ? DOS_T1 : DOS_LATER).map(([e, t]) => (
                <div key={t} className="do-row">
                  <span>{e}</span>
                  <span className="small">{t}</span>
                </div>
              ))}
              {t1 &&
                DONTS_T1.map(([e, t]) => (
                  <div key={t} className="do-row dont">
                    <span>{e}</span>
                    <span className="small">{t}</span>
                  </div>
                ))}
            </div>
          </section>

          <section className="card">
            <CardHead icon="🗓️" title="接下来陪她去产检" sub="锁死日程，提前请假" />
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
                        {m.scheduledDate ? `已约 ${fmtDate(m.scheduledDate)}` : '待预约'}
                        {m.requiresFasting ? ' · 需空腹，前晚 22:00 后禁食' : ''}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <Empty emoji="🌿">暂无近期产检</Empty>
            )}
            <a className="btn soft block" href={caldav} style={{ marginTop: 10 }}>
              📅 订阅到手机日历（CalDAV）
            </a>
          </section>

          <section className="card">
            <CardHead icon="👜" title="入院待产包准备度" sub="知道每样东西放在哪里，发动时不慌" />
            <HospitalBagProgress onOpen={() => setBagOpen(true)} />
          </section>

          <p className="tiny faint center" style={{ padding: '0 12px' }}>
            若老婆在她的手机上触发紧急求助，这里会立刻弹出红色提醒卡。
          </p>
        </div>
      </div>
      <Sheet open={bagOpen} onClose={() => setBagOpen(false)} title="三袋式入院待产包" icon="👜" labelledBy="bag-title">
        <HospitalBag />
      </Sheet>
    </div>
  );
}
