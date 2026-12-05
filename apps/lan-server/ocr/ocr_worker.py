#!/usr/bin/env python3
"""
Persistent Warm Chinese OCR Sidecar Worker for MomBench · 安孕工作台.
- Loads RapidOCR (ONNX Runtime) ONCE at process startup and pre-warms ONNX sessions.
- Accepts JSON lines `{"id": "...", "image_path_or_b64": "..."}` over stdin -> writes JSON lines to stdout.
- Also binds a best-effort localhost HTTP/JSON endpoint on 127.0.0.1:${MOMBENCH_OCR_PORT:-18086}
  (`GET /health` and `POST /ocr`).
- Degrades gracefully (`{"ok": false}`) if `rapidocr_onnxruntime` or `Pillow` is unavailable.
"""
from __future__ import annotations

import base64
import io
import json
import os
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

# Tune ONNX Runtime CPU thread pool before importing rapidocr_onnxruntime
os.environ.setdefault("OMP_NUM_THREADS", "4")
os.environ.setdefault("MKL_NUM_THREADS", "4")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "4")

ENGINE = None
NP = None
PIL_IMAGE = None
PIL_IMAGE_OPS = None
INIT_ERROR: str | None = None
ENGINE_LOCK = threading.Lock()

try:
    import numpy as _np
    from PIL import Image as _Image, ImageOps as _ImageOps
    from rapidocr_onnxruntime import RapidOCR as _RapidOCR

    NP = _np
    PIL_IMAGE = _Image
    PIL_IMAGE_OPS = _ImageOps
    ENGINE = _RapidOCR()
    # Warm up ONNX graph execution so the very first real scan is fast (~200-350ms)
    _dummy = _np.full((48, 128, 3), 255, dtype=_np.uint8)
    ENGINE(_dummy)
except Exception as exc:  # pragma: no cover - graceful fallback when missing
    ENGINE = None
    INIT_ERROR = f"{type(exc).__name__}: {exc}"


def _decode_image_to_rgb_array(image_path_or_b64: str):
    if PIL_IMAGE is None or PIL_IMAGE_OPS is None or NP is None:
        raise RuntimeError(INIT_ERROR or "Pillow/NumPy unavailable")

    trimmed = (image_path_or_b64 or "").strip()
    if not trimmed:
        raise ValueError("Empty image input")

    if (
        len(trimmed) < 1024
        and not trimmed.startswith("data:image")
        and os.path.isfile(trimmed)
    ):
        img = PIL_IMAGE.open(trimmed)
    else:
        if trimmed.startswith("data:"):
            comma_idx = trimmed.find(",")
            if comma_idx != -1:
                trimmed = trimmed[comma_idx + 1 :]
        raw_bytes = base64.b64decode("".join(trimmed.split()), validate=False)
        img = PIL_IMAGE.open(io.BytesIO(raw_bytes))

    img = PIL_IMAGE_OPS.exif_transpose(img)

    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        rgba = img.convert("RGBA")
        bg = PIL_IMAGE.new("RGB", rgba.size, (255, 255, 255))
        bg.paste(rgba, mask=rgba.split()[3])
        rgb = bg
    else:
        rgb = img.convert("RGB")

    max_side = max(rgb.size)
    if max_side > 1600:
        rgb.thumbnail((1600, 1600), PIL_IMAGE.Resampling.BILINEAR)

    return NP.asarray(rgb)


