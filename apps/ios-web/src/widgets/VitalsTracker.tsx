import { useState } from 'react';
import type { MaternalVital, RecordVitalResponse } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { sendOrQueue } from '../api/client';
import { checkVitalsLocal } from '../lib/redflags';
import { fmtDate, fmtTime } from '../lib/ux';
import { pick, type Locale } from '../i18n';
import { Empty } from '../design-system/components';

function num(s: string): number | null {
  const n = parseFloat(s.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function bpTag(locale: Locale, s?: number | null, d?: number | null) {
  if (!s || !d) return null;
  if (s >= 140 || d >= 90) return { cls: 'coral', text: pick(locale, '偏高 · 需复测', 'High · Recheck', '偏高 · 需覆測') };
  if (s >= 130 || d >= 85) return { cls: 'amber', text: pick(locale, '略高 · 留意', 'Elevated · Watch', '略高 · 留意') };
  if (s < 90 || d < 60) return { cls: 'amber', text: pick(locale, '偏低 · 慢起身', 'Low · Rise slowly', '偏低 · 慢慢起身') };
  return { cls: 'sage', text: pick(locale, '平稳', 'Steady', '平穩') };
}

function glucoseTag(locale: Locale, g?: number | null, gdm?: boolean) {
  if (!g) return null;
  const limit = gdm ? 5.3 : 5.1;
  if (g >= 7) return { cls: 'coral', text: pick(locale, '明显偏高', 'Markedly high', '明顯偏高') };
  if (g >= limit) return { cls: 'amber', text: pick(locale, `≥${limit} 留意`, `≥${limit} Watch`, `≥${limit} 留意`) };
  if (g < 3.3) return { cls: 'amber', text: pick(locale, '偏低 · 吃点东西', 'Low · Have a snack', '偏低 · 食啲嘢') };
  return { cls: 'sage', text: pick(locale, '达标', 'In range', '達標') };
}

/** BP / fasting glucose / morning weight / temperature quick logger with instant red-flag guard. */
export function VitalsTracker({ vitals, onSaved }: { vitals: MaternalVital[]; onSaved: () => void }) {
  const { gestation, profile, showUrgent, toast, locale } = useApp();
  const [weight, setWeight] = useState('');
  const [sys, setSys] = useState('');
  const [dia, setDia] = useState('');
  const [glu, setGlu] = useState('');
  const [temp, setTemp] = useState('');
  const [saving, setSaving] = useState(false);
  const [tip, setTip] = useState<string | null>(null);

  const any = weight || sys || dia || glu || temp;

  const save = async () => {
    const body = {
      recordedAt: new Date().toISOString(),
      weightKg: num(weight),
      bpSystolic: num(sys),
      bpDiastolic: num(dia),
      fastingGlucose: num(glu),
      bodyTempC: num(temp),
    };
    const clean = Object.fromEntries(Object.entries(body).filter(([, v]) => v !== null)) as Record<string, unknown>;
    // Guardrail #1 — local, instant, offline-safe.
    const local = checkVitalsLocal({ bpSystolic: body.bpSystolic, bpDiastolic: body.bpDiastolic, bodyTempC: body.bodyTempC }, gestation.weeks);
    if (local) showUrgent(local);
    setSaving(true);
    try {
      const res = await sendOrQueue<RecordVitalResponse>('POST', '/api/vitals', clean, pick(locale, '体征记录', 'Vitals log', '體徵記錄'));
      if (!local && res.data?.redFlagAlert?.triggered) showUrgent(res.data.redFlagAlert);
      setTip(res.data?.weightGainGuidance?.gentleFeedback ?? res.data?.supplementSpacingTip ?? null);
      toast(
        res.queued
          ? pick(locale, '已离线保存，回家后自动同步 🌿', 'Saved offline — will sync at home 🌿', '已離線儲存，返屋企後自動同步 🌿')
          : pick(locale, '记好啦 💚', 'Logged 💚', '記低咗啦 💚'),
      );
      setWeight('');
      setSys('');
      setDia('');
      setGlu('');
      setTemp('');
      onSaved();
    } catch {
      toast(pick(locale, '暂时没保存成功，稍后再试一次', 'Could not save right now — please try again', '暫時儲存唔到，遲啲再試一次'));
    } finally {
      setSaving(false);
    }
  };

  const recent = vitals.filter((v) => v.bpSystolic || v.fastingGlucose || v.weightKg || v.bodyTempC).slice(0, 6);
  const lastBp = vitals.find((v) => v.bpSystolic && v.bpDiastolic);
  const lastGlu = vitals.find((v) => v.fastingGlucose);
  const bt = bpTag(locale, lastBp?.bpSystolic, lastBp?.bpDiastolic);
  const gt = glucoseTag(locale, lastGlu?.fastingGlucose, profile.gdmControlMode);
  const gluTarget = profile.gdmControlMode ? '5.3' : '5.1';

  return (
    <div className="vt">
      <div className="vt-summary grid-2">
        <div className="vt-stat">
          <span className="eyebrow">{pick(locale, '血压', 'Blood Pressure', '血壓')}</span>
          <b>{lastBp ? `${lastBp.bpSystolic}/${lastBp.bpDiastolic}` : '—'}</b>
          <span className="tiny muted">mmHg</span>
          {bt && <span className={`tag ${bt.cls}`}>{bt.text}</span>}
        </div>
        <div className="vt-stat">
          <span className="eyebrow">{pick(locale, '空腹血糖', 'Fasting Glucose', '空腹血糖')}</span>
          <b>{lastGlu?.fastingGlucose ?? '—'}</b>
          <span className="tiny muted">
            {pick(locale, `mmol/L · 目标 <${gluTarget}`, `mmol/L · Target <${gluTarget}`, `mmol/L · 目標 <${gluTarget}`)}
          </span>
          {gt && <span className={`tag ${gt.cls}`}>{gt.text}</span>}
        </div>
      </div>

      <div className="vt-form">
        <label className="field">
          <span>{pick(locale, '晨起体重 kg', 'Morning Weight (kg)', '朝早體重 kg')}</span>
          <input
            className="input"
            inputMode="decimal"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder={pick(locale, '空腹称重', 'Fasting weight', '空腹磅重')}
          />
        </label>
        <label className="field">
          <span>{pick(locale, '体温 °C', 'Body Temp (°C)', '體溫 °C')}</span>
          <input
            className="input"
            inputMode="decimal"
            value={temp}
            onChange={(e) => setTemp(e.target.value)}
            placeholder={pick(locale, '如 36.6', 'e.g. 36.6', '例如 36.6')}
          />
        </label>
        <div className="field vt-bp">
          <span>{pick(locale, '血压 收缩压 / 舒张压', 'Blood Pressure (Sys / Dia)', '血壓 上壓 / 下壓')}</span>
          <div className="row">
            <input
              className="input"
              inputMode="numeric"
              aria-label={pick(locale, '收缩压', 'Systolic pressure', '上壓（收縮壓）')}
              value={sys}
              onChange={(e) => setSys(e.target.value)}
              placeholder={pick(locale, '高压', 'Sys', '上壓')}
            />
            <span className="faint">/</span>
            <input
              className="input"
              inputMode="numeric"
              aria-label={pick(locale, '舒张压', 'Diastolic pressure', '下壓（舒張壓）')}
              value={dia}
              onChange={(e) => setDia(e.target.value)}
              placeholder={pick(locale, '低压', 'Dia', '下壓')}
            />
          </div>
        </div>
        <label className="field">
          <span>{pick(locale, '空腹血糖 mmol/L', 'Fasting Glucose (mmol/L)', '空腹血糖 mmol/L')}</span>
          <input
            className="input"
            inputMode="decimal"
            value={glu}
            onChange={(e) => setGlu(e.target.value)}
            placeholder={pick(locale, '如 4.6', 'e.g. 4.6', '例如 4.6')}
          />
        </label>
      </div>
      <button className="btn block" disabled={!any || saving} onClick={save}>
        {saving ? <span className="spinner" /> : pick(locale, '记一笔', 'Save Entry', '記一筆')}
      </button>
      {tip && <p className="small vt-tip">💡 {tip}</p>}

      <div className="eyebrow" style={{ margin: '14px 2px 4px' }}>
        {pick(locale, '最近记录', 'Recent Logs', '最近記錄')}
      </div>
      {recent.length ? (
        <div className="list">
          {recent.map((v) => (
            <div className="list-row small" key={v.id}>
              <span className="faint" style={{ minWidth: 76 }}>
                {fmtDate(v.recordedAt, locale)} {fmtTime(v.recordedAt)}
              </span>
              <span className="grow row wrap" style={{ gap: 6 }}>
                {v.weightKg ? <span className="tag">{v.weightKg} kg</span> : null}
                {v.bpSystolic ? (
                  <span className={`tag ${bpTag(locale, v.bpSystolic, v.bpDiastolic)?.cls ?? ''}`}>
                    {v.bpSystolic}/{v.bpDiastolic}
                  </span>
                ) : null}
                {v.fastingGlucose ? (
                  <span className={`tag ${glucoseTag(locale, v.fastingGlucose, profile.gdmControlMode)?.cls ?? ''}`}>
                    {pick(locale, `糖 ${v.fastingGlucose}`, `BG ${v.fastingGlucose}`, `糖 ${v.fastingGlucose}`)}
                  </span>
                ) : null}
                {v.bodyTempC ? <span className={`tag ${v.bodyTempC >= 38.5 ? 'coral' : ''}`}>{v.bodyTempC}°C</span> : null}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <Empty emoji="🩺">
          {pick(
            locale,
            '孕早期每周称一次晨重就够了；有家用血压计的话，偶尔量一量也很安心。',
            'Weighing yourself once a week in the morning is plenty in early pregnancy; an occasional home blood-pressure check adds peace of mind.',
            '孕早期每週朝早磅一次體重就夠；屋企有血壓計嘅話，間唔中度一度都好安心。',
          )}
        </Empty>
      )}
    </div>
  );
}
