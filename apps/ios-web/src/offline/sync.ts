import type { SyncEvent } from '@mombench/shared-contract';
import { api, ApiError, markReachable, OfflineError, onReachability, pingHealth } from '../api/client';
import { kvGet, kvSet, outboxBump, outboxCount, outboxList, outboxRemove } from './db';

type EventFn = (e: SyncEvent) => void;
const eventSubs = new Set<EventFn>();
export function onSyncEvent(fn: EventFn): () => void {
  eventSubs.add(fn);
  return () => {
    eventSubs.delete(fn);
  };
}

function emit(raw: unknown) {
  if (!raw || typeof raw !== 'object') return;
  const r = raw as Record<string, unknown>;
  const ev = (r.event ?? r.data ?? r) as Record<string, unknown>;
  if (!ev.entityType && !ev.entity_type) return;
  const e: SyncEvent = {
    seq: Number(ev.seq ?? 0),
    entityType: (ev.entityType ?? ev.entity_type) as SyncEvent['entityType'],
    entityId: String(ev.entityId ?? ev.entity_id ?? ''),
    op: (ev.op ?? 'update') as SyncEvent['op'],
    payload: typeof ev.payload === 'string' ? safeJson(ev.payload) : (ev.payload ?? ev.payload_json),
    createdAt: String(ev.createdAt ?? ev.created_at ?? new Date().toISOString()),
  };
  if (e.seq) void bumpSeq(e.seq);
  eventSubs.forEach((f) => f(e));
}

function safeJson(s: string) {
  try {
    return JSON.parse(s);
  } catch {
    return s;
  }
}

let lastSeq = 0;
async function bumpSeq(seq: number) {
  if (seq > lastSeq) {
    lastSeq = seq;
    await kvSet('sync.lastSeq', seq);
  }
}
export function setBaseSeq(seq: number) {
  if (seq > lastSeq) void bumpSeq(seq);
}

/* ---------------- Outbox replay ---------------- */
let flushing = false;
export async function flushOutbox(): Promise<number> {
  if (flushing) return 0;
  flushing = true;
  let sent = 0;
  try {
    const entries = await outboxList();
    for (const en of entries) {
      try {
        const m = en.method.toLowerCase() as 'post' | 'put' | 'patch';
        if (m === 'post' || m === 'put' || m === 'patch') await api[m](en.path, en.body, 20000);
        await outboxRemove(en.clientUuid);
        sent++;
      } catch (e) {
        if (e instanceof OfflineError) break;
        if (e instanceof ApiError && e.status >= 400 && e.status < 500) {
          // Duplicate (idempotent clientUuid) or validation — drop, never block the queue.
          await outboxRemove(en.clientUuid);
          continue;
        }
        await outboxBump(en);
        if (en.attempts >= 6) await outboxRemove(en.clientUuid);
        break;
      }
    }
  } finally {
    flushing = false;
    window.dispatchEvent(new CustomEvent('mb:outbox'));
  }
  return sent;
}

export { outboxCount };

/* ---------------- Delta pull ---------------- */
export async function pullSince(): Promise<void> {
  try {
    if (!lastSeq) lastSeq = (await kvGet<number>('sync.lastSeq')) ?? 0;
    const res = await api.get<SyncEvent[] | { events: SyncEvent[]; seq?: number }>(`/api/sync?since=${lastSeq}`, 6000);
    const list = Array.isArray(res) ? res : res?.events ?? [];
    list.forEach(emit);
    if (!Array.isArray(res) && res?.seq) await bumpSeq(res.seq);
  } catch {
    /* offline — fine */
  }
}

/* ---------------- WebSocket live channel ---------------- */
let ws: WebSocket | null = null;
let wsRetry = 0;
let wsTimer: number | undefined;
let wsWanted = false;

function wsUrl() {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${location.host}/ws`;
}

function connectWs() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  if (!wsWanted || (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING))) return;
  try {
    ws = new WebSocket(wsUrl());
  } catch {
    scheduleWs();
    return;
  }
  ws.onopen = () => {
    wsRetry = 0;
    void pullSince();
  };
  ws.onmessage = (m) => {
    try {
      const data = JSON.parse(typeof m.data === 'string' ? m.data : '');
      if (Array.isArray(data)) data.forEach(emit);
      else emit(data);
    } catch {
      /* ignore non-JSON pings */
    }
  };
  ws.onclose = () => {
    ws = null;
    scheduleWs();
  };
  ws.onerror = () => {
    try {
      ws?.close();
    } catch {
      /* noop */
    }
  };
}

function scheduleWs() {
  if (!wsWanted) return;
  window.clearTimeout(wsTimer);
  const delay = Math.min(30000, 1500 * 2 ** wsRetry++);
  wsTimer = window.setTimeout(connectWs, delay);
}

/* ---------------- Orchestrator ---------------- */
let started = false;
export function startSync(onBackOnline: () => void) {
  if (started) return;
  started = true;
  wsWanted = true;

  const tick = async () => {
    const ok = await pingHealth(800);
    if (ok) {
      connectWs();
      const n = await outboxCount();
      if (n) await flushOutbox();
    }
  };

  onReachability((ok) => {
    if (ok) {
      void flushOutbox().then(() => onBackOnline());
      connectWs();
    }
  });

  window.addEventListener('online', () => void tick());
  window.addEventListener('offline', () => {
    markReachable(false);
    window.clearTimeout(wsTimer);
    try {
      ws?.close();
    } catch {
      /* noop */
    }
  });
  window.addEventListener('focus', () => void tick());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void tick();
  });
  void tick();
  window.setInterval(() => void tick(), 20000);
}
