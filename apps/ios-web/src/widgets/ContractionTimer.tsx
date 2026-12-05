import { useEffect, useMemo, useState } from 'react';
import { evaluateContractionPattern, type RedFlagAlert, type SaveContractionResponse } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { sendOrQueue, uuid } from '../api/client';
import { kvGet, kvSet, localLogPut } from '../offline/db';
import { softTap, fmtTime } from '../lib/ux';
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

const PAIN = [
  { v: 1, label: '发紧不痛' },
  { v: 2, label: '轻微' },
  { v: 3, label: '明显' },
  { v: 4, label: '很痛' },
  { v: 5, label: '强烈' },
];

function secLabel(s: number | null | undefined) {
  if (s == null) return '—';
  if (s < 60) return `${s} 秒`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r ? `${m} 分 ${r} 秒` : `${m} 分钟`;
}

/** 5-1-1 contraction timer: tap start / tap end, auto duration + interval + labor pattern detection. */
export function ContractionTimer({ compact }: { compact?: boolean }) {
  const { gestation, showUrgent, toast } = useApp();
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

  const pattern = useMemo(
    () =>
      evaluateContractionPattern(
        [...logs].reverse().map((l) => ({ startedAt: l.startedAt, endedAt: l.endedAt, durationSec: l.durationSec })),
        evalWeek,
      ),
    [logs, evalWeek],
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

    const local = evaluateContractionPattern(
      [...next].reverse().map((l) => ({ startedAt: l.startedAt, endedAt: l.endedAt, durationSec: l.durationSec })),
      evalWeek,
    );

    let serverAlert: RedFlagAlert | undefined;
    let fiveOneOne = local.fiveOneOneReached;
    try {
      const res = await sendOrQueue<SaveContractionResponse>(
        'POST',
        '/api/contractions',
        { clientUuid: entry.clientUuid, startedAt, endedAt, painLevel: pain },
        '宫缩记录',
      );
      if (res.queued) entry.queued = true;
      serverAlert = res.data?.redFlagAlert;
      if (res.data?.fiveOneOneReached) fiveOneOne = true;
    } catch {
      entry.queued = true;
    }
    void localLogPut('contraction', entry.clientUuid, entry);

    if (serverAlert?.triggered && !trial) showUrgent(serverAlert);
    else if (local.alertTriggered && trial) toast('试用模式：孕 36 周后才会启用临产提醒');
    else if (local.alertTriggered) {
      showUrgent({
        triggered: true,
        code: fiveOneOne ? 'LABOR_511' : 'PRETERM_REGULAR_CONTRACTIONS',
        category: 'preterm_or_severe_pain',
        severity: fiveOneOne ? 'same_day_obstetrics' : 'urgent_er',
        title: fiveOneOne ? '已接近临产「5-1-1」规律，可以从容出发去医院啦' : '未足月出现规律宫缩，请尽快联系产科',
        summaryMd: local.patternSummary,
        immediateActions: fiveOneOne
          ? ['深呼吸，叫上老公，拿好三袋待产包（证件袋 / 妈妈包 / 宝宝包）', '给建档医院产科打电话告知情况，前往产科急诊', '若破水、出血量多或胎动明显减少，立即出发不要等待']
          : ['停止活动，左侧卧休息并继续记录', '立即联系建档医院产科急诊排查早产宫缩', '伴见红、流水或腹痛加剧时直接拨打 120'],
        notifyPartnerSuggested: true,
      });
    } else if (entry.queued) toast('已离线保存，回家后自动同步');
  };

  const clear = () => {
    if (logs.length && !window.confirm('清空本次宫缩记录？（已同步到家里服务器的不受影响）')) return;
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
          aria-label={activeStart ? '宫缩结束' : '宫缩开始'}
        >
          {activeStart ? (
            <>
              <span className="ctr-live">{live}″</span>
              <span className="ctr-label">轻点 · 宫缩结束</span>
            </>
          ) : (
            <>
              <IconTimer className="ctr-icon" />
              <span className="ctr-label">轻点 · 宫缩开始</span>
            </>
          )}
        </button>
        {activeStart ? (
          <div className="ctr-pain" role="group" aria-label="疼痛程度">
            {PAIN.map((p) => (
              <button key={p.v} className="chip" aria-pressed={pain === p.v} onClick={() => setPain(p.v)}>
                {p.label}
              </button>
            ))}
          </div>
        ) : (
          <p className="small muted center">
            {sinceLast != null ? `距上次宫缩开始 ${secLabel(sinceLast)}` : '感觉肚子发紧时轻点开始，放松后再点一次结束'}
          </p>
        )}
      </div>

      {logs.length > 0 && (
        <div className={`ctr-verdict tone-${tone}`}>
          <div className="row between">
            <b>{pattern.fiveOneOneReached ? '🚗 已达 5-1-1' : pattern.alertTriggered ? '⚠️ 规律趋势' : '🌿 持续观察中'}</b>
            <span className="tiny muted">近 {Math.min(6, logs.length)} 次</span>
          </div>
          <p className="small">{pattern.patternSummary}</p>
        </div>
      )}

      {!compact && (
        <>
          {logs.length ? (
            <div className="ctr-table" role="table" aria-label="宫缩记录">
              <div className="ctr-tr head" role="row">
                <span>开始</span>
                <span>持续</span>
                <span>间隔</span>
                <span>强度</span>
              </div>
              {logs.slice(0, 10).map((l) => (
                <div className="ctr-tr" role="row" key={l.clientUuid}>
                  <span>{fmtTime(l.startedAt)}</span>
                  <span className={l.durationSec >= 45 ? 'strong' : ''}>{secLabel(l.durationSec)}</span>
                  <span className={l.intervalFromPrevSec != null && l.intervalFromPrevSec <= 330 ? 'strong' : ''}>
                    {secLabel(l.intervalFromPrevSec)}
                  </span>
                  <span>{'●'.repeat(l.painLevel)}</span>
                </div>
              ))}
              <div className="row between" style={{ marginTop: 8 }}>
                <span className="tiny faint">5-1-1：约每 5 分钟一次 · 每次约 1 分钟 · 持续 1 小时</span>
                <button className="link-btn" onClick={clear}>
                  清空
                </button>
              </div>
            </div>
          ) : (
            <Empty emoji="⏱️">偶尔不规律、休息后缓解的发紧多是假性宫缩（Braxton Hicks），不用紧张。</Empty>
          )}
        </>
      )}
    </div>
  );
}
