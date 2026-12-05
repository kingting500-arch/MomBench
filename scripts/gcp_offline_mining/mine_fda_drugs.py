"""Mine authoritative FDA PLLR pregnancy, lactation, and boxed warning excerpts from
bigquery-public-data.fda_drug.drug_label and translate key summaries to Chinese via
GCP Cloud Translation V2.

Usage:
  uv run --with google-cloud-bigquery --with requests python scripts/gcp_offline_mining/mine_fda_drugs.py
"""

from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from gcp_utils import CloudTranslator, clean_whitespace, get_bq_client, run_bq_query, save_json, truncate_sentences

OUT_DIR = Path(__file__).resolve().parent
OUT_FILE = OUT_DIR / "fda_drugs_mined.json"

# 115 high-frequency pregnancy, lactation, OTC, Rx, and dermatological generics
TARGET_GENERICS: list[str] = [
    # 退烧镇痛 (Fever / Pain)
    "ACETAMINOPHEN",
    "IBUPROFEN",
    "NAPROXEN",
    "ASPIRIN",
    "CELECOXIB",
    "DICLOFENAC",
    "INDOMETHACIN",
    "KETOROLAC",
    "MELOXICAM",
    "TRAMADOL",
    "CODEINE",
    "SUMATRIPTAN",
    "LIDOCAINE",
    # 感冒止咳 (Cold / Cough / Nasal)
    "PSEUDOEPHEDRINE",
    "PHENYLEPHRINE",
    "DEXTROMETHORPHAN",
    "GUAIFENESIN",
    "OXYMETAZOLINE",
    "OSELTAMIVIR",
    "BENZONATATE",
    "BROMHEXINE",
    "ACETYLCYSTEINE",
    "MENTHOL",
    "FLUTICASONE",
    "MOMETASONE",
    "BUDESONIDE",
    "ALBUTEROL",
    "IPRATROPIUM",
    "MONTELUKAST",
    # 抗感染抗生素 (Antibiotics / Antivirals / Antifungals)
    "AMOXICILLIN",
    "AMPICILLIN",
    "PENICILLIN",
    "CEPHALEXIN",
    "CEFUROXIME",
    "CEFTRIAXONE",
    "CEFDINIR",
    "AZITHROMYCIN",
    "ERYTHROMYCIN",
    "CLARITHROMYCIN",
    "CLINDAMYCIN",
    "NITROFURANTOIN",
    "FOSFOMYCIN",
    "METRONIDAZOLE",
    "FLUCONAZOLE",
    "CLOTRIMAZOLE",
    "MICONAZOLE",
    "TERBINAFINE",
    "NYSTATIN",
    "ACYCLOVIR",
    "VALACYCLOVIR",
    "TETRACYCLINE",
    "DOXYCYCLINE",
    "MINOCYCLINE",
    "CIPROFLOXACIN",
    "LEVOFLOXACIN",
    "MOXIFLOXACIN",
    "TRIMETHOPRIM",
    "SULFAMETHOXAZOLE",
    "GENTAMICIN",
    "RIBAVIRIN",
    # 胃肠止吐通便 (GI / Antiemetics / Laxatives)
    "DOXYLAMINE",
    "PYRIDOXINE",
    "ONDANSETRON",
    "METOCLOPRAMIDE",
    "PROMETHAZINE",
    "DIMENHYDRINATE",
    "MECLIZINE",
    "OMEPRAZOLE",
    "PANTOPRAZOLE",
    "ESOMEPRAZOLE",
    "FAMOTIDINE",
    "SUCRALFATE",
    "CALCIUM CARBONATE",
    "ALUMINUM HYDROXIDE",
    "SIMETHICONE",
    "LACTULOSE",
    "POLYETHYLENE GLYCOL",
    "DOCUSATE",
    "PSYLLIUM",
    "SENNA",
    "BISACODYL",
    "CASTOR OIL",
    "LOPERAMIDE",
    "BISMUTH SUBSALICYLATE",
    # 过敏与外用药 (Allergy & Topical)
    "LORATADINE",
    "CETIRIZINE",
    "LEVOCETIRIZINE",
    "FEXOFENADINE",
    "CHLORPHENIRAMINE",
    "DIPHENHYDRAMINE",
    "HYDROXYZINE",
    "HYDROCORTISONE",
    "TRIAMCINOLONE",
    "CLOBETASOL",
    "MUPIROCIN",
    "BACITRACIN",
    "CALAMINE",
    "PRAMOXINE",
    "KETOCONAZOLE",
    # 慢病/产科常用药/禁忌药 (Endocrine / OB / High-Risk)
    "LEVOTHYROXINE",
    "PROPYLTHIOURACIL",
    "METHIMAZOLE",
    "LABETALOL",
    "NIFEDIPINE",
    "METHYLDOPA",
    "LISINOPRIL",
    "LOSARTAN",
    "METFORMIN",
    "INSULIN",
    "GLYBURIDE",
    "PROGESTERONE",
    "ENOXAPARIN",
    "WARFARIN",
    "VALPROIC ACID",
    "CARBAMAZEPINE",
    "LAMOTRIGINE",
    "SERTRALINE",
    "FLUOXETINE",
    "PAROXETINE",
    "MISOPROSTOL",
    "METHOTREXATE",
    "ATORVASTATIN",
    "URSODIOL",
    # 皮肤/医美处方成分 (Dermatology / Skincare Actives in FDA)
    "ISOTRETINOIN",
    "TRETINOIN",
    "ADAPALENE",
    "TAZAROTENE",
    "SALICYLIC ACID",
    "BENZOYL PEROXIDE",
    "AZELAIC ACID",
    "HYDROQUINONE",
    "MINOXIDIL",
    "FINASTERIDE",
    "ZINC OXIDE",
    "TITANIUM DIOXIDE",
    "FOLIC ACID",
    "FERROUS SULFATE",
    "CHOLECALCIFEROL",
]


