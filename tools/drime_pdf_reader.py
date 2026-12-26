#!/usr/bin/env python3
"""Download PDFs from the ARCO Library Drime folder and extract searchable text."""
import json, os, re, sys, time
from pathlib import Path
import requests
import fitz

API = "https://app.drime.cloud/api/v1"
FOLDER_ID = os.getenv("DRIME_FOLDER_ID", "1452966040")
TOKEN = os.environ["DRIME_API_TOKEN"]
OUT = Path("drime-output")
OUT.mkdir(exist_ok=True)
S = requests.Session()
S.headers.update({"Authorization": f"Bearer {TOKEN}", "Accept": "application/json"})

def list_files():
    url = f"{API}/drive/file-entries"
    params = {"parentId": FOLDER_ID, "workspaceId": "0", "perPage": "100", "page": "1"}
    items = []
    while True:
        r = S.get(url, params=params, timeout=90)
        r.raise_for_status()
        payload = r.json()
        batch = payload.get("data", [])
        items.extend(batch)
        current = int(payload.get("current_page", params["page"]))
        last = int(payload.get("last_page", current))
        if current >= last or not batch:
            break
        params["page"] = str(current + 1)
    return items

def safe_name(s):
    return re.sub(r"[^\w.\- ()\u0600-\u06FF]+", "_", s).strip()[:150] or "document"

def main():
    files = list_files()
    pdfs = [x for x in files if str(x.get("mime", "")).lower() == "application/pdf"
            or str(x.get("file_name", x.get("name", ""))).lower().endswith(".pdf")]
    if not pdfs:
        raise SystemExit(f"No PDF files found in Drime folder {FOLDER_ID}. Listed {len(files)} entries.")
    manifest = []
    for idx, item in enumerate(pdfs, 1):
        name = item.get("file_name") or item.get("name") or f"document-{idx}.pdf"
        file_hash = item.get("hash")
        if not file_hash:
            print(f"SKIP {name}: Drime did not return a download hash", flush=True)
            continue
        print(f"[{idx}/{len(pdfs)}] Downloading {name} ({item.get('file_size', 'unknown')} bytes)", flush=True)
        target = OUT / (safe_name(name) + ".txt")
        url = f"{API}/file-entries/download/{file_hash}"
        with S.get(url, stream=True, timeout=(60, 600)) as response:
            response.raise_for_status()
            with open(OUT / (safe_name(name) + ".pdf"), "wb") as f:
                for chunk in response.iter_content(8 * 1024 * 1024):
                    if chunk:
                        f.write(chunk)
        pdf_path = OUT / (safe_name(name) + ".pdf")
        doc = fitz.open(pdf_path)
        pages_text = []
        ocr_pages = 0
        for page_no, page in enumerate(doc, 1):
            text = page.get_text("text", sort=True).strip()
            if len(text) < 30:
                try:
                    tp = page.get_textpage_ocr(language="fas+eng", dpi=180, full=True)
                    ocr_text = page.get_text("text", textpage=tp, sort=True).strip()
                    if len(ocr_text) > len(text):
                        text = ocr_text
                        ocr_pages += 1
                except Exception as exc:
                    print(f"OCR skipped on page {page_no}: {exc}", flush=True)
            pages_text.append(f"\n\n===== PAGE {page_no} =====\n{text}")
            if page_no % 25 == 0:
                print(f"  extracted {page_no}/{len(doc)} pages", flush=True)
        target.write_text("\n".join(pages_text), encoding="utf-8")
        manifest.append({
            "name": name, "pages": len(doc), "ocr_pages": ocr_pages,
            "characters": sum(map(len, pages_text)), "text_file": str(target),
            "pdf_bytes": pdf_path.stat().st_size
        })
        doc.close()
        print(f"Completed {name}: {len(pages_text)} pages, {ocr_pages} OCR pages", flush=True)
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
