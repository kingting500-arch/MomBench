import { useState } from 'react';
import type { RedFlagAlert } from '@mombench/shared-contract';
import { sendOrQueue } from '../api/client';
import { useApp } from '../state/store';

export function UrgentCard({ alert, onDone, compact }: { alert: RedFlagAlert & { fromPartner?: boolean }; onDone?: () => void; compact?: boolean }) {
  const { gestation, toast, profile } = useApp();
  const [sent, setSent] = useState<'idle' | 'sending' | 'sent' | 'queued'>('idle');

  const notify = async () => {
    setSent('sending');
    try {
      const r = await sendOrQueue('POST', '/api/emergency/notify-partner', {
        title: alert.title,
        severity: alert.severity,
        category: alert.category,
        code: alert.code,
        immediateActions: alert.immediateActions,
        summaryMd: alert.summaryMd,
        gestationWeek: gestation.weeks,
        message: `${profile.momNickname}（孕 ${gestation.weeks} 周 + ${gestation.days} 天）发来紧急提醒：${alert.title}`,
      });
      setSent(r.queued ? 'queued' : 'sent');
      toast(r.queued ? '不在家庭网络，已暂存；请同时直接打电话给老公' : '已强提醒老公 🚨');
    } catch {
      setSent('queued');
      toast('提醒发送失败，请直接打电话给老公');
    }
  };

  const sevLabel = alert.severity === 'urgent_er' ? '请立即就医' : alert.severity === 'same_day_obstetrics' ? '请当天就医' : '温馨提示';

  return (
    <div className="urgent" role="alert" aria-live="assertive">
      <div className="urgent-head">
        <div className="urgent-icon">🚨</div>
        <div className="grow">
          <div className="tag coral" style={{ marginBottom: 6 }}>
            {alert.fromPartner ? '来自老婆的紧急求助' : sevLabel}
          </div>
          <div className="urgent-title">{alert.title}</div>
        </div>
      </div>
      {alert.summaryMd && !compact && (
        <p className="small muted" style={{ marginTop: 10, lineHeight: 1.65 }}>
          {alert.summaryMd.replace(/\*\*/g, '')}
        </p>
      )}
      {alert.immediateActions?.length > 0 && (
        <ol>
          {alert.immediateActions.map((a, i) => (
            <li key={i}>{a}</li>
          ))}
        </ol>
      )}
      {alert.doNotActions && alert.doNotActions.length > 0 && !compact && (
        <div className="card tint-coral" style={{ padding: 12, marginBottom: 14 }}>
          <div className="small strong" style={{ color: 'var(--coral)', marginBottom: 4 }}>
            请避免
          </div>
          {alert.doNotActions.map((a, i) => (
            <div key={i} className="small">
              ✕ {a}
            </div>
          ))}
        </div>
      )}
      <div className="stack-sm">
        {!alert.fromPartner && (
          <button className="btn coral lg block" onClick={notify} disabled={sent === 'sending' || sent === 'sent'}>
            {sent === 'sending' ? <span className="spinner" /> : '🚨'}
            {sent === 'sent' ? '已强提醒老公' : sent === 'queued' ? '已暂存，再点一次重试' : '一键强提醒老公'}
          </button>
        )}
        <div className="grid-2">
          <a className="btn ghost" href="tel:120">
            📞 拨打 120
          </a>
          <button className="btn ghost" onClick={onDone}>
            {alert.fromPartner ? '我已收到' : '我知道了'}
          </button>
        </div>
        <p className="tiny faint center" style={{ marginTop: 4 }}>
          本提示由本地确定性安全规则即时生成，不替代医生诊断；如有疑虑请以就医为准。
        </p>
      </div>
    </div>
  );
}

export function UrgentOverlay() {
  const { urgent, showUrgent } = useApp();
  if (!urgent) return null;
  return (
    <div className="urgent-overlay" onClick={(e) => e.target === e.currentTarget && showUrgent(null)}>
      <div className="urgent-overlay-inner">
        <UrgentCard alert={urgent} onDone={() => showUrgent(null)} />
      </div>
    </div>
  );
}
