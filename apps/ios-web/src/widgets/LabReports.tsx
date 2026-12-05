import { useCallback, useEffect, useRef, useState } from 'react';
import type { AnalyzeLabReportRequest, ExtractedLabMetric, LabMetricFlag, LabReport, LabReportKind } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { api, OfflineError, pingHealth, uuid } from '../api/client';
import { kvGet, kvSet, outboxAdd } from '../offline/db';
import { fileToResizedDataUrl } from '../lib/image';
import { todayISO } from '../lib/gestation';
import { Md } from '../lib/md';
import { copyText, fmtDate } from '../lib/ux';
import { Check, Empty, Sheet } from '../design-system/components';
import { IconCamera, IconCopy, IconImage, IconPlus } from '../design-system/icons';

const KINDS: Array<{ v: LabReportKind; label: string }> = [
  { v: 'ultrasound_b', label: 'B 超单' },
  { v: 'hcg_progesterone', label: 'HCG / 孕酮' },
  { v: 'cbc_blood', label: '血常规' },
  { v: 'thyroid', label: '甲功' },
  { v: 'ogtt', label: '糖耐 OGTT' },
  { v: 'urine', label: '尿常规' },
  { v: 'hepatic_renal', label: '肝肾功' },
  { v: 'other', label: '其他' },
];
const KIND_LABEL = Object.fromEntries(KINDS.map((k) => [k.v, k.label])) as Record<string, string>;

const FLAG: Record<LabMetricFlag, { cls: string; text: string }> = {
  normal: { cls: 'sage', text: '正常' },
  physiological_pregnancy_change: { cls: 'sage', text: '孕期生理性变化' },
  borderline_watch: { cls: 'amber', text: '边缘 · 留意' },
  high: { cls: 'amber', text: '偏高' },
  low: { cls: 'amber', text: '偏低' },
  critical: { cls: 'coral', text: '需尽快问医生' },
};

const BIOMETRY: Array<[string, string, string]> = [
  ['gestationalSacMm', '孕囊', 'mm'],
  ['crlMm', '头臀长 CRL', 'mm'],
  ['fhrBpm', '胎心', '次/分'],
  ['ntMm', 'NT', 'mm'],
  ['bpdMm', '双顶径 BPD', 'mm'],
  ['hcMm', '头围 HC', 'mm'],
  ['acMm', '腹围 AC', 'mm'],
  ['flMm', '股骨长 FL', 'mm'],
  ['efwG', '估重 EFW', 'g'],
  ['afiMm', '羊水指数 AFI', 'mm'],
];

function asReports(res: unknown): LabReport[] {
  if (Array.isArray(res)) return res as LabReport[];
  const r = res as Record<string, unknown> | null;
  const l = r?.reports ?? r?.items;
  return Array.isArray(l) ? (l as LabReport[]) : [];
}

function pickReport(res: unknown): LabReport | null {
  const r = res as Record<string, unknown> | null;
  if (!r) return null;
  if ((r as unknown as LabReport).reportKind) return r as unknown as LabReport;
  return (r.report as LabReport) ?? null;
}

const ASK_KEY = 'askdoc.state';
interface AskState {
  custom: string[];
  done: string[];
}