def build_sql() -> str:
    # Build regex matching any target generic inside openfda_generic_name or openfda_substance_name
    escaped = [g.replace(" ", r"\s+") for g in TARGET_GENERICS]
    pattern = r"(?i)\b(" + "|".join(escaped) + r")\b"
    # Single-pass query selecting ONLY the needed columns (well under 1.2GB scan)
    return f"""
    WITH matched AS (
      SELECT
        UPPER(COALESCE(openfda_generic_name, openfda_substance_name, '')) AS generic_raw,
        COALESCE(openfda_brand_name, '') AS brand_name,
        COALESCE(openfda_route, '') AS route,
        effective_time,
        id AS spl_id,
        pregnancy,
        pregnancy_or_breast_feeding,
        nursing_mothers,
        boxed_warning,
        CASE
          WHEN pregnancy IS NOT NULL AND LENGTH(pregnancy) > 120 THEN 4
          WHEN pregnancy_or_breast_feeding IS NOT NULL AND LENGTH(pregnancy_or_breast_feeding) > 40 THEN 3
          WHEN nursing_mothers IS NOT NULL THEN 2
          ELSE 1
        END AS richness_score,
        CASE
          WHEN REGEXP_CONTAINS(UPPER(COALESCE(openfda_generic_name, '')), r'^[A-Z0-9 -]+$')
               AND NOT REGEXP_CONTAINS(UPPER(COALESCE(openfda_generic_name, '')), r',| AND |/')
          THEN 2 ELSE 1
        END AS single_ingredient_score
      FROM `bigquery-public-data.fda_drug.drug_label`
      WHERE (openfda_generic_name IS NOT NULL OR openfda_substance_name IS NOT NULL)
        AND (pregnancy IS NOT NULL OR pregnancy_or_breast_feeding IS NOT NULL OR nursing_mothers IS NOT NULL OR boxed_warning IS NOT NULL)
        AND REGEXP_CONTAINS(COALESCE(openfda_generic_name, openfda_substance_name, ''), r'{pattern}')
    ),
    exploded AS (
      SELECT
        target_generic,
        generic_raw,
        brand_name,
        route,
        CAST(effective_time AS STRING) AS effective_time,
        spl_id,
        pregnancy,
        pregnancy_or_breast_feeding,
        nursing_mothers,
        boxed_warning,
        ROW_NUMBER() OVER (
          PARTITION BY target_generic
          ORDER BY
            CASE WHEN generic_raw = target_generic THEN 3
                 WHEN STARTS_WITH(generic_raw, target_generic) THEN 2
                 ELSE 1 END DESC,
            single_ingredient_score DESC,
            richness_score DESC,
            effective_time DESC
        ) AS rn
      FROM matched
      CROSS JOIN UNNEST({TARGET_GENERICS!r}) AS target_generic
      WHERE REGEXP_CONTAINS(generic_raw, CONCAT(r'\\b', REPLACE(target_generic, ' ', r'\\s+'), r'\\b'))
    )
    SELECT
      target_generic,
      generic_raw,
      brand_name,
      route,
      effective_time,
      spl_id,
      SUBSTR(COALESCE(pregnancy, ''), 1, 1400) AS pregnancy,
      SUBSTR(COALESCE(pregnancy_or_breast_feeding, ''), 1, 800) AS pregnancy_or_breast_feeding,
      SUBSTR(COALESCE(nursing_mothers, ''), 1, 800) AS nursing_mothers,
      SUBSTR(COALESCE(boxed_warning, ''), 1, 700) AS boxed_warning
    FROM exploded
    WHERE rn = 1
    ORDER BY target_generic
    """


