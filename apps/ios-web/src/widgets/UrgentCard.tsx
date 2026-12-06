import { useState } from 'react';
import type { RedFlagAlert } from '@mombench/shared-contract';
import { sendOrQueue } from '../api/client';
import { useApp } from '../state/store';
import { fmtDadName, fmtGestBadge, fmtMomName, pick } from '../i18n';

export function UrgentCard({ alert, onDone, compact }: { alert: RedFlagAlert & { fromPartner?: boolean }; onDone?: () => void; compact?: boolean }) {
  const { gestation, toast, profile, locale } = useApp();
  const [sent, setSent] = useState<'idle' | 'sending' | 'sent' | 'queued'>('idle');
  const momName = fmtMomName(locale, profile.momNickname);
  const dadName = fmtDadName(locale, profile.dadNickname);

  const notify = async () => {
    setSent('sending');
    const gestLabel = fmtGestBadge(locale, gestation.weeks, gestation.days);
    try {
      const r = await sendOrQueue(
        'POST',
        '/api/emergency/notify-partner',
        {
          title: alert.title,
          severity: alert.severity,
          category: alert.category,
          code: alert.code,
          immediateActions: alert.immediateActions,
          summaryMd: alert.summaryMd,
          gestationWeek: gestation.weeks,
          message: pick(
            locale,
            `${momName}（${gestLabel}）发来紧急提醒：${alert.title}`,
            `${momName} (${gestLabel}) sent an urgent alert: ${alert.title}`,
            `${momName}（${gestLabel}）發來緊急提醒：${alert.title}`,
          ),
        },
        pick(locale, `紧急提醒${dadName}`, `Urgent alert to ${dadName}`, `緊急提醒${dadName}`),
      );
      setSent(r.queued ? 'queued' : 'sent');
      toast(
        r.queued
          ? pick(
              locale,
              `不在家庭网络，已暂存；请同时直接打电话给${dadName}`,
              `Offline from home network — queued; please also call ${dadName} directly`,
              `唔喺屋企網絡，已暫存；請同時直接打電話俾${dadName}`,
            )
          : pick(locale, `已强提醒${dadName} 🚨`, `Urgent alert sent to ${dadName} 🚨`, `已強提醒${dadName} 🚨`),
      );
    } catch {
      setSent('queued');
      toast(
        pick(
          locale,
          `提醒发送失败，请直接打电话给${dadName}`,
          `Alert failed to send — please call ${dadName} directly`,
          `提醒發送失敗，請直接打電話俾${dadName}`,
        ),
      );
    }
  };

  const sevLabel =
    alert.severity === 'urgent_er'
      ? pick(locale, '请立即就医', 'Seek Emergency Care Now', '請立即就醫')
      : alert.severity === 'same_day_obstetrics'
        ? pick(locale, '请当天就医', 'See Your OB Today', '請即日就醫')
        : pick(locale, '温馨提示', 'Safety Notice', '溫馨提示');

  const emergencyTel = pick(locale, '120', '911', '999');

  return (
    <div className="urgent" role="alert" aria-live="assertive">
      <div className="urgent-head">
        <div className="urgent-icon">🚨</div>
        <div className="grow">
          <div className="tag coral" style={{ marginBottom: 6 }}>
            {alert.fromPartner
              ? pick(locale, `来自${momName}的紧急求助`, `Urgent Help Alert from ${momName}`, `來自${momName}嘅緊急求助`)
              : sevLabel}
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
            {pick(locale, '请避免', 'Please Avoid', '請避免')}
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
            {sent === 'sent'
              ? pick(locale, `已强提醒${dadName}`, `${dadName} Alerted`, `已強提醒${dadName}`)
              : sent === 'queued'
                ? pick(locale, '已暂存，再点一次重试', 'Queued — tap to retry', '已暫存，再撳一次重試')
                : pick(locale, `一键强提醒${dadName}`, `Alert ${dadName} Now`, `一鍵強提醒${dadName}`)}
          </button>
        )}
        <div className="grid-2">
          <a className="btn ghost" href={`tel:${emergencyTel}`}>
            {pick(locale, '📞 拨打 120', '📞 Call Emergency', '📞 致電 999')}
          </a>
          <button className="btn ghost" onClick={onDone}>
            {alert.fromPartner
              ? pick(locale, '我已收到', 'Got It', '我收到喇')
              : pick(locale, '我知道了', 'Understood', '我明白喇')}
          </button>
        </div>
        <p className="tiny faint center" style={{ marginTop: 4 }}>
          {pick(
            locale,
            '本提示由本地确定性安全规则即时生成，不替代医生诊断；如有疑虑请以就医为准。',
            'Generated instantly by local deterministic safety rules — not a medical diagnosis. When in doubt, always seek medical care.',
            '本提示由本地確定性安全規則即時生成，唔會替代醫生診斷；如有疑慮請即刻就醫為準。',
          )}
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
