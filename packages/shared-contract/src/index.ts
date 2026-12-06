/**
 * @mombench/shared-contract
 * Canonical TypeScript interfaces, domain types, and API payloads for MomBench · 安孕工作台 (v1.1)
 * Aligned with Technical Architecture Specification Section 3 (SQLite Schema) & Section 7.2 (Canonical API Contract).
 */

// ============================================================================
// 1. Core Pregnancy Profile & Gestation Lifecycle
// ============================================================================

export type AppLocale = 'zh-CN' | 'en' | 'zh-HK';

export type Trimester = 1 | 2 | 3;

export interface PregnancyProfile {
  id: string;
  momNickname: string;
  dadNickname: string;
  /** Last Menstrual Period date in YYYY-MM-DD */
  lmpDate: string | null;
  /** Estimated Due Date in YYYY-MM-DD (ultrasound-calibrated or LMP + 280d) */
  eddDate: string;
  /** 1 = singleton, 2 = twins */
  fetusCount: number;
  prePregnancyHeightCm: number | null;
  prePregnancyWeightKg: number | null;
  prePregnancyBmi?: number | null;
  /** Optional GDM glycemic management mode */
  gdmControlMode: boolean;
  /** First-trimester gentle anti-nausea mode (hides nutrient deficit nagging) */
  morningSicknessMode: boolean;
  hospitalName: string | null;
  updatedAt: string;
}

export interface UpdateProfilePayload {
  momNickname?: string;
  dadNickname?: string;
  lmpDate?: string | null;
  eddDate?: string;
  fetusCount?: number;
  prePregnancyHeightCm?: number | null;
  prePregnancyWeightKg?: number | null;
  gdmControlMode?: boolean;
  morningSicknessMode?: boolean;
  hospitalName?: string | null;
}

export interface GestationWeekGuide {
  week: number;
  trimester: Trimester;
  babySizeComparison: string;
  babySizeEmoji?: string;
  babyLengthMm: number;
  babyWeightG: number;
  fetalDevelopmentMd: string;
  momBodyChangesMd: string;
  reassuranceTipMd: string;
  dadActionTipMd: string;
  focusNutrients: string[];
  keyCheckupNote?: string;
}

export interface CurrentGestation {
  weeks: number;
  days: number;
  totalDays: number;
  daysUntilEdd: number;
  progressPercent: number;
  trimester: Trimester;
  weekGuide: GestationWeekGuide;
}

// ============================================================================
// 2. Individual Medical Directives, Allergies & Baseline Ledger
// ============================================================================

export type MedicalDirectiveCategory =
  | 'doctor_order'
  | 'allergy'
  | 'supplement_plan'
  | 'condition';

export interface MedicalDirective {
  id: string;
  category: MedicalDirectiveCategory;
  title: string;
  detailNote?: string | null;
  sourceMilestoneId?: string | null;
  isActive: boolean;
  createdAt: string;
  resolvedAt?: string | null;
}

export interface CreateDirectivePayload {
  category: MedicalDirectiveCategory;
  title: string;
  detailNote?: string | null;
  sourceMilestoneId?: string | null;
  isActive?: boolean;
}

export interface UpdateDirectivePayload {
  category?: MedicalDirectiveCategory;
  title?: string;
  detailNote?: string | null;
  isActive?: boolean;
  resolvedAt?: string | null;
}

// ============================================================================
// 3. Evidence-Based Food Safety Dictionary & Ingredient Scanner
// ============================================================================

export type FoodCategory =
  | '主食杂粮'
  | '肉禽蛋'
  | '水产海鲜'
  | '蔬菜菌菇'
  | '时令水果'
  | '饮品奶茶'
  | '零食调料'
  | '中药滋补';

export type TrafficLightLevel = 'green' | 'yellow' | 'red';

export type GiLevel = 'low' | 'medium' | 'high';

export type MercuryRiskLevel = 'low' | 'medium' | 'high_avoid';

