import type { FoodSafetyItem, FoodDictionaryResponse, TrafficLightLevel } from '@mombench/shared-contract';
import { api } from '../api/client';
import { normalizeCrossLangQuery } from '../i18n';
import { getActiveContentPack, localizeFood, onContentPackChanged } from '../i18n/contentPack';
import { getAllFoods, kvGet, replaceFoods } from './db';

export interface IndexedFood {
  item: FoodSafetyItem;
  name: string;
  tokens: string[];
  hay: string;
}

let rawItems: FoodSafetyItem[] = [];
let index: IndexedFood[] = [];
let ready: Promise<void> | null = null;
let source: 'idb' | 'server' | 'bundled' | 'none' = 'none';
const subs = new Set<() => void>();

function camel(raw: Record<string, unknown>): FoodSafetyItem {
  // Accept camelCase (contract) and tolerate snake_case rows straight from SQLite.
  const g = (c: string, s: string) => (raw[c] ?? raw[s]) as never;
  let nutrients = g('keyNutrients', 'key_nutrients_json') as unknown;
  if (typeof nutrients === 'string') {
    try {
      nutrients = JSON.parse(nutrients);
    } catch {
      nutrients = [];
    }
  }
  return {
    id: String(raw.id ?? g('canonicalName', 'canonical_name')),
    canonicalName: g('canonicalName', 'canonical_name') ?? '',
    aliasesPinyin: g('aliasesPinyin', 'aliases_pinyin') ?? '',
    aliases: (raw.aliases as string[] | undefined) ?? undefined,
    category: g('category', 'category'),
    pregnancyLevel: g('pregnancyLevel', 'pregnancy_level') ?? 'yellow',
    postpartumLevel: g('postpartumLevel', 'postpartum_level') ?? 'green',
    lactationLevel: g('lactationLevel', 'lactation_level') ?? 'green',
    giLevel: g('giLevel', 'gi_level') ?? null,
    giValue: (raw.giValue as number | undefined) ?? null,
    mercuryRisk: g('mercuryRisk', 'mercury_risk') ?? 'low',
    keyNutrients: Array.isArray(nutrients) ? (nutrients as string[]) : [],
    oneLineVerdict: g('oneLineVerdict', 'one_line_verdict') ?? '',
    safeConditionMd: g('safeConditionMd', 'safe_condition_md') ?? '',
    medicalRationaleMd: g('medicalRationaleMd', 'medical_rationale_md') ?? '',
    authorityRefs: g('authorityRefs', 'authority_refs') ?? '',
    fdaRecallStatsMd: (g('fdaRecallStatsMd', 'fda_recall_stats_md') as string | undefined) || undefined,
  };
}

function build(items: FoodSafetyItem[]) {
  rawItems = items;
  rebuildIndex();
}

function rebuildIndex() {
  const pack = getActiveContentPack();
  index = rawItems
    .filter((i) => i && i.canonicalName)
    .map((orig) => {
      const item = localizeFood(orig, pack);
      const tokens = new Set<string>();
      const add = (s?: string) =>
        (s || '')
          .toLowerCase()
          .split(/[\s,，、/|;；()（）·\-]+/)
          .map((t) => t.trim())
          .filter(Boolean)
          .forEach((t) => tokens.add(t));
      add(item.canonicalName);
      add(orig.canonicalName);
      add(orig.aliasesPinyin);
      (item.aliases || []).forEach(add);
      (orig.aliases || []).forEach(add);
      const name = item.canonicalName.toLowerCase();
      const tk = [...tokens];
      return { item, name, tokens: tk, hay: [name, orig.canonicalName.toLowerCase(), ...tk].join(' ') };
    });
  subs.forEach((f) => f());
}

onContentPackChanged(() => {
  if (rawItems.length) rebuildIndex();
});

export function onFoodsChanged(fn: () => void): () => void {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}

export function foodsSource() {
  return source;
}
export function foodsCount() {
  return index.length;
}

async function loadBundled(): Promise<FoodSafetyItem[]> {
  try {
    const mod = (await import('./bundledFoods')) as { loadBundledFoods: () => Promise<FoodSafetyItem[]> };
    return await mod.loadBundledFoods();
  } catch {
    return [];
  }
}

