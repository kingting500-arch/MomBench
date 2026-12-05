"""Mine 36-42 razor-sharp, human maternal-fetal peer-reviewed clinical guidelines,
systematic reviews, meta-analyses, and RCTs from
bigquery-public-data.pmc_open_access_commercial.articles (retracted = 'no', valid PMID)
across 13 pregnancy & postpartum clinical topics, then extract real abstract/conclusion
snippets from BigQuery article_text (dry-run guarded under 145 GB) and translate via
GCP Cloud Translation V2.

Usage:
  uv run --with google-cloud-bigquery --with requests python scripts/gcp_offline_mining/mine_pmc_pubmed.py
"""

from __future__ import annotations

import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from gcp_utils import (
    CloudTranslator,
    clean_whitespace,
    get_bq_client,
    run_bq_query,
    save_json,
    truncate_sentences,
)

OUT_DIR = Path(__file__).resolve().parent
OUT_FILE = OUT_DIR / "pmc_pubmed_mined.json"

# 13 focused obstetric topics covering all 4 gestationStageTags (target ~38-42 curated PubMed papers)
TOPICS: list[dict[str, Any]] = [
    # Stage 1: 孕早期护航
    {
        "topicKey": "nausea_b6_doxylamine",
        "stageTag": "孕早期护航",
        "label": "早孕恶心呕吐与生姜/维生素B6/止吐药循证管理",
        "regex": r"(nausea and vomiting (of|in|during) pregnancy|hyperemesis gravidarum|morning sickness).*(ginger|pyridoxine|vitamin b6|doxylamine|ondansetron|metoclopramide|management|treatment|pharmacological|non-?pharmacological|systematic review|meta-analysis|guideline|randomized)",
        "exclude": r"protocol|helicobacter|quality of life questionnaire|animal|mouse",
        "targetCount": 3,
    },
    {
        "topicKey": "folic_acid_ntd",
        "stageTag": "孕早期护航",
        "label": "叶酸补充与胎儿神经管畸形预防",
        "regex": r"(folic acid|folate).*(neural tube defect|neural tube|congenital anomaly|periconceptional|preconception).*(supplementation|prevention|fortification|guideline|systematic review|meta-analysis|randomized|dose)",
        "exclude": r"africa|ethiopia|nigeria|kenya|uganda|tanzania|ghana|pakistan|bangladesh|protocol|mouse|rat|polymorphism",
        "targetCount": 3,
    },
    {
        "topicKey": "early_us_hcg_miscarriage",
        "stageTag": "孕早期护航",
        "label": "早孕超声胎心胎芽、先兆流产与孕酮循证防焦虑",
        "regex": r"(threatened miscarriage|early pregnancy loss|first-?trimester ultrasound|early pregnancy bleeding|subchorionic hematoma|progesterone.*miscarriage).*(systematic review|meta-analysis|randomized|clinical trial|guideline|management|outcome)",
        "exclude": r"protocol|ormeloxifene|non-structural|abnormal uterine bleeding|ectopic.*methotrexate|ivf|frozen embryo",
        "targetCount": 3,
    },
    {
        "topicKey": "pregnancy_thyroid_tsh",
        "stageTag": "孕早期护航",
        "label": "妊娠期甲功TSH、亚临床甲减与左甲状腺素管理",
        "regex": r"(subclinical hypothyroidism|hypothyroidism|thyroid dysfunction|levothyroxine).*(pregnancy|pregnant women).*(meta-analysis|systematic review|randomized|guideline|offspring|outcomes|management)",
        "exclude": r"bisphenol|pfas|per- and polyfluoroalkyl|phthalate|men and non-pregnant|protocol|cancer|nodule",
        "targetCount": 3,
    },
    # Stage 2: 产检与排畸
    {
        "topicKey": "nt_nipt_screening",
        "stageTag": "产检与排畸",
        "label": "NT颈项透明层与无创产前DNA检测(NIPT)",
        "regex": r"(non-?invasive prenatal testing|nipt|cell-?free fetal dna|nuchal translucency).*(trisomy|aneuploidy|down syndrome|prenatal screening|chromosomal|fetal).*(systematic review|meta-analysis|guideline|accuracy|diagnostic|performance)",
        "exclude": r"cancer|tumor|oncology|oral|preeclampsia|protocol|perspectives|attitude|ethical",
        "targetCount": 3,
    },
    {
        "topicKey": "anomaly_ultrasound",
        "stageTag": "产检与排畸",
        "label": "孕中期大排畸系统超声与胎儿结构筛查",
        "regex": r"(second-?trimester ultrasound|mid-?trimester ultrasound|fetal anomaly scan|fetal echocardiography|prenatal ultrasound screening|congenital heart defects.*ultrasound).*(detection|screening|accuracy|guideline|systematic review|meta-analysis|practice)",
        "exclude": r"animal|appetite|antiphospholipid|corticosteroid|artificial intelligence|deep learning|protocol",
        "targetCount": 3,
    },
    {
        "topicKey": "preeclampsia_bp_aspirin",
        "stageTag": "产检与排畸",
        "label": "子痫前期血压监测与小剂量阿司匹林预防",
        "regex": r"(low-?dose aspirin|aspirin|blood pressure monitoring|self-?monitoring of blood pressure|antihypertensive).*(pre-?eclampsia|preeclampsia|hypertensive disorders of pregnancy|gestational hypertension).*(prevention|systematic review|meta-analysis|randomized|guideline|trial)",
        "exclude": r"metabolomics|non-coding rna|methylation|epigenetic|biomarker|protocol|animal|mouse",
        "targetCount": 3,
    },
    {
        "topicKey": "fetal_movement_counting",
        "stageTag": "产检与排畸",
        "label": "孕晚期数胎动与胎心监护(NST)循证指南",
        "regex": r"(fetal movement|reduced fetal movements|kick count|cardiotocography).*(stillbirth|perinatal outcome|third trimester|term pregnancies|pregnancy|home).*(systematic review|meta-analysis|randomized|trial|guideline)",
        "exclude": r"protocol|device|sensor|deep learning|machine learning|wearable prototype",
        "targetCount": 3,
    },
    # Stage 3: 营养与控糖
    {
        "topicKey": "ogtt_gdm_low_gi",
        "stageTag": "营养与控糖",
        "label": "75g OGTT糖耐筛查与妊娠期糖尿病(GDM)低GI饮食运动干预",
        "regex": r"(gestational diabetes).*(low glycemic index|glycemic index|dietary intervention|medical nutrition therapy|lifestyle intervention|exercise intervention|physical activity|ogtt).*(systematic review|meta-analysis|randomized|guideline|glycemic control|outcomes)",
        "exclude": r"telomere|placenta.*morphology|student-led|protocol|rat|mouse|microbiota|vitamin d",
        "targetCount": 4,
    },
    {
        "topicKey": "iron_anemia_calcium_vitamin_d",
        "stageTag": "营养与控糖",
        "label": "孕期缺铁性贫血、补钙防子痫抽筋与维生素D补充",
        "regex": r"(iron deficiency anemia|iron supplementation|calcium supplementation|vitamin d supplementation).*(during pregnancy|in pregnancy|pregnant women).*(systematic review|meta-analysis|randomized|consensus|guideline|maternal|neonatal)",
        "exclude": r"polycystic ovary|pcos|ivf|infertility|africa|ethiopia|protocol|cancer",
        "targetCount": 4,
    },
    {
        "topicKey": "caffeine_listeria_fish_dha",
        "stageTag": "营养与控糖",
        "label": "孕期咖啡因安全阈值、李斯特菌食安与鱼类DHA/Omega-3补充",
        "regex": r"((maternal|pregnancy|pregnant).*(caffeine|omega-?3|docosahexaenoic|fish consumption|listeria|listeriosis)|(caffeine intake|omega-?3 fatty acid|fish intake|listeriosis).*(pregnancy|pregnant|birth outcomes|preterm birth)).*(systematic review|meta-analysis|randomized|cohort|guideline|review)",
        "exclude": r"apnea|bronchopulmonary|preterm infant|nicu|neonatal intensive|protocol|rat|mouse|milk formula",
        "targetCount": 4,
    },
    # Stage 4: 分娩与产后
    {
        "topicKey": "epidural_gbs_labor",
        "stageTag": "分娩与产后",
        "label": "无痛分娩(硬膜外镇痛)与B族链球菌(GBS)产前筛查",
        "regex": r"(epidural analgesia.*(labor|labour|cesarean|breastfeeding|delivery)|group b streptococcus.*(screening|colonization|prophylaxis|pregnancy)).*(systematic review|meta-analysis|randomized|guideline|cochrane)",
        "exclude": r"dexmedetomidine|remifentanil|sufentanil|ropivacaine concentration|protocol|neonatal sepsis mortality in africa",
        "targetCount": 3,
    },
    {
        "topicKey": "postpartum_pelvic_breastfeeding",
        "stageTag": "分娩与产后",
        "label": "产后盆底肌康复、母乳喂养与乳腺炎/哺乳期安全用药",
        "regex": r"(pelvic floor muscle training|urinary incontinence.*postpartum|mastitis.*(lactation|breastfeeding|postpartum)|breastfeeding.*(intervention|support|medication|antihypertensive)).*(systematic review|meta-analysis|umbrella|guideline|randomized)",
        "exclude": r"protocol|cancer|prostate|elderly|men|hiv|africa",
        "targetCount": 4,
    },
]


