import { useCallback, useEffect, useState } from 'react';
import type { MaternalVital } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { api } from '../api/client';
import { kvGet, kvSet } from '../offline/db';
import { daysBetween, todayISO, trimesterLabel } from '../lib/gestation';
import { fmtGestBadge, pick } from '../i18n';
import { fmtDate } from '../lib/ux';
import { CardHead, Sheet } from '../design-system/components';
import { IconCalendar, IconFoot, IconShield, IconStetho, IconTimer } from '../design-system/icons';
import { PrenatalTimeline, windowLabel } from '../widgets/PrenatalTimeline';
import { LabReports } from '../widgets/LabReports';
import { DirectivesCard } from '../widgets/DirectivesCard';
import { VitalsTracker } from '../widgets/VitalsTracker';
import { WeightBandChart } from '../widgets/WeightBandChart';
import { KickCounter } from '../widgets/KickCounter';
import { ContractionTimer } from '../widgets/ContractionTimer';
import './health.css';

function asVitals(res: unknown): MaternalVital[] {
  if (Array.isArray(res)) return res as MaternalVital[];
  const r = res as Record<string, unknown> | null;
  const l = r?.vitals ?? r?.items;
  return Array.isArray(l) ? (l as MaternalVital[]) : [];
}

export default function HealthPage() {
  const { gestation, boot, lastEvent, locale } = useApp();
  const [vitals, setVitals] = useState<MaternalVital[]>([]);
  const [tool, setTool] = useState<'kick' | 'contraction' | null>(null);

  const loadVitals = useCallback(async () => {
    try {
      const res = await api.get<unknown>('/api/vitals', 8000);
      const l = asVitals(res).sort((a, b) => (b.recordedAt || '').localeCompare(a.recordedAt || ''));
      setVitals(l);
      void kvSet('vitals', l);
    } catch {
      const cached = await kvGet<MaternalVital[]>('vitals');
      if (cached) setVitals(cached);
    }
  }, []);

  useEffect(() => {
    void loadVitals();
  }, [loadVitals]);
  useEffect(() => {
    if (lastEvent?.entityType === 'maternal_vital') void loadVitals();
  }, [lastEvent, loadVitals]);

  const w = gestation.weeks;
  const kickPinned = w >= 28;
  const contractionPinned = w >= 36;
  const next = boot?.todaySummary?.nextMilestone ?? null;
  const nextCountdown = next?.scheduledDate ? daysBetween(todayISO(), next.scheduledDate) : null;
  const weeksToNext = next ? Math.max(0, next.gestationalWeekMin - w) : null;

  const kickCard = kickPinned ? (
    <section className="card h-tool-card" aria-labelledby="h-kick">
      <CardHead
        icon={<IconFoot />}
        title={<span id="h-kick">{pick(locale, '呼吸涟漪 · 数胎动', 'Calm Kick Counter', '呼吸漣漪 · 數胎動')}</span>}
        sub={pick(locale, '5 分钟内的连续踢打自动合并为 1 次有效胎动', 'Consecutive kicks within 5 min merge into 1 session kick', '5 分鐘內連續踢打自動合併為 1 次有效胎動')}
      />
      <KickCounter />
    </section>
  ) : null;

  const contractionCard = contractionPinned ? (
    <section className="card h-tool-card" aria-labelledby="h-ctr">
      <CardHead
        icon={<IconTimer />}
        title={<span id="h-ctr">{pick(locale, '5-1-1 宫缩计时器', '5-1-1 Contraction Timer', '5-1-1 宮縮計時器')}</span>}
        sub={pick(locale, '轻点开始 / 结束，自动算持续与间隔', 'Tap Start / Stop to auto-calc duration & interval', '輕點開始／結束，自動計時長同間隔')}
      />
      <ContractionTimer />
    </section>
  ) : null;

  return (
    <div className="page health">
      {/* Hero summary */}
      <section className="card h-hero">
        <div className="h-hero-top">
          <div>
            <div className="eyebrow">
              {pick(locale, '产检与健康', 'Checkups & Health', '產檢與健康')} · {trimesterLabel(gestation.trimester, locale)}
            </div>
            <h1 className="h-hero-title">{fmtGestBadge(locale, w, gestation.days)}</h1>
            <p className="small muted">
              {pick(
                locale,
                `距预产期还有 ${Math.max(0, gestation.daysUntilEdd)} 天 · 一步一步来，我们都在`,
                `${Math.max(0, gestation.daysUntilEdd)} days until due date · One calm step at a time`,
                `距預產期仲有 ${Math.max(0, gestation.daysUntilEdd)} 日 · 一步一步嚟，我哋陪住你`,
              )}
            </p>
          </div>
          <div className="h-hero-ring" aria-hidden="true">
            <svg viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="27" className="h-ring-track" />
              <circle
                cx="32"
                cy="32"
                r="27"
                className="h-ring-fill"
                strokeDasharray={2 * Math.PI * 27}
                strokeDashoffset={2 * Math.PI * 27 * (1 - Math.min(1, gestation.totalDays / 280))}
                transform="rotate(-90 32 32)"
              />
            </svg>
            <span>{Math.round((gestation.totalDays / 280) * 100)}%</span>
          </div>
        </div>
        {next ? (
          <div className="h-next">
            <span className="card-icon">
              <IconCalendar />
            </span>
            <span className="grow">
              <span className="tiny muted" style={{ display: 'block' }}>
                {pick(locale, '下一次产检', 'Next Checkup', '下一次產檢')} · {windowLabel(next, locale)}
              </span>
              <b>{next.title}</b>
              <span className="row wrap" style={{ gap: 6, marginTop: 4 }}>
                {next.requiresFasting && <span className="tag amber">🍽️ {pick(locale, '需空腹', 'Fasting', '需空肚')}</span>}
                {next.scheduledDate ? (
                  <span className="tag sage">
                    📅 {fmtDate(next.scheduledDate, locale)}
                    {nextCountdown != null && nextCountdown >= 0
                      ? ` · ${
                          nextCountdown === 0
                            ? pick(locale, '就是今天', 'Today', '就係今日')
                            : pick(locale, `还有 ${nextCountdown} 天`, `in ${nextCountdown}d`, `仲有 ${nextCountdown} 日`)
                        }`
                      : ''}
                  </span>
                ) : (
                  <span className="tag">
                    {weeksToNext
                      ? pick(locale, `约 ${weeksToNext} 周后`, `In ~${weeksToNext} wk`, `約 ${weeksToNext} 週後`)
                      : pick(locale, '就在这几周', 'Coming up soon', '就喺呢幾週')}{' '}
                    · {pick(locale, '可在时间轴里预约', 'Book in timeline below', '可喺時間軸預約')}
                  </span>
                )}
              </span>
            </span>
          </div>
        ) : (
          w <= 8 && (
            <div className="h-next">
              <span className="card-icon">🫧</span>
              <span className="grow small">
                {pick(
                  locale,
                  <>
                    <b>孕 6–8 周</b>做第一次早孕 B 超，看到胎芽胎心后，记得抢约心仪医院<b>建档</b>。
                  </>,
                  <>
                    <b>Weeks 6–8</b>: Book your first early ultrasound — once heartbeat is seen, register with your preferred hospital.
                  </>,
                  <>
                    <b>孕 6–8 週</b>照第一次早孕超聲波，見到胎芽胎心後記得預約心儀醫院<b>產檢建檔</b>。
                  </>,
                )}
              </span>
            </div>
          )
        )}
      </section>

      <div className="page-grid two" style={{ marginTop: 16 }}>
        <div className="col">
          {kickCard}
          {contractionCard}

          <section className="card" aria-labelledby="h-tl">
            <CardHead
              icon={<IconStetho />}
              title={<span id="h-tl">{pick(locale, '40 周产检时间轴', '40-Week Prenatal Timeline', '40 週產檢時間軸')}</span>}
              sub={pick(locale, '轻点节点：检前准备 · 预约日期 · 医生纪要', 'Tap any milestone for prep checklist, booking & OB notes', '輕點節點：檢前準備 · 預約日期 · 醫生紀要')}
            />
            <PrenatalTimeline />
          </section>

          <section className="card" aria-labelledby="h-lab">
            <CardHead
              icon="🧪"
              title={<span id="h-lab">{pick(locale, '化验单 / B 超 · 孕周专属解读', 'Lab & Ultrasound · Week-Specific Reader', '化驗單 / 超聲波 · 孕週專屬解讀')}</span>}
              sub={pick(locale, '拍一下，听得懂，不吓人', 'Snap a photo for clear, calm explanations', '影一影，睇得明，唔嚇人')}
            />
            <LabReports />
          </section>
        </div>

        <div className="col">
          <section className="card h-dir-card" aria-labelledby="h-dir">
            <CardHead
              icon={<IconShield />}
              title={<span id="h-dir">{pick(locale, '个体医嘱与过敏禁忌基线卡', 'Personal OB Directives & Allergies', '個人醫囑與過敏禁忌清單')}</span>}
              sub={pick(locale, '每次 AI 建议都会 100% 遵守这里的内容', 'Every AI response strictly honors these notes', '每次 AI 建議都會 100% 遵守呢度嘅內容')}
            />
            <DirectivesCard />
          </section>

          <section className="card" aria-labelledby="h-vt">
            <CardHead
              icon="🩺"
              title={<span id="h-vt">{pick(locale, '血压 · 血糖 · 体重', 'Blood Pressure · Glucose · Weight', '血壓 · 血糖 · 體重')}</span>}
              sub={pick(locale, '血压 ≥140/90 会立即给出清晰的复测与就医指引', 'BP ≥140/90 immediately prompts clear recheck & OB guidance', '血壓 ≥140/90 會即時俾出清晰覆測同就醫指引')}
            />
            <VitalsTracker vitals={vitals} onSaved={loadVitals} />
          </section>

          <section className="card" aria-labelledby="h-wb">
            <CardHead
              icon="🌾"
              title={<span id="h-wb">{pick(locale, '温和增重区间', 'Gentle Weight Band', '溫和增重區間')}</span>}
              sub={pick(locale, 'WS/T 801-2022 · 只做参考，不打分', 'Reference band only — never judgmental', 'WS/T 801-2022 · 僅供參考，唔打分')}
            />
            <WeightBandChart vitals={vitals} />
          </section>

          {!kickPinned && (
            <section className="h-later grid-2" aria-label="孕晚期工具">
              <button className="card card-tap h-later-card" onClick={() => setTool('kick')}>
                <span className="h-later-emoji">👣</span>
                <span className="card-title">数胎动</span>
                <span className="tiny muted">孕 28 周后启用，可随时试用</span>
              </button>
              <button className="card card-tap h-later-card" onClick={() => setTool('contraction')}>
                <span className="h-later-emoji">⏱️</span>
                <span className="card-title">宫缩计时</span>
                <span className="tiny muted">孕 36 周后启用，可随时试用</span>
              </button>
            </section>
          )}
          {kickPinned && !contractionPinned && (
            <button className="card card-tap h-later-card row" onClick={() => setTool('contraction')}>
              <span className="h-later-emoji">⏱️</span>
              <span className="grow">
                <span className="card-title" style={{ display: 'block' }}>
                  5-1-1 宫缩计时器
                </span>
                <span className="tiny muted">孕 36 周后自动置顶，现在也可以试用</span>
              </span>
            </button>
          )}
        </div>
      </div>

      <Sheet
        open={tool === 'kick'}
        onClose={() => setTool(null)}
        title="呼吸涟漪 · 数胎动"
        icon={<IconFoot />}
      >
        <p className="small muted" style={{ marginBottom: 10 }}>
          现在孕 {w} 周，宝宝还太小，感觉不到胎动很正常～这里先给你试试手感，孕 18–20 周左右会迎来第一次「小鱼吐泡泡」。
        </p>
        <KickCounter />
      </Sheet>
      <Sheet open={tool === 'contraction'} onClose={() => setTool(null)} title="5-1-1 宫缩计时器" icon={<IconTimer />}>
        {w < 20 && (
          <p className="small muted" style={{ marginBottom: 10 }}>
            试用模式：孕早期不会触发临产提醒。若此时出现持续腹痛或出血，请直接点 ➕ 写下感受，会立即给出就医指引。
          </p>
        )}
        <ContractionTimer />
      </Sheet>
    </div>
  );
}
