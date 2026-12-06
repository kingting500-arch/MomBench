import type {
  EvidenceArticle,
  FoodSafetyItem,
  GeneratedRecipe,
  GestationWeekGuide,
  HospitalBagItem,
  MedSkincareItem,
  MedicalDirective,
  PrenatalMilestone,
} from '@mombench/shared-contract';
import { kvGet, kvSet } from '../offline/db';
import type { Locale } from './index';

export interface FoodI18nEntry {
  canonicalName?: string;
  aliases?: string[];
  keyNutrients?: string[];
  oneLineVerdict?: string;
  safeConditionMd?: string;
  medicalRationaleMd?: string;
  authorityRefs?: string;
}

export interface MedI18nEntry {
  canonicalName?: string;
  englishGenericName?: string;
  aliases?: string[];
  oneLineVerdict?: string;
  trimesterDiffMd?: string;
  safeUsageMd?: string;
  fdaEvidenceMd?: string;
  authorityRefs?: string;
}

export interface WeekI18nEntry {
  babySizeComparison?: string;
  fetalDevelopmentMd?: string;
  momBodyChangesMd?: string;
  reassuranceTipMd?: string;
  dadActionTipMd?: string;
  focusNutrients?: string[];
  keyCheckupNote?: string;
}

export interface MilestoneI18nEntry {
  title?: string;
  purposeSummary?: string;
  gestationalWindowLabel?: string;
  estimatedDuration?: string;
  prepChecklistMd?: string;
}

export interface ArticleI18nEntry {
  title?: string;
  cleanMarkdown?: string;
  tags?: string[];
  factCheckSummaryMd?: string;
  evidenceLevel?: string;
}

export interface BagItemI18nEntry {
  itemName?: string;
  quantitySpec?: string;
  storageLocationNote?: string;
  whyNeededNote?: string;
}

export interface RecipeI18nEntry {
  dishName?: string;
  subtitle?: string;
  antiNauseaHighlight?: string;
  keyNutrients?: string[];
  ingredients?: Array<{ name: string; amount: string }>;
  stepsMd?: string;
  cookingSafetyNote?: string;
  husbandPrepTip?: string;
}

export interface DirectiveI18nEntry {
  title?: string;
  detailNote?: string;
}

export interface ContentPack {
  locale: 'en' | 'zh-HK';
  version: string;
  foodIdToFdaBucket: Record<string, string>;
  foods: Record<string, FoodI18nEntry>;
  fdaBuckets: Record<string, string>;
  meds: Record<string, MedI18nEntry>;
  weeks: Record<string, WeekI18nEntry>;
  milestones: Record<string, MilestoneI18nEntry>;
  articles: Record<string, ArticleI18nEntry>;
  bagItems: Record<string, BagItemI18nEntry>;
  recipes: Record<string, RecipeI18nEntry>;
  directives: Record<string, DirectiveI18nEntry>;
}

const memCache = new Map<string, ContentPack>();
let activePack: ContentPack | null = null;
const packSubs = new Set<(pack: ContentPack | null) => void>();

export function getActiveContentPack(): ContentPack | null {
  return activePack;
}

export function onContentPackChanged(fn: (pack: ContentPack | null) => void): () => void {
  packSubs.add(fn);
  return () => {
    packSubs.delete(fn);
  };
}

export function setActiveContentPack(pack: ContentPack | null): void {
  if (activePack === pack) return;
  activePack = pack;
  packSubs.forEach((fn) => fn(pack));
}

export async function loadContentPack(locale: Locale): Promise<ContentPack | null> {
  if (locale === 'zh-CN') return null;
  const cachedMem = memCache.get(locale);
  if (cachedMem) return cachedMem;

  const kvKey = `i18n.pack.${locale}.v220`;
  try {
    const res = await fetch(`/i18n/data-${locale}.json`, { cache: 'default' });
    if (res.ok) {
      const pack = (await res.json()) as ContentPack;
      if (pack && pack.foods && pack.meds) {
        memCache.set(locale, pack);
        void kvSet(kvKey, pack);
        return pack;
      }
    }
  } catch {
    /* offline fallback below */
  }

  try {
    const fromDb = await kvGet<ContentPack>(kvKey);
    if (fromDb && fromDb.foods && fromDb.meds) {
      memCache.set(locale, fromDb);
      return fromDb;
    }
  } catch {
    /* ignore */
  }

  return null;
}