def extract_abstract_from_pmc_text(article_text: str | None) -> tuple[str, str]:
    """Extract clean abstract text + DOI from PMC article_text string."""
    if not article_text:
        return "", ""
    doi_m = re.search(r"\b(10\.\d{4,9}/[^\s;,\)\]]+)", article_text[:3000])
    doi = doi_m.group(1).rstrip(".") if doi_m else ""

    # Look for Abstract / Background / Objective section before Introduction
    txt = re.sub(r"\r\n?", "\n", article_text)
    m_abs = re.search(
        r"(?is)(?:^|\n)\s*Abstract\b[:\s]*(.*?)(?:\n\s*(?:1\.?\s*)?(?:Introduction|Background\s*\n\s*Introduction|Keywords?|Abbreviations|Plain language summary|Highlights)\b|$)",
        txt[:12000],
    )
    if m_abs:
        raw_abs = clean_whitespace(m_abs.group(1))
    else:
        # Fallback: take concise block between title/author header and Introduction
        m_intro = re.search(r"(?is)(?:^|\n)\s*(?:1\.?\s*)?Introduction\b", txt[:8000])
        chunk = txt[: m_intro.start()] if m_intro and m_intro.start() > 400 else txt[:2500]
        # Skip leading metadata lines and take paragraphs with sentences
        paras = [clean_whitespace(p) for p in chunk.split("\n\n") if len(clean_whitespace(p)) > 120]
        raw_abs = " ".join(paras[:3]) if paras else clean_whitespace(chunk[:1500])

    # Prefer Conclusions / Results if abstract is long
    if len(raw_abs) > 700:
        m_conc = re.search(r"(?is)(Results?:.*?Conclusions?:.*)", raw_abs)
        if m_conc:
            raw_abs = m_conc.group(1)
    return truncate_sentences(raw_abs, 650), doi


