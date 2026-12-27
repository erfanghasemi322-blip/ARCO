#!/usr/bin/env python3
import json,re,unicodedata
from pathlib import Path

src=Path("downloaded-extraction/pages.jsonl")
if not src.exists():
    src=Path("downloaded-extraction/arco-pdf-output/pages.jsonl")
if not src.exists():
    raise SystemExit("pages.jsonl missing")

def norm(s):
    s=unicodedata.normalize("NFKC",s).replace("ي","ی").replace("ك","ک")
    return s.replace("\u200c","").replace("\u200f","").replace("\u200e","")

terms=[
 "گوارش","جذب","معده","مری","روده","کبد","صفرا","لوزالمعده",
 "دوازدهه","پرز","ریزپرز","بزاق","آنزیم","گوارشی","لوله","گوارش‌یافته",
 "مخاط","ماهیچه","اسفنکتر","شیره","پانکراس","کیموس","کیم"
]
rev_terms=[t[::-1] for t in terms]

pages=[]
for line in src.read_text(encoding="utf-8",errors="replace").splitlines():
    try: obj=json.loads(line)
    except Exception: continue
    raw=norm(obj.get("text",""))
    # OCR frequently reverses Persian characters inside each word.
    tokens=re.findall(r"[^\s]+",raw)
    token_reversed=" ".join(t[::-1] for t in tokens)
    hay=raw+" "+token_reversed+" "+raw[::-1]
    found=[]
    for t,rt in zip(terms,rev_terms):
        if t in hay or rt in hay:
            found.append(t)
    score=len(found)
    if score:
        pages.append({"page":int(obj.get("page",0)),"score":score,"hits":found,"text":raw[:7000]})

pages.sort(key=lambda x:(-x["score"],x["page"]))
anchors=pages[:180]
chosen=set()
for item in anchors:
    p=item["page"]
    chosen.update(range(max(1,p-1),p+2))
by_page={x["page"]:x for x in pages}
out=[]
# Preserve all strong anchor pages plus neighboring context pages from the source.
all_objs={}
for line in src.read_text(encoding="utf-8",errors="replace").splitlines():
    try: obj=json.loads(line)
    except Exception: continue
    p=int(obj.get("page",0))
    if p in chosen:
        raw=norm(obj.get("text",""))
        hit=by_page.get(p,{"score":0,"hits":[]})
        out.append({"page":p,"score":hit["score"],"hits":hit["hits"],"text":raw[:7000]})
out.sort(key=lambda x:x["page"])
target=Path("arco-pdf-text-export/chapter2-candidates.json")
target.parent.mkdir(parents=True,exist_ok=True)
target.write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding="utf-8")
print("matched_pages",len(pages))
print("top_anchors",[(x["page"],x["score"],x["hits"]) for x in anchors[:100]])
print("exported_context_pages",len(out))
