"""Mine real FDA Food Recall Enforcement & Adverse Event (CAERS) statistics from
bigquery-public-data.fda_food.food_enforcement (20MB) and food_events (46MB),
aggregating Listeria monocytogenes, Salmonella, Clostridium botulinum, E. coli, and
heavy metals (Lead/Cadmium/Mercury) across pregnancy high-risk food categories.

Usage:
  uv run --with google-cloud-bigquery --with requests python scripts/gcp_offline_mining/mine_fda_food.py
"""

from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from gcp_utils import CloudTranslator, clean_whitespace, get_bq_client, run_bq_query, save_json, truncate_sentences

OUT_DIR = Path(__file__).resolve().parent
OUT_FILE = OUT_DIR / "fda_food_mined.json"


SQL_ENFORCEMENT_BY_CATEGORY = r"""
WITH tagged AS (
  SELECT
    event_id,
    classification,
    CAST(recall_initiation_date AS STRING) AS recall_date,
    CAST(report_date AS STRING) AS report_date,
    product_description,
    reason_for_recall,
    CASE
      WHEN REGEXP_CONTAINS(LOWER(reason_for_recall), r'listeria') THEN 'Listeria monocytogenes'
      WHEN REGEXP_CONTAINS(LOWER(reason_for_recall), r'salmonella') THEN 'Salmonella'
      WHEN REGEXP_CONTAINS(LOWER(reason_for_recall), r'botulin') THEN 'Clostridium botulinum'
      WHEN REGEXP_CONTAINS(LOWER(reason_for_recall), r'e\.\s*coli|escherichia') THEN 'E. coli'
      WHEN REGEXP_CONTAINS(LOWER(reason_for_recall), r'\blead\b|cadmium|mercury|arsenic|heavy metal') THEN 'Heavy Metals (Lead/Cadmium/Mercury)'
      WHEN REGEXP_CONTAINS(LOWER(reason_for_recall), r'cronobacter|hepatitis|norovirus|cyclospora|vibrio') THEN 'Other High-Risk Pathogen'
      ELSE 'Other'
    END AS hazard_group,
    CASE
      WHEN REGEXP_CONTAINS(LOWER(product_description), r'enoki') THEN 'enoki_mushroom'
      WHEN REGEXP_CONTAINS(LOWER(product_description), r'raw milk|unpasteurized|soft cheese|brie|camembert|queso fresco|cotija|blue cheese|feta|ricotta|goat cheese') THEN 'soft_cheese_raw_milk'
      WHEN REGEXP_CONTAINS(LOWER(product_description), r'cantaloupe|watermelon|honeydew|melon|pre-?cut|fresh[- ]cut|fruit cup|fruit salad|cut fruit|bagged salad|salad mix|lettuce|spinach') THEN 'precut_fruit_salad'
      WHEN REGEXP_CONTAINS(LOWER(product_description), r'deli|cold cut|salami|prosciutto|ham|bologna|turkey breast|roast beef|charcuterie|luncheon|hot dog|frankfurter|sausage|ready[- ]to[- ]eat.*(meat|poultry|chicken|pork|beef)') THEN 'deli_cold_cuts'
      WHEN REGEXP_CONTAINS(LOWER(product_description), r'smoked salmon|cold smoked|smoked fish|lox|trout|mackerel|sashimi|sushi|raw fish|tuna|seafood') THEN 'smoked_fish_seafood'
      WHEN REGEXP_CONTAINS(LOWER(product_description), r'oyster|clam|mussel|scallop|shellfish|crab|shrimp|prawn|lobster') THEN 'shellfish_crustacean'
      WHEN REGEXP_CONTAINS(LOWER(product_description), r'sprout|alfalfa|mung bean|clover sprout|broccoli sprout') THEN 'raw_sprouts'
      WHEN REGEXP_CONTAINS(LOWER(product_description), r'ice cream|gelato|sorbet|frozen yogurt|frozen dessert|popsicle') THEN 'ice_cream_frozen'
      WHEN REGEXP_CONTAINS(LOWER(product_description), r'cinnamon|turmeric|spice|chili powder|paprika|cumin|curry|coriander|seasoning|herb') THEN 'spices_cinnamon'
      WHEN REGEXP_CONTAINS(LOWER(product_description), r'\begg\b|\beggs\b|mayonnaise|tiramisu|cookie dough|batter') THEN 'eggs_raw_dough'
      WHEN REGEXP_CONTAINS(LOWER(product_description), r'peanut butter|almond butter|tahini|sesame|pistachio|walnut|cashew|macadamia') THEN 'nut_butter_sesame'
      WHEN REGEXP_CONTAINS(LOWER(product_description), r'honey|canned|jarred|vacuum[- ]pack|garlic in oil|pesto|pickled|fermented') THEN 'botulism_canned_honey'
      WHEN REGEXP_CONTAINS(LOWER(product_description), r'chocolate|cocoa|cacao|protein powder|baby food|applesauce|puree') THEN 'cocoa_heavy_metal_foods'
      ELSE 'other_food'
    END AS food_bucket
  FROM `bigquery-public-data.fda_food.food_enforcement`
  WHERE product_description IS NOT NULL AND reason_for_recall IS NOT NULL
)
SELECT
  food_bucket,
  hazard_group,
  COUNT(*) AS recall_count,
  COUNTIF(classification = 'Class I') AS class1_count,
  MIN(recall_date) AS earliest_date,
  MAX(recall_date) AS latest_date,
  ARRAY_AGG(
    STRUCT(recall_date, classification, SUBSTR(product_description, 1, 180) AS product, SUBSTR(reason_for_recall, 1, 220) AS reason)
    ORDER BY recall_date DESC
    LIMIT 3
  ) AS recent_examples
FROM tagged
WHERE food_bucket != 'other_food' AND hazard_group != 'Other'
GROUP BY food_bucket, hazard_group
ORDER BY food_bucket, recall_count DESC
"""