export interface FoodSafetyItem {
  id: string;
  canonicalName: string;
  /** Space-separated Chinese aliases, full pinyin, and pinyin initials for <20ms offline search */
  aliasesPinyin: string;
  aliases?: string[];
  category: FoodCategory;
  pregnancyLevel: TrafficLightLevel;
  postpartumLevel: TrafficLightLevel;
  lactationLevel: TrafficLightLevel;
  giLevel: GiLevel | null;
  giValue?: number | null;
  mercuryRisk: MercuryRiskLevel;
  keyNutrients: string[];
  oneLineVerdict: string;
  safeConditionMd: string;
  medicalRationaleMd: string;
  authorityRefs: string;
  /** Optional real FDA Food Enforcement / CAERS mined recall & pathogen evidence */
  fdaRecallStatsMd?: string;
}

export interface FoodDictionaryResponse {
  versionHash: string;
  totalCount: number;
  aliasCount: number;
  items: FoodSafetyItem[];
}

// ============================================================================
// 3.5 Offline Medication & Skincare Safety Dictionary (FDA PLLR + Hale L1–L5)
// ============================================================================

export type MedSkincareKind = 'medication' | 'skincare';

export type MedSkincareCategory =
  | '退烧镇痛'
  | '感冒止咳'
  | '抗感染抗生素'
  | '胃肠止吐通便'
  | '过敏外用药'
  | '孕期补充剂'
  | '护肤保湿清洁'
  | '功效抗老祛痘'
  | '彩妆防晒美发';

export type HaleLactationCode = 'L1' | 'L2' | 'L3' | 'L4' | 'L5';

export interface MedSkincareItem {
  id: string;
  canonicalName: string;
  englishGenericName?: string;
  /** Space-separated Chinese aliases, English generic/brand names, full pinyin, and pinyin initials */
  aliasesPinyin: string;
  aliases?: string[];
  kind: MedSkincareKind;
  category: MedSkincareCategory;
  pregnancyLevel: TrafficLightLevel;
  t1Level: TrafficLightLevel;
  t2Level: TrafficLightLevel;
  t3Level: TrafficLightLevel;
  lactationLevel: TrafficLightLevel;
  haleCategory?: HaleLactationCode;
  requiresDoctorConsult: boolean;
  oneLineVerdict: string;
  trimesterDiffMd: string;
  safeUsageMd: string;
  fdaEvidenceMd: string;
  authorityRefs: string;
}

export interface MedSkincareDictionaryResponse {
  versionHash: string;
  total: number;
  items: MedSkincareItem[];
}

export interface WeekAudioManifestItem {
  week: number;
  title: string;
  url: string;
  durationSec: number;
  bytes: number;
  scriptPreview: string;
}

export type ScanType = 'package_label' | 'restaurant_menu' | 'dish_photo';

export type FlaggedRiskCategory =
  | 'microbial'
  | 'alcohol'
  | 'mercury'
  | 'caffeine'
  | 'sweetener'
  | 'sugar_sodium_transfat'
  | 'dairy_quality'
  | 'herb_pharmacological'
  | 'personal_allergy'
  | 'doctor_directive'
  | 'other';

export interface FlaggedIngredient {
  name: string;
  level: TrafficLightLevel;
  category?: FlaggedRiskCategory;
  reason: string;
  safeAlternative?: string;
}

export interface IngredientScan {
  id: string;
  clientUuid: string;
  imagePath?: string | null;
  productOrShopName?: string | null;
  scanType: ScanType;
  overallLevel: TrafficLightLevel;
  oneLineVerdict?: string;
  flaggedIngredients: FlaggedIngredient[];
  aiAdviceMd: string;
  takeoutNoteSuggestion?: string | null;
  recommendedDishes?: string[];
  createdAt: string;
}

export interface DietScanRequest {
  scanType: ScanType;
  imageBase64?: string;
  textQuery?: string;
  productOrShopName?: string;
  clientUuid: string;
  locale?: AppLocale;
}

export interface DietScanResponse {
  scan: IngredientScan;
  modelUsed?: string;
  redFlagAlert?: RedFlagAlert;
}

// ============================================================================
// 4. Six-Dimension Gentle Nourishment, Meal Logs & Recipes
// ============================================================================

export interface SixDimNourishment {
  /** 优质蛋白 (0.0 ~ 1.0+) */
  dimProtein: number;
  /** 叶酸与B族维生素 (0.0 ~ 1.0+) */
  dimFolateVit: number;
  /** 血红素铁 (0.0 ~ 1.0+) */
  dimHemeIron: number;
  /** 钙与维生素D (0.0 ~ 1.0+) */
  dimCalciumVd: number;
  /** DHA与优质健康脂肪 (0.0 ~ 1.0+) */
  dimDhaFat: number;
  /** 膳食纤维与足量饮水 (0.0 ~ 1.0+) */
  dimFiberWater: number;
}

