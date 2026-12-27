#!/usr/bin/env python3
import json,re,unicodedata
from pathlib import Path
src=Path("downloaded-extraction/pages.jsonl")
if not src.exists(): src=Path("downloaded-extraction/arco-pdf-output/pages.jsonl")
pages=[]
for line in src.read_text(encoding="utf-8",errors="replace").splitlines():
    try: o=json.loads(line)
    except: continue
    p=int(o.get("page",0)); t=unicodedata.normalize("NFKC",o.get("text",""))
    pages.append((p,t))
# Export the exact neighborhood around the confirmed chapter-2 title and
# pages that mention chapter-specific question IDs, to inspect scope and key.
out=[]
for p,t in pages:
    if 25 <= p <= 40 or re.search(r'۲۰[۰-۹]|2[0-9][0-9]',t):
        out.append({"page":p,"text":t[:12000]})
Path("arco-pdf-text-export/chapter2-scope-inspection.json").write_text(
    json.dumps(out,ensure_ascii=False,indent=2),encoding="utf-8")
# Compact inventory of likely question identifiers on pages 25-40.
for p,t in pages:
    if 25 <= p <= 40:
        ids=re.findall(r'(?<!\d)(?:۲۰|21|۲۱)\s*[۰-۹0-9]{1,2}',t)
        print("PAGE",p,"IDS",ids[:50],"CHARS",len(t))
print("EXPORTED",len(out),"pages")
