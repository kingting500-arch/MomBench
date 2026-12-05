import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { FoodSafetyItem } from '@mombench/shared-contract';

/** A queued mutation made while the home LAN server was unreachable. */
export interface OutboxEntry {
  clientUuid: string;
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  body?: unknown;
  createdAt: number;
  /** Monotonic local counter — guarantees FIFO replay even if the clock jumps */
  mono: number;
  label?: string;
  attempts: number;
}

interface MomBenchDB extends DBSchema {
  foods: {
    key: string;
    value: FoodSafetyItem;
    indexes: { by_category: string; by_level: string };
  };
  kv: {
    key: string;
    value: unknown;
  };
  outbox_queue: {
    key: string;
    value: OutboxEntry;
    indexes: { by_mono: number };
  };
  local_logs: {
    key: string;
    value: { id: string; kind: string; createdAt: number; data: unknown };
    indexes: { by_kind: string };
  };
}

let dbPromise: Promise<IDBPDatabase<MomBenchDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<MomBenchDB>> {
  if (!dbPromise) {
    dbPromise = openDB<MomBenchDB>('mombench', 1, {
      upgrade(db) {
        const foods = db.createObjectStore('foods', { keyPath: 'id' });
        foods.createIndex('by_category', 'category');
        foods.createIndex('by_level', 'pregnancyLevel');
        db.createObjectStore('kv');
        const outbox = db.createObjectStore('outbox_queue', { keyPath: 'clientUuid' });
        outbox.createIndex('by_mono', 'mono');
        const logs = db.createObjectStore('local_logs', { keyPath: 'id' });
        logs.createIndex('by_kind', 'kind');
      },
    });
  }
  return dbPromise;
}

/* ---------------- key/value snapshot ---------------- */
export async function kvGet<T>(key: string): Promise<T | undefined> {
  try {
    const db = await getDB();
    return (await db.get('kv', key)) as T | undefined;
  } catch {
    return undefined;
  }
}

export async function kvSet(key: string, value: unknown): Promise<void> {
  try {
    const db = await getDB();
    await db.put('kv', value, key);
  } catch {
    /* private mode / quota — fail soft */
  }
}

/* ---------------- food dictionary ---------------- */
export async function replaceFoods(items: FoodSafetyItem[], versionHash: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['foods', 'kv'], 'readwrite');
  await tx.objectStore('foods').clear();
  for (const it of items) await tx.objectStore('foods').put(it);
  await tx.objectStore('kv').put(versionHash, 'foods.versionHash');
  await tx.objectStore('kv').put(Date.now(), 'foods.syncedAt');
  await tx.done;
}

export async function getAllFoods(): Promise<FoodSafetyItem[]> {
  try {
    const db = await getDB();
    return await db.getAll('foods');
  } catch {
    return [];
  }
}

/* ---------------- outbox ---------------- */
export async function outboxAdd(entry: Omit<OutboxEntry, 'mono' | 'attempts' | 'createdAt'>): Promise<void> {
  const db = await getDB();
  const mono = ((await db.get('kv', 'outbox.mono')) as number | undefined) ?? 0;
  const next = mono + 1;
  const tx = db.transaction(['outbox_queue', 'kv'], 'readwrite');
  await tx.objectStore('kv').put(next, 'outbox.mono');
  await tx.objectStore('outbox_queue').put({ ...entry, mono: next, attempts: 0, createdAt: Date.now() });
  await tx.done;
}

export async function outboxList(): Promise<OutboxEntry[]> {
  try {
    const db = await getDB();
    return await db.getAllFromIndex('outbox_queue', 'by_mono');
  } catch {
    return [];
  }
}

export async function outboxRemove(clientUuid: string): Promise<void> {
  const db = await getDB();
  await db.delete('outbox_queue', clientUuid);
}

export async function outboxBump(entry: OutboxEntry): Promise<void> {
  const db = await getDB();
  await db.put('outbox_queue', { ...entry, attempts: entry.attempts + 1 });
}

export async function outboxCount(): Promise<number> {
  try {
    const db = await getDB();
    return await db.count('outbox_queue');
  } catch {
    return 0;
  }
}

/* ---------------- local logs (kick sessions, contractions, notes kept on-device too) ---------------- */
export async function localLogPut(kind: string, id: string, data: unknown): Promise<void> {
  try {
    const db = await getDB();
    await db.put('local_logs', { id, kind, createdAt: Date.now(), data });
  } catch {
    /* noop */
  }
}

export async function localLogList<T>(kind: string): Promise<T[]> {
  try {
    const db = await getDB();
    const rows = await db.getAllFromIndex('local_logs', 'by_kind', kind);
    return rows.sort((a, b) => b.createdAt - a.createdAt).map((r) => r.data as T);
  } catch {
    return [];
  }
}