export type MealSlot =
  | 'breakfast'
  | 'morning_snack'
  | 'lunch'
  | 'afternoon_snack'
  | 'dinner'
  | 'late_snack';

export interface ParsedMealFood {
  name: string;
  portionNote?: string;
  safetyLevel?: TrafficLightLevel;
  giLevel?: GiLevel;
}

export interface MealLog extends SixDimNourishment {
  id: string;
  clientUuid: string;
  eatenAt: string;
  mealSlot: MealSlot;
  rawInputText?: string | null;
  photoPath?: string | null;
  parsedFoods: ParsedMealFood[];
  giAssessment?: string | null;
  postMeal1hGlucose?: number | null;
  postMeal2hGlucose?: number | null;
  gentleTip?: string | null;
}

export interface CreateMealLogRequest {
  clientUuid: string;
  eatenAt?: string;
  mealSlot: MealSlot;
  rawInputText?: string;
  imageBase64?: string;
  postMeal1hGlucose?: number | null;
  postMeal2hGlucose?: number | null;
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  optional?: boolean;
}

export interface GeneratedRecipe {
  id: string;
  dishName: string;
  subtitle?: string;
  cravingMood: string;
  suitableTrimesters?: Trimester[];
  antiNauseaHighlight?: string;
  prepTimeMinutes: number;
  giLevel: GiLevel;
  keyNutrients: string[];
  nourishmentContribution?: Partial<SixDimNourishment>;
  ingredients: RecipeIngredient[];
  stepsMd: string;
  cookingSafetyNote: string;
  husbandPrepTip?: string;
}

export interface GenerateRecipesRequest {
  cravingMood: string;
  pantryItems?: string;
  locale?: AppLocale;
}

export interface GenerateRecipesResponse {
  recipes: GeneratedRecipe[];
  modelUsed?: string;
}

// ============================================================================
// 5. Partner Craving Wishes (Mom -> Dad Real-Time Collaboration)
// ============================================================================

export type PartnerWishStatus = 'wished' | 'shopping' | 'cooked';

export interface PartnerWish {
  id: string;
  dishName: string;
  recipeMd?: string | null;
  shoppingItems: string[];
  cookingSafetyNote?: string | null;
  status: PartnerWishStatus;
  createdAt: string;
}

export interface CreatePartnerWishRequest {
  dishName: string;
  recipeMd?: string | null;
  shoppingItems?: string[];
  cookingSafetyNote?: string | null;
}

export interface UpdatePartnerWishRequest {
  status?: PartnerWishStatus;
  shoppingItems?: string[];
  cookingSafetyNote?: string | null;
}

// ============================================================================
// 6. 40-Week Prenatal PLM Milestones & Trimester-Specific Lab Reports
// ============================================================================

export type MilestoneStatus = 'upcoming' | 'completed' | 'skipped';

export interface PrenatalMilestone {
  id: string;
  gestationalWeekMin: number;
  gestationalWeekMax: number;
  gestationalWindowLabel?: string;
  title: string;
  purposeSummary?: string;
  isCoreMandatory: boolean;
  scheduledDate?: string | null;
  requiresFasting: boolean;
  estimatedDuration?: string;
  prepChecklistMd: string;
  status: MilestoneStatus;
  doctorSummaryMd?: string | null;
  caldavUid: string;
  caldavEtag: string;
}

export interface UpdateMilestonePayload {
  scheduledDate?: string | null;
  requiresFasting?: boolean;
  status?: MilestoneStatus;
  doctorSummaryMd?: string | null;
}

export type LabReportKind =
  | 'ultrasound_b'
  | 'cbc_blood'
  | 'thyroid'
  | 'ogtt'
  | 'hcg_progesterone'
  | 'hepatic_renal'
  | 'coagulation'
  | 'urine'
  | 'gbs'
  | 'nipt_tang'
  | 'other';

export type LabMetricFlag =
  | 'normal'
  | 'physiological_pregnancy_change'
  | 'borderline_watch'
  | 'high'
  | 'low'
  | 'critical';