/** Lab / B-ultrasound uploader + trimester-specific plain-language interpreter + 《下次当面问医生问题清单》. */
export function LabReports() {
  const { gestation, toast, lastEvent } = useApp();
  const [reports, setReports] = useState<LabReport[]>([]);
  const [kind, setKind] = useState<LabReportKind>('ultrasound_b');
  const [image, setImage] = useState<string | null>(null);
  const [rawText, setRawText] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<LabReport | null>(null);
  const [detail, setDetail] = useState<LabReport | null>(null);
  const [ask, setAsk] = useState<AskState>({ custom: [], done: [] });
  const [newQ, setNewQ] = useState('');
  const camRef = useRef<HTMLInputElement>(null);
  const albumRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get<unknown>('/api/prenatal/reports', 8000);
      setReports(asReports(res).sort((a, b) => (b.reportDate || b.createdAt).localeCompare(a.reportDate || a.createdAt)));
    } catch {
      /* offline */
    }
  }, []);

  useEffect(() => {
    void load();
    void kvGet<AskState>(ASK_KEY).then((s) => s && setAsk(s));
  }, [load]);
  useEffect(() => {
    if (lastEvent?.entityType === 'lab_report') void load();
  }, [lastEvent, load]);

  const saveAsk = (s: AskState) => {
    setAsk(s);
    void kvSet(ASK_KEY, s);
  };

  const onFile = async (f?: File | null) => {
    if (!f) return;
    try {
      // Reports: keep generous resolution for dense small print OCR.
      setImage(await fileToResizedDataUrl(f, 2400, 0.88));
    } catch (e) {
      toast((e as Error).message || '这张图片读不出来，换一张试试');
    }
  };

  const analyze = async () => {
    const body: AnalyzeLabReportRequest & { clientUuid: string } = {
      clientUuid: uuid(),
      reportKind: kind,
      reportDate: todayISO(),
      gestationalAgeDays: gestation.totalDays,
      imageBase64: image ?? undefined,
      rawText: rawText.trim() || undefined,
    };
    setBusy(true);
    setResult(null);
    try {
      const res = await api.post<unknown>('/api/prenatal/reports/analyze', body, 120000);
      const rep = pickReport(res);
      if (rep) {
        setResult(rep);
        setReports((l) => [rep, ...l.filter((x) => x.id !== rep.id)]);
      } else toast('解读完成，已归档到报告列表');
      setImage(null);
      setRawText('');
    } catch (e) {
      if (e instanceof OfflineError) {
        const reachable = await pingHealth(1200);
        if (reachable) toast('AI 解读稍慢，已在后台继续，稍后下拉刷新报告列表看看');
        else {
          await outboxAdd({ clientUuid: body.clientUuid, method: 'POST', path: '/api/prenatal/reports/analyze', body, label: '化验单解读' });
          window.dispatchEvent(new CustomEvent('mb:outbox'));
          toast('🌿 已离线保存这张报告，回家连上 Wi-Fi 后自动解读');
          setImage(null);
          setRawText('');
        }
      } else toast('解读没成功：' + ((e as Error).message || '请稍后再试'));
    } finally {
      setBusy(false);
    }
  };

  const generated = Array.from(new Set(reports.slice(0, 4).flatMap((r) => r.generatedQuestions ?? []))).filter(Boolean);
  const allQs = [...generated, ...ask.custom];
  const remaining = allQs.filter((q) => !ask.done.includes(q));

  return (
    <div className="lab stack">
      {/* Uploader */}
      <div className="lab-upload">
        <div className="hscroll" role="group" aria-label="报告类型">
          {KINDS.map((k) => (
            <button key={k.v} className="chip sage" aria-pressed={kind === k.v} onClick={() => setKind(k.v)}>
              {k.label}
            </button>
          ))}
        </div>
        {image ? (
          <div className="lab-preview">
            <img src={image} alt="待解读的报告" />
            <button className="btn ghost sm" onClick={() => setImage(null)}>
              重拍
            </button>
          </div>
        ) : (
          <div className="grid-2">
            <button className="lab-drop" onClick={() => camRef.current?.click()}>
              <IconCamera />
              <span>拍报告单</span>
            </button>
            <button className="lab-drop" onClick={() => albumRef.current?.click()}>
              <IconImage />
              <span>从相册选</span>
            </button>
          </div>
        )}
        <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
        <input ref={albumRef} type="file" accept="image/*" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
        <textarea
          className="textarea"
          style={{ minHeight: 72 }}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="也可以直接输入几项数值，如：血红蛋白 Hb 112 g/L、TSH 2.1"
        />
        <button className="btn block" disabled={busy || (!image && !rawText.trim())} onClick={analyze}>
          {busy ? (
            <>
              <span className="spinner" /> 正在按孕 {gestation.weeks} 周专属参考区间解读…
            </>
          ) : (
            '温和解读这张报告'
          )}
        </button>
        <p className="tiny faint">按孕早/中/晚期专属参考值判读（如孕期 Hb ≥110 g/L 即正常），仅帮助理解，不替代产检医生的诊断。</p>
      </div>

      {result && <ReportView report={result} onAddQuestion={(q) => saveAsk({ ...ask, custom: Array.from(new Set([...ask.custom, q])) })} />}

      {/* Ask-the-doctor checklist */}
      <div className="card tint-peach lab-ask">
        <div className="row between">
          <div>
            <div className="card-title">《下次当面问医生问题清单》</div>
            <div className="card-sub">进诊室打开照着问，问完轻点勾掉</div>
          </div>
          {remaining.length > 0 && (
            <button
              className="icon-btn"
              aria-label="复制问题清单"
              onClick={async () => {
                const ok = await copyText(remaining.map((q, i) => `${i + 1}. ${q}`).join('\n'));
                toast(ok ? '已复制，可以发给老公或存备忘录' : '复制失败');
              }}
            >
              <IconCopy />
            </button>
          )}
        </div>
        <div className="stack-sm" style={{ marginTop: 10 }}>
          {allQs.length ? (
            allQs.map((q) => (
              <Check
                key={q}
                checked={ask.done.includes(q)}
                onToggle={() =>
                  saveAsk({ ...ask, done: ask.done.includes(q) ? ask.done.filter((x) => x !== q) : [...ask.done, q] })
                }
                title={<span style={{ fontWeight: 500 }}>{q}</span>}
              />
            ))
          ) : (
            <p className="small muted">上传报告后会自动整理 3–5 个值得问的问题；也可以随时自己加。</p>
          )}
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <input
            className="input"
            value={newQ}
            onChange={(e) => setNewQ(e.target.value)}
            placeholder="比如：最近小腿抽筋需要补钙吗？"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newQ.trim()) {
                saveAsk({ ...ask, custom: Array.from(new Set([...ask.custom, newQ.trim()])) });
                setNewQ('');
              }
            }}
          />
          <button
            className="icon-btn"
            aria-label="添加问题"
            disabled={!newQ.trim()}
            onClick={() => {
              saveAsk({ ...ask, custom: Array.from(new Set([...ask.custom, newQ.trim()])) });
              setNewQ('');
            }}
          >
            <IconPlus />
          </button>
        </div>
        {ask.done.length > 0 && (
          <button className="link-btn" onClick={() => saveAsk({ custom: ask.custom.filter((q) => !ask.done.includes(q)), done: [] })}>
            清掉已问过的
          </button>
        )}
      </div>

      {/* History */}
      <div>
        <div className="eyebrow" style={{ margin: '4px 2px 6px' }}>
          报告档案（按孕周归档）
        </div>
        {reports.length ? (
          <div className="list">
            {reports.slice(0, 8).map((r) => {
              const flagged = (r.extractedMetrics ?? []).filter((m) => !['normal', 'physiological_pregnancy_change'].includes(m.flag)).length;
              return (
                <button className="list-row" key={r.id} onClick={() => setDetail(r)}>
                  <span className="card-icon">{r.reportKind === 'ultrasound_b' ? '🫧' : '🧪'}</span>
                  <span className="grow">
                    <span className="strong" style={{ display: 'block' }}>
                      {KIND_LABEL[r.reportKind] ?? '报告'} · 孕 {Math.floor((r.gestationalAgeDays ?? 0) / 7)}+{(r.gestationalAgeDays ?? 0) % 7}
                    </span>
                    <span className="tiny muted">{fmtDate(r.reportDate || r.createdAt)}</span>
                  </span>
                  {flagged ? <span className="tag amber">{flagged} 项留意</span> : <span className="tag sage">安心</span>}
                </button>
              );
            })}
          </div>
        ) : (
          <Empty emoji="📄">孕 6–8 周第一次 B 超后，把单子拍进来，就开始有了宝宝的成长档案。</Empty>
        )}
      </div>

      <Sheet open={!!detail} onClose={() => setDetail(null)} title={detail ? `${KIND_LABEL[detail.reportKind] ?? '报告'} · ${fmtDate(detail.reportDate)}` : ''} icon="📄">
        {detail && <ReportView report={detail} onAddQuestion={(q) => saveAsk({ ...ask, custom: Array.from(new Set([...ask.custom, q])) })} />}
      </Sheet>
    </div>
  );
}

