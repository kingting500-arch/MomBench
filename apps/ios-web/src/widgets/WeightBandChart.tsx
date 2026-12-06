import { useMemo, useState } from 'react';
import type { BmiCategory, MaternalVital } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { daysBetween } from '../lib/gestation';
import { pick, type Locale } from '../i18n';

/** WS/T 801-2022《妊娠期妇女体重增长推荐值标准》(singleton) */
const WST801: Record<BmiCategory, { label: string; range: string; totalMin: number; totalMax: number; t1Max: number; weekly: string }> = {
  underweight: { label: '孕前偏瘦', range: 'BMI < 18.5', totalMin: 11, totalMax: 16, t1Max: 2, weekly: '0.46（0.37–0.56）kg/周' },
  normal: { label: '孕前标准', range: 'BMI 18.5–23.9', totalMin: 8, totalMax: 14, t1Max: 2, weekly: '0.37（0.26–0.48）kg/周' },
  overweight: { label: '孕前超重', range: 'BMI 24.0–27.9', totalMin: 7, totalMax: 11, t1Max: 2, weekly: '0.30（0.22–0.37）kg/周' },
  obese: { label: '孕前肥胖', range: 'BMI ≥ 28.0', totalMin: 5, totalMax: 9, t1Max: 2, weekly: '0.22（0.15–0.30）kg/周' },
};

const WST801_I18N: Record<BmiCategory, { label: [string, string, string]; weekly: [string, string, string] }> = {
  underweight: {
    label: ['孕前偏瘦', 'Pre-pregnancy Underweight', '孕前偏輕'],
    weekly: ['0.46（0.37–0.56）kg/周', '0.46 (0.37–0.56) kg/wk', '0.46（0.37–0.56）kg/週'],
  },
  normal: {
    label: ['孕前标准', 'Pre-pregnancy Normal', '孕前標準'],
    weekly: ['0.37（0.26–0.48）kg/周', '0.37 (0.26–0.48) kg/wk', '0.37（0.26–0.48）kg/週'],
  },
  overweight: {
    label: ['孕前超重', 'Pre-pregnancy Overweight', '孕前超重'],
    weekly: ['0.30（0.22–0.37）kg/周', '0.30 (0.22–0.37) kg/wk', '0.30（0.22–0.37）kg/週'],
  },
  obese: {
    label: ['孕前肥胖', 'Pre-pregnancy Obese', '孕前肥胖'],
    weekly: ['0.22（0.15–0.30）kg/周', '0.22 (0.15–0.30) kg/wk', '0.22（0.15–0.30）kg/週'],
  },
};

function wstLabel(locale: Locale, cat: BmiCategory) {
  return pick(locale, ...WST801_I18N[cat].label);
}

function wstWeekly(locale: Locale, cat: BmiCategory) {
  return pick(locale, ...WST801_I18N[cat].weekly);
}

export function bmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) return 'underweight';
  if (bmi < 24) return 'normal';
  if (bmi < 28) return 'overweight';
  return 'obese';
}

/** Recommended cumulative gain band at a given gestational week. T1 (≤13w): 0–2kg; then linear to term totals. */
export function bandAt(cat: BmiCategory, week: number): [number, number] {
  const s = WST801[cat];
  const w = Math.max(0, Math.min(40, week));
  if (w <= 13) return [0, (s.t1Max * w) / 13];
  const f = (w - 13) / 27;
  return [s.totalMin * f, s.t1Max + (s.totalMax - s.t1Max) * f];
}

function weekAt(dateIso: string, edd: string) {
  return (280 - daysBetween(dateIso.slice(0, 10), edd)) / 7;
}