def main() -> None:
    client = get_bq_client()
    sql = build_sql()
    rows, bytes_processed = run_bq_query(client, sql, label="fda_drug.drug_label_pregnancy_pllr", max_gb=5.0)

    translator = CloudTranslator()
    records: list[dict[str, Any]] = []
    en_preg_snippets: list[str] = []
    en_lact_snippets: list[str] = []
    en_box_snippets: list[str] = []

    for r in rows:
        preg_raw = r.get("pregnancy") or r.get("pregnancy_or_breast_feeding") or ""
        preg_excerpt = truncate_sentences(preg_raw, 360)
        lact_excerpt = truncate_sentences(r.get("nursing_mothers") or "", 220)
        box_excerpt = truncate_sentences(r.get("boxed_warning") or "", 240)
        en_preg_snippets.append(preg_excerpt)
        en_lact_snippets.append(lact_excerpt)
        en_box_snippets.append(box_excerpt)
        records.append(
            {
                "generic": r["target_generic"],
                "matchedGenericName": clean_whitespace(r.get("generic_raw")),
                "brandName": clean_whitespace(r.get("brand_name")),
                "route": clean_whitespace(r.get("route")),
                "effectiveTime": r.get("effective_time") or "",
                "splId": r.get("spl_id") or "",
                "pregnancyEn": preg_excerpt,
                "lactationEn": lact_excerpt,
                "boxedWarningEn": box_excerpt,
            }
        )

    print(f"[Translate V2] Translating {len(records)} FDA drug pregnancy/lactation/boxed warning excerpts to zh-CN...")
    zh_preg = translator.translate_batch(en_preg_snippets)
    zh_lact = translator.translate_batch(en_lact_snippets)
    zh_box = translator.translate_batch(en_box_snippets)

    for rec, zp, zl, zb in zip(records, zh_preg, zh_lact, zh_box):
        rec["pregnancyZh"] = zp
        rec["lactationZh"] = zl
        rec["boxedWarningZh"] = zb

    missing = sorted(set(TARGET_GENERICS) - {r["generic"] for r in records})
    payload = {
        "minedAt": datetime.now(timezone.utc).isoformat(),
        "dataset": "bigquery-public-data.fda_drug.drug_label",
        "bytesProcessed": bytes_processed,
        "gbProcessed": round(bytes_processed / 1e9, 4),
        "translationChars": translator.total_chars,
        "translationRequests": translator.total_requests,
        "targetCount": len(TARGET_GENERICS),
        "matchedCount": len(records),
        "missingGenerics": missing,
        "items": records,
    }
    save_json(OUT_FILE, payload)
    print(f"[OK] Saved {len(records)} FDA drug PLLR records -> {OUT_FILE.name} (missing: {len(missing)}: {missing[:10]})")


if __name__ == "__main__":
    main()
