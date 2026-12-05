import type {
  BmiCategory,
  CurrentGestation,
  EvidenceArticle,
  ExtractedLabMetric,
  FlaggedIngredient,
  FoodCategory,
  FoodDictionaryResponse,
  FoodSafetyItem,
  GeneratedRecipe,
  GestationWeekGuide,
  HospitalBagGroup,
  HospitalBagItem,
  MedicalDirective,
  MedSkincareCategory,
  MedSkincareDictionaryResponse,
  MedSkincareItem,
  MedSkincareKind,
  PrenatalMilestone,
  RedFlagAlert,
  Trimester,
  TrafficLightLevel,
  WeightGainGuidance,
} from '@mombench/shared-contract';

export declare const FOOD_CATEGORIES: FoodCategory[];
export declare const FOOD_SAFETY_ITEMS: FoodSafetyItem[];
export declare const FOOD_SAFETY_DICTIONARY: FoodSafetyItem[];
export declare const FOOD_DICTIONARY_VERSION_HASH: string;

export declare function getFoodDictionaryStats(): {
  totalCount: number;
  aliasCount: number;
  byCategory: Record<FoodCategory, number>;
  byLevel: Record<TrafficLightLevel, number>;
};

export declare function buildFoodDictionaryResponse(): FoodDictionaryResponse;

export declare function searchFoodSafety(
  query?: string | null,
  options?: {
    category?: FoodCategory | '全部' | 'all' | string | null;
    level?: TrafficLightLevel | 'all' | string | null;
    limit?: number;
  }
): FoodSafetyItem[];

export declare const DEFAULT_TAKEOUT_PREGNANCY_NOTE: string;

export declare function scanIngredientsDeterministic(
  rawText: string,
  activeDirectives?: Array<{
    category: string;
    title: string;
    detailNote?: string | null;
  }>
): {
  overallLevel: TrafficLightLevel;
  oneLineVerdict: string;
  flaggedIngredients: FlaggedIngredient[];
  takeoutNoteSuggestion: string;
};

export declare const GESTATION_WEEK_GUIDES: GestationWeekGuide[];
export declare function getGestationWeekGuide(week: number): GestationWeekGuide;
export declare function formatDateYmd(date: Date): string;
export declare function computeEddFromLmp(lmpDate: string): string;
export declare function computeLmpFromEdd(eddDate: string): string;
export declare function computeDefaultWeek5Dates(referenceDate?: Date): {
  lmpDate: string;
  eddDate: string;
};
export declare function getTrimesterForWeek(weeks: number): Trimester;
export declare function computeCurrentGestation(
  eddDate: string,
  referenceDate?: Date | string,
  lmpDateFallback?: string | null
): CurrentGestation;

export declare const STANDARD_PRENATAL_MILESTONES: PrenatalMilestone[];
export declare function buildPrenatalMilestonesForLmp(lmpDate?: string | null): PrenatalMilestone[];
export declare const DEFAULT_WEEK5_DIRECTIVES: Omit<MedicalDirective, 'createdAt'>[];
export declare const EARLY_PREGNANCY_HCG_PROGESTERONE_GUIDE_MD: string;

export interface MaternalLabRangeSpec {
  code: string;
  canonicalName: string;
  aliases: string[];
  unit: string;
  nonPregRefRange: string;
  byTrimester: Record<
    Trimester,
    {
      min?: number;
      max?: number;
      refLabel: string;
      physiologicalLowFloor?: number;
      physiologicalHighCeiling?: number;
    }
  >;
  physiologicalExplanation: string;
  abnormalHighAdvice: string;
  abnormalLowAdvice: string;
}

export declare const MATERNAL_LAB_REFERENCE_RANGES: MaternalLabRangeSpec[];
export declare function evaluateMaternalLabMetric(input: {
  code?: string;
  name: string;
  value: number | string;
  unit?: string;
  gestationalAgeDays?: number;
  gestationWeek?: number;
}): ExtractedLabMetric;
export declare function generateDoctorQuestionsFromLab(
  metrics: ExtractedLabMetric[],
  gestationWeek: number
): string[];

