"""Generate permanent offline TypeScript modules:
  - packages/medical-knowledge/src/medsData.ts (124 medications)
  - packages/medical-knowledge/src/skincareData.ts (76 skincare/cosmetic/haircare items)
  - packages/medical-knowledge/src/medsAndSkincare.ts (unified export + search + version hash)

Merges curated clinical pharmacology with real BigQuery-mined FDA drug_label PLLR excerpts
and Cloud Translation V2 Chinese summaries from fda_drugs_mined.json.
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
from typing import Any

from meds_catalog_part1 import MEDICATIONS_SPEC
from meds_catalog_part2 import EXTRA_MEDICATIONS_SPEC, SKINCARE_SPEC

ROOT = Path(__file__).resolve().parent
PKG_SRC = ROOT.parent.parent / "packages" / "medical-knowledge" / "src"
FDA_JSON = ROOT / "fda_drugs_mined.json"


def build_fda_evidence_md(fda_rec: dict[str, Any] | None, extra_note: str) -> str:
    parts: list[str] = []
    if fda_rec:
        matched = fda_rec.get("matchedGenericName") or fda_rec.get("generic") or ""
        eff = fda_rec.get("effectiveTime") or ""
        spl = (fda_rec.get("splId") or "")[:18]
        header = f"**FDA 官方药品说明书循证摘录**（`{matched}`"
        if eff:
            header += f" · 生效日期 `{eff}`"
        if spl:
            header += f" · SPL `{spl}`"
        header += "）："
        parts.append(header)

        box_zh = (fda_rec.get("boxedWarningZh") or "").strip()
        preg_zh = (fda_rec.get("pregnancyZh") or "").strip()
        lact_zh = (fda_rec.get("lactationZh") or "").strip()

        if box_zh:
            parts.append(f"- **⚠️ FDA 黑框警示**：{box_zh}")
        if preg_zh:
            parts.append(f"- **妊娠期原文译注**：{preg_zh}")
        if lact_zh:
            parts.append(f"- **哺乳期原文译注**：{lact_zh}")

    if extra_note:
        prefix = "- **临床循证解读**：" if parts else "**循证医学安全结论**："
        parts.append(f"{prefix}{extra_note}")
    return "\n".join(parts)


def spec_to_item(spec: tuple[Any, ...], kind: str, fda_map: dict[str, dict[str, Any]]) -> dict[str, Any]:
    (
        item_id,
        canonical_name,
        english_generic,
        fda_key,
        aliases,
        pinyin_tokens,
        category,
        pregnancy_level,
        t1_level,
        t2_level,
        t3_level,
        lactation_level,
        hale_cat,
        requires_consult,
        one_line_verdict,
        trimester_diff_md,
        safe_usage_md,
        extra_fda_note,
        authority_refs,
    ) = spec

    fda_rec = fda_map.get(fda_key.upper()) if fda_key else None
    fda_md = build_fda_evidence_md(fda_rec, extra_fda_note)

    # Compose comprehensive searchable aliasesPinyin string
    tokens_parts = [canonical_name, english_generic or "", " ".join(aliases), pinyin_tokens]
    aliases_pinyin = " ".join(p.strip() for p in tokens_parts if p and p.strip())

    obj: dict[str, Any] = {
        "id": item_id,
        "canonicalName": canonical_name,
        "aliases": aliases,
        "aliasesPinyin": aliases_pinyin,
        "kind": kind,
        "category": category,
        "pregnancyLevel": pregnancy_level,
        "t1Level": t1_level,
        "t2Level": t2_level,
        "t3Level": t3_level,
        "lactationLevel": lactation_level,
        "requiresDoctorConsult": bool(requires_consult),
        "oneLineVerdict": one_line_verdict,
        "trimesterDiffMd": trimester_diff_md,
        "safeUsageMd": safe_usage_md,
        "fdaEvidenceMd": fda_md,
        "authorityRefs": authority_refs,
    }
    if english_generic:
        obj["englishGenericName"] = english_generic
    if hale_cat:
        obj["haleCategory"] = hale_cat
    return obj


def main() -> None:
    fda_payload = json.loads(FDA_JSON.read_text(encoding="utf-8"))
    fda_map = {rec["generic"].upper(): rec for rec in fda_payload["items"]}

    med_specs = list(MEDICATIONS_SPEC) + list(EXTRA_MEDICATIONS_SPEC)
    meds_items = [spec_to_item(s, "medication", fda_map) for s in med_specs]
    skincare_items = [spec_to_item(s, "skincare", fda_map) for s in SKINCARE_SPEC]

    # Assert unique IDs
    all_items = meds_items + skincare_items
    ids = [it["id"] for it in all_items]
    assert len(ids) == len(set(ids)), f"Duplicate IDs detected! {len(ids)} vs {len(set(ids))}"

    # Verify FDA linkage count
    fda_linked = sum(1 for it in all_items if "FDA 官方药品说明书循证摘录" in it["fdaEvidenceMd"])
    digest = hashlib.sha256(json.dumps(all_items, ensure_ascii=False, sort_keys=True).encode("utf-8")).hexdigest()[:10]
    version_hash = f"mombench-meds-v1.4-{len(all_items)}-{digest}"

    # Write medsData.ts
    meds_ts = (
        "import type { MedSkincareItem } from '@mombench/shared-contract';\n\n"
        "/**\n"
        f" * Authoritative Offline Pregnancy & Lactation Medication Safety Dataset ({len(meds_items)} items).\n"
        " * Backed by BigQuery `fda_drug.drug_label` PLLR evidence, ACOG guidelines, and Hale L1-L5 ratings.\n"
        " */\n"
        f"export const MEDICATION_SAFETY_ITEMS: MedSkincareItem[] = {json.dumps(meds_items, ensure_ascii=False, indent=2)};\n"
    )
    (PKG_SRC / "medsData.ts").write_text(meds_ts, encoding="utf-8")

    # Write skincareData.ts
    skin_ts = (
        "import type { MedSkincareItem } from '@mombench/shared-contract';\n\n"
        "/**\n"
        f" * Authoritative Offline Pregnancy Skincare, Cosmetics & Haircare Safety Dataset ({len(skincare_items)} items).\n"
        " * Backed by FDA dermatology PLLR/monographs, AAD, ACOG, and EU SCCS safety assessments.\n"
        " */\n"
        f"export const SKINCARE_SAFETY_ITEMS: MedSkincareItem[] = {json.dumps(skincare_items, ensure_ascii=False, indent=2)};\n"
    )
    (PKG_SRC / "skincareData.ts").write_text(skin_ts, encoding="utf-8")

    # Write medsAndSkincare.ts
    main_ts = f"""import type {{
  MedSkincareCategory,
  MedSkincareDictionaryResponse,
  MedSkincareItem,
  MedSkincareKind,
  TrafficLightLevel,
}} from '@mombench/shared-contract';
import {{ MEDICATION_SAFETY_ITEMS }} from './medsData.ts';
import {{ SKINCARE_SAFETY_ITEMS }} from './skincareData.ts';

