import type { CompanionChatRequest, RedFlagAlert } from '@mombench/shared-contract';
import { outboxAdd } from '../offline/db';

export type CompanionRouteMode = 'fast_companion' | 'medical_escalated';

export interface CompanionStreamMeta {
  topicId: string;
  routeMode: CompanionRouteMode;
  targetModel?: string;
  redFlagAlert?: RedFlagAlert;
}

export interface CompanionStreamDone {
  topicId: string;
  reply: string;
  modelUsed?: string;
  routeMode?: CompanionRouteMode;
  latencyMs?: number;
  redFlagAlert?: RedFlagAlert;
}

export class OfflineError extends Error {
  constructor(message = 'offline') {
    super(message);
    this.name = 'OfflineError';
  }
}

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    try {
      return crypto.randomUUID();
    } catch {
      /* insecure context (plain http on LAN) */
    }
  }
  const b = new Uint8Array(16);
  (typeof crypto !== 'undefined' ? crypto : (null as unknown as Crypto))?.getRandomValues?.(b);
  for (let i = 0; i < 16; i++) if (!b[i]) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

type Listener = (online: boolean) => void;
const listeners = new Set<Listener>();
let lastKnownOnline = true;

export function onReachability(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
export function markReachable(ok: boolean) {
  if (ok !== lastKnownOnline) {
    lastKnownOnline = ok;
    listeners.forEach((l) => l(ok));
  }
}
export function isReachable() {
  return lastKnownOnline;
}

async function request<T>(method: string, path: string, body?: unknown, timeoutMs = 15000): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    markReachable(false);
    throw new OfflineError('navigator-offline');
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
      cache: 'no-store',
    });
  } catch (e) {
    markReachable(false);
    throw new OfflineError((e as Error)?.message);
  } finally {
    clearTimeout(timer);
  }
  if (res.headers.get('X-MomBench-Offline') === '1' || [502, 503, 504].includes(res.status)) {
    markReachable(false);
    throw new OfflineError('sw-offline');
  }
  const ctype = res.headers.get('content-type') || '';
  if (res.status === 500 && !ctype.includes('json')) {
    // Dev proxy (Vite) answering for a backend that is down.
    markReachable(false);
    throw new OfflineError('proxy-down');
  }
  markReachable(true);
  const text = await res.text();
  let data: unknown = undefined;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!res.ok) {
    const msg =
      (data && typeof data === 'object' && ('message' in data || 'error' in data)
        ? String((data as Record<string, unknown>).message ?? (data as Record<string, unknown>).error)
        : '') || `HTTP ${res.status}`;
    throw new ApiError(res.status, msg, data);
  }
  return data as T;
}

export const api = {
  get: <T>(path: string, timeoutMs?: number) => request<T>('GET', path, undefined, timeoutMs),
  post: <T>(path: string, body?: unknown, timeoutMs?: number) => request<T>('POST', path, body ?? {}, timeoutMs),
  put: <T>(path: string, body?: unknown, timeoutMs?: number) => request<T>('PUT', path, body ?? {}, timeoutMs),
  patch: <T>(path: string, body?: unknown, timeoutMs?: number) => request<T>('PATCH', path, body ?? {}, timeoutMs),
};

export interface QueuedResult<T> {
  queued: boolean;
  data?: T;
}

/**
 * Write that must never be lost: tries the LAN server, otherwise parks it in
 * IndexedDB.outbox_queue (idempotent on clientUuid) and replays on reconnect.
 */
export async function sendOrQueue<T>(
  method: 'POST' | 'PUT' | 'PATCH',
  path: string,
  body: Record<string, unknown>,
  label?: string,
  timeoutMs = 12000,
): Promise<QueuedResult<T>> {
  const clientUuid = (body.clientUuid as string) || uuid();
  const payload = { ...body };
  if (method === 'POST' && !payload.clientUuid) payload.clientUuid = clientUuid;
  try {
    if (timeoutMs > 15000 && !lastKnownOnline) {
      const ok = await pingHealth(1800);
      if (!ok) throw new OfflineError('lan-unreachable');
    }
    const data = await request<T>(method, path, payload, timeoutMs);
    return { queued: false, data };
  } catch (e) {
    if (e instanceof OfflineError) {
      await outboxAdd({ clientUuid, method, path, body: payload, label });
      window.dispatchEvent(new CustomEvent('mb:outbox'));
      return { queued: true };
    }
    throw e;
  }
}