export interface Wst801CategoryRule {
  category: BmiCategory;
  label: string;
  bmiMin: number;
  bmiMax: number;
  totalMinKg: number;
  totalMaxKg: number;
  t1MinKg: number;
  t1MaxKg: number;
  t2t3WeeklyMeanKg: number;
  t2t3WeeklyMinKg: number;
  t2t3WeeklyMaxKg: number;
}

export declare const WST_801_2022_RULES: Wst801CategoryRule[];
export declare function getWst801RuleForBmi(bmi: number): Wst801CategoryRule;
export declare function calculateWeightGainGuidance(params: {
  prePregnancyWeightKg: number;
  prePregnancyHeightCm: number;
  gestationWeek: number;
  currentWeightKg?: number | null;
  fetusCount?: number;
}): WeightGainGuidance;

export interface WeightGainBandPoint {
  week: number;
  minGainKg: number;
  maxGainKg: number;
  minWeightKg: number;
  maxWeightKg: number;
}
export declare function generateWeightGainBandCurve(params: {
  prePregnancyWeightKg: number;
  prePregnancyHeightCm: number;
  fetusCount?: number;
}): WeightGainBandPoint[];

export declare const HOSPITAL_BAG_GROUP_META: Record<
  HospitalBagGroup,
  { title: string; subtitle: string; badgeEmoji: string }
>;
export declare const DEFAULT_HOSPITAL_BAG_ITEMS: HospitalBagItem[];

export interface RedFlagVitalsInput {
  bpSystolic?: number | null;
  bpDiastolic?: number | null;
  bodyTempC?: number | null;
  effectiveKickCount2h?: number | null;
}

export declare function checkRedFlags(
  text?: string | null,
  vitals?: RedFlagVitalsInput | null,
  gestationWeek?: number
): RedFlagAlert;

export declare const FIRST_TRIMESTER_RECIPES: GeneratedRecipe[];
export declare const STARTER_EVIDENCE_ARTICLES: Omit<EvidenceArticle, 'createdAt'>[];

export type GestationStageTag = '孕早期护航' | '产检与排畸' | '营养与控糖' | '分娩与产后';
export declare const GESTATION_STAGE_TAGS: GestationStageTag[];
export declare const PUBMED_EVIDENCE_LIBRARY: Omit<EvidenceArticle, 'createdAt'>[];

export declare const FDA_FOOD_RECALL_BUCKETS: Record<string, string>;
export declare const FOOD_ID_TO_FDA_RECALL_BUCKET: Record<string, string>;
export declare function getFdaRecallStatsForFood(item: Pick<FoodSafetyItem, 'id'>): string | undefined;

export declare const MED_SKINCARE_CATEGORIES: MedSkincareCategory[];
export declare const MEDICATION_SAFETY_ITEMS: MedSkincareItem[];
export declare const SKINCARE_SAFETY_ITEMS: MedSkincareItem[];
export declare const MED_SKINCARE_ITEMS: MedSkincareItem[];
export declare const MED_SKINCARE_VERSION_HASH: string;
export declare function getMedSkincareVersionHash(): string;
export declare function buildMedSkincareDictionaryResponse(): MedSkincareDictionaryResponse;
export declare function searchMedSkincare(
  query?: string | null,
  options?: {
    kind?: MedSkincareKind | 'all' | '全部' | string | null;
    category?: MedSkincareCategory | 'all' | '全部' | string | null;
    level?: TrafficLightLevel | 'all' | string | null;
    limit?: number;
  }
): MedSkincareItem[];

export declare function compileMomProfileContextXml(params: {
  profile: {
    momNickname: string;
    fetusCount: number;
    morningSicknessMode: boolean;
    gdmControlMode: boolean;
    prePregnancyBmi?: number | null;
    hospitalName?: string | null;
  };
  gestation: {
    weeks: number;
    days: number;
    trimester: Trimester;
  };
  activeDirectives: Array<{
    category: string;
    title: string;
    detailNote?: string | null;
  }>;
}): string;
