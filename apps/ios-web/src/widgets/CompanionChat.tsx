import { useCallback, useEffect, useRef, useState } from 'react';
import type { CompanionChatMessage, RedFlagAlert } from '@mombench/shared-contract';
import {
  api,
  OfflineError,
  streamCompanionChat,
  uuid,
  type CompanionRouteMode,
} from '../api/client';
import { useApp } from '../state/store';
import { fmtGestBadge, fmtMomName, pick, type Locale } from '../i18n';
import { kvGet, kvSet } from '../offline/db';
import { Md } from '../lib/md';
import { checkRedFlagsLocal } from '../lib/redflags';
import { CardHead, Sheet } from '../design-system/components';
import { IconSend } from '../design-system/icons';

interface UiChatMessage extends CompanionChatMessage {
  routeMode?: CompanionRouteMode;
  modelUsed?: string;
  latencyMs?: number;
  streaming?: boolean;
}

const HISTORY_CACHE_KEY = 'companion.history.default';

function quickPrompts(locale: Locale, early: boolean): string[] {
  if (locale === 'en') {
    return early
      ? [
          'My mouth tastes slightly bitter and I have no appetite—need a hug',
          'Is sweet fermented rice wine soup safe during pregnancy?',
          'Is feeling sleepy and low-energy normal in early pregnancy?',
        ]
      : [
          'Turning over at night feels tiring—how should I place pillows?',
          'Is sweet fermented rice wine soup safe during pregnancy?',
          'My appetite goes up and down lately—let’s chat and unwind',
        ];
  }
  if (locale === 'zh-HK') {
    return early
      ? [
          '個口有啲苦唔想食嘢，好想俾人攬下',
          '酒釀小丸子孕期食唔食得？',
          '孕早期成日眼瞓冇力係咪正常？',
        ]
      : [
          '夜晚轉身有啲攰，點攝枕頭會舒服啲？',
          '酒釀小丸子孕期食唔食得？',
          '最近胃口時好時壞，同你傾下偈放鬆下',
        ];
  }
  return early
    ? [
        '嘴里有点发苦不想吃饭，好想抱抱',
        '甜酒酿小圆子能吃吗？',
        '孕早期总觉得困、没力气正常吗？',
      ]
    : [
        '晚上睡觉翻身有点累，怎么垫枕头舒服？',
        '甜酒酿小圆子能吃吗？',
        '最近胃口忽好忽坏，聊聊放松一下',
      ];
}

function asMessages(raw: unknown): CompanionChatMessage[] {
  if (Array.isArray(raw)) return raw as CompanionChatMessage[];
  const obj = raw as Record<string, unknown> | null;
  const list = obj?.messages ?? obj?.items;
  return Array.isArray(list) ? (list as CompanionChatMessage[]) : [];
}