export function WeightBandChart({ vitals }: { vitals: MaternalVital[] }) {
  const { profile, gestation, updateProfile, locale } = useApp();
  const [h, setH] = useState(profile.prePregnancyHeightCm ? String(profile.prePregnancyHeightCm) : '');
  const [w, setW] = useState(profile.prePregnancyWeightKg ? String(profile.prePregnancyWeightKg) : '');
  const [editing, setEditing] = useState(false);

  const height = profile.prePregnancyHeightCm;
  const pre = profile.prePregnancyWeightKg;
  const bmi = height && pre ? pre / (height / 100) ** 2 : null;
  const cat = bmi ? bmiCategory(bmi) : null;

  const points = useMemo(() => {
    if (!pre) return [] as Array<{ x: number; y: number; date: string; kg: number }>;
    return vitals
      .filter((v) => v.weightKg)
      .map((v) => ({ x: weekAt(v.recordedAt, profile.eddDate), y: (v.weightKg as number) - pre, date: v.recordedAt, kg: v.weightKg as number }))
      .filter((p) => p.x >= 0 && p.x <= 42)
      .sort((a, b) => a.x - b.x);
  }, [vitals, pre, profile.eddDate]);

  if (!cat || editing) {
    return (
      <div className="wb-setup">
        <p className="small muted">
          {pick(
            locale,
            <>
              填一次孕前身高和体重，就能按卫健委 <b>WS/T 801-2022</b> 画出属于你的温和增重带。只用来参考，不打分、不比较。
            </>,
            <>
              Enter your pre-pregnancy height and weight once to plot your gentle weight-gain band (<b>WS/T 801-2022</b>). For calm reference only — never graded or compared.
            </>,
            <>
              填一次孕前身高同體重，就可以按 <b>WS/T 801-2022</b> 標準畫出屬於你嘅溫和增重帶。只作參考，唔打分、唔比較。
            </>,
          )}
        </p>
        <div className="grid-2">
          <label className="field">
            <span>{pick(locale, '孕前身高 (cm)', 'Pre-pregnancy Height (cm)', '孕前身高 (cm)')}</span>
            <input
              className="input"
              inputMode="decimal"
              value={h}
              onChange={(e) => setH(e.target.value)}
              placeholder={pick(locale, '如 162', 'e.g. 162', '例如 162')}
            />
          </label>
          <label className="field">
            <span>{pick(locale, '孕前体重 (kg)', 'Pre-pregnancy Weight (kg)', '孕前體重 (kg)')}</span>
            <input
              className="input"
              inputMode="decimal"
              value={w}
              onChange={(e) => setW(e.target.value)}
              placeholder={pick(locale, '如 52', 'e.g. 52', '例如 52')}
            />
          </label>
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          {editing && (
            <button className="btn ghost sm" onClick={() => setEditing(false)}>
              {pick(locale, '取消', 'Cancel', '取消')}
            </button>
          )}
          <button
            className="btn sm"
            disabled={!(Number(h) > 120 && Number(h) < 220 && Number(w) > 30 && Number(w) < 200)}
            onClick={async () => {
              await updateProfile({ prePregnancyHeightCm: Number(h), prePregnancyWeightKg: Number(w) });
              setEditing(false);
            }}
          >
            {pick(locale, '保存并生成增重带', 'Save & Plot Gain Band', '儲存並生成增重帶')}
          </button>
        </div>
      </div>
    );
  }

  const std = WST801[cat];
  const stdLabel = wstLabel(locale, cat);
  const stdWeekly = wstWeekly(locale, cat);
  const W = 340;
  const H = 190;
  const pad = { l: 30, r: 12, t: 12, b: 26 };
  const yMax = Math.ceil(std.totalMax + 3);
  const minGain = Math.min(0, ...points.map((p) => p.y));
  const yMin = Math.floor(Math.min(-1, minGain - 0.5));
  const sx = (x: number) => pad.l + (x / 40) * (W - pad.l - pad.r);
  const sy = (y: number) => pad.t + ((yMax - y) / (yMax - yMin)) * (H - pad.t - pad.b);

  const upper: string[] = [];
  const lower: string[] = [];
  for (let wk = 0; wk <= 40; wk += 1) {
    const [lo, hi] = bandAt(cat, wk);
    upper.push(`${sx(wk).toFixed(1)},${sy(hi).toFixed(1)}`);
    lower.unshift(`${sx(wk).toFixed(1)},${sy(lo).toFixed(1)}`);
  }
  const bandPath = `M${upper.join(' L')} L${lower.join(' L')} Z`;
  const linePath = points.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
  const curW = gestation.totalDays / 7;
  const [nowLo, nowHi] = bandAt(cat, curW);
  const last = points[points.length - 1];
  const lastGain = last ? Math.round(last.y * 10) / 10 : null;

  let feedback = pick(
    locale,
    `现在（孕 ${gestation.weeks} 周）推荐累计增重约 ${nowLo.toFixed(1)}–${nowHi.toFixed(1)} kg。孕早期体重不变甚至因孕吐略降都很常见。`,
    `At Week ${gestation.weeks}, the suggested cumulative gain is around ${nowLo.toFixed(1)}–${nowHi.toFixed(1)} kg. Staying flat or dipping slightly from morning sickness in early pregnancy is very common.`,
    `而家（孕 ${gestation.weeks} 週）建議累計增重約 ${nowLo.toFixed(1)}–${nowHi.toFixed(1)} kg。孕早期體重冇升甚至因為孕吐略降都好常見。`,
  );
  if (lastGain != null) {
    const [lo, hi] = bandAt(cat, last!.x);
    if (lastGain < lo - 0.3) {
      feedback =
        gestation.trimester === 1
          ? pick(
              locale,
              '孕早期体重没涨甚至略降很正常，吃得下、睡得着就好 🌿',
              'No gain — or even a slight dip — is completely normal in the first trimester. Focus on eating what stays down and resting well 🌿',
              '孕早期體重冇升甚至略降好正常，食得落、瞓得著就已經好好 🌿',
            )
          : pick(
              locale,
              '比推荐带略低一点，可以温和地加一份优质蛋白或坚果加餐，下次产检也可以问问医生。',
              'Slightly below the suggested band — try adding a gentle serving of quality protein or nuts as a snack, and check in with your doctor at your next visit.',
              '比建議帶略低少少，可以溫和加一份優質蛋白或者果仁做茶點，下次產檢亦可以問下醫生。',
            );
    } else if (lastGain > hi + 0.3) {
      feedback = pick(
        locale,
        '比推荐带略高一点，不必自责～可以优先把精米白面换一半成杂粮，饭后散步 15 分钟。',
        'Slightly above the suggested band — no guilt needed! Try swapping half of refined grains for whole grains and taking a gentle 15-minute walk after meals.',
        '比建議帶略高少少，唔使自責呀～可以試下將一半白飯白麵包換成雜糧，飯後輕鬆散步 15 分鐘。',
      );
    } else {
      feedback = pick(
        locale,
        '稳稳落在推荐带里，节奏刚刚好 💚',
        'Right inside your recommended band — a steady, healthy pace 💚',
        '穩穩陣陣落喺建議帶入面，節奏啱啱好 💚',
      );
    }
  }

  const ticks = [0, 13, 28, 40];
  const yTicks: number[] = [];
  for (let y = 0; y <= yMax; y += yMax > 14 ? 4 : 2) yTicks.push(y);

  return (
    <div className="wb">
      <div className="row between wrap" style={{ marginBottom: 6 }}>
        <span className="tag sage">
          {stdLabel} · BMI {bmi!.toFixed(1)}
        </span>
        <button className="link-btn" onClick={() => setEditing(true)}>
          {pick(locale, '修改孕前数据', 'Edit Baseline', '修改孕前資料')}
        </button>
      </div>
      <svg
        className="wb-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={pick(
          locale,
          `孕期增重推荐带，全程推荐 ${std.totalMin}–${std.totalMax} 千克`,
          `Pregnancy weight-gain band, total recommended ${std.totalMin}–${std.totalMax} kg`,
          `孕期增重建議帶，全程建議 ${std.totalMin}–${std.totalMax} 公斤`,
        )}
      >
        <defs>
          <linearGradient id="wbBand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--sage)', stopOpacity: 0.26 }} />
            <stop offset="1" style={{ stopColor: 'var(--sage)', stopOpacity: 0.1 }} />
          </linearGradient>
        </defs>
        {yTicks.map((y) => (
          <g key={y}>
            <line x1={pad.l} x2={W - pad.r} y1={sy(y)} y2={sy(y)} className="wb-grid" />
            <text x={pad.l - 6} y={sy(y) + 3.5} className="wb-axis" textAnchor="end">
              {y}
            </text>
          </g>
        ))}
        {ticks.map((t) => (
          <text key={t} x={sx(t)} y={H - 8} className="wb-axis" textAnchor="middle">
            {pick(locale, `${t}周`, `${t}w`, `${t}週`)}
          </text>
        ))}
        <path d={bandPath} fill="url(#wbBand)" />
        <line x1={sx(curW)} x2={sx(curW)} y1={pad.t} y2={H - pad.b} className="wb-now" />
        <text x={Math.min(sx(curW) + 4, W - 40)} y={pad.t + 10} className="wb-now-label">
          {pick(locale, '今天', 'Today', '今日')}
        </text>
        {linePath && <path d={linePath} className="wb-line" />}
        {points.map((p) => (
          <circle key={p.date} cx={sx(p.x)} cy={sy(p.y)} r={4} className="wb-dot">
            <title>
              {pick(
                locale,
                `${p.date.slice(0, 10)} · ${p.kg}kg（${p.y >= 0 ? '+' : ''}${p.y.toFixed(1)}）`,
                `${p.date.slice(0, 10)} · ${p.kg} kg (${p.y >= 0 ? '+' : ''}${p.y.toFixed(1)} kg)`,
                `${p.date.slice(0, 10)} · ${p.kg}kg（${p.y >= 0 ? '+' : ''}${p.y.toFixed(1)}）`,
              )}
            </title>
          </circle>
        ))}
      </svg>
      <div className="wb-legend tiny muted">
        <span>
          <i className="sw band" />
          {pick(
            locale,
            `推荐增重带（全程 ${std.totalMin}–${std.totalMax} kg · 孕中晚期 ${stdWeekly}）`,
            `Recommended band (total ${std.totalMin}–${std.totalMax} kg · T2/T3 ${stdWeekly})`,
            `建議增重帶（全程 ${std.totalMin}–${std.totalMax} kg · 孕中晚期 ${stdWeekly}）`,
          )}
        </span>
        <span>
          <i className="sw dot" />
          {pick(
            locale,
            `我的晨起体重${lastGain != null ? ` · 当前 ${lastGain >= 0 ? '+' : ''}${lastGain} kg` : ''}`,
            `My morning weight${lastGain != null ? ` · Now ${lastGain >= 0 ? '+' : ''}${lastGain} kg` : ''}`,
            `我嘅朝早體重${lastGain != null ? ` · 目前 ${lastGain >= 0 ? '+' : ''}${lastGain} kg` : ''}`,
          )}
        </span>
      </div>
      <p className="small wb-feedback">{feedback}</p>
    </div>
  );
}

export { WST801, weekAt };
