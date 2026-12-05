import { useEffect, useRef, useState } from 'react';
import type {
  CompanionChatResponse,
  EvidenceArticle,
  InboxIngestResponse,
  IngredientScan,
  LabReport,
  MealLog,
  RedFlagAlert,
} from '@mombench/shared-contract';
import { api, sendOrQueue, uuid } from '../api/client';
import { useApp } from '../state/store';
import { checkRedFlagsLocal, SYMPTOM_CHIPS } from '../lib/redflags';
import { fileToResizedDataUrl } from '../lib/image';
import { Md } from '../lib/md';
import { Sheet } from '../design-system/components';
import { IconCamera, IconImage, IconLink, IconMic, IconSend, IconClose } from '../design-system/icons';
import { UrgentCard } from '../widgets/UrgentCard';
import { ScanResult, ScannerSheet } from '../widgets/Scanner';
import { CompanionChatSheet } from '../widgets/CompanionChat';
import { DIMS } from '../widgets/NourishRing';

const ROUTE_TEXT: Record<string, [string, string]> = {
  diet_scan: ['🍽️', '已送去「能不能吃」扫雷'],
  meal_log: ['🌸', '已记入今日餐食，花瓣点亮'],
  lab_report: ['🩺', '已归档到产检报告'],
  vital_symptom: ['📝', '已记入身体感受日志'],
  knowledge_article: ['📚', '已收进防死链知识库'],
  milestone_schedule: ['🗓️', '已加入产检日程'],
  companion_reply: ['🤍', '温柔助产士回复你'],
};

const LAB_KIND_LABEL: Record<string, string> = {
  ultrasound_b: 'B 超单',
  hcg_progesterone: 'HCG / 孕酮',
  cbc_blood: '血常规',
  thyroid: '甲功',
  ogtt: '糖耐 OGTT',
  urine: '尿常规',
  hepatic_renal: '肝肾功',
  coagulation: '凝血功能',
  gbs: 'GBS 筛查',
  nipt_tang: '唐筛 / 无创',
  other: '产检报告',
};

const MEAL_SLOT_LABEL: Record<string, string> = {
  breakfast: '早餐',
  morning_snack: '上午加餐',
  lunch: '午餐',
  afternoon_snack: '下午加餐',
  dinner: '晚餐',
  late_snack: '夜宵',
};

type SR = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