export function CompanionChat({
  inSheet = false,
  onExpand,
  initialPrompt,
}: {
  inSheet?: boolean;
  onExpand?: () => void;
  initialPrompt?: string;
}) {
  const { gestation, profile, online, showUrgent, toast, locale } = useApp();
  const [messages, setMessages] = useState<UiChatMessage[]>([]);
  const [input, setInput] = useState(initialPrompt ?? '');
  const [sending, setSending] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const stickBottomRef = useRef(true);
  const rafRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (initialPrompt) setInput(initialPrompt);
  }, [initialPrompt]);

  const scrollToBottom = useCallback((force = false) => {
    if (!force && !stickBottomRef.current) return;
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const el = logRef.current;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    });
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      abortRef.current?.abort();
    };
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const cached = await kvGet<UiChatMessage[]>(HISTORY_CACHE_KEY);
      if (cached && cached.length > 0) {
        setMessages((cur) => (cur.length === 0 ? cached : cur));
      }
      const res = await api.get<unknown>('/api/companion/history?topicId=default', 6000);
      const list = asMessages(res);
      if (list.length > 0) {
        setMessages((cur) => {
          // Do not overwrite an active in-flight stream
          if (cur.some((m) => m.streaming)) return cur;
          return list;
        });
        void kvSet(HISTORY_CACHE_KEY, list.slice(-30));
        requestAnimationFrame(() => {
          const el = logRef.current;
          if (el) el.scrollTop = el.scrollHeight;
        });
      }
    } catch {
      /* offline: cached messages already hydrated */
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const onLogScroll = () => {
    const el = logRef.current;
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickBottomRef.current = dist < 72;
  };

  const send = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;

    const now = new Date().toISOString();
    const userMsg: UiChatMessage = {
      id: `u-${uuid()}`,
      role: 'user',
      content: text,
      createdAt: now,
    };
    const asstId = `a-${uuid()}`;
    const placeholderMsg: UiChatMessage = {
      id: asstId,
      role: 'assistant',
      content: '',
      createdAt: now,
      streaming: true,
    };

    const historySnapshot = messages
      .filter((m) => !m.streaming && m.content.trim())
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setInput('');
    setSending(true);
    stickBottomRef.current = true;
    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    scrollToBottom(true);

    // Local <1ms guardrail check as safety net before network roundtrip
    let urgentShown = false;
    const localAlert = checkRedFlagsLocal(text, gestation.weeks);
    if (localAlert?.triggered) {
      urgentShown = true;
      showUrgent(localAlert);
    }

    const triggerUrgentOnce = (alert?: RedFlagAlert) => {
      if (alert?.triggered && !urgentShown) {
        urgentShown = true;
        showUrgent(alert);
      }
    };

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      const done = await streamCompanionChat(
        {
          topicId: 'default',
          message: text,
          history: historySnapshot,
          locale,
        },
        {
          onMeta: (meta) => {
            triggerUrgentOnce(meta.redFlagAlert);
            setMessages((prev) =>
              prev.map((m) =>
                m.id === asstId
                  ? {
                      ...m,
                      routeMode: meta.routeMode,
                      modelUsed: meta.targetModel ?? m.modelUsed,
                      redFlagAlert: meta.redFlagAlert ?? m.redFlagAlert,
                    }
                  : m,
              ),
            );
            scrollToBottom();
          },
          onDelta: (_delta, fullText) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === asstId
                  ? {
                      ...m,
                      content: fullText,
                    }
                  : m,
              ),
            );
            scrollToBottom();
          },
          onDone: (finalRes) => {
            triggerUrgentOnce(finalRes.redFlagAlert);
            setMessages((prev) => {
              const next = prev.map((m) =>
                m.id === asstId
                  ? {
                      ...m,
                      content: finalRes.reply || m.content,
                      routeMode: finalRes.routeMode ?? m.routeMode ?? 'fast_companion',
                      modelUsed: finalRes.modelUsed ?? m.modelUsed,
                      latencyMs: finalRes.latencyMs,
                      redFlagAlert: finalRes.redFlagAlert ?? m.redFlagAlert,
                      streaming: false,
                    }
                  : m,
              );
              void kvSet(HISTORY_CACHE_KEY, next.slice(-30));
              return next;
            });
            scrollToBottom();
          },
        },
        ctrl.signal,
      );
      triggerUrgentOnce(done.redFlagAlert);
    } catch (err) {
      if (ctrl.signal.aborted) return;
      const isOff = err instanceof OfflineError || !online;
      const fallbackText = isOff
        ? pick(
            locale,
            `🌿 当前暂未连上家庭服务器（离线守护中）。先深呼吸放轻松，孕 ${gestation.weeks} 周有任何吃不准的食物可以先在「能不能吃」离线秒查；若身体明显不适请优先联系医院。`,
            `🌿 Currently offline from your home server. Take a calm breath—you can still check 364 foods & 238 meds offline under Safety. Contact your OB promptly for any concerning symptom.`,
            `🌿 而家暫時未連到家庭伺服器（離線守護中）。先深呼吸放鬆，孕 ${gestation.weeks} 週有唔肯定嘅食物可以去「食唔食得」離線秒查；如果明顯唔舒服請優先聯絡醫院。`,
          )
        : pick(
            locale,
            '刚刚信号稍微打了个盹，没能完整传回回复，再点发送试一次好吗？🤍',
            'The connection hiccupped slightly—could you tap Send once more? 🤍',
            '頭先訊號輕輕打咗個瞌睡，未完整收到回覆，再點一次發送試下好唔好？🤍',
          );
      if (!isOff) toast(pick(locale, '连接稍慢，请重试一次', 'Connection slow—please retry', '連線稍慢，請再試一次'));
      setMessages((prev) =>
        prev.map((m) =>
          m.id === asstId
            ? {
                ...m,
                content: m.content || fallbackText,
                streaming: false,
              }
            : m,
        ),
      );
    } finally {
      setSending(false);
    }
  };

  const prompts = quickPrompts(locale, gestation.weeks <= 13);

  return (
    <section
      className={`card chat-card ${inSheet ? 'in-sheet' : ''}`}
      data-testid="companion-chat"
      aria-label={pick(locale, '温柔助产士陪伴对话', 'Gentle Midwife Companion Chat', '溫柔助產士陪伴對話')}
    >
      {!inSheet && (
        <CardHead
          icon="🤍"
          title={pick(locale, '温柔助产士 · 随时聊聊', 'Gentle Midwife · Chat Anytime', '溫柔助產士 · 隨時傾偈')}
          sub={pick(
            locale,
            '日常倾诉极速秒回 · 涉医细节自动切换严谨核实',
            'Instant warm chat · Auto-escalates medical questions for clinical rigor',
            '日常傾訴極速秒回 · 涉醫細節自動切換嚴謹核實',
          )}
          right={
            onExpand ? (
              <button className="btn ghost sm" type="button" onClick={onExpand}>
                {pick(locale, '展开', 'Expand', '展開')}
              </button>
            ) : undefined
          }
        />
      )}

      <div
        ref={logRef}
        className={`chat-log ${inSheet ? 'sheet-log' : ''}`}
        onScroll={onLogScroll}
        role="log"
        aria-live="polite"
      >
        {messages.length === 0 ? (
          <div className="chat-welcome">
            <p className="small">
              {locale === 'en' ? (
                <>
                  Hi {fmtMomName(locale, profile.momNickname)} 🌸 I have your{' '}
                  <b>{fmtGestBadge(locale, gestation.weeks, gestation.days)}</b> timeline and medical notes right in mind.
                  How are your appetite and mood today?
                </>
              ) : locale === 'zh-HK' ? (
                <>
                  嗨，{fmtMomName(locale, profile.momNickname)} 🌸 我記住你而家係
                  <b>{fmtGestBadge(locale, gestation.weeks, gestation.days)}</b>
                  ，你嘅醫囑同忌口我都記喺心入面。今日胃口同心情點呀？
                </>
              ) : (
                <>
                  嗨，{profile.momNickname || '准妈妈'} 🌸 我记得你现在是
                  <b>
                    孕 {gestation.weeks} 周 + {gestation.days} 天
                  </b>
                  ，你的医嘱和忌口我也都记在心里。今天胃口和心情怎么样？
                </>
              )}
            </p>
          </div>
        ) : (
          messages.map((m) => (
            <div key={m.id} className={`chat-row ${m.role}`}>
              <div
                className={`chat-bubble ${m.role} ${m.streaming ? 'is-streaming' : ''} ${
                  m.routeMode === 'medical_escalated' ? 'is-medical' : ''
                }`}
              >
                {m.role === 'assistant' && (m.routeMode || m.streaming) && (
                  <div
                    className={`chat-route-pill ${
                      m.routeMode === 'medical_escalated' ? 'medical' : 'fast'
                    }`}
                  >
                    {m.routeMode === 'medical_escalated'
                      ? m.streaming
                        ? pick(
                            locale,
                            '🩺 涉及孕期医学细节 · 已自动切换临床核实中…',
                            '🩺 Clinical detail detected · Verifying carefully…',
                            '🩺 涉及孕期醫學細節 · 自動切換臨床核實緊…',
                          )
                        : pick(
                            locale,
                            '🩺 涉及孕期医学细节 · 已通过临床严谨核实',
                            '🩺 Clinical detail · Verified with clinical rigor',
                            '🩺 涉及孕期醫學細節 · 已透過臨床嚴謹核實',
                          )
                      : m.routeMode === 'fast_companion'
                        ? pick(locale, '⚡ 极速陪伴', '⚡ Warm Companion', '⚡ 極速陪伴')
                        : pick(locale, '🤍 助产士正在倾听…', '🤍 Midwife is listening…', '🤍 助產士正細心聆聽…')}
                  </div>
                )}
                <div className="chat-content">
                  {m.role === 'user' ? (
                    <p className="chat-user-text">{m.content}</p>
                  ) : m.content ? (
                    <>
                      <Md text={m.content} className="chat-md" />
                      {m.streaming && <span className="chat-caret" aria-hidden="true" />}
                    </>
                  ) : (
                    <div className="chat-thinking" aria-label={pick(locale, '正在回复', 'Replying', '回覆緊')}>
                      <span className="ai-energy-orb" aria-hidden="true" />
                      <span className="small muted">
                        {m.routeMode === 'medical_escalated'
                          ? pick(locale, '正在结合你的孕周与医嘱严谨核查…', 'Checking your week & medical notes…', '正結合你嘅孕週同醫囑嚴謹核查…')
                          : pick(locale, '正在组织温柔回复…', 'Crafting a warm reply…', '正組織溫柔回覆…')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="chat-prompts" role="group" aria-label={pick(locale, '快捷话题', 'Quick prompts', '快捷話題')}>
        {prompts.map((p) => (
          <button
            key={p}
            type="button"
            className="chat-prompt-chip"
            disabled={sending}
            onClick={() => void send(p)}
          >
            {p}
          </button>
        ))}
      </div>

      <form
        className="chat-composer"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <input
          className="input chat-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={pick(
            locale,
            '想撒娇、问饮食、问不适都可以直接说…',
            'Ask about foods, symptoms, or just vent gently…',
            '想撒嬌、問飲食、問唔舒服都可以直接講…',
          )}
          aria-label={pick(locale, '给温柔助产士发消息', 'Message your midwife companion', '向溫柔助產士發訊息')}
          autoComplete="off"
        />
        <button
          type="submit"
          className="btn peach chat-send"
          disabled={sending || !input.trim()}
          aria-label={pick(locale, '发送消息', 'Send message', '發送訊息')}
        >
          {sending ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : <IconSend style={{ width: 18, height: 18 }} />}
          <span>{pick(locale, '发送', 'Send', '發送')}</span>
        </button>
      </form>
    </section>
  );
}

export function CompanionChatSheet({
  open,
  onClose,
  initialPrompt,
}: {
  open: boolean;
  onClose: () => void;
  initialPrompt?: string;
}) {
  const { locale } = useApp();
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={pick(locale, '温柔助产士 · 实时陪伴', 'Gentle Midwife · Live Chat', '溫柔助產士 · 即時陪伴')}
      icon="🤍"
      labelledBy="companion-sheet-title"
    >
      <CompanionChat inSheet initialPrompt={initialPrompt} />
    </Sheet>
  );
}
