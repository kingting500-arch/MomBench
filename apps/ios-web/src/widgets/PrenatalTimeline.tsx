import { useEffect, useMemo, useState } from 'react';
import type { MilestoneStatus, PrenatalMilestone, UpdateMilestonePayload } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { api, sendOrQueue } from '../api/client';
import { kvGet, kvSet } from '../offline/db';
import { Md } from '../lib/md';
import { daysBetween, todayISO } from '../lib/gestation';
import { fmtDate } from '../lib/ux';
import { Seg, Sheet } from '../design-system/components';
import { IconCalendar, IconChevron } from '../design-system/icons';

const m = (
  id: string,
  min: number,
  max: number,
  title: string,
  prep: string,
  fasting = false,
  purpose = '',
): PrenatalMilestone => ({
  id,
  gestationalWeekMin: min,
  gestationalWeekMax: max,
  title,
  purposeSummary: purpose,
  isCoreMandatory: true,
  requiresFasting: fasting,
  prepChecklistMd: prep,
  status: 'upcoming',
  caldavUid: `local-${id}`,
  caldavEtag: '0',
});

/** Offline skeleton (only used if the server list has never been cached). */
export const FALLBACK_MILESTONES: PrenatalMilestone[] = [
  m('m-w6', 6, 8, '早孕超声 · 确认宫内孕与胎心胎芽', '- 带身份证、医保卡\n- 之前的 HCG / 孕酮化验单\n- 一般无需憋尿（阴超）', false, '确认宫内妊娠、看到胎芽与原始心管搏动，核对孕周。'),
  m('m-w7', 7, 9, '热门医院建档预约', '- 夫妻双方身份证\n- 生育登记 / 母子健康手册（按当地要求）\n- 早孕 B 超单', false, '心仪医院建档名额紧张，见胎心后尽早预约。'),
  m('m-w11', 11, 13, 'NT 超声 + 正式建档全套抽血', '- **前一晚 22:00 后禁食**（建档抽血需空腹）\n- 带上早孕 B 超单与证件\n- NT 检查宝宝不配合时散步、吃点东西再测', true, '测量颈项透明层厚度，完成建档常规检验。'),
  m('m-w15', 15, 20, '中期唐筛 / 无创 DNA（NIPT）', '- 按医院要求预约\n- 唐筛需准确孕周（以早孕 B 超矫正为准）', false, '评估常见染色体异常风险。'),
  m('m-w20', 20, 24, '系统大排畸超声（四维）', '- 无需空腹\n- 可带小块黑巧，宝宝趴着不配合时用得上', false, '系统筛查胎儿主要结构。'),
  m('m-w24', 24, 28, '75g OGTT 糖耐量筛查', '- **前一晚 22:00 后禁食禁甜水**\n- 检查当天 2 小时内静坐，不要走动吃东西\n- 三点红线：空腹 <5.1 / 1h <10.0 / 2h <8.5 mmol/L', true, '筛查妊娠期糖尿病。'),
  m('m-w28', 28, 32, '小排畸 + 晚孕血常规 / 铁蛋白', '- 无需空腹（如加查肝肾功则需空腹）', false, '复查胎儿生长与母体贫血情况。'),
  m('m-w32', 32, 34, '首次胎心监护（NST）', '- 吃饱再去，宝宝更活跃\n- 预留约 40 分钟', false, '评估胎儿宫内状况。'),
  m('m-w35', 35, 37, 'GBS B 族链球菌筛查', '- 检查前避免阴道用药与冲洗', false, '决定分娩时是否需要预防性抗生素。'),
  m('m-w37', 37, 40, '足月每周产检 + 胎监', '- 待产包放玄关\n- 关注胎动、见红、破水与规律宫缩', false, '临近分娩，每周评估。'),
];

function asList(res: unknown): PrenatalMilestone[] {
  if (Array.isArray(res)) return res as PrenatalMilestone[];
  const r = res as Record<string, unknown> | null;
  const l = r?.milestones ?? r?.items;
  return Array.isArray(l) ? (l as PrenatalMilestone[]) : [];
}

export function windowLabel(ms: PrenatalMilestone) {
  return ms.gestationalWindowLabel || (ms.gestationalWeekMin === ms.gestationalWeekMax ? `孕 ${ms.gestationalWeekMin} 周` : `孕 ${ms.gestationalWeekMin}–${ms.gestationalWeekMax} 周`);
}

