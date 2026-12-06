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

const QUICK_PROMPTS_EARLY = [
  '嘴里有点发苦不想吃饭，好想抱抱',
  '甜酒酿小圆子能吃吗？',
  '孕早期总觉得困、没力气正常吗？',
];

const QUICK_PROMPTS_LATER = [
  '晚上睡觉翻身有点累，怎么垫枕头舒服？',
  '甜酒酿小圆子能吃吗？',
  '最近胃口忽好忽坏，聊聊放松一下',
];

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
  const { gestation, profile, online, showUrgent, toast } = useApp();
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
        ? `🌿 当前暂未连上家庭服务器（离线守护中）。先深呼吸放轻松，孕 ${gestation.weeks} 周有任何吃不准的食物可以先在「能不能吃」离线秒查；若身体明显不适请优先联系医院。`
        : '刚刚信号稍微打了个盹，没能完整传回回复，再点发送试一次好吗？🤍';
      if (!isOff) toast('连接稍慢，请重试一次');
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

  const prompts = gestation.weeks <= 13 ? QUICK_PROMPTS_EARLY : QUICK_PROMPTS_LATER;

  return (
    <section
      className={`card chat-card ${inSheet ? 'in-sheet' : ''}`}
      data-testid="companion-chat"
      aria-label="温柔助产士陪伴对话"
    >
      {!inSheet && (
        <CardHead
          icon="🤍"
          title="温柔助产士 · 随时聊聊"
          sub="日常倾诉极速秒回 · 涉医细节自动切换严谨核实"
          right={
            onExpand ? (
              <button className="btn ghost sm" type="button" onClick={onExpand}>
                展开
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
              嗨，{profile.momNickname || '准妈妈'} 🌸 我记得你现在是<b>孕 {gestation.weeks} 周 + {gestation.days} 天</b>
              ，你的医嘱和忌口我也都记在心里。今天胃口和心情怎么样？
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
                        ? '🩺 涉及孕期医学细节 · 已自动切换 GPT-5.6 严谨核实中…'
                        : '🩺 涉及孕期医学细节 · 已自动切换 GPT-5.6 严谨核实'
                      : m.routeMode === 'fast_companion'
                        ? '⚡ 极速陪伴'
                        : '🤍 助产士正在倾听…'}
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
                    <div className="chat-thinking" aria-label="正在回复">
                      <span className="ai-energy-orb" aria-hidden="true" />
                      <span className="small muted">
                        {m.routeMode === 'medical_escalated'
                          ? '正在结合你的孕周与医嘱严谨核查…'
                          : '正在组织温柔回复…'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="chat-prompts" role="group" aria-label="快捷话题">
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
          placeholder="想撒娇、问饮食、问不适都可以直接说…"
          aria-label="给温柔助产士发消息"
          autoComplete="off"
        />
        <button
          type="submit"
          className="btn peach chat-send"
          disabled={sending || !input.trim()}
          aria-label="发送消息"
        >
          {sending ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : <IconSend style={{ width: 18, height: 18 }} />}
          <span>发送</span>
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
  return (
    <Sheet open={open} onClose={onClose} title="温柔助产士 · 实时陪伴" icon="🤍" labelledBy="companion-sheet-title">
      <CompanionChat inSheet initialPrompt={initialPrompt} />
    </Sheet>
  );
}