def run_ocr_request(req: dict) -> dict:
    req_id = req.get("id", "")
    if req.get("ping"):
        return {
            "id": req_id,
            "ok": ENGINE is not None,
            "ready": ENGINE is not None,
            "lines": [],
            "fullText": "",
            "avgScore": 0.0,
            "elapsedMs": 0.0,
            **({"error": INIT_ERROR} if INIT_ERROR else {}),
        }

    t0 = time.perf_counter()
    if ENGINE is None:
        return {
            "id": req_id,
            "ok": False,
            "lines": [],
            "fullText": "",
            "avgScore": 0.0,
            "elapsedMs": round((time.perf_counter() - t0) * 1000.0, 1),
            "error": INIT_ERROR or "rapidocr_onnxruntime unavailable",
        }

    image_input = (
        req.get("image_path_or_b64")
        or req.get("imageBase64")
        or req.get("imagePath")
        or ""
    )
    try:
        arr = _decode_image_to_rgb_array(str(image_input))
        with ENGINE_LOCK:
            raw_result, _ = ENGINE(arr, use_cls=False)
            if raw_result:
                quick_scores = []
                for it in raw_result:
                    if it and len(it) >= 3:
                        try:
                            quick_scores.append(float(it[2]))
                        except (TypeError, ValueError):
                            pass
                if quick_scores and (sum(quick_scores) / len(quick_scores)) < 0.65:
                    raw_result, _ = ENGINE(arr, use_cls=True)

        lines = []
        if raw_result:
            for item in raw_result:
                if not item or len(item) < 3:
                    continue
                text_val = str(item[1] or "").strip()
                if not text_val:
                    continue
                try:
                    score_val = round(float(item[2]), 4)
                except (TypeError, ValueError):
                    score_val = 0.0
                lines.append({"text": text_val, "score": score_val})

        full_text = "\n".join(line["text"] for line in lines)
        avg_score = (
            round(sum(line["score"] for line in lines) / len(lines), 4)
            if lines
            else 0.0
        )
        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 1)
        return {
            "id": req_id,
            "ok": True,
            "lines": lines,
            "fullText": full_text,
            "avgScore": avg_score,
            "elapsedMs": elapsed_ms,
        }
    except Exception as exc:
        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 1)
        return {
            "id": req_id,
            "ok": False,
            "lines": [],
            "fullText": "",
            "avgScore": 0.0,
            "elapsedMs": elapsed_ms,
            "error": f"{type(exc).__name__}: {exc}",
        }


class _LocalOcrHttpHandler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:  # noqa: A002
        return

    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:  # noqa: N802
        self._send_json(
            200,
            {
                "ok": ENGINE is not None,
                "ready": ENGINE is not None,
                "service": "mombench-rapidocr-worker",
                **({"error": INIT_ERROR} if INIT_ERROR else {}),
            },
        )

    def do_POST(self) -> None:  # noqa: N802
        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length) if length > 0 else b"{}"
            req = json.loads(raw.decode("utf-8"))
            res = run_ocr_request(req if isinstance(req, dict) else {})
            self._send_json(200, res)
        except Exception as exc:
            self._send_json(
                400,
                {
                    "ok": False,
                    "lines": [],
                    "fullText": "",
                    "avgScore": 0.0,
                    "elapsedMs": 0.0,
                    "error": f"{type(exc).__name__}: {exc}",
                },
            )


def _start_localhost_sidecar_server() -> None:
    if os.environ.get("MOMBENCH_OCR_DISABLE_HTTP") == "1":
        return
    port = int(os.environ.get("MOMBENCH_OCR_PORT", "18086"))
    try:
        server = ThreadingHTTPServer(("127.0.0.1", port), _LocalOcrHttpHandler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
    except OSError:
        # Another local worker already bound 127.0.0.1:18086; stdin JSONL still works cleanly.
        pass


def main() -> None:
    if hasattr(sys.stdin, "reconfigure"):
        sys.stdin.reconfigure(encoding="utf-8")
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)

    _start_localhost_sidecar_server()

    ready_msg = {
        "type": "ready",
        "ok": ENGINE is not None,
        "ready": ENGINE is not None,
        **({"error": INIT_ERROR} if INIT_ERROR else {}),
    }
    sys.stdout.write(json.dumps(ready_msg, ensure_ascii=False) + "\n")
    sys.stdout.flush()

    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
            if not isinstance(req, dict):
                continue
        except Exception as exc:
            err_resp = {
                "id": "",
                "ok": False,
                "lines": [],
                "fullText": "",
                "avgScore": 0.0,
                "elapsedMs": 0.0,
                "error": f"Invalid JSON: {exc}",
            }
            sys.stdout.write(json.dumps(err_resp, ensure_ascii=False) + "\n")
            sys.stdout.flush()
            continue

        resp = run_ocr_request(req)
        sys.stdout.write(json.dumps(resp, ensure_ascii=False) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    main()
