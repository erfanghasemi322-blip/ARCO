#!/usr/bin/env python3
"""Locate answer keys and detailed solutions in the extracted PDF OCR."""
import json, re, unicodedata
from pathlib import Path

src = Path("downloaded-extraction/pages.jsonl")
if not src.exists():
    src = Path("downloaded-extraction/arco-pdf-output/pages.jsonl")
if not src.exists():
    raise SystemExit("pages.jsonl missing")

def norm(s):
    return unicodedata.normalize("NFKC", s).replace("ي", "ی").replace("ك", "ک").replace("\u200c", "").replace("\u200f", "").replace("\u200e", "")

def reverse_words(s):
    return re.sub(r"\S+", lambda m: m.group(0)[::-1], s)

terms = [
    "پاسخنامه", "پاسخ تشریحی", "پاسخ کلیدی", "کلید پاسخ", "کلید سوال",
    "پاسخ صحیح", "گزینه صحیح", "پاسخ آزمون", "پاسخ تست", "تشریح پاسخ",
    "جواب تشریحی", "پاسخ سوالات", "پاسخ سوال", "پاسخ‌های تشریحی",
    "گزینه درست", "پاسخ درست", "پاسخ", "تشریحی", "کلیدی", "کلید", "جواب"
]
out = []
with src.open(encoding="utf-8", errors="replace") as f:
    for line in f:
        try:
            obj = json.loads(line)
        except Exception:
            continue
        raw = norm(obj.get("text", ""))
        fixed = reverse_words(raw)
        hay = raw + "\n" + fixed
        hits = [t for t in terms if t in hay]
        if hits:
            out.append({
                "page": int(obj.get("page", 0)),
                "hits": hits,
                "text": raw[:7000],
                "fixed_text": fixed[:7000]
            })

out.sort(key=lambda x: x["page"])
target = Path("arco-pdf-text-export/chapter2-answer-candidates.json")
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
print("answer_candidate_pages", len(out))
for item in out:
    if len(item["hits"]) >= 2:
        print("PAGE", item["page"], "HITS", ",".join(item["hits"]), "PREVIEW", item["fixed_text"][:900].replace("\n", " | "))