export interface ExtractedLabMetric {
  code: string;
  name: string;
  value: number | string;
  unit: string;
  nonPregRefRange?: string;
  pregRefRange: string;
  flag: LabMetricFlag;
  clinicalNote?: string;
}

export interface FetalBiometry {
  gestationalSacMm?: number | null;
  yolkSacPresent?: boolean | null;
  crlMm?: number | null;
  ntMm?: number | null;
  bpdMm?: number | null;
  hcMm?: number | null;
  acMm?: number | null;
  flMm?: number | null;
  efwG?: number | null;
  afiMm?: number | null;
  afvMm?: number | null;
  fhrBpm?: number | null;
  placentaGrade?: string | null;
  placentaPosition?: string | null;
  sdRatio?: number | null;
}

export interface LabReport {
  id: string;
  milestoneId?: string | null;
  reportDate: string;
  gestationalAgeDays: number;
  reportKind: LabReportKind;
  originalFiles: string[];
  extractedMetrics: ExtractedLabMetric[];
  fetalBiometry?: FetalBiometry | null;
  aiPlainExplanationMd?: string | null;
  generatedQuestions: string[];
  createdAt: string;
}

export interface AnalyzeLabReportRequest {
  milestoneId?: string | null;
  reportDate?: string;
  gestationalAgeDays?: number;
  reportKind?: LabReportKind;
  imageBase64?: string;
  rawText?: string;
  structuredMetricsInput?: Array<{
    code?: string;
    name: string;
    value: number | string;
    unit?: string;
  }>;
}

// ============================================================================
// 7. Maternal Vitals, WS/T 801-2022 Weight Curve, Fetal Kicks & Contractions
// ============================================================================

export type SupplementType =
  | 'folate'
  | 'iron'
  | 'calcium'
  | 'dha'
  | 'multivitamin'
  | 'vitamin_d';

export type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obese';

export interface WeightGainGuidance {
  bmiCategory: BmiCategory;
  bmiCategoryLabel: string;
  prePregnancyBmi: number;
  totalRecommendedMinKg: number;
  totalRecommendedMaxKg: number;
  currentWeekRecommendedMinKg: number;
  currentWeekRecommendedMaxKg: number;
  actualGainKg?: number | null;
  gentleFeedback: string;
}

export interface MaternalVital {
  id: string;
  recordedAt: string;
  weightKg?: number | null;
  bpSystolic?: number | null;
  bpDiastolic?: number | null;
  bodyTempC?: number | null;
  fastingGlucose?: number | null;
  waterCups?: number | null;
  supplementsTaken: SupplementType[];
  symptomsMoodNote?: string | null;
  weightGainGuidance?: WeightGainGuidance | null;
}

export interface RecordVitalRequest {
  recordedAt?: string;
  weightKg?: number | null;
  bpSystolic?: number | null;
  bpDiastolic?: number | null;
  bodyTempC?: number | null;
  fastingGlucose?: number | null;
  waterCups?: number | null;
  supplementsTaken?: SupplementType[];
  symptomsMoodNote?: string | null;
}

export interface RecordVitalResponse {
  vital: MaternalVital;
  weightGainGuidance?: WeightGainGuidance | null;
  supplementSpacingTip?: string | null;
  redFlagAlert?: RedFlagAlert;
}

export type KickSessionVerdict =
  | 'reassuring'
  | 'needs_attention_recheck'
  | 'in_progress';

export interface FetalKickSession {
  id: string;
  clientUuid: string;
  startedAt: string;
  endedAt?: string | null;
  /** Epoch milliseconds of every raw tap */
  rawTapTimestamps: number[];
  /** Auto-deduplicated effective movements (taps within 5 minutes merged into 1 cluster) */
  effectiveKickCount: number;
  durationMinutes: number;
  statusVerdict: KickSessionVerdict;
}

export interface SaveFetalKickRequest {
  clientUuid: string;
  startedAt: string;
  endedAt?: string | null;
  rawTapTimestamps: number[];
  durationMinutes?: number;
}

export interface ContractionLog {
  id: string;
  clientUuid: string;
  startedAt: string;
  endedAt: string;
  durationSec: number;
  intervalFromPrevSec?: number | null;
  /** 1 = painless tightening (Braxton Hicks) ~ 5 = intense labor contraction */
  painLevel: number;
  /** True when 5-1-1 active labor rule or preterm regular contraction rule triggers */
  alertTriggered: boolean;
  patternSummary?: string | null;
}

