#!/usr/bin/env python3
import json,re,unicodedata
from pathlib import Path
src=Path("downloaded-extraction/pages.jsonl")
if not src.exists(): src=Path("downloaded-extraction/arco-pdf-output/pages.jsonl")
if not src.exists(): raise SystemExit("pages.jsonl missing")
def norm(s):
    return unicodedata.normalize("NFKC",s).replace("ي","ی").replace("ك","ک").replace("\u200c","").replace("\u200f","").replace("\u200e","")
def digits(s):
    return s.translate(str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩","01234567890123456789"))
terms=["پاسخنامه","پاسخ","تشریحی","کلیدی","کلید","گزینه صحیح","پاسخ درست","جواب"]
out=[]
for line in src.read_text(encoding="utf-8",errors="replace").splitlines():
    try: obj=json.loads(line)
    except Exception: continue
    raw=norm(obj.get("text",""))
    toks=re.findall(r"[^\s]+",raw)
    rev=" ".join(t[::-1] for t in toks)
    hay=raw+" "+rev
    found=[t for t in terms if t in hay]
    nums=[]
    for n in re.findall(r"(?<!\d)\d{2,4}(?!\d)",digits(raw)):
        v=int(n)
        if 98 <= v <= 217 and v not in nums: nums.append(v)
    if found or len(nums)>=4:
        out.append({"page":int(obj.get("page",0)),"terms":found,"ids":nums[:80],"text":raw[:4500]})
out.sort(key=lambda x:(-len(x["terms"]),-len(x["ids"]),x["page"]))
p=Path("arco-pdf-text-export/answer-key-candidates.json")
p.parent.mkdir(parents=True,exist_ok=True)
p.write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding="utf-8")
print("candidate_pages",len(out))
for x in out[:100]:
 print("PAGE",x["page"],"TERMS",",".join(x["terms"]),"IDS",x["ids"][:40])