export interface StreamCompanionCallbacks {
  onMeta?: (meta: CompanionStreamMeta) => void;
  onDelta?: (delta: string, fullText: string) => void;
  onDone?: (done: CompanionStreamDone) => void;
}

/**
 * True SSE streaming client for POST /api/companion/chat/stream using fetch + ReadableStream
 * line parser, with automatic graceful fallback to POST /api/companion/chat.
 */
export async function streamCompanionChat(
  payload: CompanionChatRequest,
  callbacks: StreamCompanionCallbacks = {},
  externalSignal?: AbortSignal,
): Promise<CompanionStreamDone> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    markReachable(false);
    throw new OfflineError('navigator-offline');
  }

  const ctrl = new AbortController();
  const onExternalAbort = () => ctrl.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });
  const timer = setTimeout(() => ctrl.abort(), 75000);

  let metaEmitted = false;
  let lastMeta = null as CompanionStreamMeta | null;
  let accumulated = '';
  let doneResult = null as CompanionStreamDone | null;

  const fallbackToPost = async (): Promise<CompanionStreamDone> => {
    const res = await request<CompanionStreamDone>('POST', '/api/companion/chat', payload, 65000);
    if (!metaEmitted) {
      metaEmitted = true;
      callbacks.onMeta?.({
        topicId: res.topicId || payload.topicId || 'default',
        routeMode: res.routeMode ?? 'fast_companion',
        targetModel: res.modelUsed,
        redFlagAlert: res.redFlagAlert,
      });
    }
    if (res.reply && !accumulated) {
      callbacks.onDelta?.(res.reply, res.reply);
    }
    callbacks.onDone?.(res);
    return res;
  };

  try {
    let res: Response;
    try {
      res = await fetch('/api/companion/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
        cache: 'no-store',
      });
    } catch (e) {
      if (externalSignal?.aborted) throw e;
      markReachable(false);
      throw new OfflineError((e as Error)?.message);
    }

    if (res.headers.get('X-MomBench-Offline') === '1' || [502, 503, 504].includes(res.status)) {
      markReachable(false);
      throw new OfflineError('sw-offline');
    }
    const ctype = (res.headers.get('content-type') || '').toLowerCase();
    if (res.status === 500 && !ctype.includes('json') && !ctype.includes('event-stream')) {
      markReachable(false);
      throw new OfflineError('proxy-down');
    }

    markReachable(true);

    if (res.status === 400) {
      const errBody = await res.json().catch(() => ({}));
      const msg = String((errBody as Record<string, unknown>)?.error ?? '请求参数不完整');
      throw new ApiError(400, msg, errBody);
    }

    if (!res.ok || !res.body || !ctype.includes('text/event-stream')) {
      return await fallbackToPost();
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let lineBuf = '';
    let eventName = 'message';
    let dataLines: string[] = [];

    const dispatchFrame = () => {
      if (!dataLines.length) {
        eventName = 'message';
        return;
      }
      const rawData = dataLines.join('\n').trim();
      const curEvent = eventName;
      eventName = 'message';
      dataLines = [];
      if (!rawData || rawData === '[DONE]') return;

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(rawData) as Record<string, unknown>;
      } catch {
        return;
      }

      if (curEvent === 'meta' || (curEvent === 'message' && 'routeMode' in parsed && !('reply' in parsed) && !('delta' in parsed))) {
        const meta: CompanionStreamMeta = {
          topicId: String(parsed.topicId ?? payload.topicId ?? 'default'),
          routeMode: parsed.routeMode === 'medical_escalated' ? 'medical_escalated' : 'fast_companion',
          targetModel: parsed.targetModel ? String(parsed.targetModel) : undefined,
          redFlagAlert: parsed.redFlagAlert as RedFlagAlert | undefined,
        };
        metaEmitted = true;
        lastMeta = meta;
        callbacks.onMeta?.(meta);
      } else if (curEvent === 'delta' || (curEvent === 'message' && typeof parsed.delta === 'string')) {
        const d = String(parsed.delta ?? '');
        if (d) {
          accumulated += d;
          callbacks.onDelta?.(d, accumulated);
        }
      } else if (curEvent === 'done' || (curEvent === 'message' && typeof parsed.reply === 'string')) {
        const finalReply = String(parsed.reply ?? accumulated);
        if (!accumulated && finalReply) {
          accumulated = finalReply;
          callbacks.onDelta?.(finalReply, finalReply);
        }
        doneResult = {
          topicId: String(parsed.topicId ?? lastMeta?.topicId ?? payload.topicId ?? 'default'),
          reply: finalReply,
          modelUsed: parsed.modelUsed ? String(parsed.modelUsed) : lastMeta?.targetModel,
          routeMode:
            parsed.routeMode === 'medical_escalated' || lastMeta?.routeMode === 'medical_escalated'
              ? 'medical_escalated'
              : 'fast_companion',
          latencyMs: typeof parsed.latencyMs === 'number' ? parsed.latencyMs : undefined,
          redFlagAlert: (parsed.redFlagAlert as RedFlagAlert | undefined) ?? lastMeta?.redFlagAlert,
        };
        callbacks.onDone?.(doneResult);
      } else if (curEvent === 'error') {
        throw new Error(String(parsed.error ?? parsed.message ?? 'stream-error'));
      }
    };

    const processChunkText = (chunkText: string, flush = false) => {
      lineBuf += chunkText;
      const lines = lineBuf.split('\n');
      lineBuf = flush ? '' : (lines.pop() ?? '');
      for (const rawLine of lines) {
        const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
        if (line === '') {
          dispatchFrame();
        } else if (line.startsWith(':')) {
          // SSE comment / keep-alive heartbeat
        } else if (line.startsWith('event:')) {
          eventName = line.slice(6).trim() || 'message';
        } else if (line.startsWith('data:')) {
          const val = line.slice(5);
          dataLines.push(val.startsWith(' ') ? val.slice(1) : val);
        }
      }
      if (flush && dataLines.length > 0) {
        dispatchFrame();
      }
    };

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          processChunkText(decoder.decode(), true);
          break;
        }
        if (value) {
          processChunkText(decoder.decode(value, { stream: true }), false);
        }
      }
    } catch (streamErr) {
      if (externalSignal?.aborted) throw streamErr;
      if (!accumulated && !doneResult) {
        return await fallbackToPost();
      }
    }

    if (doneResult) return doneResult;
    if (accumulated) {
      const synthesized: CompanionStreamDone = {
        topicId: lastMeta?.topicId ?? payload.topicId ?? 'default',
        reply: accumulated,
        modelUsed: lastMeta?.targetModel,
        routeMode: lastMeta?.routeMode ?? 'fast_companion',
        redFlagAlert: lastMeta?.redFlagAlert,
      };
      callbacks.onDone?.(synthesized);
      return synthesized;
    }

    return await fallbackToPost();
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

/** Lightweight LAN probe — 800ms per architecture §2.3 */
export async function pingHealth(timeoutMs = 800): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    markReachable(false);
    return false;
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch('/api/health', { cache: 'no-store', signal: ctrl.signal });
    // Any real answer from the LAN server (even 404 on older builds) proves reachability.
    const ok = res.headers.get('X-MomBench-Offline') !== '1' && ![500, 502, 503, 504].includes(res.status);
    markReachable(ok);
    return ok;
  } catch {
    markReachable(false);
    return false;
  } finally {
    clearTimeout(timer);
  }
}
