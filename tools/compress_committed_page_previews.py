#!/usr/bin/env python3
import base64, io
from pathlib import Path
from PIL import Image

src = Path("arco-pdf-text-export/review-images")
out = Path("arco-pdf-text-export/visual-inspection")
out.mkdir(parents=True, exist_ok=True)
for page in [1, 2, 3, 22, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, *range(381, 400)]:
    candidates = list(src.glob(f"page-{page:05d}-image-*.jpeg"))
    if not candidates:
        continue
    im = Image.open(candidates[0]).convert("RGB")
    im.thumbnail((1000, 1400))
    buf = io.BytesIO()
    im.save(buf, format="JPEG", quality=58, optimize=True)
    (out / f"page-{page:03d}.jpg.b64").write_text(base64.b64encode(buf.getvalue()).decode("ascii"), encoding="ascii")
print("compressed_pages", len(list(out.glob("*.b64"))))

# Trigger the compact visual preview workflow.
