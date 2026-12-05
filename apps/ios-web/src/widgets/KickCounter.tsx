import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { computeEffectiveKickClusters, type FetalKickSession, type RedFlagAlert } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { api, sendOrQueue, uuid } from '../api/client';
import { kvGet, kvSet, localLogList, localLogPut } from '../offline/db';
import { softTap, spawnRipple, fmtTime, fmtDate } from '../lib/ux';
import { Seg, Empty } from '../design-system/components';
import { IconFoot } from '../design-system/icons';

const CLUSTER_MS = 5 * 60 * 1000;
const ACTIVE_KEY = 'kick.active';

interface ActiveSession {
  clientUuid: string;
  startedAt: string;
  taps: number[];
  mode: '1h' | '2h';
}

export interface LocalKickLog {
  clientUuid: string;
  startedAt: string;
  endedAt: string;
  rawTapTimestamps: number[];
  effectiveKickCount: number;
  durationMinutes: number;
  statusVerdict: FetalKickSession['statusVerdict'];
  queued?: boolean;
}

function mmss(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
}

function reducedMovementAlert(count: number, minutes: number): RedFlagAlert {
  return {
    triggered: true,
    code: 'REDUCED_FETAL_MOVEMENT',
    category: 'reduced_fetal_movement',
    severity: 'urgent_er',
    title: `${minutes} 分钟内有效胎动仅 ${count} 次，请尽快复核`,
    summaryMd: '孕 28 周后 2 小时有效胎动少于 10 次，或比平日规律明显减少一半以上，需要及时做胎心监护确认宝宝状态。先别慌，按下面的步骤做。',
    immediateActions: [
      '吃点东西、喝杯温水，左侧卧安静专注再数 1 小时',
      '若仍明显少于平时，立即前往建档医院产科急诊做胎心监护（NST）',
      '不需要等到第二天的产检',
    ],
    doNotActions: ['不要用拍打肚子的方式“叫醒”宝宝后就放心'],
    notifyPartnerSuggested: true,
  };
}

/**
 * 「侧卧盲按级 · 呼吸涟漪胎动圆钮」
 * Taps inside a 5-minute window merge into ONE effective movement cluster (obstetric counting rule).
 */
