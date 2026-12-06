import { useEffect, useState } from 'react';
import type { FetalKickSession, LabReport, PartnerWish, PrenatalMilestone } from '@mombench/shared-contract';
import { api } from '../api/client';
import { kvGet, kvSet } from '../offline/db';
import { useApp } from '../state/store';
import { fmtDadName, fmtGestBadge, fmtMomName, pick, type Locale } from '../i18n';
import { localizeMilestone } from '../i18n/contentPack';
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

const KIND_LABELS: Record<string, [string, string, string]> = {
  ultrasound_b: ['B 超', 'Ultrasound', '超聲波'],
  cbc_blood: ['血常规', 'CBC Blood Test', '血常規'],
  thyroid: ['甲功', 'Thyroid Panel', '甲狀腺功能'],
  ogtt: ['糖耐量', 'OGTT Glucose Test', '飲糖水檢查（OGTT）'],
  hcg_progesterone: ['HCG / 孕酮', 'HCG / Progesterone', 'HCG / 黃體酮'],
  hepatic_renal: ['肝肾功', 'Liver & Kidney Panel', '肝腎功能'],
  coagulation: ['凝血', 'Coagulation Panel', '凝血功能'],
  urine: ['尿常规', 'Urinalysis', '尿常規'],
  gbs: ['GBS', 'GBS Screening', '乙型鏈球菌（GBS）'],
  nipt_tang: ['唐筛 / NIPT', 'NIPT / Screening', '唐氏篩查 / NIPT'],
  other: ['检查', 'Lab Check', '檢查'],
};

function kindLabel(locale: Locale, kind: string): string {
  const t = KIND_LABELS[kind] ?? KIND_LABELS.other!;
  return pick(locale, t[0], t[1], t[2]);
}

