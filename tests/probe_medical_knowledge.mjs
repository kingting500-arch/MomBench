import * as mk from '../packages/medical-knowledge/src/index.ts';

const allValues = Object.values(mk);

let foods = mk.FOOD_SAFETY_DICTIONARY || mk.FOOD_SAFETY_ITEMS || mk.FOOD_SAFETY_DICT || mk.FOODS || mk.foods;
if (!Array.isArray(foods)) {
  foods = allValues.find(
    (v) => Array.isArray(v) && v.length > 50 && v[0] && ('pregnancyLevel' in v[0] || 'canonicalName' in v[0])
  );
}

let guides = mk.GESTATION_WEEK_GUIDES || mk.GESTATION_GUIDE || mk.GESTATION_GUIDES || mk.gestationGuide;
if (!guides) {
  guides = allValues.find(
    (v) =>
      (Array.isArray(v) && v.length >= 40 && v[0] && ('fetalDevelopmentMd' in v[0] || 'babySizeComparison' in v[0])) ||
      (typeof v === 'object' && v && v[5] && ('babySizeComparison' in v[5] || 'fetalDevelopmentMd' in v[5]))
  );
}

let milestones = mk.STANDARD_PRENATAL_MILESTONES || mk.PRENATAL_MILESTONES || mk.prenatalMilestones;
if (!Array.isArray(milestones)) {
  milestones = allValues.find(
    (v) => Array.isArray(v) && v.length >= 8 && v[0] && ('prepChecklistMd' in v[0] || 'gestationalWeekMin' in v[0])
  );
}

let bagItems = mk.DEFAULT_HOSPITAL_BAG_ITEMS || mk.HOSPITAL_BAG_ITEMS || mk.hospitalBagItems;
if (!Array.isArray(bagItems)) {
  bagItems = allValues.find((v) => Array.isArray(v) && v.length >= 6 && v[0] && ('bagGroup' in v[0] || 'itemName' in v[0]));
}

console.log(
  JSON.stringify({
    exportedKeys: Object.keys(mk),
    foods: foods || [],
    guides: guides || null,
    milestones: milestones || [],
    bagItems: bagItems || [],
    hasCheckRedFlags: typeof mk.checkRedFlags === 'function',
  })
);
