import { useCallback, useEffect, useRef, useState } from 'react';
import type { AnalyzeLabReportRequest, ExtractedLabMetric, LabMetricFlag, LabReport, LabReportKind } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { api, OfflineError, pingHealth, uuid } from '../api/client';
import { kvGet, kvSet, outboxAdd } from '../offline/db';
import { fileToResizedDataUrl } from '../lib/image';
import { todayISO } from '../lib/gestation';
import { Md } from '../lib/md';
import { copyText, fmtDate } from '../lib/ux';
import { fmtGestBadge, fmtGestShort, pick, type Locale } from '../i18n';
import { Check, Empty, Sheet } from '../design-system/components';
import { IconCamera, IconCopy, IconImage, IconPlus } from '../design-system/icons';

const KINDS: Array<{ v: LabReportKind; label: [string, string, string] }> = [
  { v: 'ultrasound_b', label: ['B 超单', 'Ultrasound', '超聲波報告'] },
  { v: 'hcg_progesterone', label: ['HCG / 孕酮', 'HCG / Progesterone', 'HCG / 孕酮'] },
  { v: 'cbc_blood', label: ['血常规', 'Blood Count (CBC)', '血常規'] },
  { v: 'thyroid', label: ['甲功', 'Thyroid Panel', '甲狀腺功能'] },
  { v: 'ogtt', label: ['糖耐 OGTT', 'Glucose OGTT', '飲糖水 OGTT'] },
  { v: 'urine', label: ['尿常规', 'Urinalysis', '尿液常規'] },
  { v: 'hepatic_renal', label: ['肝肾功', 'Liver & Kidney', '肝腎功能'] },
  { v: 'other', label: ['其他', 'Other', '其他'] },
];

const EXTRA_KIND_LABELS: Record<string, [string, string, string]> = {
  coagulation: ['凝血功能', 'Coagulation', '凝血功能'],
  gbs: ['B族链球菌 GBS', 'GBS Swab', '乙型鏈球菌 GBS'],
  nipt_tang: ['无创 / 唐筛', 'NIPT / Screening', '無創 / 唐氏篩查'],
};

const KIND_LABELS: Record<string, [string, string, string]> = {
  ...EXTRA_KIND_LABELS,
  ...Object.fromEntries(KINDS.map((k) => [k.v, k.label])),
};

function kindLabel(locale: Locale, kind?: string | null): string {
  const entry = kind ? KIND_LABELS[kind] : undefined;
  return entry ? pick(locale, ...entry) : pick(locale, '报告', 'Report', '報告');
}

const FLAG: Record<LabMetricFlag, { cls: string; text: [string, string, string] }> = {
  normal: { cls: 'sage', text: ['正常', 'Normal', '正常'] },
  physiological_pregnancy_change: { cls: 'sage', text: ['孕期生理性变化', 'Normal Pregnancy Change', '孕期生理性變化'] },
  borderline_watch: { cls: 'amber', text: ['边缘 · 留意', 'Borderline · Watch', '邊緣 · 留意'] },
  high: { cls: 'amber', text: ['偏高', 'High', '偏高'] },
  low: { cls: 'amber', text: ['偏低', 'Low', '偏低'] },
  critical: { cls: 'coral', text: ['需尽快问医生', 'Ask Doctor Soon', '需盡快問醫生'] },
};

