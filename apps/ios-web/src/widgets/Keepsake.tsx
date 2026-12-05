import { useEffect, useState } from 'react';
import type { FetalKickSession, LabReport, PartnerWish, PrenatalMilestone } from '@mombench/shared-contract';
import { api } from '../api/client';
import { kvGet, kvSet } from '../offline/db';
import { useApp } from '../state/store';
import { Md } from '../lib/md';
import { fmtDate } from '../lib/ux';
import { addDays, todayISO } from '../lib/gestation';
import { CardHead, Sheet } from '../design-system/components';
import { IconPrinter } from '../design-system/icons';

function pickList<T>(res: unknown, ...keys: string[]): T[] {
  if (Array.isArray(res)) return res as T[];
  if (res && typeof res === 'object') {
    for (const k of keys) {
      const v = (res as Record<string, unknown>)[k];
      if (Array.isArray(v)) return v as T[];
    }
  }
  return [];
}

async function getCached<T>(path: string, key: string, ...keys: string[]): Promise<T[]> {
  try {
    const list = pickList<T>(await api.get<unknown>(path, 8000), ...keys);
    void kvSet(key, list);
    return list;
  } catch {
    return (await kvGet<T[]>(key)) ?? [];
  }
}

const KIND_LABEL: Record<string, string> = {
  ultrasound_b: 'B 超',
  cbc_blood: '血常规',
  thyroid: '甲功',
  ogtt: '糖耐量',
  hcg_progesterone: 'HCG / 孕酮',
  hepatic_renal: '肝肾功',
  coagulation: '凝血',
  urine: '尿常规',
  gbs: 'GBS',
  nipt_tang: '唐筛 / NIPT',
  other: '检查',
};

