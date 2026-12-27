#!/usr/bin/env python3
import json,re
from pathlib import Path
src=Path("downloaded-extraction/pages.jsonl")
if not src.exists(): src=Path("downloaded-extraction/arco-pdf-output/pages.jsonl")
if not src.exists(): raise SystemExit("pages.jsonl missing")
terms=["شراوگ","داوم بذج","مهد","یسانش‌تسیز","اهراتفگ","هدعم","هدور","هدعم","هدور","دبک","یراوس"]
out=[]
def reverse_words(s):
    return " ".join(w[::-1] for w in s.split())
for line in src.read_text(encoding="utf-8",errors="replace").splitlines():
    try: obj=json.loads(line)
    except: continue
    text=obj.get("text","")
    rev=reverse_words(text)
    hits=[t for t in terms if t in rev or t in text]
    if hits:
        out.append({"page":obj.get("page"),"hits":hits,"text":text[:12000]})
Path("arco-pdf-text-export/chapter2-candidates.json").write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding="utf-8")
print("candidate_pages",len(out),"pages",[x["page"] for x in out])

# Trigger chapter-two candidate extraction in Actions.