SQL_PATHOGEN_TOTALS = r"""
SELECT
  CASE
    WHEN REGEXP_CONTAINS(LOWER(reason_for_recall), r'listeria') THEN 'Listeria monocytogenes'
    WHEN REGEXP_CONTAINS(LOWER(reason_for_recall), r'salmonella') THEN 'Salmonella'
    WHEN REGEXP_CONTAINS(LOWER(reason_for_recall), r'botulin') THEN 'Clostridium botulinum'
    WHEN REGEXP_CONTAINS(LOWER(reason_for_recall), r'e\.\s*coli|escherichia') THEN 'E. coli'
    WHEN REGEXP_CONTAINS(LOWER(reason_for_recall), r'\blead\b|cadmium|mercury|arsenic|heavy metal') THEN 'Heavy Metals (Lead/Cadmium/Mercury)'
    ELSE 'Other'
  END AS hazard_group,
  COUNT(*) AS total_recalls,
  COUNTIF(classification = 'Class I') AS class1_recalls,
  MIN(CAST(recall_initiation_date AS STRING)) AS earliest_date,
  MAX(CAST(recall_initiation_date AS STRING)) AS latest_date
FROM `bigquery-public-data.fda_food.food_enforcement`
WHERE reason_for_recall IS NOT NULL
GROUP BY hazard_group
HAVING hazard_group != 'Other'
ORDER BY total_recalls DESC
"""

