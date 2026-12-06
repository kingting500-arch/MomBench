import { useEffect, useMemo, useState } from 'react';
import type { MilestoneStatus, PrenatalMilestone, UpdateMilestonePayload } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { api, sendOrQueue } from '../api/client';
import { kvGet, kvSet } from '../offline/db';
import { fmtGestBadge, normalizeLocale, pick, type Locale } from '../i18n';
import { localizeMilestone } from '../i18n/contentPack';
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

const FALLBACK_MILESTONE_I18N: Record<
  string,
  Record<'en' | 'zh-HK', { title: string; purposeSummary: string; prepChecklistMd: string }>
> = {
  'm-w6': {
    en: {
      title: 'Early Pregnancy Ultrasound · Confirm Intrauterine Sac & Heartbeat',
      purposeSummary: 'Confirm intrauterine pregnancy, check fetal pole and cardiac activity, and verify gestational age.',
      prepChecklistMd: '- Bring your ID and insurance/medical card\n- Previous HCG / progesterone lab reports\n- Usually no full bladder needed (transvaginal scan)',
    },
    'zh-HK': {
      title: '早孕超聲波 · 確認宮內孕同胎心胎芽',
      purposeSummary: '確認宮內懷孕、睇到胎芽同原始心管搏動，同時核對孕週。',
      prepChecklistMd: '- 帶齊身份證同醫療證件\n- 之前嘅 HCG / 孕酮驗血報告\n- 一般唔使忍尿（陰道超聲波）',
    },
  },
  'm-w7': {
    en: {
      title: 'Hospital Maternity Registration',
      purposeSummary: 'Popular maternity hospitals fill up quickly — book your prenatal care file as soon as a heartbeat is confirmed.',
      prepChecklistMd: '- Both partners’ IDs\n- Maternity handbook / registration documents (per local rules)\n- Early ultrasound report',
    },
    'zh-HK': {
      title: '醫院產檢登記及建檔預約',
      purposeSummary: '心儀醫院或產科診所名額緊張，照到胎心之後盡早預約登記。',
      prepChecklistMd: '- 夫妻雙方身份證\n- 懷孕證明 / 母嬰健康院或醫院登記文件（按當地要求）\n- 早孕超聲波報告',
    },
  },
  'm-w11': {
    en: {
      title: 'NT Ultrasound + Full Booking Blood Panel',
      purposeSummary: 'Measure nuchal translucency thickness and complete routine baseline bloodwork.',
      prepChecklistMd:
        '- **Fast after 22:00 the night before** (baseline bloodwork requires fasting)\n- Bring your early ultrasound report and IDs\n- If baby is in a tricky position for NT, a short walk or snack helps',
    },
    'zh-HK': {
      title: 'NT 度頸皮超聲波 + 正式建檔全套抽血',
      purposeSummary: '量度胎兒頸皮厚度（NT），並完成常規產前抽血檢查。',
      prepChecklistMd:
        '- **前一晚 22:00 後禁食**（產檢全套抽血需空肚）\n- 帶齊早孕超聲波報告同證件\n- 照 NT 時如果 BB 唔合作，可以行兩步或者食少少嘢再照',
    },
  },
  'm-w15': {
    en: {
      title: 'Mid-Trimester Screening / NIPT',
      purposeSummary: 'Assess risk for common chromosomal conditions.',
      prepChecklistMd: '- Schedule ahead per your hospital’s protocol\n- Serum screening relies on accurate dating (confirmed by your early ultrasound)',
    },
    'zh-HK': {
      title: '中期唐氏篩查 / 無創胎兒 DNA（NIPT / T21）',
      purposeSummary: '評估常見染色體異常風險。',
      prepChecklistMd: '- 按醫院或診所要求提早預約\n- 唐氏篩查需要準確孕週（以早孕超聲波核對為準）',
    },
  },
  'm-w20': {
    en: {
      title: 'Detailed Anatomy Ultrasound (Anomaly Scan)',
      purposeSummary: 'Comprehensive scan of baby’s major organs and physical structures.',
      prepChecklistMd: '- No fasting required\n- Bring a small piece of dark chocolate in case baby needs encouragement to turn',
    },
    'zh-HK': {
      title: '結構超聲波（大排畸）',
      purposeSummary: '全面系統檢查胎兒主要器官及結構發育。',
      prepChecklistMd: '- 唔使空肚\n- 可以帶一小塊黑朱古力，BB 趴低唔配合時幫手喚醒佢轉身',
    },
  },
  'm-w24': {
    en: {
      title: '75g OGTT Glucose Tolerance Screening',
      purposeSummary: 'Screen for gestational diabetes mellitus (GDM).',
      prepChecklistMd:
        '- **Fast after 22:00 the night before** (no food or sweetened drinks)\n- Sit calmly during the 2-hour test; avoid walking around or snacking\n- Reference thresholds: Fasting <5.1 / 1h <10.0 / 2h <8.5 mmol/L',
    },
    'zh-HK': {
      title: '75g OGTT 飲糖水測試（妊娠糖尿篩查）',
      purposeSummary: '篩查妊娠期糖尿病。',
      prepChecklistMd:
        '- **前一晚 22:00 後禁食禁甜飲**\n- 檢查當日飲完糖水後 2 小時內靜坐，唔好周圍行或者食嘢\n- 三點參考上限：空肚 <5.1 / 1 小時 <10.0 / 2 小時 <8.5 mmol/L',
    },
  },
  'm-w28': {
    en: {
      title: 'Growth Scan + Late-Pregnancy CBC & Ferritin',
      purposeSummary: 'Recheck fetal growth trajectory and screen for maternal anemia.',
      prepChecklistMd: '- No fasting needed (unless liver/kidney panels are added)',
    },
    'zh-HK': {
      title: '胎兒生長超聲波（小排畸）+ 晚孕血常規 / 鐵蛋白',
      purposeSummary: '覆查胎兒生長進度同孕婦貧血情況。',
      prepChecklistMd: '- 唔使空肚（如額外加驗肝腎功能則需空肚）',
    },
  },
  'm-w32': {
    en: {
      title: 'First Fetal Non-Stress Test (NST)',
      purposeSummary: 'Assess baby’s heart-rate reactivity and well-being in utero.',
      prepChecklistMd: '- Have a meal beforehand so baby is awake and active\n- Allow about 40 minutes for the session',
    },
    'zh-HK': {
      title: '首次胎心監護（NST）',
      purposeSummary: '評估胎兒宮內健康狀況同心率反應。',
      prepChecklistMd: '- 食飽先去，BB 會更活躍\n- 預留大約 40 分鐘',
    },
  },
  'm-w35': {
    en: {
      title: 'Group B Streptococcus (GBS) Screening',
      purposeSummary: 'Determine whether preventive antibiotics are needed during labor.',
      prepChecklistMd: '- Avoid vaginal medications or douching before the swab',
    },
    'zh-HK': {
      title: 'B 族鏈球菌（GBS）篩查',
      purposeSummary: '決定分娩時需唔需要預防性使用抗生素。',
      prepChecklistMd: '- 檢查前避免陰道用藥同沖洗',
    },
  },
  'm-w37': {
    en: {
      title: 'Weekly Term Checkups + Fetal Monitoring',
      purposeSummary: 'Weekly assessment as you approach delivery.',
      prepChecklistMd: '- Keep your hospital bag ready by the door\n- Watch for kick changes, bloody show, water breaking, or regular contractions',
    },
    'zh-HK': {
      title: '足月每週產檢 + 胎心監護',
      purposeSummary: '臨近分娩，每週評估母嬰狀態。',
      prepChecklistMd: '- 走佬袋放喺玄關顯眼位置\n- 留意胎動、見紅、穿水同規律宮縮',
    },
  },
};