export function useMilestones() {
  const { lastEvent } = useApp();
  const [list, setList] = useState<PrenatalMilestone[] | null>(null);
  const [offline, setOffline] = useState(false);

  const load = async () => {
    try {
      const res = await api.get<unknown>('/api/prenatal/milestones', 8000);
      const l = asList(res);
      if (l.length) void kvSet('milestones', l);
      setList(l.length ? l : FALLBACK_MILESTONES);
      setOffline(false);
    } catch {
      setOffline(true);
      const cached = await kvGet<PrenatalMilestone[]>('milestones');
      setList((cur) => cur ?? (cached?.length ? cached : FALLBACK_MILESTONES));
    }
  };

  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    if (lastEvent?.entityType === 'prenatal_milestone') void load();
  }, [lastEvent]);

  return { list, setList, offline, reload: load };
}

type Phase = 'done' | 'now' | 'next' | 'later';

export function PrenatalTimeline() {
  const { gestation, toast } = useApp();
  const { list, setList, offline } = useMilestones();
  const [open, setOpen] = useState<PrenatalMilestone | null>(null);
  const [showAll, setShowAll] = useState(false);

  const sorted = useMemo(() => [...(list ?? [])].sort((a, b) => a.gestationalWeekMin - b.gestationalWeekMin || a.gestationalWeekMax - b.gestationalWeekMax), [list]);
  const w = gestation.weeks;
  const phaseOf = (ms: PrenatalMilestone): Phase => {
    if (ms.status === 'completed' || ms.status === 'skipped') return 'done';
    if (w >= ms.gestationalWeekMin && w <= ms.gestationalWeekMax) return 'now';
    if (ms.gestationalWeekMin > w && ms.gestationalWeekMin - w <= 6) return 'next';
    if (ms.gestationalWeekMax < w) return 'now'; // overdue but not completed: keep gently visible
    return 'later';
  };

  const firstUpcomingIdx = sorted.findIndex((s) => phaseOf(s) !== 'done');
  const visible = showAll ? sorted : sorted.slice(Math.max(0, firstUpcomingIdx - 1), Math.max(0, firstUpcomingIdx - 1) + 5);

  const save = async (ms: PrenatalMilestone, patch: UpdateMilestonePayload) => {
    const merged = { ...ms, ...patch } as PrenatalMilestone;
    setList((l) => (l ?? []).map((x) => (x.id === ms.id ? merged : x)));
    setOpen(merged);
    try {
      const r = await sendOrQueue('PATCH', `/api/prenatal/milestones/${encodeURIComponent(ms.id)}`, patch as Record<string, unknown>, `更新产检：${ms.title}`);
      toast(r.queued ? '已离线保存，回家后自动同步' : '已更新，夫妻日历会同步 📅');
    } catch {
      toast('保存失败，稍后再试');
    }
  };

  if (!list) {
    return (
      <div className="stack-sm">
        <div className="skeleton" style={{ height: 64 }} />
        <div className="skeleton" style={{ height: 64 }} />
        <div className="skeleton" style={{ height: 64 }} />
      </div>
    );
  }

  return (
    <div className="tl">
      <div className="tl-progress">
        <div className="tl-track">
          {[1, 2, 3].map((t) => (
            <span key={t} className={`tl-tri ${gestation.trimester === t ? 'on' : gestation.trimester > t ? 'past' : ''}`}>
              {t === 1 ? '孕早期 1–13' : t === 2 ? '孕中期 14–27' : '孕晚期 28–40'}
            </span>
          ))}
        </div>
        <div className="tl-rail" aria-hidden="true">
          <span className="tl-rail-fill" style={{ width: `${Math.min(100, (gestation.totalDays / 280) * 100)}%` }} />
          <i className="tl-marker" style={{ left: `${Math.min(100, (gestation.totalDays / 280) * 100)}%` }} />
        </div>
        <div className="row between tiny muted">
          <span>今天 · 孕 {gestation.weeks} 周 + {gestation.days} 天</span>
          {offline && <span className="tag">离线快照</span>}
        </div>
      </div>

      <ol className="tl-list">
        {visible.map((ms) => {
          const ph = phaseOf(ms);
          const countdown = ms.scheduledDate ? daysBetween(todayISO(), ms.scheduledDate) : null;
          return (
            <li key={ms.id} className={`tl-item ph-${ph}`}>
              <span className="tl-dot" aria-hidden="true" />
              <button className="tl-card" onClick={() => setOpen(ms)}>
                <span className="grow">
                  <span className="tl-when">
                    {windowLabel(ms)}
                    {ph === 'now' && <span className="tag peach">进行中</span>}
                    {ph === 'next' && <span className="tag">即将到来</span>}
                    {ms.status === 'completed' && <span className="tag sage">已完成</span>}
                    {ms.status === 'skipped' && <span className="tag">已跳过</span>}
                  </span>
                  <span className="tl-title">{ms.title}</span>
                  <span className="row wrap" style={{ gap: 6, marginTop: 6 }}>
                    {ms.requiresFasting && <span className="tag amber">🍽️ 需空腹</span>}
                    {ms.isCoreMandatory && <span className="tag">核心必查</span>}
                    {ms.scheduledDate && (
                      <span className="tag sage">
                        📅 {fmtDate(ms.scheduledDate)}
                        {countdown != null && countdown >= 0 ? ` · ${countdown === 0 ? '今天' : `还有 ${countdown} 天`}` : ''}
                      </span>
                    )}
                    {ms.doctorSummaryMd && <span className="tag peach">有医生纪要</span>}
                  </span>
                </span>
                <IconChevron className="tl-chev" />
              </button>
            </li>
          );
        })}
      </ol>
      {sorted.length > 5 && (
        <button className="btn ghost block sm" onClick={() => setShowAll((s) => !s)}>
          {showAll ? '收起，只看眼前的' : `展开完整 40 周时间轴（${sorted.length} 个节点）`}
        </button>
      )}

      <MilestoneSheet ms={open} onClose={() => setOpen(null)} onSave={save} />
    </div>
  );
}

