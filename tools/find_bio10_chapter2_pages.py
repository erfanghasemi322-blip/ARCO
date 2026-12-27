#!/usr/bin/env python3
import json,re,unicodedata
from pathlib import Path
src=Path("downloaded-extraction/pages.jsonl")
if not src.exists(): src=Path("downloaded-extraction/arco-pdf-output/pages.jsonl")
if not src.exists(): raise SystemExit("pages.jsonl missing")
def norm(s):
    return unicodedata.normalize("NFKC",s).replace("ي","ی").replace("ك","ک").replace("\u200c","").replace("\u200f","").replace("\u200e","")
terms=["گوارش","جذب","معده","مری","روده","کبد","صفرا","لوزالمعده","دوازدهه","پرز","ریزپرز","بزاق","آنزیم","گوارشی","لوله","مخاط","ماهیچه","اسفنکتر","شیره","پانکراس"]
pages=[]
for line in src.read_text(encoding="utf-8",errors="replace").splitlines():
    try: obj=json.loads(line)
    except Exception: continue
    raw=norm(obj.get("text",""))
    tokens=re.findall(r"[^\s]+",raw)
    rev=" ".join(t[::-1] for t in tokens)
    hay=raw+" "+rev+" "+raw[::-1]
    hits=[t for t in terms if t in hay or t[::-1] in hay]
    heading=bool(re.search(r"(مود|دوم).{0,35}(لصف|فصل)|(لصف|فصل).{0,35}(مود|دوم)",hay))
    title=("گوارش" in hits and "جذب" in hits) or ("شراوگ" in raw and "بذج" in raw)
    score=len(hits)+(8 if heading else 0)+(8 if title else 0)
    pages.append({"page":int(obj.get("page",0)),"score":score,"hits":hits,"heading":heading,"title_pair":title,"text":raw[:6500]})
anchors=[p for p in pages if p["heading"] or p["title_pair"]]
anchors.sort(key=lambda x:(not x["heading"],not x["title_pair"],-x["score"],x["page"]))
selected=set()
for p in anchors:
    selected.update(range(max(1,p["page"]-12),p["page"]+16))
# Also include top 60 keyword-only pages for cross-checking if title OCR is damaged.
ranked=sorted([p for p in pages if p["score"]>=5],key=lambda x:(-x["score"],x["page"]))
for p in ranked[:60]: selected.update(range(max(1,p["page"]-1),p["page"]+2))
out=[p for p in pages if p["page"] in selected]
out.sort(key=lambda x:x["page"])
target=Path("arco-pdf-text-export/chapter2-candidates.json")
target.parent.mkdir(parents=True,exist_ok=True)
target.write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding="utf-8")
print("pages_scanned",len(pages))
print("chapter_heading_matches",[(p["page"],p["hits"]) for p in pages if p["heading"]])
print("chapter_title_matches",[(p["page"],p["hits"]) for p in pages if p["title_pair"]])
print("top_keyword_pages",[(p["page"],p["score"],p["hits"]) for p in ranked[:100]])
print("exported_context_pages",len(out))