SQL_CAERS_EVENTS = r"""
SELECT
  products_industry_name AS industry,
  COUNT(*) AS event_count,
  COUNTIF(REGEXP_CONTAINS(LOWER(COALESCE(outcomes, '')), r'hospitalization|life threatening|death|congenital')) AS serious_count,
  COUNTIF(REGEXP_CONTAINS(LOWER(COALESCE(reactions, '')), r'abortion|stillbirth|premature|pregnancy|fetal|listeriosis|salmonellosis|botulism|lead|mercury')) AS pregnancy_or_pathogen_hits
FROM `bigquery-public-data.fda_food.food_events`
WHERE products_industry_name IS NOT NULL
  AND REGEXP_CONTAINS(
    LOWER(products_industry_name),
    r'cheese|milk|dairy|fishery|seafood|fruit|vegetable|ice cream|spice|egg|nut|dietary|vit/min|supplement|meat|salad|baby'
  )
GROUP BY industry
ORDER BY event_count DESC
LIMIT 20
"""


def main() -> None:
    client = get_bq_client()
    total_bytes = 0

    pathogen_rows, b1 = run_bq_query(client, SQL_PATHOGEN_TOTALS, "fda_food.pathogen_totals", max_gb=0.5)
    total_bytes += b1
    cat_rows, b2 = run_bq_query(client, SQL_ENFORCEMENT_BY_CATEGORY, "fda_food.enforcement_by_category", max_gb=0.5)
    total_bytes += b2
    caers_rows, b3 = run_bq_query(client, SQL_CAERS_EVENTS, "fda_food.caers_events_summary", max_gb=0.5)
    total_bytes += b3

    # Group by food_bucket
    buckets: dict[str, dict[str, Any]] = {}
    examples_to_translate: list[str] = []
    example_refs: list[dict[str, Any]] = []

    for row in cat_rows:
        bucket = row["food_bucket"]
        b = buckets.setdefault(
            bucket,
            {
                "foodBucket": bucket,
                "totalHazardRecalls": 0,
                "totalClass1Recalls": 0,
                "hazards": [],
            },
        )
        b["totalHazardRecalls"] += int(row["recall_count"])
        b["totalClass1Recalls"] += int(row["class1_count"])
        examples_clean = []
        for ex in row.get("recent_examples") or []:
            ex_obj = {
                "recallDate": ex.get("recall_date") or "",
                "classification": ex.get("classification") or "",
                "productEn": truncate_sentences(ex.get("product"), 140),
                "reasonEn": truncate_sentences(ex.get("reason"), 160),
            }
            examples_clean.append(ex_obj)
            # Translate top 1 example per (bucket, hazard) to keep translation crisp
            if len(examples_clean) == 1:
                examples_to_translate.append(f"{ex_obj['productEn']} — {ex_obj['reasonEn']}")
                example_refs.append(ex_obj)

        b["hazards"].append(
            {
                "hazard": row["hazard_group"],
                "recallCount": int(row["recall_count"]),
                "class1Count": int(row["class1_count"]),
                "earliestDate": row["earliest_date"],
                "latestDate": row["latest_date"],
                "recentExamples": examples_clean,
            }
        )

    translator = CloudTranslator()
    print(f"[Translate V2] Translating {len(examples_to_translate)} representative FDA food recall examples to zh-CN...")
    zh_examples = translator.translate_batch(examples_to_translate)
    for ex_obj, zh in zip(example_refs, zh_examples):
        ex_obj["summaryZh"] = clean_whitespace(zh)

    payload = {
        "minedAt": datetime.now(timezone.utc).isoformat(),
        "datasets": [
            "bigquery-public-data.fda_food.food_enforcement",
            "bigquery-public-data.fda_food.food_events",
        ],
        "bytesProcessed": total_bytes,
        "gbProcessed": round(total_bytes / 1e9, 4),
        "translationChars": translator.total_chars,
        "translationRequests": translator.total_requests,
        "pathogenTotals": pathogen_rows,
        "categoryBreakdown": buckets,
        "caersIndustrySummary": caers_rows,
    }
    save_json(OUT_FILE, payload)
    print(f"[OK] Saved FDA food enforcement + CAERS summary across {len(buckets)} food buckets -> {OUT_FILE.name}")


if __name__ == "__main__":
    main()
