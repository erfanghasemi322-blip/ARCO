#!/usr/bin/env python3
"""Publish base64 JPEG previews for only the relevant Biology 10 chapter 2 pages."""
import base64, json
from pathlib import Path

root = Path("downloaded-extraction")
if not (root / "pages.jsonl").exists():
    root = root / "arco-pdf-output"
if not (root / "pages.jsonl").exists():
    raise SystemExit("pages.jsonl missing")

wanted = list(range(22, 35)) + list(range(381, 400))
out = Path("arco-pdf-text-export/previews")
out.mkdir(parents=True, exist_ok=True)
made = 0
for line in (root / "pages.jsonl").read_text(encoding="utf-8", errors="replace").splitlines():
    try:
        rec = json.loads(line)
    except Exception:
        continue
    page = int(rec.get("page", 0))
    if page not in wanted:
        continue
    images = rec.get("images") or []
    if not images:
        continue
    source = root / images[0]
    if not source.exists():
        continue
    try:
        encoded = base64.b64encode(source.read_bytes()).decode("ascii")
        (out / f"page-{page:03d}.jpg.b64").write_text(encoded, encoding="ascii")
        made += 1
    except Exception as exc:
        print("preview warning", page, str(exc))
print("preview_pages", made)