export interface SaveContractionRequest {
  clientUuid: string;
  startedAt: string;
  endedAt: string;
  painLevel?: number;
}

export interface SaveContractionResponse {
  contraction: ContractionLog;
  fiveOneOneReached: boolean;
  hospitalActionAdvice?: string | null;
  redFlagAlert?: RedFlagAlert;
}

// ============================================================================
// 8. Link-Rot-Proof Evidence Knowledge Base & 3-Bag Hospital Checklist
// ============================================================================

export type FactCheckBadge =
  | 'verified_guideline'
  | 'mixed_experience'
  | 'myth_warning';

export interface EvidenceArticle {
  id: string;
  sourceUrlOrOrigin?: string | null;
  title: string;
  cleanMarkdown: string;
  tags: string[];
  factCheckBadge: FactCheckBadge;
  factCheckSummaryMd: string;
  pmid?: string;
  doi?: string;
  evidenceLevel?: string;
  gestationStageTag?: string;
  createdAt: string;
}

export interface ClipKnowledgeRequest {
  url?: string;
  title?: string;
  rawText?: string;
  tags?: string[];
}

export type HospitalBagGroup = 'documents_bag' | 'mom_bag' | 'baby_bag';

export interface HospitalBagItem {
  id: string;
  bagGroup: HospitalBagGroup;
  itemName: string;
  quantitySpec: string;
  recommendedByWeek: number;
  storageLocationNote?: string | null;
  whyNeededNote?: string | null;
  isPacked: boolean;
}

export interface UpdateHospitalBagItemPayload {
  isPacked?: boolean;
  storageLocationNote?: string | null;
  quantitySpec?: string;
  itemName?: string;
}

// ============================================================================
// 9. Deterministic Obstetric Red-Flag Guardrails & Unified Inbox / Companion
// ============================================================================

export type RedFlagSeverity = 'urgent_er' | 'same_day_obstetrics' | 'info';

export type RedFlagCategory =
  | 'ectopic_pregnancy_risk'
  | 'vaginal_bleeding'
  | 'prom_fluid_leak'
  | 'preeclampsia_warning'
  | 'reduced_fetal_movement'
  | 'preterm_or_severe_pain'
  | 'high_fever_or_hyperemesis';

export interface RedFlagAlert {
  triggered: boolean;
  code?: string;
  category?: RedFlagCategory;
  severity: RedFlagSeverity;
  title: string;
  summaryMd?: string;
  immediateActions: string[];
  doNotActions?: string[];
  notifyPartnerSuggested: boolean;
}

export interface GuardrailCheckRequest {
  text?: string;
  gestationWeek?: number;
  vitals?: {
    bpSystolic?: number | null;
    bpDiastolic?: number | null;
    bodyTempC?: number | null;
    effectiveKickCount2h?: number | null;
  };
}

export interface InboxIngestRequest {
  clientUuid: string;
  text?: string;
  imageBase64?: string;
  url?: string;
  locale?: AppLocale;
}

export type InboxRouteTarget =
  | 'diet_scan'
  | 'meal_log'
  | 'lab_report'
  | 'vital_symptom'
  | 'knowledge_article'
  | 'milestone_schedule'
  | 'companion_reply';

export interface InboxIngestResponse {
  routedTo: InboxRouteTarget;
  summary: string;
  record: unknown;
  redFlagAlert?: RedFlagAlert;
}

export interface CompanionChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  redFlagAlert?: RedFlagAlert;
}

export type CompanionRouteMode = 'fast_companion' | 'medical_escalated';

export interface CompanionChatRequest {
  topicId?: string;
  message: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  locale?: AppLocale;
}

export interface CompanionChatResponse {
  topicId: string;
  reply: string;
  modelUsed?: string;
  routeMode?: CompanionRouteMode;
  latencyMs?: number;
  redFlagAlert?: RedFlagAlert;
}

export interface CompanionStreamMetaEvent {
  topicId: string;
  routeMode: CompanionRouteMode;
  targetModel: string;
  redFlagAlert?: RedFlagAlert;
}

export interface CompanionStreamDeltaEvent {
  delta: string;
}

export interface CompanionStreamDoneEvent {
  topicId: string;
  reply: string;
  modelUsed: string;
  routeMode: CompanionRouteMode;
  latencyMs: number;
  redFlagAlert?: RedFlagAlert;
}

