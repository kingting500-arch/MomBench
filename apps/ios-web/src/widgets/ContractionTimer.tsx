import { useEffect, useMemo, useState } from 'react';
import { evaluateContractionPattern, type RedFlagAlert, type SaveContractionResponse } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { sendOrQueue, uuid } from '../api/client';
import { kvGet, kvSet, localLogPut } from '../offline/db';
import { softTap, fmtTime } from '../lib/ux';
import { pick, type Locale } from '../i18n';
import { Empty } from '../design-system/components';
import { IconTimer } from '../design-system/icons';

interface LocalContraction {
  clientUuid: string;
  startedAt: string;
  endedAt: string;
  durationSec: number;
  intervalFromPrevSec: number | null;
  painLevel: number;
  queued?: boolean;
}

const SESSION_KEY = 'contractions.session';
const ACTIVE_KEY = 'contractions.active';

const PAIN: Array<{ v: number; label: [string, string, string] }> = [
  { v: 1, label: ['发紧不痛', 'Tight only', '發緊唔痛'] },
  { v: 2, label: ['轻微', 'Mild', '輕微'] },
  { v: 3, label: ['明显', 'Moderate', '明顯'] },
  { v: 4, label: ['很痛', 'Strong', '好痛'] },
  { v: 5, label: ['强烈', 'Intense', '強烈'] },
];

function secLabel(locale: Locale, s: number | null | undefined) {
  if (s == null) return '—';
  if (s < 60) return pick(locale, `${s} 秒`, `${s}s`, `${s} 秒`);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r
    ? pick(locale, `${m} 分 ${r} 秒`, `${m}m ${r}s`, `${m} 分 ${r} 秒`)
    : pick(locale, `${m} 分钟`, `${m} min`, `${m} 分鐘`);
}

function formatPatternSummary(
  locale: Locale,
  chronological: Array<{ startedAt: string; endedAt: string; durationSec: number }>,
  evalWeek: number,
  fiveOneOneReached: boolean,
  alertTriggered: boolean,
  canonicalZhCn: string,
): string {
  if (locale === 'zh-CN') return canonicalZhCn;
  if (chronological.length < 3) {
    return pick(
      locale,
      canonicalZhCn,
      'Keep calmly timing each contraction start and end to watch whether intervals grow shorter and more regular.',
      '繼續平靜記錄每次宮縮嘅起止時間，觀察有冇越嚟越密、呈現規律趨勢。',
    );
  }
  const tail = chronological.slice(-6);
  const intervalsSec: number[] = [];
  for (let i = 1; i < tail.length; i++) {
    const prevStart = Date.parse(tail[i - 1]!.startedAt);
    const currStart = Date.parse(tail[i]!.startedAt);
    if (Number.isFinite(prevStart) && Number.isFinite(currStart) && currStart > prevStart) {
      intervalsSec.push(Math.round((currStart - prevStart) / 1000));
    }
  }
  const avgDuration = tail.reduce((acc, item) => acc + item.durationSec, 0) / tail.length;
  const avgInterval = intervalsSec.length > 0 ? intervalsSec.reduce((a, b) => a + b, 0) / intervalsSec.length : Infinity;

  if (evalWeek < 37 && alertTriggered && !fiveOneOneReached) {
    return pick(
      locale,
      canonicalZhCn,
      `Under 37 weeks (Week ${evalWeek}): recent contractions average ~${Math.round(avgInterval / 60)} min apart and last ~${Math.round(avgDuration)} s in a regular pattern. Please contact obstetrics promptly to evaluate for preterm labor.`,
      `目前未足 37 週（孕 ${evalWeek} 週），近期宮縮平均隔約 ${Math.round(avgInterval / 60)} 分鐘一次、每次持續約 ${Math.round(avgDuration)} 秒，呈現規律趨勢，建議盡快聯絡產科排查早產宮縮。`,
    );
  }

  if (fiveOneOneReached) {
    return pick(
      locale,
      canonicalZhCn,
      `Active labor "5-1-1" pattern reached (~every ${(avgInterval / 60).toFixed(1)} min, lasting ~${Math.round(avgDuration)} s each). Take a calm breath, grab your three hospital bags, and head to labor & delivery.`,
      `已達臨產「5-1-1」規律訊號（平均每 ${(avgInterval / 60).toFixed(1)} 分鐘一次，每次持續約 ${Math.round(avgDuration)} 秒），請從容拎好三袋待產包（走佬袋）前往產科急症。`,
    );
  }

  return pick(
    locale,
    canonicalZhCn,
    `Recent average: ~${Number.isFinite(avgInterval) ? (avgInterval / 60).toFixed(1) : '--'} min apart, ~${Math.round(avgDuration)} s each. Tightening that eases with rest or changing position is usually Braxton Hicks.`,
    `近期平均每隔約 ${Number.isFinite(avgInterval) ? (avgInterval / 60).toFixed(1) : '--'} 分鐘一次，每次持續約 ${Math.round(avgDuration)} 秒；如果休息或者轉姿勢後紓緩，多數係假性宮縮。`,
  );
}