function asList(res: unknown): PrenatalMilestone[] {
  if (Array.isArray(res)) return res as PrenatalMilestone[];
  const r = res as Record<string, unknown> | null;
  const l = r?.milestones ?? r?.items;
  return Array.isArray(l) ? (l as PrenatalMilestone[]) : [];
}

function resolveWindowLocale(locale?: Locale | string): Locale {
  const raw = locale ?? (typeof document !== 'undefined' ? document.documentElement.lang : 'zh-CN');
  return normalizeLocale(raw) ?? 'zh-CN';
}

export function windowLabel(ms: PrenatalMilestone, locale?: Locale | string) {
  const loc = resolveWindowLocale(locale);
  const lbl = ms.gestationalWindowLabel?.trim();
  if (lbl) {
    const hasCjk = /[\u4e00-\u9fff]/.test(lbl);
    if (loc === 'zh-CN') return lbl;
    if (loc === 'en' && !hasCjk) return lbl;
    if (loc === 'zh-HK' && !lbl.includes('周')) return lbl;
  }
  if (loc === 'en') {
    return ms.gestationalWeekMin === ms.gestationalWeekMax
      ? `W${ms.gestationalWeekMin}`
      : `W${ms.gestationalWeekMin}–${ms.gestationalWeekMax}`;
  }
  if (loc === 'zh-HK') {
    return ms.gestationalWeekMin === ms.gestationalWeekMax
      ? `${ms.gestationalWeekMin} 週`
      : `${ms.gestationalWeekMin}–${ms.gestationalWeekMax} 週`;
  }
  return ms.gestationalWeekMin === ms.gestationalWeekMax
    ? `孕 ${ms.gestationalWeekMin} 周`
    : `孕 ${ms.gestationalWeekMin}–${ms.gestationalWeekMax} 周`;
}

