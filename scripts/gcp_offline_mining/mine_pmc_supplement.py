"""Supplement pmc_pubmed_mined.json with 9 targeted clinical PMIDs for anomaly ultrasound,
GDM low-GI diet, epidural labor analgesia, Listeria food safety, and calcium supplementation
using a cheap metadata-only BigQuery scan (~0.42 GB) + Cloud Translation V2.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from gcp_utils import CloudTranslator, clean_whitespace, get_bq_client, run_bq_query, save_json

OUT_FILE = Path(__file__).resolve().parent / "pmc_pubmed_mined.json"

EXTRA_TOPICS: list[dict[str, Any]] = [
    {
        "topicKey": "anomaly_ultrasound",
        "stageTag": "产检与排畸",
        "label": "孕中期大排畸系统超声与胎儿结构筛查",
        "regex": r"(ultrasound|echocardiography|sonograph).*(fetal anomal|congenital heart|fetal anatom|second trimester|mid-?trimester).*(review|meta-analysis|guideline|screening|detection|accuracy)",
        "exclude": r"animal|deep learning|artificial intelligence|machine learning|protocol|corticosteroid|antiphospholipid",
        "targetCount": 3,
    },
    {
        "topicKey": "ogtt_gdm_low_gi",
        "stageTag": "营养与控糖",
        "label": "75g OGTT糖耐筛查与妊娠期糖尿病(GDM)低GI饮食运动干预",
        "regex": r"(gestational diabetes).*(glycemic index|low-?gi|diet|exercise|lifestyle|nutrition|ogtt).*(systematic review|meta-analysis|randomized|trial|guideline)",
        "exclude": r"telomere|placenta|student|protocol|rat|mouse|microbiota|vitamin d|selenium|zinc|probiotic",
        "targetCount": 3,
    },
    {
        "topicKey": "epidural_labor_analgesia",
        "stageTag": "分娩与产后",
        "label": "硬膜外无痛分娩安全与产程影响",
        "regex": r"(epidural analgesia|neuraxial analgesia|labor analgesia).*(labor|labour|delivery|cesarean|breastfeeding|maternal).*(systematic review|meta-analysis|cochrane|randomized|guideline)",
        "exclude": r"dexmedetomidine|remifentanil|sufentanil|ropivacaine|protocol|case report|cancer",
        "targetCount": 2,
    },
    {
        "topicKey": "listeria_fish_calcium",
        "stageTag": "营养与控糖",
        "label": "孕期李斯特菌防控、低汞深海鱼DHA与钙剂补充",
        "regex": r"((listeria|listeriosis).*(pregnan|maternal)|(calcium supplementation|omega-?3|docosahexaenoic).*(pregnan|preeclampsia|preterm|leg cramp)).*(systematic review|meta-analysis|cochrane|guideline|review)",
        "exclude": r"protocol|rat|mouse|africa|ethiopia|infant formula|nicu|preterm infant",
        "targetCount": 3,
    },
]


def main() -> None:
    existing = json.loads(OUT_FILE.read_text(encoding="utf-8"))
    seen_pmids = {str(x["pmid"]) for x in existing["items"]}

    when_clauses = []
    for t in EXTRA_TOPICS:
        inc = t["regex"].replace("\\", "\\\\").replace("'", "\\'")
        exc = t["exclude"].replace("\\", "\\\\").replace("'", "\\'")
        when_clauses.append(
            f"WHEN REGEXP_CONTAINS(LOWER(title), r'{inc}') AND NOT REGEXP_CONTAINS(LOWER(title), r'{exc}') THEN '{t['topicKey']}'"
        )
    case_sql = "\n        ".join(when_clauses)

    sql = f"""
    WITH candidates AS (
      SELECT
        pmid,
        pmc_id,
        title,
        article_citation,
        CASE
          {case_sql}
          ELSE NULL
        END AS topic_key,
        CASE
          WHEN REGEXP_CONTAINS(LOWER(title), r'guideline|consensus|cochrane|umbrella') THEN 5
          WHEN REGEXP_CONTAINS(LOWER(title), r'meta-analysis|systematic review') THEN 4
          WHEN REGEXP_CONTAINS(LOWER(title), r'randomized|randomised|clinical trial') THEN 3
          ELSE 1
        END AS evidence_rank,
        SAFE_CAST(REGEXP_EXTRACT(article_citation, r'(20[12][0-9])') AS INT64) AS pub_year
      FROM `bigquery-public-data.pmc_open_access_commercial.articles`
      WHERE LOWER(COALESCE(CAST(retracted AS STRING), 'no')) IN ('no', 'false', '0')
        AND pmid IS NOT NULL
        AND REGEXP_CONTAINS(pmid, r'^[0-9]{{6,9}}$')
        AND title IS NOT NULL
        AND LENGTH(title) BETWEEN 25 AND 240
        AND article_citation IS NOT NULL
        AND NOT REGEXP_CONTAINS(LOWER(title), r'rat|mouse|mice|protocol|case report|covid-19|sars-cov-2')
    ),
    ranked AS (
      SELECT *, ROW_NUMBER() OVER (PARTITION BY topic_key ORDER BY evidence_rank DESC, COALESCE(pub_year, 2000) DESC) AS rn
      FROM candidates
      WHERE topic_key IS NOT NULL AND COALESCE(pub_year, 2010) >= 2015
    )
    SELECT topic_key, pmid, pmc_id, title, article_citation, pub_year, evidence_rank
    FROM ranked
    WHERE rn <= 6
    ORDER BY topic_key, rn
    """

    client = get_bq_client()
    rows, b_add = run_bq_query(client, sql, "pmc.supplement_metadata", max_gb=3.0)

    tmap = {t["topicKey"]: t for t in EXTRA_TOPICS}
    counts: dict[str, int] = {}
    added: list[dict[str, Any]] = []
    for r in rows:
        tk = r["topic_key"]
        pmid = str(r["pmid"]).strip()
        if pmid in seen_pmids or counts.get(tk, 0) >= tmap[tk]["targetCount"]:
            continue
        seen_pmids.add(pmid)
        counts[tk] = counts.get(tk, 0) + 1
        rank = int(r.get("evidence_rank") or 1)
        ev_level = (
            "临床指南 / Cochrane系统综述 (Level Ia)"
            if rank >= 5
            else "系统综述 / Meta分析 (Level Ia)"
            if rank == 4
            else "随机对照试验 (RCT · Level Ib)"
            if rank == 3
            else "同行评议临床研究 (Peer-Reviewed)"
        )
        added.append(
            {
                "topicKey": tk,
                "stageTag": tmap[tk]["stageTag"],
                "topicLabel": tmap[tk]["label"],
                "pmid": pmid,
                "pmcId": r.get("pmc_id") or "",
                "pubmedUrl": f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/",
                "titleEn": clean_whitespace(r.get("title")),
                "articleCitation": clean_whitespace(r.get("article_citation")),
                "pubYear": r.get("pub_year"),
                "evidenceLevel": ev_level,
                "doi": "",
                "abstractEn": "",
                "abstractZh": "",
            }
        )

    translator = CloudTranslator()
    zh_titles = translator.translate_batch([a["titleEn"] for a in added])
    for a, zt in zip(added, zh_titles):
        a["titleZh"] = zt

    existing["items"].extend(added)
    existing["totalSelected"] = len(existing["items"])
    existing["bytesProcessed"] = int(existing["bytesProcessed"]) + b_add
    existing["gbProcessed"] = round(existing["bytesProcessed"] / 1e9, 4)
    existing["translationChars"] = int(existing["translationChars"]) + translator.total_chars
    existing["translationRequests"] = int(existing["translationRequests"]) + translator.total_requests
    for k, v in counts.items():
        existing["topicCounts"][k] = existing["topicCounts"].get(k, 0) + v
    save_json(OUT_FILE, existing)
    print(f"[OK] Added {len(added)} supplemental PMIDs ({counts}); total now {existing['totalSelected']} ({existing['gbProcessed']} GB)")
    for a in added:
        print(f"  + [{a['topicKey']}] PMID {a['pmid']} | {a['titleEn']} ({a['articleCitation']})")


if __name__ == "__main__":
    main()