// ============================================================================
// 10. Open Multi-Provider Best-of-Breed AI Router Configuration
// ============================================================================

export type ModelSlotKey =
  | 'clinical_rigor'
  | 'warm_companion'
  | 'nutrition_text'
  | 'fast_vision_scan';

export type ModelProviderType =
  | 'openai_responses'
  | 'openai_compatible'
  | 'anthropic_native'
  | 'gemini_native';

export interface ModelSlotConfig {
  slot: ModelSlotKey;
  label: string;
  description: string;
  provider: ModelProviderType;
  baseUrl: string;
  model: string;
  /** Write-only on PUT / POST test; never returned unmasked on GET */
  apiKey?: string;
  /** Masked key preview (e.g. "sk-***") returned by GET /api/settings/models */
  apiKeyMasked?: string;
  hasCustomKey: boolean;
  /** True when routed automatically through home LAN Sub2API fallback */
  usingFallback: boolean;
  temperature?: number;
  timeoutMs?: number;
  enabled: boolean;
}

export interface ModelRouterConfig {
  fallbackSub2ApiBaseUrl: string;
  fallbackConnected: boolean;
  ocrAvailable?: boolean;
  slots: Record<ModelSlotKey, ModelSlotConfig>;
  updatedAt: string;
}

export interface UpdateModelRouterRequest {
  fallbackSub2ApiBaseUrl?: string;
  slots?: Partial<Record<ModelSlotKey, Partial<ModelSlotConfig>>>;
}

export interface ModelSlotTestRequest {
  slot: ModelSlotKey;
  overrideConfig?: Partial<ModelSlotConfig>;
}

export interface ModelSlotTestResponse {
  slot: ModelSlotKey;
  ok: boolean;
  latencyMs: number;
  providerUsed: ModelProviderType;
  modelUsed: string;
  sampleReply?: string;
  error?: string;
}

// ============================================================================
// 11. Bootstrap, Certificate Onboarding, Sync Events & Backups
// ============================================================================

export interface TodaySummary {
  date?: string;
  mealLogs: MealLog[];
  nourishment?: SixDimNourishment;
  vitals: MaternalVital | null;
  effectiveKicksToday: number;
  nextMilestone: PrenatalMilestone | null;
}

export interface ModelStatusSummary {
  ready: boolean;
  sub2ApiConnected: boolean;
  ocrAvailable?: boolean;
  activeSlots: Record<
    ModelSlotKey,
    {
      provider: ModelProviderType;
      model: string;
      usingFallback: boolean;
    }
  >;
}

export interface BootstrapResponse {
  serverTime: string;
  seq: number;
  profile: PregnancyProfile;
  activeDirectives: MedicalDirective[];
  currentGestation: CurrentGestation;
  todaySummary: TodaySummary;
  partnerWishes: PartnerWish[];
  modelStatus: ModelStatusSummary;
}

export interface CertInfoResponse {
  httpsUrl: string;
  httpUrl: string;
  lanIp: string;
  mdnsHost: string;
  mobileconfigUrl: string;
  caldavUrl: string;
}

export type SyncEntityType =
  | 'profile'
  | 'directive'
  | 'meal_log'
  | 'ingredient_scan'
  | 'partner_wish'
  | 'prenatal_milestone'
  | 'lab_report'
  | 'maternal_vital'
  | 'fetal_kick'
  | 'contraction'
  | 'evidence_article'
  | 'hospital_bag_item'
  | 'emergency_alert'
  | 'model_config';

export type SyncOperation = 'create' | 'update' | 'delete' | 'alert';

export interface SyncEvent<TPayload = unknown> {
  seq: number;
  entityType: SyncEntityType;
  entityId: string;
  op: SyncOperation;
  payload: TPayload;
  createdAt: string;
}

export interface BackupSnapshotInfo {
  filename: string;
  filePath: string;
  sizeBytes: number;
  createdAt: string;
  mirroredToWindows?: boolean;
}

// ============================================================================
// 12. Shared Pure Clinical Math Utilities (Isomorphic Client + Server)
// ============================================================================

/**
 * Obstetric 5-minute cluster deduplication rule:
 * Consecutive taps within 5 minutes (300,000 ms) of the start of the current cluster
 * count as 1 single effective fetal movement episode.
 */