const BIOMETRY: Array<[string, [string, string, string], [string, string, string]]> = [
  ['gestationalSacMm', ['孕囊', 'Gestational Sac', '孕囊'], ['mm', 'mm', 'mm']],
  ['crlMm', ['头臀长 CRL', 'CRL', '頭臀長 CRL'], ['mm', 'mm', 'mm']],
  ['fhrBpm', ['胎心', 'Fetal HR', '胎心'], ['次/分', 'bpm', '次/分']],
  ['ntMm', ['NT', 'NT', 'NT 頸皮'], ['mm', 'mm', 'mm']],
  ['bpdMm', ['双顶径 BPD', 'BPD', '雙頂徑 BPD'], ['mm', 'mm', 'mm']],
  ['hcMm', ['头围 HC', 'Head Circ. HC', '頭圍 HC'], ['mm', 'mm', 'mm']],
  ['acMm', ['腹围 AC', 'Abdom. Circ. AC', '腹圍 AC'], ['mm', 'mm', 'mm']],
  ['flMm', ['股骨长 FL', 'Femur FL', '股骨長 FL'], ['mm', 'mm', 'mm']],
  ['efwG', ['估重 EFW', 'Est. Weight EFW', '估重 EFW'], ['g', 'g', 'g']],
  ['afiMm', ['羊水指数 AFI', 'Amniotic AFI', '羊水指數 AFI'], ['mm', 'mm', 'mm']],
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
  const { gestation, toast, lastEvent, locale } = useApp();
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
      toast((e as Error).message || pick(locale, '这张图片读不出来，换一张试试', 'Could not read this image — please try another photo', '呢張相讀唔到，換過另一張試下'));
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
      } else {
        toast(pick(locale, '解读完成，已归档到报告列表', 'Analysis complete — saved to your reports', '解讀完成，已經歸檔去報告列表'));
      }
      setImage(null);
      setRawText('');
    } catch (e) {
      if (e instanceof OfflineError) {
        const reachable = await pingHealth(1200);
        if (reachable) {
          toast(
            pick(
              locale,
              'AI 解读稍慢，已在后台继续，稍后下拉刷新报告列表看看',
              'AI analysis is taking a moment and continuing in the background — pull to refresh your reports shortly',
              'AI 解讀有少少慢，已經喺後台繼續緊，遲啲拉落去重新整理報告列表睇下',
            ),
          );
        } else {
          await outboxAdd({
            clientUuid: body.clientUuid,
            method: 'POST',
            path: '/api/prenatal/reports/analyze',
            body,
            label: pick(locale, '化验单解读', 'Lab report analysis', '化驗單解讀'),
          });
          window.dispatchEvent(new CustomEvent('mb:outbox'));
          toast(
            pick(
              locale,
              '🌿 已离线保存这张报告，回家连上 Wi-Fi 后自动解读',
              '🌿 Saved offline — will analyze automatically on home Wi-Fi',
              '🌿 已離線儲存呢張報告，返屋企連上 Wi-Fi 後自動解讀',
            ),
          );
          setImage(null);
          setRawText('');
        }
      } else {
        toast(
          pick(locale, '解读没成功：', 'Analysis failed: ', '解讀唔成功：') +
            ((e as Error).message || pick(locale, '请稍后再试', 'please try again later', '請遲啲再試')),
        );
      }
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
        <div className="hscroll" role="group" aria-label={pick(locale, '报告类型', 'Report type', '報告類型')}>
          {KINDS.map((k) => (
            <button key={k.v} className="chip sage" aria-pressed={kind === k.v} onClick={() => setKind(k.v)}>
              {pick(locale, ...k.label)}
            </button>
          ))}
        </div>
        {image ? (
          <div className="lab-preview">
            <img src={image} alt={pick(locale, '待解读的报告', 'Report to analyze', '待解讀嘅報告')} />
            <button className="btn ghost sm" onClick={() => setImage(null)}>
              {pick(locale, '重拍', 'Retake', '重影')}
            </button>
          </div>
        ) : (
          <div className="grid-2">
            <button className="lab-drop" onClick={() => camRef.current?.click()}>
              <IconCamera />
              <span>{pick(locale, '拍报告单', 'Take Photo', '影報告單')}</span>
            </button>
            <button className="lab-drop" onClick={() => albumRef.current?.click()}>
              <IconImage />
              <span>{pick(locale, '从相册选', 'Choose Photo', '喺相簿揀')}</span>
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
          placeholder={pick(
            locale,
            '也可以直接输入几项数值，如：血红蛋白 Hb 112 g/L、TSH 2.1',
            'Or type key values directly, e.g. Hemoglobin Hb 112 g/L, TSH 2.1',
            '亦可以直接輸入幾項數值，例如：血紅蛋白 Hb 112 g/L、TSH 2.1',
          )}
        />
        <button className="btn block" disabled={busy || (!image && !rawText.trim())} onClick={analyze}>
          {busy ? (
            <>
              <span className="spinner" />{' '}
              {pick(
                locale,
                `正在按孕 ${gestation.weeks} 周专属参考区间解读…`,
                `Analyzing with Week ${gestation.weeks} pregnancy ranges…`,
                `正按孕 ${gestation.weeks} 週專屬參考區間解讀緊⋯⋯`,
              )}
            </>
          ) : (
            pick(locale, '温和解读这张报告', 'Interpret This Report Gently', '溫和解讀呢張報告')
          )}
        </button>
        <p className="tiny faint">
          {pick(
            locale,
            '按孕早/中/晚期专属参考值判读（如孕期 Hb ≥110 g/L 即正常），仅帮助理解，不替代产检医生的诊断。',
            "Evaluated against trimester-specific pregnancy ranges (e.g., Hb ≥110 g/L is normal in pregnancy). For understanding only — does not replace your doctor's diagnosis.",
            '按孕早/中/晚期專屬參考值判讀（例如孕期 Hb ≥110 g/L 已經屬正常），只作幫助理解，唔替代產檢醫生診斷。',
          )}
        </p>
      </div>

      {result && <ReportView report={result} onAddQuestion={(q) => saveAsk({ ...ask, custom: Array.from(new Set([...ask.custom, q])) })} />}

      {/* Ask-the-doctor checklist */}
      <div className="card tint-peach lab-ask">
        <div className="row between">
          <div>
            <div className="card-title">{pick(locale, '《下次当面问医生问题清单》', 'Questions for Your Next Visit', '《下次見醫生必問問題清單》')}</div>
            <div className="card-sub">
              {pick(locale, '进诊室打开照着问，问完轻点勾掉', 'Open in the exam room and check off as you ask', '入診症室打開照住問，問完輕點剔走')}
            </div>
          </div>
          {remaining.length > 0 && (
            <button
              className="icon-btn"
              aria-label={pick(locale, '复制问题清单', 'Copy question list', '複製問題清單')}
              onClick={async () => {
                const ok = await copyText(remaining.map((q, i) => `${i + 1}. ${q}`).join('\n'));
                toast(
                  ok
                    ? pick(locale, '已复制，可以发给老公或存备忘录', 'Copied — share with your partner or save in Notes', '已複製，可以傳畀老公或者存落備忘錄')
                    : pick(locale, '复制失败', 'Copy failed', '複製失敗'),
                );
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
            <p className="small muted">
              {pick(
                locale,
                '上传报告后会自动整理 3–5 个值得问的问题；也可以随时自己加。',
                'Uploading a report automatically prepares 3–5 helpful questions; you can also add your own anytime.',
                '上載報告後會自動整理 3–5 條值得問嘅問題；亦可以隨時自己加。',
              )}
            </p>
          )}
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <input
            className="input"
            value={newQ}
            onChange={(e) => setNewQ(e.target.value)}
            placeholder={pick(
              locale,
              '比如：最近小腿抽筋需要补钙吗？',
              'e.g. Should I take extra calcium for leg cramps?',
              '例如：最近小腿抽筋使唔使補鈣？',
            )}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newQ.trim()) {
                saveAsk({ ...ask, custom: Array.from(new Set([...ask.custom, newQ.trim()])) });
                setNewQ('');
              }
            }}
          />
          <button
            className="icon-btn"
            aria-label={pick(locale, '添加问题', 'Add question', '新增問題')}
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
            {pick(locale, '清掉已问过的', 'Clear asked questions', '清走已問過嘅')}
          </button>
        )}
      </div>

      {/* History */}
      <div>
        <div className="eyebrow" style={{ margin: '4px 2px 6px' }}>
          {pick(locale, '报告档案（按孕周归档）', 'Report Archive (by Week)', '報告檔案（按孕週歸檔）')}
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
                      {kindLabel(locale, r.reportKind)} · {fmtGestShort(locale, Math.floor((r.gestationalAgeDays ?? 0) / 7), (r.gestationalAgeDays ?? 0) % 7)}
                    </span>
                    <span className="tiny muted">{fmtDate(r.reportDate || r.createdAt, locale)}</span>
                  </span>
                  {flagged ? (
                    <span className="tag amber">{pick(locale, `${flagged} 项留意`, `${flagged} to watch`, `${flagged} 項留意`)}</span>
                  ) : (
                    <span className="tag sage">{pick(locale, '安心', 'Reassuring', '安心')}</span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <Empty emoji="📄">
            {pick(
              locale,
              '孕 6–8 周第一次 B 超后，把单子拍进来，就开始有了宝宝的成长档案。',
              "After your first ultrasound around Weeks 6–8, snap a photo here to start your baby's growth archive.",
              '孕 6–8 週第一次照超聲波之後，將張報告影入嚟，就開始建立 BB 嘅成長檔案啦。',
            )}
          </Empty>
        )}
      </div>

      <Sheet
        open={!!detail}
        onClose={() => setDetail(null)}
        title={detail ? `${kindLabel(locale, detail.reportKind)} · ${fmtDate(detail.reportDate, locale)}` : ''}
        icon="📄"
      >
        {detail && <ReportView report={detail} onAddQuestion={(q) => saveAsk({ ...ask, custom: Array.from(new Set([...ask.custom, q])) })} />}
      </Sheet>
    </div>
  );
}

