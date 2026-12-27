#!/usr/bin/env python3
"""Create compact base64 previews of the PDF index and chapter-2 source pages."""
import base64, io, json
from pathlib import Path
from PIL import Image

root = Path("downloaded-extraction")
if not (root / "pages.jsonl").exists():
    root = root / "arco-pdf-output"
if not (root / "pages.jsonl").exists():
    raise SystemExit("pages.jsonl missing")

wanted = {1, 2, 3, *range(22, 35)}
out = Path("arco-pdf-text-export/visual-inspection")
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
    im = Image.open(source).convert("RGB")
    im.thumbnail((1000, 1400))
    buf = io.BytesIO()
    im.save(buf, format="JPEG", quality=58, optimize=True)
    encoded = base64.b64encode(buf.getvalue()).decode("ascii")
    (out / f"page-{page:03d}.jpg.b64").write_text(encoded, encoding="ascii")
    made += 1
print("compact_visual_previews", made)