export function computeEffectiveKickClusters(
  rawTapTimestamps: number[],
  clusterWindowMs = 5 * 60 * 1000
): { effectiveKickCount: number; clusterStartTimestamps: number[] } {
  if (!rawTapTimestamps || rawTapTimestamps.length === 0) {
    return { effectiveKickCount: 0, clusterStartTimestamps: [] };
  }
  const sorted = [...rawTapTimestamps].filter((n) => Number.isFinite(n)).sort((a, b) => a - b);
  if (sorted.length === 0) {
    return { effectiveKickCount: 0, clusterStartTimestamps: [] };
  }
  const clusterStartTimestamps: number[] = [sorted[0]!];
  let lastClusterStart = sorted[0]!;
  for (let i = 1; i < sorted.length; i++) {
    const ts = sorted[i]!;
    if (ts - lastClusterStart >= clusterWindowMs) {
      clusterStartTimestamps.push(ts);
      lastClusterStart = ts;
    }
  }
  return {
    effectiveKickCount: clusterStartTimestamps.length,
    clusterStartTimestamps,
  };
}

/**
 * Evaluates 5-1-1 labor contraction pattern (or preterm regular contraction alert < 37w):
 * - At term (>=37w): contractions <= ~5.5 min (330s) apart, lasting >= 45-60s each, sustained over ~1h (or >=6 consecutive regular contractions).
 * - Preterm (<37w): >= 4 regular contractions within an hour.
 */
export function evaluateContractionPattern(
  recentLogsChronological: Array<{ startedAt: string; endedAt: string; durationSec: number }>,
  gestationWeek = 39
): {
  alertTriggered: boolean;
  fiveOneOneReached: boolean;
  patternSummary: string;
} {
  if (recentLogsChronological.length < 3) {
    return {
      alertTriggered: false,
      fiveOneOneReached: false,
      patternSummary: '继续平静记录宫缩起止时间，观察是否呈现规律缩短趋势。',
    };
  }
  const tail = recentLogsChronological.slice(-6);
  const intervalsSec: number[] = [];
  for (let i = 1; i < tail.length; i++) {
    const prevStart = Date.parse(tail[i - 1]!.startedAt);
    const currStart = Date.parse(tail[i]!.startedAt);
    if (Number.isFinite(prevStart) && Number.isFinite(currStart) && currStart > prevStart) {
      intervalsSec.push(Math.round((currStart - prevStart) / 1000));
    }
  }
  const avgDuration =
    tail.reduce((acc, item) => acc + item.durationSec, 0) / tail.length;
  const avgInterval =
    intervalsSec.length > 0
      ? intervalsSec.reduce((a, b) => a + b, 0) / intervalsSec.length
      : Infinity;

  if (gestationWeek < 37 && tail.length >= 4 && avgInterval <= 900) {
    return {
      alertTriggered: true,
      fiveOneOneReached: false,
      patternSummary: `当前未满37周（孕${gestationWeek}周），近期宫缩平均间隔约 ${Math.round(
        avgInterval / 60
      )} 分钟、持续约 ${Math.round(avgDuration)} 秒，呈规律趋势，建议尽快联系产科排查早产宫缩。`,
    };
  }

  const spanSec =
    (Date.parse(tail[tail.length - 1]!.endedAt) - Date.parse(tail[0]!.startedAt)) / 1000;
  const fiveOneOneReached =
    intervalsSec.length >= 4 &&
    avgInterval <= 330 &&
    avgDuration >= 45 &&
    (spanSec >= 2400 || tail.length >= 6);

  if (fiveOneOneReached) {
    return {
      alertTriggered: true,
      fiveOneOneReached: true,
      patternSummary: `已达临产「5-1-1」规律信号（平均每 ${(avgInterval / 60).toFixed(
        1
      )} 分钟一次，每次持续约 ${Math.round(avgDuration)} 秒），请从容拿上三袋待产包前往建档医院产科急诊。`,
    };
  }

  return {
    alertTriggered: false,
    fiveOneOneReached: false,
    patternSummary: `近期平均间隔约 ${
      Number.isFinite(avgInterval) ? (avgInterval / 60).toFixed(1) : '--'
    } 分钟，每次持续约 ${Math.round(avgDuration)} 秒；若休息换姿势后缓解多为假性宫缩。`,
  };
}