function getSR(): (new () => SR) | null {
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function pickScan(rec: unknown): { scan: IngredientScan | null; modelUsed?: string } {
  if (!rec || typeof rec !== 'object') return { scan: null };
  const obj = rec as Record<string, unknown>;
  if ('overallLevel' in obj) {
    return {
      scan: obj as unknown as IngredientScan,
      modelUsed: typeof obj.modelUsed === 'string' ? obj.modelUsed : undefined,
    };
  }
  if (obj.scan && typeof obj.scan === 'object' && 'overallLevel' in (obj.scan as object)) {
    return {
      scan: obj.scan as IngredientScan,
      modelUsed: typeof obj.modelUsed === 'string' ? obj.modelUsed : undefined,
    };
  }
  return { scan: null };
}

function pickLabReport(rec: unknown): LabReport | null {
  if (!rec || typeof rec !== 'object') return null;
  const obj = rec as Record<string, unknown>;
  if ('reportKind' in obj) return obj as unknown as LabReport;
  if (obj.report && typeof obj.report === 'object') return obj.report as LabReport;
  return null;
}

function pickMealLog(rec: unknown): MealLog | null {
  if (!rec || typeof rec !== 'object') return null;
  const obj = rec as Record<string, unknown>;
  if ('mealSlot' in obj) return obj as unknown as MealLog;
  if (obj.meal && typeof obj.meal === 'object') return obj.meal as MealLog;
  return null;
}

export function CaptureSheet() {
  const { captureOpen, closeCapture, gestation, toast, showUrgent, online, setTab, refresh } = useApp();
  const open = !!captureOpen;
  const [text, setText] = useState(() => {
    try {
      return sessionStorage.getItem('mb.capture.draft') ?? '';
    } catch {
      return '';
    }
  });
  const [img, setImg] = useState<string | null>(null);
  const [submittedImg, setSubmittedImg] = useState<string | null>(null);
  const [url, setUrl] = useState('');
  const [alert, setAlert] = useState<RedFlagAlert | null>(null);
  const [busy, setBusy] = useState(false);
  const [visionStage, setVisionStage] = useState(false);
  const [result, setResult] = useState<InboxIngestResponse | null>(null);
  const [listening, setListening] = useState(false);
  const [scanImg, setScanImg] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const camRef = useRef<HTMLInputElement>(null);
  const albumRef = useRef<HTMLInputElement>(null);
  const srRef = useRef<SR | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      if (text) sessionStorage.setItem('mb.capture.draft', text);
      else sessionStorage.removeItem('mb.capture.draft');
    } catch {
      /* The open sheet still holds the draft. */
    }
  }, [text]);

  useEffect(() => {
    if (open) {
      if (captureOpen?.text) setText(captureOpen.text);
      setResult(null);
      setSubmittedImg(null);
      setAlert(null);
      setVisionStage(false);
      if (captureOpen?.mode === 'photo') window.setTimeout(() => camRef.current?.click(), 250);
    } else {
      srRef.current?.stop();
    }
  }, [open, captureOpen]);

  useEffect(() => {
    if (!busy || !img) {
      setVisionStage(false);
      return;
    }
    setVisionStage(false);
    const t = window.setTimeout(() => setVisionStage(true), 3500);
    return () => window.clearTimeout(t);
  }, [busy, img]);

  // < 1ms local red-flag check on every keystroke
  useEffect(() => {
    if (!open) return;
    const a = checkRedFlagsLocal(text, gestation.weeks);
    setAlert(a);
  }, [open, text, gestation.weeks]);

  // server confirmation (debounced) — catches anything the local rules miss
  useEffect(() => {
    if (!open || !online || text.trim().length < 4) return;
    let active = true;
    const t = window.setTimeout(async () => {
      try {
        const r = await api.post<RedFlagAlert>('/api/guardrails/check', { text, gestationWeek: gestation.weeks }, 3000);
        if (active && r?.triggered) setAlert((cur) => cur ?? r);
      } catch {
        /* local guard already ran */
      }
    }, 600);
    return () => {
      active = false;
      window.clearTimeout(t);
    };
  }, [text, online, open, gestation.weeks]);

  const pick = async (f?: File | null) => {
    if (!f) return;
    try {
      setImg(await fileToResizedDataUrl(f, 1600));
    } catch {
      toast('这张图片读不出来，换一张试试');
    }
  };

  const voice = () => {
    const Ctor = getSR();
    if (!Ctor) {
      taRef.current?.focus();
      toast('点键盘上的 🎙️ 就能语音输入哦');
      return;
    }
    if (listening) {
      srRef.current?.stop();
      return;
    }
    try {
      const sr = new Ctor();
      sr.lang = 'zh-CN';
      sr.interimResults = true;
      sr.continuous = false;
      const base = text;
      sr.onresult = (e) => {
        let s = '';
        for (let i = 0; i < e.results.length; i++) s += e.results[i]![0]!.transcript;
        setText((base ? base + ' ' : '') + s);
      };
      sr.onend = () => setListening(false);
      sr.onerror = () => setListening(false);
      srRef.current = sr;
      sr.start();
      setListening(true);
    } catch {
      toast('语音暂不可用，可以用键盘的听写功能');
    }
  };

  const paste = async () => {
    try {
      const t = await navigator.clipboard.readText();
      if (/^https?:\/\//i.test(t.trim())) setUrl(t.trim());
      else if (t) setText((x) => (x ? x + '\n' : '') + t);
    } catch {
      const t = window.prompt('粘贴链接或文字');
      if (t) /^https?:\/\//i.test(t.trim()) ? setUrl(t.trim()) : setText((x) => (x ? x + '\n' : '') + t);
    }
  };

  const submit = async () => {
    if (!text.trim() && !img && !url) return;
    const photoSnap = img;
    setBusy(true);
    try {
      const r = await sendOrQueue<InboxIngestResponse>(
        'POST',
        '/api/inbox/ingest',
        { clientUuid: uuid(), text: text.trim() || undefined, imageBase64: img ?? undefined, url: url || undefined },
        '随手记',
        75000,
      );
      if (r.queued || r.data) {
        setText('');
        setImg(null);
        setUrl('');
      }
      if (r.queued) {
        toast('🌿 已存进手机，回家连上 Wi-Fi 自动整理');
        closeCapture();
      } else if (r.data) {
        setSubmittedImg(photoSnap);
        setResult(r.data);
        if (r.data.redFlagAlert?.triggered) showUrgent(r.data.redFlagAlert);
        void refresh();
      }
    } catch {
      toast('暂时没记上，再试一次');
    } finally {
      setBusy(false);
    }
  };

  const route = result ? ROUTE_TEXT[result.routedTo] ?? ['✨', '已整理好'] : null;
  const { scan: scanObj, modelUsed: scanModelUsed } =
    result?.routedTo === 'diet_scan' ? pickScan(result.record) : { scan: null, modelUsed: undefined };
  const labObj = result?.routedTo === 'lab_report' ? pickLabReport(result.record) : null;
  const mealObj = result?.routedTo === 'meal_log' ? pickMealLog(result.record) : null;
  const chatObj = result?.routedTo === 'companion_reply' ? (result.record as CompanionChatResponse | null) : null;
  const articleObj = result?.routedTo === 'knowledge_article' ? (result.record as EvidenceArticle | null) : null;

  return (
    <>
      <Sheet open={open} onClose={busy ? () => {} : closeCapture} title="随手拍 · 随手记" icon="✨" labelledBy="cap-title">
        <div className="stack">
          {alert && <UrgentCard alert={alert} onDone={() => setAlert(null)} />}

          {result && route ? (
            <div className="stack" data-testid={`capture-result-${result.routedTo}`}>
              <div className="card tint-sage">
                <div className="row">
                  <span style={{ fontSize: 26 }}>{route[0]}</span>
                  <div className="grow">
                    <b>{route[1]}</b>
                    <div className="small muted" style={{ marginTop: 2 }}>
                      {result.summary}
                    </div>
                  </div>
                </div>
              </div>

              {/* Routed to Diet Scan (package_label / restaurant_menu / dish_photo) */}
              {scanObj && <ScanResult scan={scanObj} modelUsed={scanModelUsed} />}

              {/* Routed to Prenatal Lab / B-Ultrasound Report */}
              {labObj && (
                <div className="card sunk stack-sm" style={{ padding: 14 }}>
                  <div className="row between wrap" style={{ gap: 8 }}>
                    <span className="strong">
                      {LAB_KIND_LABEL[labObj.reportKind] ?? '产检报告'} · 孕 {Math.floor((labObj.gestationalAgeDays ?? 0) / 7)}+
                      {(labObj.gestationalAgeDays ?? 0) % 7}
                    </span>
                    <span className="tag sage">已自动建档</span>
                  </div>
                  {submittedImg && (
                    <div className="cap-result-preview">
                      <img src={submittedImg} alt="已归档报告缩略图" />
                    </div>
                  )}
                  {(labObj.extractedMetrics ?? []).length > 0 && (
                    <div className="row wrap" style={{ gap: 6 }}>
                      {labObj.extractedMetrics.slice(0, 6).map((m, i) => (
                        <span
                          key={`${m.code}-${i}`}
                          className={`tag ${
                            ['normal', 'physiological_pregnancy_change'].includes(m.flag)
                              ? 'sage'
                              : m.flag === 'critical'
                                ? 'coral'
                                : 'amber'
                          }`}
                        >
                          {m.name} {m.value}
                          {m.unit ? ` ${m.unit}` : ''}
                        </span>
                      ))}
                    </div>
                  )}
                  {labObj.aiPlainExplanationMd && <Md text={labObj.aiPlainExplanationMd} />}
                  {(labObj.generatedQuestions ?? []).length > 0 && (
                    <div className="tip-line">
                      <b>💡 下次可问医生：</b>
                      {labObj.generatedQuestions[0]}
                    </div>
                  )}
                  <button
                    type="button"
                    className="btn soft block"
                    onClick={() => {
                      closeCapture();
                      setTab('health');
                      window.setTimeout(() => document.getElementById('h-lab')?.scrollIntoView({ behavior: 'smooth' }), 80);
                    }}
                  >
                    查看完整产检报告档案 →
                  </button>
                </div>
              )}

              {/* Routed to Meal Log */}
              {mealObj && (
                <div className="card sunk stack-sm" style={{ padding: 14 }}>
                  <div className="row between wrap" style={{ gap: 8 }}>
                    <span className="strong">🍽️ {MEAL_SLOT_LABEL[mealObj.mealSlot] ?? '今日餐食'}</span>
                    <span className="tag peach">花瓣已点亮</span>
                  </div>
                  {submittedImg && (
                    <div className="cap-result-preview">
                      <img src={submittedImg} alt="餐食照片预览" />
                    </div>
                  )}
                  {(mealObj.parsedFoods ?? []).length > 0 && (
                    <div className="row wrap" style={{ gap: 6 }}>
                      {mealObj.parsedFoods.map((f, idx) => (
                        <span
                          key={`${f.name}-${idx}`}
                          className={`tag ${
                            f.safetyLevel === 'red' ? 'coral' : f.safetyLevel === 'yellow' ? 'amber' : 'sage'
                          }`}
                        >
                          {f.safetyLevel === 'red' ? '🔴' : f.safetyLevel === 'yellow' ? '🟡' : '🟢'} {f.name}
                          {f.portionNote ? ` · ${f.portionNote}` : ''}
                        </span>
                      ))}
                    </div>
                  )}
                  {mealObj.gentleTip && <div className="tip-line">🌸 {mealObj.gentleTip}</div>}
                  {mealObj.giAssessment && <div className="tiny muted">控糖参考：{mealObj.giAssessment}</div>}
                  <div className="row wrap" style={{ gap: 6 }}>
                    {DIMS.filter((d) => Number(mealObj[d.key] ?? 0) > 0.05).map((d) => (
                      <span key={d.key} className="tag">
                        ✨ {d.label}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn soft block"
                    onClick={() => {
                      closeCapture();
                      setTab('diet');
                    }}
                  >
                    去「能不能吃」看六维滋养环 →
                  </button>
                </div>
              )}

              {/* Routed to Companion Reply */}
              {chatObj?.reply && (
                <div className="card sunk stack-sm" style={{ padding: 14 }}>
                  <Md text={chatObj.reply} />
                  <button
                    type="button"
                    className="btn soft-peach block"
                    onClick={() => {
                      closeCapture();
                      setChatOpen(true);
                    }}
                  >
                    🤍 继续和温柔助产士实时聊 →
                  </button>
                </div>
              )}

              {/* Routed to Evidence Knowledge Base */}
              {articleObj?.factCheckSummaryMd && (
                <div className="card sunk stack-sm" style={{ padding: 14 }}>
                  <div className="strong">{articleObj.title}</div>
                  <Md text={articleObj.factCheckSummaryMd} />
                  <button
                    type="button"
                    className="btn soft block"
                    onClick={() => {
                      closeCapture();
                      setTab('toolbox');
                    }}
                  >
                    去「百宝箱」防死链知识库查看 →
                  </button>
                </div>
              )}

              <div className="grid-2">
                <button
                  className="btn ghost"
                  onClick={() => {
                    setResult(null);
                    setSubmittedImg(null);
                    setText('');
                    setImg(null);
                    setUrl('');
                  }}
                >
                  再记一条
                </button>
                <button className="btn" onClick={closeCapture}>
                  好的
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="small muted">不用选分类，直接拍一张（配料表 / 菜品 / 化验单）、说一句、贴个链接都行，我来自动识别归档。</p>
              <div className="cap-input">
                <textarea
                  ref={taRef}
                  className="textarea"
                  placeholder="例如：早饭喝了无糖豆浆配肉包 / 这两天小腿有点抽筋 / 也可以不打字直接拍张照片交给我"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  readOnly={busy}
                  rows={4}
                />
                {listening && (
                  <span className="listening">
                    <i />
                    正在听…
                  </span>
                )}
              </div>

              {(img || url) && (
                <div className="row wrap" style={{ gap: 10 }}>
                  {img && (
                    <div className="thumb">
                      <img src={img} alt="已选照片" />
                      <button aria-label="移除照片" onClick={() => setImg(null)}>
                        <IconClose />
                      </button>
                    </div>
                  )}
                  {url && (
                    <span className="tag sage" style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', minHeight: 36 }}>
                      🔗 {url}
                      <button aria-label="移除链接" onClick={() => setUrl('')} style={{ marginLeft: 6 }}>
                        ✕
                      </button>
                    </span>
                  )}
                  {img && (
                    <button className="btn soft-peach sm" onClick={() => setScanImg(img)}>
                      指定模式扫雷 →
                    </button>
                  )}
                </div>
              )}

              <div className="cap-tools">
                <button onClick={() => camRef.current?.click()}>
                  <IconCamera />
                  拍照
                </button>
                <button onClick={() => albumRef.current?.click()}>
                  <IconImage />
                  相册
                </button>
                <button onClick={voice} aria-pressed={listening}>
                  <IconMic />
                  {listening ? '停止' : '说一句'}
                </button>
                <button onClick={paste}>
                  <IconLink />
                  贴链接
                </button>
              </div>
              <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => void pick(e.target.files?.[0])} />
              <input ref={albumRef} type="file" accept="image/*" hidden onChange={(e) => void pick(e.target.files?.[0])} />

              <div>
                <div className="tiny faint" style={{ marginBottom: 6 }}>
                  点一下记录此刻感受
                </div>
                <div className="row wrap" style={{ gap: 8 }}>
                  {SYMPTOM_CHIPS.map((c) => (
                    <button key={c.label} className={`chip ${c.danger ? 'danger-chip' : ''}`} onClick={() => setText(c.text)}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {busy && img && (
                <div className={`scan-stage-banner ${visionStage ? 'vision' : 'ocr'}`} role="status" aria-live="polite">
                  {visionStage
                    ? '🔍 未见清晰印刷文字，正在调用多模态视觉深扫照片…'
                    : '⚡ 正在本地极速识字分拣照片…'}
                </div>
              )}

              <button className="btn lg block" onClick={submit} disabled={busy || (!text.trim() && !img && !url)}>
                {busy ? <span className="spinner" /> : <IconSend style={{ width: 20, height: 20 }} />}
                {busy ? (img && visionStage ? '视觉深扫整理中…' : '正在整理…') : '交给我'}
              </button>
              {!online && <p className="tiny faint center">🌿 离家中也能记，回家自动同步并补跑 AI 整理</p>}
            </>
          )}
        </div>
      </Sheet>
      <ScannerSheet open={!!scanImg} onClose={() => setScanImg(null)} initialImage={scanImg} />
      <CompanionChatSheet open={chatOpen} onClose={() => setChatOpen(false)} />
    </>
  );
}