function MetricRow({ m }: { m: ExtractedLabMetric }) {
  const { locale } = useApp();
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
          {pick(
            locale,
            `孕期参考 ${m.pregRefRange}${m.nonPregRefRange ? ` · 非孕 ${m.nonPregRefRange}` : ''}`,
            `Pregnancy ref ${m.pregRefRange}${m.nonPregRefRange ? ` · Non-preg ${m.nonPregRefRange}` : ''}`,
            `孕期參考 ${m.pregRefRange}${m.nonPregRefRange ? ` · 非孕 ${m.nonPregRefRange}` : ''}`,
          )}
        </span>
        <span className={`tag ${f.cls}`}>{pick(locale, ...f.text)}</span>
      </div>
      {m.clinicalNote && <p className="tiny muted" style={{ marginTop: 4 }}>{m.clinicalNote}</p>}
    </div>
  );
}

function ReportView({ report, onAddQuestion }: { report: LabReport; onAddQuestion: (q: string) => void }) {
  const { locale } = useApp();
  const bio = report.fetalBiometry as Record<string, unknown> | null | undefined;
  const bioRows = bio ? BIOMETRY.filter(([k]) => bio[k] != null && bio[k] !== '') : [];
  return (
    <div className="card lab-result stack">
      <div className="row between">
        <span className="card-title">{pick(locale, '温和解读', 'Gentle Interpretation', '溫和解讀')}</span>
        <span className="tag">{fmtGestBadge(locale, Math.floor((report.gestationalAgeDays ?? 0) / 7), (report.gestationalAgeDays ?? 0) % 7)}</span>
      </div>
      {report.aiPlainExplanationMd && <Md text={report.aiPlainExplanationMd} />}
      {bioRows.length > 0 && (
        <div className="lab-bio grid-3">
          {bioRows.map(([k, label, unit]) => (
            <div key={k} className="lab-bio-cell">
              <span className="tiny muted">{pick(locale, ...label)}</span>
              <b>
                {String(bio![k])}
                <small> {pick(locale, ...unit)}</small>
              </b>
            </div>
          ))}
          {bio?.yolkSacPresent != null && (
            <div className="lab-bio-cell">
              <span className="tiny muted">{pick(locale, '卵黄囊', 'Yolk Sac', '卵黃囊')}</span>
              <b>{bio.yolkSacPresent ? pick(locale, '可见 ✓', 'Visible ✓', '可見 ✓') : pick(locale, '未见', 'Not seen', '未見')}</b>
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
            {pick(locale, '可以问医生', 'Questions to Ask Your Doctor', '可以問醫生')}
          </div>
          <div className="stack-sm">
            {report.generatedQuestions.map((q) => (
              <button key={q} className="lab-q" onClick={() => onAddQuestion(q)}>
                <span className="grow">{q}</span>
                <span className="tag peach">{pick(locale, '＋ 加入清单', '+ Add to List', '＋ 加入清單')}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="tiny faint">
        {pick(
          locale,
          '本解读严格按孕周专属参考区间生成，仅帮助理解，不替代临床诊断。有任何不适请以产检医生意见为准。',
          "Generated strictly using gestational-age-specific reference ranges for educational understanding only — not a substitute for clinical diagnosis. Always follow your obstetrician's advice.",
          '本解讀嚴格按孕週專屬參考區間生成，只作幫助理解，唔替代臨床診斷。有任何唔舒服請以產檢醫生意見為準。',
        )}
      </p>
    </div>
  );
}