export function useMilestones() {
  const { lastEvent, locale, contentPack } = useApp();
  const [rawList, setRawList] = useState<PrenatalMilestone[] | null>(null);
  const [offline, setOffline] = useState(false);

  const load = async () => {
    try {
      const res = await api.get<unknown>('/api/prenatal/milestones', 8000);
      const l = asList(res);
      if (l.length) void kvSet('milestones', l);
      setRawList(l.length ? l : FALLBACK_MILESTONES);
      setOffline(false);
    } catch {
      setOffline(true);
      const cached = await kvGet<PrenatalMilestone[]>('milestones');
      setRawList((cur) => cur ?? (cached?.length ? cached : FALLBACK_MILESTONES));
    }
  };

  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    if (lastEvent?.entityType === 'prenatal_milestone') void load();
  }, [lastEvent]);

  const list = useMemo(() => {
    if (!rawList) return null;
    return rawList.map((item) => {
      const localized = localizeMilestone(item, contentPack);
      if (contentPack?.milestones?.[item.id]) return localized;
      if (locale !== 'zh-CN') {
        const fb = FALLBACK_MILESTONE_I18N[item.id]?.[locale];
        if (fb) {
          return {
            ...localized,
            title: fb.title,
            purposeSummary: fb.purposeSummary,
            prepChecklistMd: fb.prepChecklistMd,
          };
        }
      }
      return localized;
    });
  }, [rawList, contentPack, locale]);

  return { list, setList: setRawList, offline, reload: load };
}

type Phase = 'done' | 'now' | 'next' | 'later';