export function Keepsake() {
  const { profile, gestation, wishes, locale, contentPack } = useApp();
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

  const done = milestones
    .filter((m) => m.status === 'completed' || m.doctorSummaryMd)
    .map((m) => localizeMilestone(m, contentPack));
  const cooked: PartnerWish[] = wishes.filter((w) => w.status === 'cooked');
  const firstKick = [...kicks].sort((a, b) => a.startedAt.localeCompare(b.startedAt))[0];
  const ultrasounds = reports.filter((r) => r.reportKind === 'ultrasound_b' || r.fetalBiometry);

  return (
    <section className="card tb-keepsake-entry tb-anchor" id="tb-keepsake" aria-labelledby="tb-keepsake-title">
      <CardHead
        icon="📖"
        title={
          <span id="tb-keepsake-title">
            {pick(locale, '《十月怀胎 · 时光纪念册》', 'Ten Months · Pregnancy Keepsake Book', '《十月懷胎 · 時光紀念冊》')}
          </span>
        }
        sub={pick(
          locale,
          '自动串联产检节点、B 超成长、爸爸下厨与第一次胎动，一键打印 / 存为 PDF',
          'Automatically gathers checkups, ultrasounds, partner meals & first kicks — ready to print or save as PDF',
          '自動串聯產檢里程碑、超聲波成長、爸爸下廚同第一次胎動，一鍵列印 / 存為 PDF',
        )}
      />
      <div className="row wrap" style={{ gap: 8, marginBottom: 12 }}>
        <span className="tag peach">
          {pick(locale, `已走过 ${gestation.totalDays} 天`, `Day ${gestation.totalDays} of journey`, `已走過 ${gestation.totalDays} 日`)}
        </span>
        <span className="tag sage">
          {pick(
            locale,
            `距预产期 ${Math.max(0, gestation.daysUntilEdd)} 天`,
            `${Math.max(0, gestation.daysUntilEdd)}d to due date`,
            `距離預產期 ${Math.max(0, gestation.daysUntilEdd)} 日`,
          )}
        </span>
        {cooked.length > 0 && (
          <span className="tag">
            {pick(locale, `爸爸投喂 ${cooked.length} 次`, `${cooked.length} meals by Partner`, `爸爸投餵 ${cooked.length} 次`)}
          </span>
        )}
      </div>
      <button className="btn peach block" onClick={() => setOpen(true)}>
        {pick(locale, '翻开纪念册', 'Open Keepsake Book', '揭開紀念冊')}
      </button>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={pick(locale, '十月怀胎 · 时光纪念册', 'Pregnancy Keepsake Book', '十月懷胎 · 時光紀念冊')}
        icon="📖"
      >
        <div className="ks">
          <div className="ks-cover">
            <div className="eyebrow">{pick(locale, 'MomBench · 给宝宝的第一封信', 'MomBench · Our First Letter to Baby', 'MomBench · 寫畀 BB 嘅第一封信')}</div>
            <div className="ks-seed" aria-hidden="true" />
            <h1>{pick(locale, '十月怀胎', 'Ten Months of Love', '十月懷胎')}</h1>
            <div className="ks-sub">
              {fmtMomName(locale, profile.momNickname)} & {fmtDadName(locale, profile.dadNickname)} ·{' '}
              {pick(locale, `预产期 ${fmtDate(profile.eddDate, locale)}`, `Due ${fmtDate(profile.eddDate, locale)}`, `預產期 ${fmtDate(profile.eddDate, locale)}`)}
            </div>
            <div className="ks-sub">
              {pick(
                locale,
                `今天是${fmtGestBadge(locale, gestation.weeks, gestation.days)}`,
                `Today is ${fmtGestBadge(locale, gestation.weeks, gestation.days)}`,
                `今日係${fmtGestBadge(locale, gestation.weeks, gestation.days)}`,
              )}{' '}
              · {fmtDate(todayISO(), locale)}
            </div>
          </div>

          <div className="ks-section">
            <h2>{pick(locale, '写给宝宝的信', 'A Letter to Baby', '寫畀 BB 嘅信')}</h2>
            <textarea
              className="textarea ks-letter"
              value={letter}
              onChange={(e) => {
                setLetter(e.target.value);
                void kvSet('keepsake.letter', e.target.value);
              }}
              placeholder={pick(
                locale,
                `亲爱的宝宝：\n今天是孕 ${gestation.weeks} 周，你还只是一颗${gestation.weekGuide.babySizeComparison}……`,
                `Dear Baby,\nToday is Week ${gestation.weeks} (${gestation.weekGuide.babySizeComparison})…`,
                `親愛嘅 BB：\n今日係孕 ${gestation.weeks} 週，你而家大概係${gestation.weekGuide.babySizeComparison}咁大⋯⋯`,
              )}
              aria-label={pick(locale, '写给宝宝的信', 'A letter to baby', '寫畀 BB 嘅信')}
            />
            <div className="ks-letter-print">{letter || pick(locale, '（还没有写下内容）', '(No letter written yet)', '（仲未寫下內容）')}</div>
          </div>

          <div className="ks-section">
            <h2>{pick(locale, '小名灵感', 'Baby Nickname Ideas', '乳名靈感')}</h2>
            <input
              className="input no-print"
              value={nicknames}
              onChange={(e) => {
                setNicknames(e.target.value);
                void kvSet('keepsake.nicknames', e.target.value);
              }}
              placeholder={pick(locale, '例如：芝麻、豆豆、小满…', 'e.g. Bean, Peanut, Mochi, Sunny…', '例如：芝麻、豆豆、小丸子⋯')}
              aria-label={pick(locale, '小名灵感', 'Baby nickname ideas', '乳名靈感')}
            />
            <p className="ks-letter-print">{nicknames || pick(locale, '（待定）', '(TBD)', '（待定）')}</p>
          </div>

          <div className="ks-section">
            <h2>{pick(locale, '产检时光轴', 'Prenatal Checkup Timeline', '產檢時光軸')}</h2>
            {loading ? (
              <div className="skeleton" style={{ height: 60 }} />
            ) : done.length === 0 ? (
              <p className="small muted">
                {pick(
                  locale,
                  '完成的产检会自动出现在这里，第一站是孕 6–8 周的早孕 B 超 🌱',
                  'Completed prenatal checkups appear here automatically, starting with the Week 6–8 early ultrasound 🌱',
                  '完成嘅產檢會自動出現喺呢度，第一站係孕 6–8 週嘅早期超聲波 🌱',
                )}
              </p>
            ) : (
              done.map((m) => (
                <div className="ks-entry" key={m.id}>
                  <div className="ks-week">
                    W{m.gestationalWeekMin}
                    {m.gestationalWeekMax !== m.gestationalWeekMin ? `–${m.gestationalWeekMax}` : ''}
                  </div>
                  <div>
                    <div className="strong">{m.title}</div>
                    {m.scheduledDate && <div className="tiny muted">{fmtDate(m.scheduledDate, locale)}</div>}
                    {m.doctorSummaryMd && <Md text={m.doctorSummaryMd} className="small" />}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="ks-section">
            <h2>{pick(locale, 'B 超里的你', 'You in Ultrasound', '超聲波入面嘅你')}</h2>
            {ultrasounds.length === 0 ? (
              <p className="small muted">
                {pick(
                  locale,
                  '第一次看见孕囊、胎芽和小小的胎心，都会被记录在这里。',
                  'Your very first gestational sac, tiny heartbeat, and growth scans will be preserved here.',
                  '第一次見到孕囊、胎芽同細細粒胎心，都會記錄喺呢度。',
                )}
              </p>
            ) : (
              ultrasounds.map((r) => {
                const b = r.fetalBiometry;
                const parts = b
                  ? [
                      b.gestationalSacMm != null && pick(locale, `孕囊 ${b.gestationalSacMm}mm`, `GS ${b.gestationalSacMm} mm`, `孕囊 ${b.gestationalSacMm}mm`),
                      b.crlMm != null && pick(locale, `头臀长 ${b.crlMm}mm`, `CRL ${b.crlMm} mm`, `頭臀長 ${b.crlMm}mm`),
                      b.fhrBpm != null && pick(locale, `胎心 ${b.fhrBpm} 次/分`, `FHR ${b.fhrBpm} bpm`, `胎心 ${b.fhrBpm} 次/分`),
                      b.bpdMm != null && pick(locale, `双顶径 ${b.bpdMm}mm`, `BPD ${b.bpdMm} mm`, `雙頂徑 ${b.bpdMm}mm`),
                      b.flMm != null && pick(locale, `股骨长 ${b.flMm}mm`, `FL ${b.flMm} mm`, `股骨長 ${b.flMm}mm`),
                      b.efwG != null && pick(locale, `估重 ${b.efwG}g`, `EFW ${b.efwG} g`, `估重 ${b.efwG}g`),
                    ].filter(Boolean)
                  : [];
                return (
                  <div className="ks-entry" key={r.id}>
                    <div className="ks-week">{`W${Math.floor(r.gestationalAgeDays / 7)}+${r.gestationalAgeDays % 7}`}</div>
                    <div>
                      <div className="strong">
                        {kindLabel(locale, r.reportKind)} · {fmtDate(r.reportDate, locale)}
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
            <h2>{pick(locale, '爸爸的孕期厨房', "Partner's Pregnancy Kitchen", '爸爸嘅孕期廚房')}</h2>
            {cooked.length === 0 ? (
              <p className="small muted">
                {pick(
                  locale,
                  '在「能不能吃」点下「💗 馋这个，发给老公」，老公做好后就会记进来。',
                  'Tap "💗 Craving this — ask Partner" in the Diet tab, and every cooked dish will be saved here.',
                  '喺「食唔食得」撳下「💗 好想食，發畀老公」，老公煮好之後就會記低喺呢度。',
                )}
              </p>
            ) : (
              cooked.map((w) => (
                <div className="ks-entry" key={w.id}>
                  <div className="ks-week">{weekOf(w.createdAt) ?? fmtDate(w.createdAt, locale)}</div>
                  <div>
                    <div className="strong">🍲 {w.dishName}</div>
                    {w.cookingSafetyNote && <div className="tiny muted">{w.cookingSafetyNote}</div>}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="ks-section">
            <h2>{pick(locale, '第一次胎动', 'First Fetal Kicks', '第一次胎動')}</h2>
            {firstKick ? (
              <div className="ks-entry">
                <div className="ks-week">{weekOf(firstKick.startedAt) ?? ''}</div>
                <div>
                  <div className="strong">
                    {pick(
                      locale,
                      `👣 ${fmtDate(firstKick.startedAt, locale)} 记录到 ${firstKick.effectiveKickCount} 次有效胎动`,
                      `👣 ${fmtDate(firstKick.startedAt, locale)} — ${firstKick.effectiveKickCount} effective kicks logged`,
                      `👣 ${fmtDate(firstKick.startedAt, locale)} 記錄到 ${firstKick.effectiveKickCount} 次有效胎動`,
                    )}
                  </div>
                  <div className="tiny muted">
                    {pick(
                      locale,
                      `共记录 ${kicks.length} 次数胎动`,
                      `${kicks.length} kick-count sessions logged in total`,
                      `共記錄 ${kicks.length} 次數胎動`,
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <p className="small muted">
                {pick(
                  locale,
                  '大约孕 18–22 周会感受到第一次“小鱼吐泡泡”，到时记得来这里打卡 💗',
                  "Around Weeks 18–22 you'll feel those first tiny flutters — remember to log them here 💗",
                  '大概孕 18–22 週會感受到第一次似「小魚吐泡泡」咁嘅胎動，到時記得嚟呢度打卡 💗',
                )}
              </p>
            )}
          </div>

          <div className="no-print" style={{ marginTop: 24 }}>
            <button className="btn block" onClick={print}>
              <IconPrinter width={20} height={20} /> {pick(locale, '打印 / 存为 PDF', 'Print / Save as PDF', '列印 / 存為 PDF')}
            </button>
            <p className="tiny faint center" style={{ marginTop: 8 }}>
              {pick(
                locale,
                'iPhone：打印预览中双指放大即可「存储到文件」为 PDF，永久保存在家庭硬盘',
                'iPhone tip: Pinch to zoom on the print preview, then tap Share → "Save to Files" to keep a permanent PDF.',
                'iPhone：喺列印預覽入面兩指放大，就可以「儲存到檔案」成為 PDF，永久保存喺屋企硬碟',
              )}
            </p>
          </div>
        </div>
      </Sheet>
    </section>
  );
}
