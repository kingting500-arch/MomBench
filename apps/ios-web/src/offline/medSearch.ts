import type {
  HaleLactationCode,
  MedSkincareCategory,
  MedSkincareDictionaryResponse,
  MedSkincareItem,
  MedSkincareKind,
  TrafficLightLevel,
} from '@mombench/shared-contract';
import { api } from '../api/client';
import { normalizeCrossLangQuery } from '../i18n';
import { getActiveContentPack, localizeMed, onContentPackChanged } from '../i18n/contentPack';
import { kvGet, kvSet } from './db';

export interface IndexedMed {
  item: MedSkincareItem;
  name: string;
  english: string;
  tokens: string[];
  hay: string;
  metaHay: string;
}

let rawItems: MedSkincareItem[] = [];
let index: IndexedMed[] = [];
let ready: Promise<void> | null = null;
let source: 'idb' | 'server' | 'bundled' | 'none' = 'none';
const subs = new Set<() => void>();

const VALID_LEVELS = new Set<TrafficLightLevel>(['green', 'yellow', 'red']);
const VALID_HALE = new Set<HaleLactationCode>(['L1', 'L2', 'L3', 'L4', 'L5']);

function normLevel(v: unknown, fallback: TrafficLightLevel = 'yellow'): TrafficLightLevel {
  const s = String(v ?? '').toLowerCase() as TrafficLightLevel;
  return VALID_LEVELS.has(s) ? s : fallback;
}

function camel(raw: Record<string, unknown>): MedSkincareItem {
  const g = (c: string, s: string) => (raw[c] ?? raw[s]) as unknown;
  const preg = normLevel(g('pregnancyLevel', 'pregnancy_level'), 'yellow');
  const haleRaw = g('haleCategory', 'hale_category');
  const hale = typeof haleRaw === 'string' && VALID_HALE.has(haleRaw as HaleLactationCode) ? (haleRaw as HaleLactationCode) : undefined;
  const kindRaw = String(g('kind', 'kind') ?? 'medication');
  const kind: MedSkincareKind = kindRaw === 'skincare' ? 'skincare' : 'medication';
  const consultRaw = g('requiresDoctorConsult', 'requires_doctor_consult');
  const requiresDoctorConsult =
    typeof consultRaw === 'boolean' ? consultRaw : typeof consultRaw === 'number' ? consultRaw !== 0 : kind === 'medication';

  return {
    id: String(raw.id ?? g('canonicalName', 'canonical_name') ?? ''),
    canonicalName: String(g('canonicalName', 'canonical_name') ?? ''),
    englishGenericName: (g('englishGenericName', 'english_generic_name') as string | undefined) || undefined,
    aliasesPinyin: String(g('aliasesPinyin', 'aliases_pinyin') ?? ''),
    aliases: Array.isArray(raw.aliases) ? (raw.aliases as string[]) : undefined,
    kind,
    category: String(g('category', 'category') ?? '退烧镇痛') as MedSkincareCategory,
    pregnancyLevel: preg,
    t1Level: normLevel(g('t1Level', 't1_level'), preg),
    t2Level: normLevel(g('t2Level', 't2_level'), preg),
    t3Level: normLevel(g('t3Level', 't3_level'), preg),
    lactationLevel: normLevel(g('lactationLevel', 'lactation_level'), preg),
    haleCategory: hale,
    requiresDoctorConsult,
    oneLineVerdict: String(g('oneLineVerdict', 'one_line_verdict') ?? ''),
    trimesterDiffMd: String(g('trimesterDiffMd', 'trimester_diff_md') ?? ''),
    safeUsageMd: String(g('safeUsageMd', 'safe_usage_md') ?? ''),
    fdaEvidenceMd: String(g('fdaEvidenceMd', 'fda_evidence_md') ?? ''),
    authorityRefs: String(g('authorityRefs', 'authority_refs') ?? ''),
  };
}