/** Load from IndexedDB instantly, then refresh from LAN server if the versionHash changed. */
export function ensureFoods(): Promise<void> {
  if (ready) return ready;
  ready = (async () => {
    const cached = await getAllFoods().catch(() => []);
    if (cached.length) {
      source = 'idb';
      build(cached);
    }
    void refreshFoodsFromServer();
    if (!cached.length) {
      const bundled = await loadBundled();
      if (bundled.length && !index.length) {
        source = 'bundled';
        build(bundled);
      }
    }
  })();
  return ready;
}

export async function refreshFoodsFromServer(): Promise<boolean> {
  try {
    const res = await api.get<FoodDictionaryResponse | FoodSafetyItem[]>('/api/foods/dictionary', 15000);
    const list = Array.isArray(res) ? res : res?.items;
    if (!Array.isArray(list) || !list.length) return false;
    const hash = (Array.isArray(res) ? `n${list.length}` : res.versionHash) || `n${list.length}`;
    const prev = await kvGet<string>('foods.versionHash');
    const items = list.map((r) => camel(r as unknown as Record<string, unknown>));
    if (prev !== hash || source !== 'idb') {
      await replaceFoods(items, hash);
    }
    source = 'server';
    build(items);
    return true;
  } catch {
    return false;
  }
}

export interface FoodQuery {
  q: string;
  category?: string;
  level?: TrafficLightLevel | 'all';
  limit?: number;
}

const LEVEL_ORDER: Record<string, number> = { red: 0, yellow: 1, green: 2 };

/** Pure in-memory search — typically 1–3ms for 1,200+ aliases. */
export function searchFoods({ q, category, level, limit = 80 }: FoodQuery): { results: FoodSafetyItem[]; totalMatches: number; ms: number } {
  const t0 = performance.now();
  const rawLower = q.trim().toLowerCase();
  const mappedLower = normalizeCrossLangQuery(q).toLowerCase();
  const queries = [...new Set([rawLower, mappedLower].map((s) => s.replace(/\s+/g, '')).filter(Boolean))];
  const rawWords = rawLower ? rawLower.split(/\s+/).filter((w) => w.length >= 2) : [];
  const out: { s: number; it: IndexedFood }[] = [];
  for (const it of index) {
    if (category && category !== '全部' && it.item.category !== category) continue;
    if (level && level !== 'all' && it.item.pregnancyLevel !== level) continue;
    let s = 0;
    if (!queries.length) {
      s = 1;
    } else {
      for (const query of queries) {
        if (it.name === query) s = Math.max(s, 100);
        else if (it.name.startsWith(query)) s = Math.max(s, 85);
        else if (it.name.includes(query)) s = Math.max(s, 70);
        else {
          for (const t of it.tokens) {
            if (t === query) {
              s = Math.max(s, 75);
              break;
            }
            if (t.startsWith(query)) s = Math.max(s, 55);
            else if (query.length >= 2 && t.includes(query)) s = Math.max(s, 35);
          }
          if (!s && query.length >= 2 && it.hay.includes(query)) s = Math.max(s, 20);
        }
      }
      if (!s && rawWords.length > 1 && rawWords.every((w) => it.hay.includes(w))) {
        s = 45;
      }
    }
    if (s) out.push({ s, it });
  }
  out.sort(
    (a, b) =>
      b.s - a.s ||
      (queries.length ? 0 : (LEVEL_ORDER[a.it.item.pregnancyLevel] ?? 3) - (LEVEL_ORDER[b.it.item.pregnancyLevel] ?? 3)) ||
      a.it.name.length - b.it.name.length,
  );
  const results = out.slice(0, limit).map((x) => x.it.item);
  return { results, totalMatches: out.length, ms: performance.now() - t0 };
}

export function findFoodByName(name: string): FoodSafetyItem | undefined {
  const n = name.trim().toLowerCase();
  return index.find((i) => i.name === n)?.item ?? searchFoods({ q: n, limit: 1 }).results[0];
}
