"""Shared GCP BigQuery + Cloud Translation V2 helpers for MomBench offline knowledge mining.

Uses service account JSON via GOOGLE_APPLICATION_CREDENTIALS (never commits or prints secrets).
"""

from __future__ import annotations

import json
import os
import re
from pathlib import Path
from typing import Any

from google.auth.transport.requests import AuthorizedSession
from google.cloud import bigquery
from google.oauth2 import service_account

GCP_PROJECT_ID = os.environ.get("GCP_PROJECT_ID", "your-gcp-project-id")
TRANSLATE_V2_URL = "https://translation.googleapis.com/language/translate/v2"
SCOPES = [
    "https://www.googleapis.com/auth/bigquery",
    "https://www.googleapis.com/auth/cloud-translation",
    "https://www.googleapis.com/auth/cloud-platform",
]


def get_credentials() -> service_account.Credentials:
    raw_path = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS", "").strip()
    if not raw_path:
        raise RuntimeError("Set GOOGLE_APPLICATION_CREDENTIALS env var to your local GCP service account JSON path.")
    cred_path = Path(raw_path)
    if not cred_path.exists():
        raise FileNotFoundError("GCP service account JSON file not found at GOOGLE_APPLICATION_CREDENTIALS.")
    return service_account.Credentials.from_service_account_file(str(cred_path), scopes=SCOPES)


def get_bq_client() -> bigquery.Client:
    creds = get_credentials()
    return bigquery.Client(project=GCP_PROJECT_ID, credentials=creds)


def dry_run_bytes(client: bigquery.Client, sql: str, job_config: bigquery.QueryJobConfig | None = None) -> int:
    cfg = bigquery.QueryJobConfig(
        dry_run=True,
        use_query_cache=False,
        query_parameters=list(job_config.query_parameters) if job_config and job_config.query_parameters else [],
    )
    job = client.query(sql, job_config=cfg)
    return int(job.total_bytes_processed or 0)


def run_bq_query(
    client: bigquery.Client,
    sql: str,
    label: str,
    max_gb: float = 20.0,
    query_parameters: list[Any] | None = None,
) -> tuple[list[dict[str, Any]], int]:
    cfg = bigquery.QueryJobConfig(query_parameters=query_parameters or [])
    est_bytes = dry_run_bytes(client, sql, cfg)
    est_gb = est_bytes / 1e9
    print(f"[BQ dry_run] {label}: estimated {est_gb:.4f} GB (limit {max_gb:.2f} GB)")
    if est_gb > max_gb:
        raise RuntimeError(f"Query '{label}' exceeds safety budget: {est_gb:.2f} GB > {max_gb:.2f} GB")

    job = client.query(sql, job_config=cfg)
    rows = [dict(row.items()) for row in job.result()]
    actual_bytes = int(job.total_bytes_processed or est_bytes)
    print(f"[BQ done]    {label}: {len(rows)} rows, {actual_bytes / 1e9:.4f} GB processed")
    return rows, actual_bytes


class CloudTranslator:
    """Batch Cloud Translation V2 client using OAuth2 service account credentials."""

    def __init__(self) -> None:
        self.creds = get_credentials()
        self.session = AuthorizedSession(self.creds)
        self.total_chars = 0
        self.total_requests = 0

    def translate_batch(
        self,
        texts: list[str],
        target: str = "zh-CN",
        source: str = "en",
        batch_size: int = 30,
    ) -> list[str]:
        if not texts:
            return []
        results: list[str] = [""] * len(texts)
        non_empty_indices = [i for i, t in enumerate(texts) if t and t.strip()]
        for start in range(0, len(non_empty_indices), batch_size):
            idxs = non_empty_indices[start : start + batch_size]
            chunk = [texts[i].strip() for i in idxs]
            self.total_chars += sum(len(s) for s in chunk)
            self.total_requests += 1
            resp = self.session.post(
                TRANSLATE_V2_URL,
                json={
                    "q": chunk,
                    "source": source,
                    "target": target,
                    "format": "text",
                },
                timeout=45,
            )
            if resp.status_code != 200:
                raise RuntimeError(f"Cloud Translation V2 HTTP {resp.status_code}: {resp.text[:300]}")
            data = resp.json()
            translations = data.get("data", {}).get("translations", [])
            for idx, tr in zip(idxs, translations):
                results[idx] = clean_whitespace(tr.get("translatedText", ""))
        return results


def clean_whitespace(text: str | None) -> str:
    if not text:
        return ""
    return re.sub(r"\s+", " ", text).strip()


def truncate_sentences(text: str | None, max_chars: int = 420) -> str:
    s = clean_whitespace(text)
    if not s:
        return ""
    # Strip boilerplate section numbers like "8.1 Pregnancy Risk Summary"
    s = re.sub(r"^(\d+(\.\d+)*\s+)?(Pregnancy|Lactation|Nursing Mothers|Pregnancy or Breast-?feeding|WARNING:?)\s*", "", s, flags=re.I)
    s = clean_whitespace(s)
    if len(s) <= max_chars:
        return s
    cut = s[:max_chars]
    last_dot = max(cut.rfind(". "), cut.rfind("; "), cut.rfind("。"))
    if last_dot > max_chars // 2:
        return cut[: last_dot + 1].strip()
    return cut.rstrip(" ,;:-") + "..."


def save_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