export function PrenatalTimeline() {
  const { gestation, toast, locale } = useApp();
  const { list, setList, offline } = useMilestones();
  const [openId, setOpenId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const sorted = useMemo(
    () => [...(list ?? [])].sort((a, b) => a.gestationalWeekMin - b.gestationalWeekMin || a.gestationalWeekMax - b.gestationalWeekMax),
    [list],
  );
  const open = useMemo(() => (openId ? sorted.find((x) => x.id === openId) ?? null : null), [openId, sorted]);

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
    setList((l) => (l ?? []).map((x) => (x.id === ms.id ? { ...x, ...patch } : x)));
    try {
      const r = await sendOrQueue(
        'PATCH',
        `/api/prenatal/milestones/${encodeURIComponent(ms.id)}`,
        patch as Record<string, unknown>,
        pick(locale, `更新产检：${ms.title}`, `Update checkup: ${ms.title}`, `更新產檢：${ms.title}`),
      );
      toast(
        r.queued
          ? pick(locale, '已离线保存，回家后自动同步', 'Saved offline — will sync once back home', '已離線儲存，返到屋企會自動同步')
          : pick(locale, '已更新，夫妻日历会同步 📅', 'Updated & synced to your shared calendar 📅', '已更新，夫妻日曆會同步 📅'),
      );
    } catch {
      toast(pick(locale, '保存失败，稍后再试', 'Could not save — please try again shortly', '儲存失敗，陣間再試'));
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
              {t === 1
                ? pick(locale, '孕早期 1–13', 'T1 · W1–13', '孕早期 1–13')
                : t === 2
                  ? pick(locale, '孕中期 14–27', 'T2 · W14–27', '孕中期 14–27')
                  : pick(locale, '孕晚期 28–40', 'T3 · W28–40', '孕晚期 28–40')}
            </span>
          ))}
        </div>
        <div className="tl-rail" aria-hidden="true">
          <span className="tl-rail-fill" style={{ width: `${Math.min(100, (gestation.totalDays / 280) * 100)}%` }} />
          <i className="tl-marker" style={{ left: `${Math.min(100, (gestation.totalDays / 280) * 100)}%` }} />
        </div>
        <div className="row between tiny muted">
          <span>
            {pick(locale, '今天', 'Today', '今日')} · {fmtGestBadge(locale, gestation.weeks, gestation.days)}
          </span>
          {offline && <span className="tag">{pick(locale, '离线快照', 'Offline snapshot', '離線快照')}</span>}
        </div>
      </div>

      <ol className="tl-list">
        {visible.map((ms) => {
          const ph = phaseOf(ms);
          const countdown = ms.scheduledDate ? daysBetween(todayISO(), ms.scheduledDate) : null;
          return (
            <li key={ms.id} className={`tl-item ph-${ph}`}>
              <span className="tl-dot" aria-hidden="true" />
              <button className="tl-card" onClick={() => setOpenId(ms.id)}>
                <span className="grow">
                  <span className="tl-when">
                    {windowLabel(ms, locale)}
                    {ph === 'now' && <span className="tag peach">{pick(locale, '进行中', 'Now', '進行中')}</span>}
                    {ph === 'next' && <span className="tag">{pick(locale, '即将到来', 'Up next', '即將到來')}</span>}
                    {ms.status === 'completed' && <span className="tag sage">{pick(locale, '已完成', 'Done', '已完成')}</span>}
                    {ms.status === 'skipped' && <span className="tag">{pick(locale, '已跳过', 'Skipped', '已跳過')}</span>}
                  </span>
                  <span className="tl-title">{ms.title}</span>
                  <span className="row wrap" style={{ gap: 6, marginTop: 6 }}>
                    {ms.requiresFasting && <span className="tag amber">{pick(locale, '🍽️ 需空腹', '🍽️ Fasting', '🍽️ 需空肚')}</span>}
                    {ms.isCoreMandatory && <span className="tag">{pick(locale, '核心必查', 'Core checkup', '核心必查')}</span>}
                    {ms.scheduledDate && (
                      <span className="tag sage">
                        📅 {fmtDate(ms.scheduledDate, locale)}
                        {countdown != null && countdown >= 0
                          ? ` · ${
                              countdown === 0
                                ? pick(locale, '今天', 'Today', '今日')
                                : pick(locale, `还有 ${countdown} 天`, countdown === 1 ? 'in 1 day' : `in ${countdown} days`, `仲有 ${countdown} 日`)
                            }`
                          : ''}
                      </span>
                    )}
                    {ms.doctorSummaryMd && <span className="tag peach">{pick(locale, '有医生纪要', 'Doctor notes', '有醫生紀要')}</span>}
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
          {showAll
            ? pick(locale, '收起，只看眼前的', 'Show less · focus on upcoming', '收起，只睇眼前嘅')
            : pick(
                locale,
                `展开完整 40 周时间轴（${sorted.length} 个节点）`,
                `View full 40-week timeline (${sorted.length} milestones)`,
                `展開完整 40 週時間軸（${sorted.length} 個節點）`,
              )}
        </button>
      )}

      <MilestoneSheet ms={open} onClose={() => setOpenId(null)} onSave={save} />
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
  const { locale } = useApp();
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
          <span className="tag peach">{windowLabel(ms, locale)}</span>
          {ms.requiresFasting && (
            <span className="tag amber">{pick(locale, '🍽️ 前一晚 22:00 后禁食', '🍽️ Fast after 22:00 the night before', '🍽️ 前一晚 22:00 後禁食')}</span>
          )}
          {ms.estimatedDuration && <span className="tag">⏳ {ms.estimatedDuration}</span>}
        </div>
        {ms.purposeSummary && (
          <div className="card sunk">
            <div className="eyebrow">{pick(locale, '检查目的', 'Why This Checkup Matters', '檢查目的')}</div>
            <p className="small" style={{ marginTop: 4 }}>
              {ms.purposeSummary}
            </p>
          </div>
        )}
        <div className="card sunk">
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            {pick(locale, '检前准备清单', 'Prep Checklist', '檢前準備清單')}
          </div>
          <Md text={ms.prepChecklistMd} />
        </div>

        <label className="field">
          <span>{pick(locale, '预约日期', 'Appointment Date', '預約日期')}</span>
          <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        {ms.requiresFasting && date && (
          <p className="tiny muted">
            {pick(
              locale,
              '📲 已开启：前一晚 21:30 自动提醒「明早产检需空腹，22:00 后请勿进食饮甜水」（经 CalDAV 同步到夫妻手机日历）。',
              '📲 Auto-reminder on: 21:30 the night before — “Fasting checkup tomorrow morning; no food or sweet drinks after 22:00” (synced via CalDAV to both calendars).',
              '📲 已開啟：前一晚 21:30 自動提醒「聽朝產檢要空肚，22:00 後請勿進食同飲甜嘢」（經 CalDAV 同步到夫妻手機日曆）。',
            )}
          </p>
        )}

        <div className="field">
          <span>{pick(locale, '状态', 'Status', '狀態')}</span>
          <Seg
            value={status}
            onChange={setStatus}
            ariaLabel={pick(locale, '产检状态', 'Checkup status', '產檢狀態')}
            options={[
              { value: 'upcoming', label: pick(locale, '待产检', 'Upcoming', '待產檢') },
              { value: 'completed', label: pick(locale, '已完成', 'Completed', '已完成') },
              { value: 'skipped', label: pick(locale, '跳过', 'Skipped', '跳過') },
            ]}
          />
        </div>
        <label className="field">
          <span>{pick(locale, '医生结论与医嘱纪要', 'Doctor’s Notes & Advice', '醫生結論同醫囑紀要')}</span>
          <textarea
            className="textarea"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={pick(
              locale,
              '诊室里医生说了什么？记在这里，下次 AI 建议会自动参考。',
              'What did your doctor say at this visit? Jot it down here so future guidance keeps it in mind.',
              '診症時醫生講咗啲咩？記喺呢度，下次 AI 建議會自動參考。',
            )}
          />
        </label>

        <div className="row">
          <a className="btn ghost sm" href={ics.replace(/^https?:/, 'webcal:')}>
            <IconCalendar width={18} height={18} /> {pick(locale, '订阅产检日历', 'Subscribe Calendar', '訂閱產檢日曆')}
          </a>
          <span className="grow" />
          <button
            className="btn"
            disabled={!dirty}
            onClick={() => onSave(ms, { scheduledDate: date || null, doctorSummaryMd: notes || null, status })}
          >
            {pick(locale, '保存', 'Save', '儲存')}
          </button>
        </div>
      </div>
    </Sheet>
  );
}