function MilestoneSheet({
  ms,
  onClose,
  onSave,
}: {
  ms: PrenatalMilestone | null;
  onClose: () => void;
  onSave: (ms: PrenatalMilestone, p: UpdateMilestonePayload) => Promise<void>;
}) {
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<MilestoneStatus>('upcoming');

  useEffect(() => {
    if (ms) {
      setDate(ms.scheduledDate ?? '');
      setNotes(ms.doctorSummaryMd ?? '');
      setStatus(ms.status);
    }
  }, [ms?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ms) return null;
  const dirty = (ms.scheduledDate ?? '') !== date || (ms.doctorSummaryMd ?? '') !== notes || ms.status !== status;
  const ics = `${location.origin}/caldav/calendars/family/prenatal/prenatal.ics`;

  return (
    <Sheet open={!!ms} onClose={onClose} title={ms.title} icon="🩺" labelledBy="ms-title">
      <div className="stack">
        <div className="row wrap" style={{ gap: 6 }}>
          <span className="tag peach">{windowLabel(ms)}</span>
          {ms.requiresFasting && <span className="tag amber">🍽️ 前一晚 22:00 后禁食</span>}
          {ms.estimatedDuration && <span className="tag">⏳ {ms.estimatedDuration}</span>}
        </div>
        {ms.purposeSummary && (
          <div className="card sunk">
            <div className="eyebrow">检查目的</div>
            <p className="small" style={{ marginTop: 4 }}>
              {ms.purposeSummary}
            </p>
          </div>
        )}
        <div className="card sunk">
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            检前准备清单
          </div>
          <Md text={ms.prepChecklistMd} />
        </div>

        <label className="field">
          <span>预约日期</span>
          <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        {ms.requiresFasting && date && <p className="tiny muted">📲 已开启：前一晚 21:30 自动提醒「明早产检需空腹，22:00 后请勿进食饮甜水」（经 CalDAV 同步到夫妻手机日历）。</p>}

        <div className="field">
          <span>状态</span>
          <Seg
            value={status}
            onChange={setStatus}
            options={[
              { value: 'upcoming', label: '待产检' },
              { value: 'completed', label: '已完成' },
              { value: 'skipped', label: '跳过' },
            ]}
          />
        </div>
        <label className="field">
          <span>医生结论与医嘱纪要</span>
          <textarea className="textarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="诊室里医生说了什么？记在这里，下次 AI 建议会自动参考。" />
        </label>

        <div className="row">
          <a className="btn ghost sm" href={ics.replace(/^https?:/, 'webcal:')}>
            <IconCalendar width={18} height={18} /> 订阅产检日历
          </a>
          <span className="grow" />
          <button
            className="btn"
            disabled={!dirty}
            onClick={() => onSave(ms, { scheduledDate: date || null, doctorSummaryMd: notes || null, status })}
          >
            保存
          </button>
        </div>
      </div>
    </Sheet>
  );
}