export function localizeFood(item: FoodSafetyItem, pack: ContentPack | null): FoodSafetyItem {
  if (!pack) return item;
  const tr = pack.foods[item.id];
  const bucketKey = pack.foodIdToFdaBucket?.[item.id];
  const fdaMd = bucketKey ? pack.fdaBuckets?.[bucketKey] : undefined;
  if (!tr && !fdaMd) return item;
  return {
    ...item,
    canonicalName: tr?.canonicalName || item.canonicalName,
    aliases: tr?.aliases?.length ? tr.aliases : item.aliases,
    keyNutrients: tr?.keyNutrients?.length ? tr.keyNutrients : item.keyNutrients,
    oneLineVerdict: tr?.oneLineVerdict || item.oneLineVerdict,
    safeConditionMd: tr?.safeConditionMd || item.safeConditionMd,
    medicalRationaleMd: tr?.medicalRationaleMd || item.medicalRationaleMd,
    authorityRefs: tr?.authorityRefs || item.authorityRefs,
    fdaRecallStatsMd: fdaMd || item.fdaRecallStatsMd,
  };
}

export function localizeMed(item: MedSkincareItem, pack: ContentPack | null): MedSkincareItem {
  if (!pack) return item;
  const tr = pack.meds[item.id];
  if (!tr) return item;
  return {
    ...item,
    canonicalName: tr.canonicalName || item.canonicalName,
    englishGenericName: tr.englishGenericName || item.englishGenericName,
    aliases: tr.aliases?.length ? tr.aliases : item.aliases,
    oneLineVerdict: tr.oneLineVerdict || item.oneLineVerdict,
    trimesterDiffMd: tr.trimesterDiffMd || item.trimesterDiffMd,
    safeUsageMd: tr.safeUsageMd || item.safeUsageMd,
    fdaEvidenceMd: tr.fdaEvidenceMd || item.fdaEvidenceMd,
    authorityRefs: tr.authorityRefs || item.authorityRefs,
  };
}

export function localizeWeekGuide(guide: GestationWeekGuide, pack: ContentPack | null): GestationWeekGuide {
  if (!pack) return guide;
  const tr = pack.weeks[String(guide.week)];
  if (!tr) return guide;
  return {
    ...guide,
    babySizeComparison: tr.babySizeComparison || guide.babySizeComparison,
    fetalDevelopmentMd: tr.fetalDevelopmentMd || guide.fetalDevelopmentMd,
    momBodyChangesMd: tr.momBodyChangesMd || guide.momBodyChangesMd,
    reassuranceTipMd: tr.reassuranceTipMd || guide.reassuranceTipMd,
    dadActionTipMd: tr.dadActionTipMd || guide.dadActionTipMd,
    focusNutrients: tr.focusNutrients?.length ? tr.focusNutrients : guide.focusNutrients,
    keyCheckupNote: tr.keyCheckupNote || guide.keyCheckupNote,
  };
}

export function localizeMilestone(m: PrenatalMilestone, pack: ContentPack | null): PrenatalMilestone {
  if (!pack) return m;
  const tr = pack.milestones[m.id];
  if (!tr) return m;
  return {
    ...m,
    title: tr.title || m.title,
    purposeSummary: tr.purposeSummary || m.purposeSummary,
    gestationalWindowLabel: tr.gestationalWindowLabel || m.gestationalWindowLabel,
    estimatedDuration: tr.estimatedDuration || m.estimatedDuration,
    prepChecklistMd: tr.prepChecklistMd || m.prepChecklistMd,
  };
}

const LEGACY_ARTICLE_ALIAS: Record<string, string> = {
  'art-w5-reassurance': 'ev-01-week5-ultrasound-hcg',
  'art-food-myths': 'ev-02-crab-listeria-truth',
  'art-morning-sickness-kit': 'ev-03-morning-sickness-nutrition',
};