export function KickCounter({ compact }: { compact?: boolean }) {
  const { gestation, showUrgent, toast } = useApp();
  const [active, setActive] = useState<ActiveSession | null>(null);
  const [now, setNow] = useState(Date.now());
  const [history, setHistory] = useState<LocalKickLog[]>([]);
  const [mode, setMode] = useState<'1h' | '2h'>('2h');
  const loaded = useRef(false);

  const loadHistory = useCallback(async () => {
    const local = await localLogList<LocalKickLog>('kick');
    let merged = local;
    try {
      const res = await api.get<FetalKickSession[] | { sessions?: FetalKickSession[]; kicks?: FetalKickSession[] }>('/api/kicks', 6000);
      const list = Array.isArray(res) ? res : res?.sessions ?? res?.kicks ?? [];
      const seen = new Set(local.map((l) => l.clientUuid));
      const remote: LocalKickLog[] = list
        .filter((r) => r && !seen.has(r.clientUuid))
        .map((r) => ({
          clientUuid: r.clientUuid,
          startedAt: r.startedAt,
          endedAt: r.endedAt ?? r.startedAt,
          rawTapTimestamps: r.rawTapTimestamps ?? [],
          effectiveKickCount: r.effectiveKickCount,
          durationMinutes: r.durationMinutes,
          statusVerdict: r.statusVerdict,
        }));
      merged = [...local, ...remote];
    } catch {
      /* offline: local only */
    }
    merged.sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
    setHistory(merged.slice(0, 12));
  }, []);

  useEffect(() => {
    (async () => {
      const a = await kvGet<ActiveSession>(ACTIVE_KEY);
      if (a && Date.now() - Date.parse(a.startedAt) < 3 * 3600 * 1000) {
        setActive(a);
        setMode(a.mode);
      }
      loaded.current = true;
      void loadHistory();
    })();
  }, [loadHistory]);

  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [active]);

  const persist = (s: ActiveSession | null) => {
    setActive(s);
    void kvSet(ACTIVE_KEY, s);
  };

  const clusters = useMemo(() => computeEffectiveKickClusters(active?.taps ?? [], CLUSTER_MS), [active?.taps]);
  const effective = clusters.effectiveKickCount;
  const lastClusterStart = clusters.clusterStartTimestamps[clusters.clusterStartTimestamps.length - 1];
  const mergingLeft = lastClusterStart ? lastClusterStart + CLUSTER_MS - now : 0;
  const elapsed = active ? now - Date.parse(active.startedAt) : 0;
  const targetMs = (active?.mode ?? mode) === '1h' ? 3600000 : 7200000;
  const target = (active?.mode ?? mode) === '1h' ? 3 : 10;
  const progress = Math.min(1, effective / target);

  const tap = (e: RPointerEvent<HTMLButtonElement>) => {
    spawnRipple({ clientX: e.clientX, clientY: e.clientY, currentTarget: e.currentTarget });
    const ts = Date.now();
    if (!active) {
      const s: ActiveSession = { clientUuid: uuid(), startedAt: new Date(ts).toISOString(), taps: [ts], mode };
      persist(s);
      setNow(ts);
      softTap(620);
      return;
    }
    const before = computeEffectiveKickClusters(active.taps, CLUSTER_MS).effectiveKickCount;
    const next = { ...active, taps: [...active.taps, ts] };
    const after = computeEffectiveKickClusters(next.taps, CLUSTER_MS).effectiveKickCount;
    softTap(after > before ? 700 : 520, after > before ? 0.06 : 0.035);
    persist(next);
  };

  const finish = async () => {
    if (!active) return;
    const endedAt = new Date().toISOString();
    const durationMinutes = Math.max(1, Math.round((Date.now() - Date.parse(active.startedAt)) / 60000));
    const reassuring = effective >= target;
    const fullWindow = durationMinutes >= (active.mode === '1h' ? 60 : 120);
    const verdict: FetalKickSession['statusVerdict'] =
      reassuring ? 'reassuring' : fullWindow && gestation.weeks >= 28 ? 'needs_attention_recheck' : 'reassuring';
    const log: LocalKickLog = {
      clientUuid: active.clientUuid,
      startedAt: active.startedAt,
      endedAt,
      rawTapTimestamps: active.taps,
      effectiveKickCount: effective,
      durationMinutes,
      statusVerdict: verdict,
    };
    persist(null);
    let queued = false;
    try {
      const res = await sendOrQueue<{ session?: FetalKickSession; redFlagAlert?: RedFlagAlert }>(
        'POST',
        '/api/kicks',
        {
          clientUuid: active.clientUuid,
          startedAt: active.startedAt,
          endedAt,
          rawTapTimestamps: active.taps,
          durationMinutes,
        },
        '数胎动记录',
      );
      queued = res.queued;
      if (res.data?.redFlagAlert?.triggered) showUrgent(res.data.redFlagAlert);
    } catch {
      queued = true;
    }
    await localLogPut('kick', log.clientUuid, { ...log, queued });
    void loadHistory();
    if (verdict === 'needs_attention_recheck') showUrgent(reducedMovementAlert(effective, durationMinutes));
    else if (reassuring) toast('👣 宝宝今天很活跃，可以安心休息啦');
    else toast(queued ? '已离线保存，回家连上 Wi-Fi 自动同步' : `已记录 ${effective} 次有效胎动`);
  };

  const cancel = () => {
    if (active && active.taps.length > 2 && !window.confirm('放弃本次计数？')) return;
    persist(null);
  };

  const size = compact ? 200 : 260;
  const R = size / 2 - 10;
  const C = 2 * Math.PI * R;

  return (
    <div className={`kick ${compact ? 'compact' : ''}`}>
      {!active && (
        <div className="kick-mode">
          <Seg
            ariaLabel="计数方法"
            value={mode}
            onChange={setMode}
            options={[
              { value: '2h', label: '2 小时数满 10 次' },
              { value: '1h', label: '早中晚各 1 小时' },
            ]}
          />
        </div>
      )}

      <div className="kick-stage" style={{ width: size, height: size }}>
        <svg className="kick-ring" viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <circle cx={size / 2} cy={size / 2} r={R} className="kick-ring-track" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={R}
            className="kick-ring-fill"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <span className={`kick-breath ${active ? 'on' : ''}`} />
        <span className="kick-breath two" />
        <button
          className="kick-btn ripple-host"
          onPointerDown={tap}
          aria-label={active ? `宝宝动了，当前有效胎动 ${effective} 次` : '开始数胎动'}
        >
          {active ? (
            <>
              <span className="kick-count" key={effective}>
                {effective}
              </span>
              <span className="kick-unit">次有效胎动</span>
              <span className="kick-hint">宝宝动了就轻点</span>
            </>
          ) : (
            <>
              <IconFoot className="kick-foot" />
              <span className="kick-start">轻点开始</span>
              <span className="kick-hint">侧卧盲按也能点中</span>
            </>
          )}
        </button>
      </div>

      {active && (
        <div className="kick-meta">
          <div className="kick-stats">
            <div>
              <b>{mmss(elapsed)}</b>
              <span>已计时 / {active.mode === '1h' ? '60' : '120'} 分钟</span>
            </div>
            <div>
              <b>{active.taps.length}</b>
              <span>原始点击</span>
            </div>
            <div>
              <b>
                {effective}/{target}
              </b>
              <span>有效 / 目标</span>
            </div>
          </div>
          <p className="kick-merge" aria-live="polite">
            {mergingLeft > 0 ? (
              <>
                🌊 5 分钟内的连续踢打会自动合并为 <b>第 {effective} 次</b>有效胎动 · 本簇还剩 {mmss(mergingLeft)}
              </>
            ) : (
              <>下一次胎动将记为第 {effective + 1} 次有效胎动</>
            )}
          </p>
          {elapsed > targetMs && effective < target && gestation.weeks >= 28 && (
            <p className="kick-warn">已满计数时长，有效胎动少于目标。结束本次后会给你清晰的复核步骤。</p>
          )}
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn ghost sm" onClick={cancel}>
              放弃
            </button>
            <button className="btn" onClick={finish}>
              结束并保存
            </button>
          </div>
        </div>
      )}

      {!compact && !active && (
        <div className="kick-history">
          <div className="eyebrow" style={{ margin: '4px 2px 8px' }}>
            最近记录
          </div>
          {history.length ? (
            <div className="list">
              {history.slice(0, 6).map((h) => (
                <div className="list-row" key={h.clientUuid}>
                  <span className={`tag ${h.statusVerdict === 'needs_attention_recheck' ? 'amber' : 'sage'}`}>
                    {h.statusVerdict === 'needs_attention_recheck' ? '需复核' : '安心'}
                  </span>
                  <span className="grow small">
                    {fmtDate(h.startedAt)} {fmtTime(h.startedAt)} · {h.durationMinutes} 分钟
                  </span>
                  <b>{h.effectiveKickCount} 次</b>
                  {h.queued && <span className="tag">待同步</span>}
                </div>
              ))}
            </div>
          ) : (
            <Empty emoji="👣">还没有记录。孕 28 周后每天固定时间数一数，是和宝宝最温柔的对话。</Empty>
          )}
        </div>
      )}
    </div>
  );
}