function MetricRow({ m }: { m: ExtractedLabMetric }) {
  const f = FLAG[m.flag] ?? FLAG.normal;
  return (
    <div className="lab-metric">
      <div className="row between top">
        <span className="grow">
          <span className="strong">{m.name}</span>
          <span className="tiny faint"> {m.code}</span>
        </span>
        <span className="lab-val">
          {m.value}
          <small> {m.unit}</small>
        </span>
      </div>
      <div className="row between wrap" style={{ gap: 6 }}>
        <span className="tiny muted">
          孕期参考 {m.pregRefRange}
          {m.nonPregRefRange ? ` · 非孕 ${m.nonPregRefRange}` : ''}
        </span>
        <span className={`tag ${f.cls}`}>{f.text}</span>
      </div>
      {m.clinicalNote && <p className="tiny muted" style={{ marginTop: 4 }}>{m.clinicalNote}</p>}
    </div>
  );
}

function ReportView({ report, onAddQuestion }: { report: LabReport; onAddQuestion: (q: string) => void }) {
  const bio = report.fetalBiometry as Record<string, unknown> | null | undefined;
  const bioRows = bio ? BIOMETRY.filter(([k]) => bio[k] != null && bio[k] !== '') : [];
  return (
    <div className="card lab-result stack">
      <div className="row between">
        <span className="card-title">温和解读</span>
        <span className="tag">孕 {Math.floor((report.gestationalAgeDays ?? 0) / 7)} 周 + {(report.gestationalAgeDays ?? 0) % 7} 天</span>
      </div>
      {report.aiPlainExplanationMd && <Md text={report.aiPlainExplanationMd} />}
      {bioRows.length > 0 && (
        <div className="lab-bio grid-3">
          {bioRows.map(([k, label, unit]) => (
            <div key={k} className="lab-bio-cell">
              <span className="tiny muted">{label}</span>
              <b>
                {String(bio![k])}
                <small> {unit}</small>
              </b>
            </div>
          ))}
          {bio?.yolkSacPresent != null && (
            <div className="lab-bio-cell">
              <span className="tiny muted">卵黄囊</span>
              <b>{bio.yolkSacPresent ? '可见 ✓' : '未见'}</b>
            </div>
          )}
        </div>
      )}
      {(report.extractedMetrics ?? []).length > 0 && (
        <div className="stack-sm">
          {report.extractedMetrics.map((m, i) => (
            <MetricRow key={`${m.code}-${i}`} m={m} />
          ))}
        </div>
      )}
      {(report.generatedQuestions ?? []).length > 0 && (
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            可以问医生
          </div>
          <div className="stack-sm">
            {report.generatedQuestions.map((q) => (
              <button key={q} className="lab-q" onClick={() => onAddQuestion(q)}>
                <span className="grow">{q}</span>
                <span className="tag peach">＋ 加入清单</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="tiny faint">本解读严格按孕周专属参考区间生成，仅帮助理解，不替代临床诊断。有任何不适请以产检医生意见为准。</p>
    </div>
  );
}