const LEGACY_BEDREST_I18N: Record<'en' | 'zh-HK', ArticleI18nEntry> = {
  en: {
    title: 'Myth Check: Does Early Pregnancy Require Strict Bed Rest for 3 Months?',
    tags: ['First Trimester', 'Activity', 'Myth Check'],
    evidenceLevel: 'ACOG Clinical Consensus',
    factCheckSummaryMd:
      '❌ **False — routine bed rest does NOT prevent miscarriage.**\n\n- ACOG & Cochrane systematic reviews show strict bed rest fails to improve live birth rates and instead raises risks of venous thrombosis (blood clots), bone/muscle loss, constipation, and anxiety.\n- ✅ Unless your OB explicitly prescribes rest for a specific complication, gentle daily walking (15–30 min) and normal light routine are healthier for both mama and baby.',
    cleanMarkdown:
      '### Clinical Fact-Check (ACOG / Cochrane)\n\nStrict bed rest in early pregnancy is **not recommended** for routine pregnancy or mild spotting. Staying completely immobile slows circulation, increases blood clot risk (DVT), worsens nausea/constipation, and heightens emotional stress.\n\n**Safe daily pace**: Listen to fatigue, nap when sleepy, avoid heavy lifting or high-impact trauma, and keep gentle daily movement.',
  },
  'zh-HK': {
    title: '網帖話「剛懷孕頭三個月要日日瞓床唔郁先安胎」？小心適得其反！',
    tags: ['孕早期運動', '謠言闢謠', '科學安胎'],
    evidenceLevel: 'ACOG 臨床共識',
    factCheckSummaryMd:
      '❌ **錯誤：盲目絕對臥床並唔能夠預防流產。**\n\n- ACOG 及 Cochrane 系統綜述顯示，常規絕對臥床無助提高活產率，反而增加下肢深靜脈血栓、肌肉流失、便秘同焦慮風險。\n- ✅ 除非產科醫生針對特定併發症明確叮囑臥床，否則日常溫和散步（每日 15–30 分鐘）與正常輕量作息對母嬰更健康。',
    cleanMarkdown:
      '### 循證闢謠（ACOG／Cochrane）\n\n懷孕初期**唔建議**無故長期臥床不動。缺乏活動會減慢下肢血液循環、增加血栓風險，亦容易令腸胃蠕動變慢、加劇便秘同焦慮情緒。\n\n**安全節奏**：攰就休息小睡，避免搬重物同劇烈碰撞，保持輕鬆溫和嘅日常活動就最安心。',
  },
};

export function localizeArticle(a: EvidenceArticle, pack: ContentPack | null): EvidenceArticle {
  if (!pack) return a;
  const tr =
    pack.articles[a.id] ??
    (LEGACY_ARTICLE_ALIAS[a.id] ? pack.articles[LEGACY_ARTICLE_ALIAS[a.id]!] : undefined) ??
    (a.id === 'art-myth-bedrest' ? LEGACY_BEDREST_I18N[pack.locale] : undefined);
  if (!tr) return a;
  return {
    ...a,
    title: tr.title || a.title,
    cleanMarkdown: tr.cleanMarkdown || a.cleanMarkdown,
    tags: tr.tags?.length ? tr.tags : a.tags,
    factCheckSummaryMd: tr.factCheckSummaryMd || a.factCheckSummaryMd,
    evidenceLevel: tr.evidenceLevel || a.evidenceLevel,
  };
}

export function localizeBagItem(b: HospitalBagItem, pack: ContentPack | null): HospitalBagItem {
  if (!pack) return b;
  const tr = pack.bagItems[b.id];
  if (!tr) return b;
  return {
    ...b,
    itemName: tr.itemName || b.itemName,
    quantitySpec: tr.quantitySpec || b.quantitySpec,
    storageLocationNote: tr.storageLocationNote || b.storageLocationNote,
    whyNeededNote: tr.whyNeededNote || b.whyNeededNote,
  };
}

export function localizeRecipe(r: GeneratedRecipe, pack: ContentPack | null): GeneratedRecipe {
  if (!pack) return r;
  const tr = pack.recipes[r.id];
  if (!tr) return r;
  return {
    ...r,
    dishName: tr.dishName || r.dishName,
    subtitle: tr.subtitle || r.subtitle,
    antiNauseaHighlight: tr.antiNauseaHighlight || r.antiNauseaHighlight,
    keyNutrients: tr.keyNutrients?.length ? tr.keyNutrients : r.keyNutrients,
    ingredients:
      tr.ingredients?.length && tr.ingredients.length === r.ingredients.length
        ? r.ingredients.map((orig, idx) => ({
            ...orig,
            name: tr.ingredients![idx]?.name || orig.name,
            amount: tr.ingredients![idx]?.amount || orig.amount,
          }))
        : r.ingredients,
    stepsMd: tr.stepsMd || r.stepsMd,
    cookingSafetyNote: tr.cookingSafetyNote || r.cookingSafetyNote,
    husbandPrepTip: tr.husbandPrepTip || r.husbandPrepTip,
  };
}

export function localizeDirective(d: MedicalDirective, pack: ContentPack | null): MedicalDirective {
  if (!pack) return d;
  const tr = pack.directives[d.id];
  if (!tr) return d;
  return {
    ...d,
    title: tr.title || d.title,
    detailNote: tr.detailNote ?? d.detailNote,
  };
}