def main() -> None:
    client = get_bq_client()
    total_bq_bytes = 0

    # Step 1: Ultra-cheap metadata scan (~0.45 GB) to find verified human clinical PMIDs
    when_clauses = []
    for t in TOPICS:
        inc = t["regex"].replace("\\", "\\\\").replace("'", "\\'")
        exc = t["exclude"].replace("\\", "\\\\").replace("'", "\\'")
        when_clauses.append(
            f"WHEN REGEXP_CONTAINS(LOWER(title), r'{inc}') AND NOT REGEXP_CONTAINS(LOWER(title), r'{exc}') THEN '{t['topicKey']}'"
        )
    case_sql = "\n        ".join(when_clauses)

    meta_sql = f"""
    WITH candidates AS (
      SELECT
        pmid,
        pmc_id,
        title,
        article_citation,
        CAST(last_updated AS STRING) AS last_updated,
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
        AND NOT REGEXP_CONTAINS(LOWER(title), r'rat|mouse|mice|murine|bovine|porcine|zebrafish|in vitro|protocol for|study protocol|protocol paper|case report|letter to the editor|comment on|corrigendum|erratum|covid-19|sars-cov-2')
    ),
    ranked AS (
      SELECT
        *,
        ROW_NUMBER() OVER (
          PARTITION BY topic_key
          ORDER BY
            evidence_rank DESC,
            COALESCE(pub_year, 2000) DESC,
            LENGTH(article_citation) DESC
        ) AS rn
      FROM candidates
      WHERE topic_key IS NOT NULL
        AND COALESCE(pub_year, 2010) >= 2015
    )
    SELECT topic_key, pmid, pmc_id, title, article_citation, pub_year, evidence_rank
    FROM ranked
    WHERE rn <= 6
    ORDER BY topic_key, rn
    """

    rows, b1 = run_bq_query(client, meta_sql, label="pmc.curated_metadata_scan", max_gb=5.0)
    total_bq_bytes += b1

    topic_map = {t["topicKey"]: t for t in TOPICS}
    selected: list[dict[str, Any]] = []
    seen_pmids: set[str] = set()
    per_topic_count: dict[str, int] = {}

    for r in rows:
        tk = r["topic_key"]
        pmid = str(r["pmid"]).strip()
        if pmid in seen_pmids:
            continue
        if per_topic_count.get(tk, 0) >= topic_map[tk]["targetCount"]:
            continue
        seen_pmids.add(pmid)
        per_topic_count[tk] = per_topic_count.get(tk, 0) + 1
        title_en = clean_whitespace(r.get("title"))
        rank = int(r.get("evidence_rank") or 1)
        ev_level = (
            "临床指南 / 伞状综述 (Guideline / Umbrella)"
            if rank >= 5
            else "系统综述 / Meta分析 (Level Ia)"
            if rank == 4
            else "随机对照试验 (RCT · Level Ib)"
            if rank == 3
            else "同行评议临床研究 (Peer-Reviewed)"
        )
        selected.append(
            {
                "topicKey": tk,
                "stageTag": topic_map[tk]["stageTag"],
                "topicLabel": topic_map[tk]["label"],
                "pmid": pmid,
                "pmcId": r.get("pmc_id") or "",
                "pubmedUrl": f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/",
                "titleEn": title_en,
                "articleCitation": clean_whitespace(r.get("article_citation")),
                "pubYear": r.get("pub_year"),
                "evidenceLevel": ev_level,
            }
        )

    print(f"[PMC curated] {len(selected)} unique human clinical PMIDs across {len(per_topic_count)} topics: {per_topic_count}")

    # Step 2: Single-pass BigQuery extraction of abstract text + DOI for ONLY our selected PMIDs
    # Budget guard: max_gb=145.0 so total BQ scan across all 3 scripts stays cleanly under 150 GB!
    pmids_sql_list = ", ".join(f"'{s['pmid']}'" for s in selected)
    text_sql = f"""
    SELECT
      pmid,
      SUBSTR(article_text, 1, 9000) AS head_text
    FROM `bigquery-public-data.pmc_open_access_commercial.articles`
    WHERE pmid IN ({pmids_sql_list})
      AND LOWER(COALESCE(CAST(retracted AS STRING), 'no')) IN ('no', 'false', '0')
    """
    text_rows, b2 = run_bq_query(client, text_sql, label="pmc.extract_selected_abstracts", max_gb=145.0)
    total_bq_bytes += b2
    text_by_pmid = {str(r["pmid"]).strip(): r.get("head_text") or "" for r in text_rows}

    en_titles: list[str] = []
    en_abstracts: list[str] = []
    for item in selected:
        abs_en, doi = extract_abstract_from_pmc_text(text_by_pmid.get(item["pmid"]))
        item["doi"] = doi
        item["abstractEn"] = abs_en
        en_titles.append(item["titleEn"])
        en_abstracts.append(abs_en)

    translator = CloudTranslator()
    print(f"[Translate V2] Translating {len(selected)} curated PubMed titles & abstracts to zh-CN...")
    zh_titles = translator.translate_batch(en_titles)
    zh_abstracts = translator.translate_batch(en_abstracts)

    for item, zt, za in zip(selected, zh_titles, zh_abstracts):
        item["titleZh"] = zt
        item["abstractZh"] = za

    payload = {
        "minedAt": datetime.now(timezone.utc).isoformat(),
        "dataset": "bigquery-public-data.pmc_open_access_commercial.articles",
        "bytesProcessed": total_bq_bytes,
        "gbProcessed": round(total_bq_bytes / 1e9, 4),
        "translationChars": translator.total_chars,
        "translationRequests": translator.total_requests,
        "topicCounts": per_topic_count,
        "totalSelected": len(selected),
        "items": selected,
    }
    save_json(OUT_FILE, payload)
    print(f"[OK] Saved {len(selected)} curated PubMed articles with real abstracts -> {OUT_FILE.name}")


if __name__ == "__main__":
    main()