export const MED_SKINCARE_CATEGORIES: MedSkincareCategory[] = [
  '退烧镇痛',
  '感冒止咳',
  '抗感染抗生素',
  '胃肠止吐通便',
  '过敏外用药',
  '孕期补充剂',
  '护肤保湿清洁',
  '功效抗老祛痘',
  '彩妆防晒美发',
];

/**
 * Complete Offline Evidence-Based Pregnancy & Lactation Medication + Skincare Safety Dictionary
 * ({len(all_items)} distinct items: {len(meds_items)} medications + {len(skincare_items)} skincare/cosmetic/haircare items).
 */
export const MED_SKINCARE_ITEMS: MedSkincareItem[] = [
  ...MEDICATION_SAFETY_ITEMS,
  ...SKINCARE_SAFETY_ITEMS,
];

export const MED_SKINCARE_VERSION_HASH = '{version_hash}';

export function getMedSkincareVersionHash(): string {{
  return MED_SKINCARE_VERSION_HASH;
}}

export function buildMedSkincareDictionaryResponse(): MedSkincareDictionaryResponse {{
  return {{
    versionHash: MED_SKINCARE_VERSION_HASH,
    total: MED_SKINCARE_ITEMS.length,
    items: MED_SKINCARE_ITEMS,
  }};
}}

