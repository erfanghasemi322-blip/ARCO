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
    if p == 1 or 22 <= p <= 40 or re.search(r'گوارش|جذب\\s*مواد|کلید\\s*پاسخ|پاسخنامه',t):
        out.append({"page":p,"text":t[:16000]})
Path("arco-pdf-text-export/chapter2-scope-inspection.json").write_text(
    json.dumps(out,ensure_ascii=False,indent=2),encoding="utf-8")
# Print the PDF first page containing the answer-key index identified by the user.\nfor p,t in pages:\n    if p == 1:\n        print('PDF_FIRST_PAGE_BEGIN')\n        print(t[:14000])\n        print('PDF_FIRST_PAGE_END')\n\n# Compact inventory of likely question identifiers on pages 22-40.
for p,t in pages:
    if 25 <= p <= 40:
        ids=re.findall(r'(?<!\d)(?:۲۰|21|۲۱)\s*[۰-۹0-9]{1,2}',t)
        print("PAGE",p,"IDS",ids[:50],"CHARS",len(t))
print("EXPORTED",len(out),"pages including PDF first page")

# Cross-check candidate key pages for the chapter-2 test identifier range.
key_path = Path("arco-pdf-text-export/chapter2-answer-candidates.json")
if key_path.exists():
    candidates = json.loads(key_path.read_text(encoding="utf-8"))
    pattern = re.compile(r"(?<![0-9۰-۹])(?:12[6-9]|1[3-9][0-9]|20[0-9]|21[0-3]|۱۲[۶-۹]|۱[۳-۹][۰-۹]|۲۰[۰-۹]|۲۱[۰-۳])(?![0-9۰-۹])")
    key_pages = []
    for item in candidates:
        joined = item.get("text", "") + "\\n" + item.get("fixed_text", "")
        ids = sorted(set(pattern.findall(joined)))
        if ids and any(k in joined for k in ["کلید", "کلیدی", "پاسخنامه", "پاسخ صحیح", "گزینه صحیح"]):
            key_pages.append({"page": item["page"], "ids": ids, "text": item.get("fixed_text", "")[:9000]})
    Path("arco-pdf-text-export/chapter2-key-map.json").write_text(json.dumps(key_pages, ensure_ascii=False, indent=2), encoding="utf-8")
    print("chapter2_key_map_pages", len(key_pages))
    for item in key_pages:
        print("KEYMAP", item["page"], ",".join(item["ids"]), item["text"][:500].replace("\\n", " | "))