/** 5-1-1 contraction timer: tap start / tap end, auto duration + interval + labor pattern detection. */
export function ContractionTimer({ compact }: { compact?: boolean }) {
  const { gestation, showUrgent, toast, locale } = useApp();
  const [logs, setLogs] = useState<LocalContraction[]>([]);
  const [activeStart, setActiveStart] = useState<number | null>(null);
  const [pain, setPain] = useState(2);
  const [now, setNow] = useState(Date.now());
  /** Before W20 the timer is a calm "try it out" demo — no labor / preterm alarms. */
  const trial = gestation.weeks < 20;
  const evalWeek = trial ? 39 : gestation.weeks || 39;

  useEffect(() => {
    (async () => {
      const s = await kvGet<LocalContraction[]>(SESSION_KEY);
      // keep only the last 6 hours as the "current session"
      if (s) setLogs(s.filter((l) => Date.now() - Date.parse(l.startedAt) < 6 * 3600 * 1000));
      const a = await kvGet<number | null>(ACTIVE_KEY);
      if (a && Date.now() - a < 15 * 60 * 1000) setActiveStart(a);
    })();
  }, []);

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), activeStart ? 250 : 1000);
    return () => window.clearInterval(t);
  }, [activeStart]);

  const chronological = useMemo(
    () => [...logs].reverse().map((l) => ({ startedAt: l.startedAt, endedAt: l.endedAt, durationSec: l.durationSec })),
    [logs],
  );
  const pattern = useMemo(() => evaluateContractionPattern(chronological, evalWeek), [chronological, evalWeek]);
  const patternSummaryText = formatPatternSummary(
    locale,
    chronological,
    evalWeek,
    pattern.fiveOneOneReached,
    pattern.alertTriggered,
    pattern.patternSummary,
  );

  const saveLogs = (next: LocalContraction[]) => {
    setLogs(next);
    void kvSet(SESSION_KEY, next);
  };

  const start = () => {
    const t = Date.now();
    setActiveStart(t);
    void kvSet(ACTIVE_KEY, t);
    softTap(560);
  };

  const end = async () => {
    if (!activeStart) return;
    const endT = Date.now();
    const startedAt = new Date(activeStart).toISOString();
    const endedAt = new Date(endT).toISOString();
    const durationSec = Math.max(1, Math.round((endT - activeStart) / 1000));
    const prev = logs[0];
    const intervalFromPrevSec = prev ? Math.round((activeStart - Date.parse(prev.startedAt)) / 1000) : null;
    const entry: LocalContraction = { clientUuid: uuid(), startedAt, endedAt, durationSec, intervalFromPrevSec, painLevel: pain };
    setActiveStart(null);
    void kvSet(ACTIVE_KEY, null);
    softTap(440);
    const next = [entry, ...logs].slice(0, 40);
    saveLogs(next);

    const chronologicalNext = [...next].reverse().map((l) => ({ startedAt: l.startedAt, endedAt: l.endedAt, durationSec: l.durationSec }));
    const local = evaluateContractionPattern(chronologicalNext, evalWeek);

    let serverAlert: RedFlagAlert | undefined;
    let fiveOneOne = local.fiveOneOneReached;
    try {
      const res = await sendOrQueue<SaveContractionResponse>(
        'POST',
        '/api/contractions',
        { clientUuid: entry.clientUuid, startedAt, endedAt, painLevel: pain },
        pick(locale, '宫缩记录', 'Contraction log', '宮縮記錄'),
      );
      if (res.queued) entry.queued = true;
      serverAlert = res.data?.redFlagAlert;
      if (res.data?.fiveOneOneReached) fiveOneOne = true;
    } catch {
      entry.queued = true;
    }
    void localLogPut('contraction', entry.clientUuid, entry);

    if (serverAlert?.triggered && !trial) showUrgent(serverAlert);
    else if (local.alertTriggered && trial) {
      toast(pick(locale, '试用模式：孕 36 周后才会启用临产提醒', 'Practice mode: labor alerts activate after Week 36', '試用模式：孕 36 週後先會啟用臨產提醒'));
    } else if (local.alertTriggered) {
      showUrgent({
        triggered: true,
        code: fiveOneOne ? 'LABOR_511' : 'PRETERM_REGULAR_CONTRACTIONS',
        category: 'preterm_or_severe_pain',
        severity: fiveOneOne ? 'same_day_obstetrics' : 'urgent_er',
        title: fiveOneOne
          ? pick(
              locale,
              '已接近临产「5-1-1」规律，可以从容出发去医院啦',
              'Approaching "5-1-1" active labor — time to calmly head to the hospital',
              '已接近臨產「5-1-1」規律，可以從容出發去醫院啦',
            )
          : pick(
              locale,
              '未足月出现规律宫缩，请尽快联系产科',
              'Regular contractions before term — contact obstetrics promptly',
              '未足月出現規律宮縮，請盡快聯絡產科',
            ),
        summaryMd: formatPatternSummary(locale, chronologicalNext, evalWeek, fiveOneOne, local.alertTriggered, local.patternSummary),
        immediateActions: fiveOneOne
          ? pick(
              locale,
              [
                '深呼吸，叫上老公，拿好三袋待产包（证件袋 / 妈妈包 / 宝宝包）',
                '给建档医院产科打电话告知情况，前往产科急诊',
                '若破水、出血量多或胎动明显减少，立即出发不要等待',
              ],
              [
                'Take a slow breath, alert your partner, and grab your 3 hospital bags (Documents / Mom / Baby)',
                "Call your hospital's labor & delivery unit to let them know you are on the way",
                'If your water breaks, bleeding is heavy, or fetal movement drops noticeably, leave immediately without waiting',
              ],
              [
                '深呼吸，叫埋老公，拎齊三袋待產包（證件袋 / 媽媽包 / BB 包）',
                '打電話畀醫院產科通知情況，前往產科急症',
                '如果穿水、出血量多或者胎動明顯減少，即刻出發唔好等',
              ],
            )
          : pick(
              locale,
              [
                '停止活动，左侧卧休息并继续记录',
                '立即联系建档医院产科急诊排查早产宫缩',
                '伴见红、流水或腹痛加剧时直接拨打 120',
              ],
              [
                'Stop all activity, lie on your left side, and keep timing contractions',
                'Contact obstetric triage right away to evaluate for preterm contractions',
                'If accompanied by bleeding, fluid leakage, or worsening pain, call emergency services immediately',
              ],
              [
                '即刻停低所有活動，向左側瞓低休息並繼續記錄',
                '盡快聯絡醫院產科急症排查早產宮縮',
                '如果伴隨見紅、穿水或者肚痛加劇，直接打 999 求助',
              ],
            ),
        notifyPartnerSuggested: true,
      });
    } else if (entry.queued) {
      toast(pick(locale, '已离线保存，回家后自动同步', 'Saved offline — will sync at home', '已離線儲存，返屋企後自動同步'));
    }
  };

  const clear = () => {
    if (
      logs.length &&
      !window.confirm(
        pick(
          locale,
          '清空本次宫缩记录？（已同步到家里服务器的不受影响）',
          'Clear this contraction session? (Entries already synced to your home server stay safe.)',
          '確定清空今次宮縮記錄？（已經同步到屋企伺服器嘅記錄唔會受影響）',
        ),
      )
    ) {
      return;
    }
    saveLogs([]);
  };

  const live = activeStart ? Math.floor((now - activeStart) / 1000) : 0;
  const sinceLast = logs[0] ? Math.floor((now - Date.parse(logs[0].startedAt)) / 1000) : null;
  const tone = pattern.fiveOneOneReached ? 'coral' : pattern.alertTriggered ? 'amber' : 'sage';

  return (
    <div className={`ctr ${compact ? 'compact' : ''}`}>
      <div className="ctr-stage">
        <button
          className={`ctr-btn ${activeStart ? 'active' : ''}`}
          onClick={activeStart ? end : start}
          aria-label={activeStart ? pick(locale, '宫缩结束', 'End contraction', '宮縮結束') : pick(locale, '宫缩开始', 'Start contraction', '宮縮開始')}
        >
          {activeStart ? (
            <>
              <span className="ctr-live">{live}″</span>
              <span className="ctr-label">{pick(locale, '轻点 · 宫缩结束', 'Tap · End Contraction', '輕點 · 宮縮結束')}</span>
            </>
          ) : (
            <>
              <IconTimer className="ctr-icon" />
              <span className="ctr-label">{pick(locale, '轻点 · 宫缩开始', 'Tap · Start Contraction', '輕點 · 宮縮開始')}</span>
            </>
          )}
        </button>
        {activeStart ? (
          <div className="ctr-pain" role="group" aria-label={pick(locale, '疼痛程度', 'Pain intensity', '疼痛程度')}>
            {PAIN.map((p) => (
              <button key={p.v} className="chip" aria-pressed={pain === p.v} onClick={() => setPain(p.v)}>
                {pick(locale, ...p.label)}
              </button>
            ))}
          </div>
        ) : (
          <p className="small muted center">
            {sinceLast != null
              ? pick(
                  locale,
                  `距上次宫缩开始 ${secLabel(locale, sinceLast)}`,
                  `${secLabel(locale, sinceLast)} since last contraction started`,
                  `距離上次宮縮開始 ${secLabel(locale, sinceLast)}`,
                )
              : pick(
                  locale,
                  '感觉肚子发紧时轻点开始，放松后再点一次结束',
                  'Tap to start when your belly tightens, and tap again when it relaxes',
                  '覺得個肚發緊時輕點開始，放鬆之後再點多一下結束',
                )}
          </p>
        )}
      </div>

      {logs.length > 0 && (
        <div className={`ctr-verdict tone-${tone}`}>
          <div className="row between">
            <b>
              {pattern.fiveOneOneReached
                ? pick(locale, '🚗 已达 5-1-1', '🚗 5-1-1 Reached', '🚗 已達 5-1-1')
                : pattern.alertTriggered
                  ? pick(locale, '⚠️ 规律趋势', '⚠️ Regular Pattern', '⚠️ 規律趨勢')
                  : pick(locale, '🌿 持续观察中', '🌿 Watching Pattern', '🌿 持續觀察中')}
            </b>
            <span className="tiny muted">
              {pick(locale, `近 ${Math.min(6, logs.length)} 次`, `Last ${Math.min(6, logs.length)}`, `近 ${Math.min(6, logs.length)} 次`)}
            </span>
          </div>
          <p className="small">{patternSummaryText}</p>
        </div>
      )}

      {!compact && (
        <>
          {logs.length ? (
            <div className="ctr-table" role="table" aria-label={pick(locale, '宫缩记录', 'Contraction log', '宮縮記錄')}>
              <div className="ctr-tr head" role="row">
                <span>{pick(locale, '开始', 'Start', '開始')}</span>
                <span>{pick(locale, '持续', 'Length', '持續')}</span>
                <span>{pick(locale, '间隔', 'Apart', '間隔')}</span>
                <span>{pick(locale, '强度', 'Pain', '強度')}</span>
              </div>
              {logs.slice(0, 10).map((l) => (
                <div className="ctr-tr" role="row" key={l.clientUuid}>
                  <span>{fmtTime(l.startedAt)}</span>
                  <span className={l.durationSec >= 45 ? 'strong' : ''}>{secLabel(locale, l.durationSec)}</span>
                  <span className={l.intervalFromPrevSec != null && l.intervalFromPrevSec <= 330 ? 'strong' : ''}>
                    {secLabel(locale, l.intervalFromPrevSec)}
                  </span>
                  <span>{'●'.repeat(l.painLevel)}</span>
                </div>
              ))}
              <div className="row between" style={{ marginTop: 8 }}>
                <span className="tiny faint">
                  {pick(
                    locale,
                    '5-1-1：约每 5 分钟一次 · 每次约 1 分钟 · 持续 1 小时',
                    '5-1-1 rule: ~5 min apart · ~1 min each · for 1 hour',
                    '5-1-1 規律：約每 5 分鐘一次 · 每次約 1 分鐘 · 持續 1 小時',
                  )}
                </span>
                <button className="link-btn" onClick={clear}>
                  {pick(locale, '清空', 'Clear', '清空')}
                </button>
              </div>
            </div>
          ) : (
            <Empty emoji="⏱️">
              {pick(
                locale,
                '偶尔不规律、休息后缓解的发紧多是假性宫缩（Braxton Hicks），不用紧张。',
                'Occasional irregular tightening that eases with rest is usually Braxton Hicks — nothing to worry about.',
                '間唔中唔規律、休息之後會紓緩嘅發緊多數係假性宮縮（Braxton Hicks），唔使緊張。',
              )}
            </Empty>
          )}
        </>
      )}
    </div>
  );
}