function tokenize(s?: string): string[] {
  if (!s) return [];
  return s
    .toLowerCase()
    .split(/[\s,，、/|;；()（）·\-_]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

function build(items: MedSkincareItem[]) {
  rawItems = items;
  rebuildIndex();
}

function rebuildIndex() {
  const pack = getActiveContentPack();
  index = rawItems
    .filter((i) => i && i.canonicalName)
    .map((orig) => {
      const item = localizeMed(orig, pack);
      const tokens = new Set<string>();
      const add = (s?: string) => {
        for (const t of tokenize(s)) tokens.add(t);
      };
      add(item.canonicalName);
      add(orig.canonicalName);
      add(item.englishGenericName);
      add(orig.aliasesPinyin);
      (item.aliases || []).forEach(add);
      (orig.aliases || []).forEach(add);
      const name = item.canonicalName.toLowerCase();
      const english = (item.englishGenericName || '').toLowerCase();
      const tk = [...tokens];
      const hay = [name, orig.canonicalName.toLowerCase(), english, ...tk].filter(Boolean).join(' ');
      const metaHay = `${item.category} ${item.oneLineVerdict}`.toLowerCase();
      return { item, name, english, tokens: tk, hay, metaHay };
    });
  subs.forEach((f) => f());
}

onContentPackChanged(() => {
  if (rawItems.length) rebuildIndex();
});

export function onMedsChanged(fn: () => void): () => void {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}

export function medsSource() {
  return source;
}

export function medsCount() {
  return index.length;
}

async function loadBundled(): Promise<MedSkincareItem[]> {
  try {
    const mod = await import('./bundledFoods');
    return await mod.loadBundledMeds();
  } catch {
    return [];
  }
}

/** Load from IndexedDB instantly, warm bundled fallback if empty, and sync from LAN server in background. */
export function ensureMeds(): Promise<void> {
  if (ready) return ready;
  ready = (async () => {
    const cached = await kvGet<MedSkincareItem[]>('meds.items').catch(() => undefined);
    if (Array.isArray(cached) && cached.length) {
      source = 'idb';
      build(cached.map((r) => camel(r as unknown as Record<string, unknown>)));
    }
    void refreshMedsFromServer();
    if (!index.length) {
      const bundled = await loadBundled();
      if (bundled.length && !index.length) {
        source = 'bundled';
        build(bundled.map((r) => camel(r as unknown as Record<string, unknown>)));
      }
    }
  })();
  return ready;
}

export async function refreshMedsFromServer(): Promise<boolean> {
  try {
    const res = await api.get<MedSkincareDictionaryResponse | MedSkincareItem[]>('/api/meds/dictionary', 15000);
    const list = Array.isArray(res) ? res : res?.items;
    if (!Array.isArray(list) || !list.length) return false;
    const hash = (Array.isArray(res) ? `n${list.length}` : res.versionHash) || `n${list.length}`;
    const prev = await kvGet<string>('meds.versionHash');
    const items = list.map((r) => camel(r as unknown as Record<string, unknown>));
    if (prev !== hash || source !== 'idb') {
      await kvSet('meds.items', items);
      await kvSet('meds.versionHash', hash);
      await kvSet('meds.syncedAt', Date.now());
    }
    source = 'server';
    build(items);
    return true;
  } catch {
    return false;
  }
}

export interface MedQuery {
  q: string;
  kind?: MedSkincareKind | 'all';
  category?: string;
  level?: TrafficLightLevel | 'all';
  limit?: number;
}

const LEVEL_ORDER: Record<string, number> = { red: 0, yellow: 1, green: 2 };

function scoreSingle(it: IndexedMed, query: string): number {
  if (!query) return 1;
  if (it.name === query) return 100;
  if (it.english && it.english === query) return 92;
  if (it.name.startsWith(query)) return 85;
  let best = 0;
  for (const t of it.tokens) {
    if (t === query) {
      best = Math.max(best, 80);
      break;
    }
    if (t.startsWith(query)) best = Math.max(best, 60);
    else if (query.length >= 2 && t.includes(query)) best = Math.max(best, 38);
  }
  if (it.name.includes(query)) best = Math.max(best, 72);
  if (it.english && query.length >= 2 && it.english.includes(query)) best = Math.max(best, 52);
  if (!best && query.length >= 2 && it.hay.includes(query)) best = 24;
  if (!best && query.length >= 2 && it.metaHay.includes(query)) best = 12;
  return best;
}

/** Pure in-memory Chinese + English + pinyin initials lookup (< 5ms). */
export function searchMeds({ q, kind = 'all', category, level = 'all', limit = 80 }: MedQuery): {
  results: MedSkincareItem[];
  totalMatches: number;
  ms: number;
} {
  const t0 = performance.now();
  const origRaw = q.trim().toLowerCase();
  const mappedRaw = normalizeCrossLangQuery(q).toLowerCase();
  const rawList = [...new Set([origRaw, mappedRaw].filter(Boolean))];
  const subQueries: string[] = [];
  for (const rq of rawList) {
    const compact = rq.replace(/\s+/g, '');
    if (compact) subQueries.push(compact);
    if (rq.includes('/')) {
      rq.split('/')
        .map((s) => s.trim().replace(/\s+/g, ''))
        .filter(Boolean)
        .forEach((p) => subQueries.push(p));
    }
  }
  const uniqSubQueries = [...new Set(subQueries)];
  const compactQ = uniqSubQueries[0] ?? '';

  const out: { s: number; it: IndexedMed }[] = [];
  for (const it of index) {
    if (kind && kind !== 'all' && it.item.kind !== kind) continue;
    if (category && category !== '全部' && it.item.category !== category) continue;
    if (level && level !== 'all' && it.item.pregnancyLevel !== level) continue;

    let s = 0;
    if (!uniqSubQueries.length) {
      s = 1;
    } else {
      for (const sq of uniqSubQueries) {
        const sc = scoreSingle(it, sq);
        if (sc > s) s = sc;
      }
    }
    if (s) out.push({ s, it });
  }

  out.sort(
    (a, b) =>
      b.s - a.s ||
      (compactQ ? 0 : (LEVEL_ORDER[a.it.item.pregnancyLevel] ?? 3) - (LEVEL_ORDER[b.it.item.pregnancyLevel] ?? 3)) ||
      a.it.name.length - b.it.name.length,
  );

  const results = out.slice(0, limit).map((x) => x.it.item);
  return { results, totalMatches: out.length, ms: performance.now() - t0 };
}