/**
 * Instant (< 5ms) ranked offline search across Chinese names, colloquial aliases,
 * English generic/brand names, full pinyin, and pinyin initials (e.g. blf -> 布洛芬, dyxajf -> 对乙酰氨基酚, ac -> 视黄醇/A醇).
 */
export function searchMedSkincare(
  query?: string | null,
  options?: {{
    kind?: MedSkincareKind | 'all' | '全部' | string | null;
    category?: MedSkincareCategory | 'all' | '全部' | string | null;
    level?: TrafficLightLevel | 'all' | string | null;
    limit?: number;
  }}
): MedSkincareItem[] {{
  const q = (query ?? '').trim().toLowerCase();
  const kindFilter =
    options?.kind === 'medication' || options?.kind === 'skincare' ? options.kind : null;
  const catFilter =
    options?.category && options.category !== '全部' && options.category !== 'all'
      ? options.category
      : null;
  const levelFilter =
    options?.level === 'green' || options?.level === 'yellow' || options?.level === 'red'
      ? options.level
      : null;

  let pool = MED_SKINCARE_ITEMS;
  if (kindFilter) {{
    pool = pool.filter((it) => it.kind === kindFilter);
  }}
  if (catFilter) {{
    pool = pool.filter((it) => it.category === catFilter);
  }}
  if (levelFilter) {{
    pool = pool.filter((it) => it.pregnancyLevel === levelFilter);
  }}

  if (!q) {{
    return options?.limit ? pool.slice(0, options.limit) : pool;
  }}

  const scored: Array<{{ item: MedSkincareItem; score: number }}> = [];
  for (const item of pool) {{
    const cnameLower = item.canonicalName.toLowerCase();
    const enLower = (item.englishGenericName ?? '').toLowerCase();
    const aliasesLower = (item.aliases ?? []).map((a) => a.toLowerCase());
    const pyTokens = item.aliasesPinyin.toLowerCase().split(/\\s+/);

    let score = 0;
    if (cnameLower === q || enLower === q || aliasesLower.includes(q)) {{
      score = 100;
    }} else if (pyTokens.includes(q)) {{
      // Exact pinyin initial / full pinyin / English generic token match (e.g. blf, dyxajf, ac, yxa, tb, fss)
      score = 92;
    }} else if (
      cnameLower.startsWith(q) ||
      enLower.startsWith(q) ||
      aliasesLower.some((a) => a.startsWith(q))
    ) {{
      score = 86;
    }} else if (
      cnameLower.includes(q) ||
      enLower.includes(q) ||
      aliasesLower.some((a) => a.includes(q))
    ) {{
      score = 68;
    }} else if (pyTokens.some((t) => t.startsWith(q))) {{
      score = 52;
    }} else if (item.aliasesPinyin.toLowerCase().includes(q)) {{
      score = 36;
    }} else if (item.oneLineVerdict.toLowerCase().includes(q)) {{
      score = 16;
    }}

    if (score > 0) {{
      // Prioritize primary exact/red safety alerts cleanly
      if (item.pregnancyLevel === 'red' && score >= 80) score += 1;
      scored.push({{ item, score }});
    }}
  }}

  scored.sort((a, b) => b.score - a.score);
  const results = scored.map((s) => s.item);
  return options?.limit ? results.slice(0, options.limit) : results;
}}
"""
    (PKG_SRC / "medsAndSkincare.ts").write_text(main_ts, encoding="utf-8")

    by_cat: dict[str, int] = {}
    for it in all_items:
        by_cat[it["category"]] = by_cat.get(it["category"], 0) + 1
    print(f"[OK] Generated medsData.ts ({len(meds_items)} meds) + skincareData.ts ({len(skincare_items)} skincare) = {len(all_items)} total items!")
    print(f"     FDA drug_label SPL linked items: {fda_linked}")
    print(f"     Version hash: {version_hash}")
    print(f"     Category breakdown: {by_cat}")


if __name__ == "__main__":
    main()
