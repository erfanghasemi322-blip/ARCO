#!/usr/bin/env python3
import json,re
from pathlib import Path

src=Path("downloaded-extraction/pages.jsonl")
if not src.exists():
    src=Path("downloaded-extraction/arco-pdf-output/pages.jsonl")
if not src.exists():
    raise SystemExit("pages.jsonl missing")

pages=[]
for line in src.read_text(encoding="utf-8",errors="replace").splitlines():
    try:
        obj=json.loads(line)
    except Exception:
        continue
    pages.append(obj)

# OCR output stores many Persian words with their characters reversed.
# Use chapter-specific vocabulary only; generic words such as "دهم" or
# "زیست‌شناسی" produce hundreds of unrelated hits.
strong_terms={
    "گوارش":"شراوگ",
    "جذب":"بذج",
    "مواد":"داوم",
    "معده":"هدعم",
    "روده":"هدور",
    "کبد":"دبک",
    "لوزالمعده":"هدعمزول",
    "صفرا":"ارفص",
    "مری":"یرم",
    "مری‌ء":"یرم",
}
hits=[]
for obj in pages:
    raw=obj.get("text","")
    found=[label for label,needle in strong_terms.items() if needle in raw]
    # Require at least two chapter-specific terms, or the distinctive
    # chapter title vocabulary pair (gوارش + جذب).
    if len(found)>=2 or ("گوارش" in found and "جذب" in found):
        hits.append((int(obj.get("page",0)),found))

# Keep nearby pages around the strong anchors so questions, keys, and
# explanations that continue onto the next page are not lost.
selected=set()
for page,_ in hits:
    selected.update(range(max(1,page-3),page+4))

out=[]
for obj in pages:
    p=int(obj.get("page",0))
    if p in selected:
        raw=obj.get("text","")
        found=[label for label,needle in strong_terms.items() if needle in raw]
        out.append({"page":p,"hits":found,"text":raw[:18000]})

out.sort(key=lambda x:x["page"])
target=Path("arco-pdf-text-export/chapter2-candidates.json")
target.parent.mkdir(parents=True,exist_ok=True)
target.write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding="utf-8")
print("strong_anchor_pages",len(hits),"context_pages",len(out))
print("anchors",[(p,h) for p,h in hits])
print("selected_pages",[x["page"] for x in out])
