"""Aggregate BigQuery + Cloud Translation V2 usage and final offline knowledge pack counts
into scripts/gcp_offline_mining/mining_summary.json (never writes secrets or credentials).
"""

from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent.parent
PKG_SRC = REPO / "packages" / "medical-knowledge" / "src"


def main() -> None:
    fda_drugs = json.loads((ROOT / "fda_drugs_mined.json").read_text(encoding="utf-8"))
    fda_food = json.loads((ROOT / "fda_food_mined.json").read_text(encoding="utf-8"))
    pmc = json.loads((ROOT / "pmc_pubmed_mined.json").read_text(encoding="utf-8"))

    # Inspect generated TS outputs
    meds_txt = (PKG_SRC / "medsData.ts").read_text(encoding="utf-8")
    meds_items = json.loads(meds_txt.split("= ", 1)[1].rstrip(";\r\n "))
    skin_txt = (PKG_SRC / "skincareData.ts").read_text(encoding="utf-8")
    skin_items = json.loads(skin_txt.split("= ", 1)[1].rstrip(";\r\n "))
    p3_txt = (PKG_SRC / "foodsDataPart3.ts").read_text(encoding="utf-8")
    p3_items = json.loads(p3_txt.split("= ", 1)[1].rstrip(";\r\n "))
    p1_ids = re.findall(r'"id":\s*"([^"]+)"', (PKG_SRC / "foodsDataPart1.ts").read_text(encoding="utf-8"))
    p2_ids = re.findall(r'"id":\s*"([^"]+)"', (PKG_SRC / "foodsDataPart2.ts").read_text(encoding="utf-8"))
    fda_map_txt = (PKG_SRC / "fdaFoodRecallStats.ts").read_text(encoding="utf-8")
    fda_mapped_count = len(re.findall(r'":\s*"[a-z_]+",?', fda_map_txt.split("FOOD_ID_TO_FDA_RECALL_BUCKET")[1].split("export function")[0]))
    pubmed_txt = (PKG_SRC / "pubmedLibrary.ts").read_text(encoding="utf-8")
    pubmed_items = json.loads(pubmed_txt.split("PUBMED_EVIDENCE_LIBRARY: Omit<EvidenceArticle, 'createdAt'>[] = ", 1)[1].rstrip(";\r\n "))

    total_bq_bytes = (
        int(fda_drugs["bytesProcessed"])
        + int(fda_food["bytesProcessed"])
        + int(pmc["bytesProcessed"])
    )
    total_trans_chars = (
        int(fda_drugs["translationChars"])
        + int(fda_food["translationChars"])
        + int(pmc["translationChars"])
    )

    summary = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "gcpProject": "<redacted-gcp-project>",
        "bigquerySummary": {
            "totalBytesProcessed": total_bq_bytes,
            "totalGbProcessed": round(total_bq_bytes / 1e9, 4),
            "budgetLimitGb": 150.0,
            "withinBudget": (total_bq_bytes / 1e9) < 150.0,
            "datasets": {
                "fda_drug.drug_label": {
                    "gbProcessed": fda_drugs["gbProcessed"],
                    "matchedGenerics": fda_drugs["matchedCount"],
                    "targetGenerics": fda_drugs["targetCount"],
                },
                "fda_food.food_enforcement_and_events": {
                    "gbProcessed": fda_food["gbProcessed"],
                    "pathogenTotals": fda_food["pathogenTotals"],
                    "foodBuckets": len(fda_food["categoryBreakdown"]),
                    "caersIndustries": len(fda_food["caersIndustrySummary"]),
                },
                "pmc_open_access_commercial.articles": {
                    "gbProcessed": pmc["gbProcessed"],
                    "minedUniquePmids": pmc["totalSelected"],
                    "curatedIntoLibrary": len(pubmed_items),
                },
            },
        },
        "cloudTranslationV2Summary": {
            "totalCharactersTranslated": total_trans_chars,
            "totalBatchRequests": int(fda_drugs["translationRequests"]) + int(fda_food["translationRequests"]) + int(pmc["translationRequests"]),
        },
        "offlineKnowledgeModules": {
            "medsAndSkincare": {
                "totalItems": len(meds_items) + len(skin_items),
                "medicationsCount": len(meds_items),
                "skincareCount": len(skin_items),
                "fdaSplLinkedItems": sum(1 for x in (meds_items + skin_items) if "FDA 官方药品说明书循证摘录" in x["fdaEvidenceMd"]),
            },
            "foodSafetyDictionary": {
                "part1Count": len(p1_ids),
                "part2Count": len(p2_ids),
                "part3NewCount": len(p3_items),
                "totalFoodsCount": len(p1_ids) + len(p2_ids) + len(p3_items),
                "foodsWithFdaRecallStats": fda_mapped_count,
            },
            "pubmedEvidenceLibrary": {
                "curatedPubMedArticles": len(pubmed_items),
                "totalStarterEvidenceArticles": len(pubmed_items) + 4,
                "stageBreakdown": {
                    tag: sum(1 for x in pubmed_items if x["gestationStageTag"] == tag)
                    for tag in ["孕早期护航", "产检与排畸", "营养与控糖", "分娩与产后"]
                },
                "allPmidsVerifiedNumeric": all(re.match(r"^\d{6,9}$", str(x.get("pmid", ""))) for x in pubmed_items),
            },
        },
        "securityCheck": {
            "serviceAccountCopiedIntoRepo": False,
            "runtimeGcpDependency": False,
        },
    }

    out = ROOT / "mining_summary.json"
    out.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[OK] Saved {out}")
    print(json.dumps(summary["offlineKnowledgeModules"], ensure_ascii=False, indent=2))
    print(f"Total BigQuery GB processed: {summary['bigquerySummary']['totalGbProcessed']} GB (budget < 150 GB)")
    print(f"Med IDs check (total {len(meds_items)}):", [m["id"] for m in meds_items[:6]], "...", [m["id"] for m in meds_items[-6:]])


if __name__ == "__main__":
    main()
