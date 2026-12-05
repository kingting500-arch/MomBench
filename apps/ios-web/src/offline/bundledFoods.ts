import type {
  EvidenceArticle,
  FoodSafetyItem,
  GeneratedRecipe,
  GestationWeekGuide,
  HospitalBagItem,
  MedSkincareItem,
} from '@mombench/shared-contract';

/**
 * Lazy-loaded (separate, SW-precached chunk) authoritative knowledge pack from
 * @mombench/medical-knowledge. Used only when the iPhone has never reached the
 * home LAN server yet (first launch away from home) — the server copy wins otherwise.
 */
type KnowledgeModule = Record<string, unknown>;
let modPromise: Promise<KnowledgeModule | null> | null = null;

export function loadKnowledge(): Promise<KnowledgeModule | null> {
  if (!modPromise) {
    modPromise = import('@mombench/medical-knowledge')
      .then((m) => m as unknown as KnowledgeModule)
      .catch(() => null);
  }
  return modPromise;
}

function findArray<T>(mod: KnowledgeModule, names: string[], probe: (x: Record<string, unknown>) => boolean): T[] {
  for (const n of names) {
    const v = mod[n];
    if (Array.isArray(v) && v.length) return v as T[];
  }
  for (const v of Object.values(mod)) {
    if (Array.isArray(v) && v.length && v[0] && typeof v[0] === 'object' && probe(v[0] as Record<string, unknown>)) return v as T[];
  }
  return [];
}

export async function loadBundledFoods(): Promise<FoodSafetyItem[]> {
  const mod = await loadKnowledge();
  if (!mod) return [];
  return findArray<FoodSafetyItem>(
    mod,
    ['FOOD_SAFETY_DICTIONARY', 'FOOD_SAFETY_ITEMS', 'FOODS', 'foods', 'PREGNANCY_FOODS'],
    (x) => 'canonicalName' in x && 'pregnancyLevel' in x,
  );
}

export async function loadBundledRecipes(): Promise<GeneratedRecipe[]> {
  const mod = await loadKnowledge();
  if (!mod) return [];
  return findArray<GeneratedRecipe>(mod, ['FIRST_TRIMESTER_RECIPES'], (x) => 'dishName' in x && 'stepsMd' in x);
}

export async function loadBundledWeekGuide(week: number): Promise<GestationWeekGuide | null> {
  const mod = await loadKnowledge();
  const fn = mod?.getGestationWeekGuide as ((w: number) => GestationWeekGuide) | undefined;
  try {
    return fn ? fn(week) : null;
  } catch {
    return null;
  }
}

export async function loadBundledHospitalBag(): Promise<HospitalBagItem[]> {
  const mod = await loadKnowledge();
  if (!mod) return [];
  return findArray<HospitalBagItem>(mod, ['DEFAULT_HOSPITAL_BAG_ITEMS'], (x) => 'bagGroup' in x && 'itemName' in x);
}

export async function loadBundledMeds(): Promise<MedSkincareItem[]> {
  const mod = await loadKnowledge();
  if (!mod) return [];
  return findArray<MedSkincareItem>(
    mod,
    ['MED_SKINCARE_DICTIONARY', 'MED_SKINCARE_ITEMS', 'MEDS_DICTIONARY', 'MEDICATIONS_AND_SKINCARE', 'MEDS'],
    (x) => 'canonicalName' in x && 't1Level' in x && 't2Level' in x && 't3Level' in x,
  );
}

export async function loadBundledArticles(): Promise<EvidenceArticle[]> {
  const mod = await loadKnowledge();
  if (!mod) return [];
  type RawArt = Omit<EvidenceArticle, 'createdAt'> & { createdAt?: string };
  const starter = findArray<RawArt>(
    mod,
    ['STARTER_EVIDENCE_ARTICLES'],
    (x) => 'factCheckBadge' in x && 'cleanMarkdown' in x,
  );
  const pubmed = Array.isArray(mod.PUBMED_EVIDENCE_ARTICLES)
    ? (mod.PUBMED_EVIDENCE_ARTICLES as RawArt[])
    : [];
  const merged = new Map<string, EvidenceArticle>();
  const now = new Date().toISOString();
  for (const a of [...starter, ...pubmed]) {
    if (!a || !a.id) continue;
    merged.set(a.id, { ...a, createdAt: a.createdAt ?? now });
  }
  return [...merged.values()];
}