export function Keepsake() {
  const { profile, gestation, wishes } = useApp();
  const [open, setOpen] = useState(false);
  const [milestones, setMilestones] = useState<PrenatalMilestone[]>([]);
  const [reports, setReports] = useState<LabReport[]>([]);
  const [kicks, setKicks] = useState<FetalKickSession[]>([]);
  const [letter, setLetter] = useState('');
  const [nicknames, setNicknames] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void (async () => {
      setLetter((await kvGet<string>('keepsake.letter')) ?? '');
      setNicknames((await kvGet<string>('keepsake.nicknames')) ?? '');
    })();
  }, []);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    void Promise.all([
      getCached<PrenatalMilestone>('/api/prenatal/milestones', 'keepsake.milestones', 'milestones', 'items'),
      getCached<LabReport>('/api/prenatal/reports', 'keepsake.reports', 'reports', 'items'),
      getCached<FetalKickSession>('/api/kicks', 'keepsake.kicks', 'sessions', 'kicks', 'items'),
    ]).then(([m, r, k]) => {
      setMilestones(m);
      setReports(r);
      setKicks(k);
      setLoading(false);
    });
  }, [open]);

  useEffect(() => {
    const after = () => document.body.classList.remove('mb-printing-keepsake');
    window.addEventListener('afterprint', after);
    return () => window.removeEventListener('afterprint', after);
  }, []);

  const print = () => {
    document.body.classList.add('mb-printing-keepsake');
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => document.body.classList.remove('mb-printing-keepsake'), 800);
    }, 60);
  };

  const lmp = profile.lmpDate ?? addDays(profile.eddDate, -280);
  const weekOf = (iso?: string | null) => {
    if (!iso) return null;
    const d = Math.round((new Date(iso.slice(0, 10) + 'T00:00:00').getTime() - new Date(lmp + 'T00:00:00').getTime()) / 86400000);
    return d >= 0 ? `W${Math.floor(d / 7)}+${d % 7}` : null;
  };

  const done = milestones.filter((m) => m.status === 'completed' || m.doctorSummaryMd);
  const cooked: PartnerWish[] = wishes.filter((w) => w.status === 'cooked');
  const firstKick = [...kicks].sort((a, b) => a.startedAt.localeCompare(b.startedAt))[0];
  const ultrasounds = reports.filter((r) => r.reportKind === 'ultrasound_b' || r.fetalBiometry);

  return (
    <section className="card tb-keepsake-entry tb-anchor" id="tb-keepsake" aria-labelledby="tb-keepsake-title">
      <CardHead icon="📖" title={<span id="tb-keepsake-title">《十月怀胎 · 时光纪念册》</span>} sub="自动串联产检节点、B 超成长、爸爸下厨与第一次胎动，一键打印 / 存为 PDF" />
      <div className="row wrap" style={{ gap: 8, marginBottom: 12 }}>
        <span className="tag peach">已走过 {gestation.totalDays} 天</span>
        <span className="tag sage">距预产期 {Math.max(0, gestation.daysUntilEdd)} 天</span>
        {cooked.length > 0 && <span className="tag">爸爸投喂 {cooked.length} 次</span>}
      </div>
      <button className="btn peach block" onClick={() => setOpen(true)}>
        翻开纪念册
      </button>

      <Sheet open={open} onClose={() => setOpen(false)} title="十月怀胎 · 时光纪念册" icon="📖">
        <div className="ks">
          <div className="ks-cover">
            <div className="eyebrow">MomBench · 给宝宝的第一封信</div>
            <div className="ks-seed" aria-hidden="true" />
            <h1>十月怀胎</h1>
            <div className="ks-sub">
              {profile.momNickname} & {profile.dadNickname} · 预产期 {fmtDate(profile.eddDate)}
            </div>
            <div className="ks-sub">
              今天是孕 {gestation.weeks} 周 + {gestation.days} 天 · {fmtDate(todayISO())}
            </div>
          </div>

          <div className="ks-section">
            <h2>写给宝宝的信</h2>
            <textarea
              className="textarea ks-letter"
              value={letter}
              onChange={(e) => {
                setLetter(e.target.value);
                void kvSet('keepsake.letter', e.target.value);
              }}
              placeholder={`亲爱的宝宝：\n今天是孕 ${gestation.weeks} 周，你还只是一颗${gestation.weekGuide.babySizeComparison}……`}
              aria-label="写给宝宝的信"
            />
            <div className="ks-letter-print">{letter || '（还没有写下内容）'}</div>
          </div>

          <div className="ks-section">
            <h2>小名灵感</h2>
            <input
              className="input no-print"
              value={nicknames}
              onChange={(e) => {
                setNicknames(e.target.value);
                void kvSet('keepsake.nicknames', e.target.value);
              }}
              placeholder="例如：芝麻、豆豆、小满…"
              aria-label="小名灵感"
            />
            <p className="ks-letter-print">{nicknames || '（待定）'}</p>
          </div>

          <div className="ks-section">
            <h2>产检时光轴</h2>
            {loading ? (
              <div className="skeleton" style={{ height: 60 }} />
            ) : done.length === 0 ? (
              <p className="small muted">完成的产检会自动出现在这里，第一站是孕 6–8 周的早孕 B 超 🌱</p>
            ) : (
              done.map((m) => (
                <div className="ks-entry" key={m.id}>
                  <div className="ks-week">
                    W{m.gestationalWeekMin}
                    {m.gestationalWeekMax !== m.gestationalWeekMin ? `–${m.gestationalWeekMax}` : ''}
                  </div>
                  <div>
                    <div className="strong">{m.title}</div>
                    {m.scheduledDate && <div className="tiny muted">{fmtDate(m.scheduledDate)}</div>}
                    {m.doctorSummaryMd && <Md text={m.doctorSummaryMd} className="small" />}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="ks-section">
            <h2>B 超里的你</h2>
            {ultrasounds.length === 0 ? (
              <p className="small muted">第一次看见孕囊、胎芽和小小的胎心，都会被记录在这里。</p>
            ) : (
              ultrasounds.map((r) => {
                const b = r.fetalBiometry;
                const parts = b
                  ? [
                      b.gestationalSacMm != null && `孕囊 ${b.gestationalSacMm}mm`,
                      b.crlMm != null && `头臀长 ${b.crlMm}mm`,
                      b.fhrBpm != null && `胎心 ${b.fhrBpm} 次/分`,
                      b.bpdMm != null && `双顶径 ${b.bpdMm}mm`,
                      b.flMm != null && `股骨长 ${b.flMm}mm`,
                      b.efwG != null && `估重 ${b.efwG}g`,
                    ].filter(Boolean)
                  : [];
                return (
                  <div className="ks-entry" key={r.id}>
                    <div className="ks-week">{`W${Math.floor(r.gestationalAgeDays / 7)}+${r.gestationalAgeDays % 7}`}</div>
                    <div>
                      <div className="strong">
                        {KIND_LABEL[r.reportKind] ?? '检查'} · {fmtDate(r.reportDate)}
                      </div>
                      {parts.length > 0 && <div className="small">{parts.join(' · ')}</div>}
                      {r.aiPlainExplanationMd && <Md text={r.aiPlainExplanationMd.split('\n').slice(0, 3).join('\n')} className="small" />}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="ks-section">
            <h2>爸爸的孕期厨房</h2>
            {cooked.length === 0 ? (
              <p className="small muted">在「能不能吃」点下「💗 馋这个，发给老公」，老公做好后就会记进来。</p>
            ) : (
              cooked.map((w) => (
                <div className="ks-entry" key={w.id}>
                  <div className="ks-week">{weekOf(w.createdAt) ?? fmtDate(w.createdAt)}</div>
                  <div>
                    <div className="strong">🍲 {w.dishName}</div>
                    {w.cookingSafetyNote && <div className="tiny muted">{w.cookingSafetyNote}</div>}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="ks-section">
            <h2>第一次胎动</h2>
            {firstKick ? (
              <div className="ks-entry">
                <div className="ks-week">{weekOf(firstKick.startedAt) ?? ''}</div>
                <div>
                  <div className="strong">👣 {fmtDate(firstKick.startedAt)} 记录到 {firstKick.effectiveKickCount} 次有效胎动</div>
                  <div className="tiny muted">共记录 {kicks.length} 次数胎动</div>
                </div>
              </div>
            ) : (
              <p className="small muted">大约孕 18–22 周会感受到第一次“小鱼吐泡泡”，到时记得来这里打卡 💗</p>
            )}
          </div>

          <div className="no-print" style={{ marginTop: 24 }}>
            <button className="btn block" onClick={print}>
              <IconPrinter width={20} height={20} /> 打印 / 存为 PDF
            </button>
            <p className="tiny faint center" style={{ marginTop: 8 }}>
              iPhone：打印预览中双指放大即可「存储到文件」为 PDF，永久保存在家庭硬盘
            </p>
          </div>
        </div>
      </Sheet>
    </section>
  );
}
