#!/usr/bin/env python3
"""Download one shared Google Drive PDF and extract page text plus embedded images."""
import json
import os
import re
from pathlib import Path

import fitz
import gdown

FILE_ID = os.environ.get("DRIVE_FILE_ID", "1fb8N5HZf7slpFfeITv06WIDVPnlXOyCF").strip()
OUT = Path("arco-pdf-output")
IMAGES = OUT / "images"
OUT.mkdir(exist_ok=True)
IMAGES.mkdir(exist_ok=True)

def safe_name(value):
    return re.sub(r"[^\w.-]+", "_", value).strip("._")[:100] or "page"

def main():
    if not FILE_ID:
        raise SystemExit("DRIVE_FILE_ID is empty")

    pdf_path = OUT / "source.pdf"
    print("Starting Google Drive download (resume enabled)...", flush=True)
    downloaded = None

    for attempt in range(1, 4):
        print(f"Download attempt {attempt}/3", flush=True)
        try:
            downloaded = gdown.download(
                id=FILE_ID,
                output=str(pdf_path),
                quiet=False,
                resume=True,
            )
        except Exception as exc:
            print(f"Download attempt {attempt} failed: {exc}", flush=True)
            downloaded = None

        if downloaded and pdf_path.exists() and pdf_path.stat().st_size >= 1000:
            with pdf_path.open("rb") as source:
                header = source.read(5)
            if header == b"%PDF-":
                print(
                    f"Download complete: {pdf_path.stat().st_size / (1024 * 1024):.1f} MB",
                    flush=True,
                )
                break
            print("Downloaded content is not a valid PDF; retrying.", flush=True)
        else:
            current_size = pdf_path.stat().st_size if pdf_path.exists() else 0
            print(f"Download incomplete ({current_size} bytes); will resume.", flush=True)
        downloaded = None
    else:
        raise SystemExit("Google Drive download failed after 3 resumable attempts.")

    doc = fitz.open(pdf_path)
    records = []
    image_count = 0

    for page_index, page in enumerate(doc):
        page_number = page_index + 1
        text = page.get_text("text", sort=True).strip()
        used_ocr = False

        if len(text) < 40:
            try:
                text_page = page.get_textpage_ocr(language="fas+eng", dpi=180, full=True)
                ocr_text = page.get_text("text", textpage=text_page, sort=True).strip()
                if len(ocr_text) > len(text):
                    text = ocr_text
                    used_ocr = True
            except Exception as exc:
                print(f"OCR warning on page {page_number}: {exc}", flush=True)

        page_images = []
        for image_index, image_info in enumerate(page.get_images(full=True), start=1):
            xref = image_info[0]
            try:
                extracted = doc.extract_image(xref)
                data = extracted.get("image", b"")
                if len(data) < 3000:
                    continue
                ext = extracted.get("ext", "bin")
                image_name = f"page-{page_number:05d}-image-{image_index:02d}.{ext}"
                (IMAGES / image_name).write_bytes(data)
                page_images.append(f"images/{image_name}")
                image_count += 1
            except Exception as exc:
                print(f"Image warning on page {page_number}: {exc}", flush=True)

        records.append({
            "page": page_number,
            "text": text,
            "ocr_used": used_ocr,
            "images": page_images
        })

        if page_number % 20 == 0:
            print(f"Processed {page_number}/{len(doc)} pages", flush=True)

    (OUT / "pages.jsonl").write_text(
        "".join(json.dumps(item, ensure_ascii=False) + "\\n" for item in records),
        encoding="utf-8"
    )
    (OUT / "full-text.txt").write_text(
        "\\n\\n".join(f"===== PAGE {item['page']} =====\\n{item['text']}" for item in records),
        encoding="utf-8"
    )
    manifest = {
        "source_file_id": FILE_ID,
        "pdf_bytes": pdf_path.stat().st_size,
        "pages": len(doc),
        "pages_with_ocr": sum(1 for item in records if item["ocr_used"]),
        "extracted_images": image_count,
        "text_file": "full-text.txt",
        "structured_pages": "pages.jsonl"
    }
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    doc.close()
    pdf_path.unlink(missing_ok=True)
    print(json.dumps(manifest, ensure_ascii=False, indent=2), flush=True)

if __name__ == "__main__":
    main()
