#!/usr/bin/env python3
"""Download a shared Google Drive PDF robustly, then extract page text and images."""
import json
import os
import re
import subprocess
from pathlib import Path

import fitz
import gdown

FILE_ID = os.environ.get("DRIVE_FILE_ID", "1fb8N5HZf7slpFfeITv06WIDVPnlXOyCF").strip()
OUT = Path("arco-pdf-output")
IMAGES = OUT / "images"
OUT.mkdir(exist_ok=True)
IMAGES.mkdir(exist_ok=True)


def safe_name(value):
    return re.sub(r"[^\\w.-]+", "_", value).strip("._")[:100] or "page"


def valid_pdf(path):
    if not path.exists() or path.stat().st_size < 1000:
        return False
    with path.open("rb") as source:
        return source.read(5) == b"%PDF-"


def download_pdf(pdf_path):
    if not FILE_ID:
        raise SystemExit("DRIVE_FILE_ID is empty")

    # Google Drive's usercontent endpoint supports resumable HTTP range downloads.
    # curl retries transient failures and keeps partial bytes with -C -.
    url = f"https://drive.usercontent.google.com/download?id={FILE_ID}&export=download&confirm=t"
    for attempt in range(1, 4):
        print(f"Direct resumable download attempt {attempt}/3", flush=True)
        result = subprocess.run([
            "curl", "--location", "--fail", "--show-error", "--silent",
            "--retry", "4", "--retry-all-errors", "--retry-delay", "8",
            "--connect-timeout", "30", "--continue-at", "-", "--progress-bar",
            "--output", str(pdf_path), url,
        ], check=False)
        if result.returncode == 0 and valid_pdf(pdf_path):
            print(f"Download complete: {pdf_path.stat().st_size / (1024 * 1024):.1f} MB", flush=True)
            return
        current_size = pdf_path.stat().st_size if pdf_path.exists() else 0
        print(f"Direct download attempt failed (curl={result.returncode}, bytes={current_size}).", flush=True)
        if pdf_path.exists() and not valid_pdf(pdf_path):
            # A Drive confirmation HTML page is not resumable PDF data.
            with pdf_path.open("rb") as source:
                prefix = source.read(256).lstrip().lower()
            if prefix.startswith(b"<!doctype html") or prefix.startswith(b"<html"):
                pdf_path.unlink(missing_ok=True)

    # Fallback: gdown handles Drive's confirmation-token flow.
    print("Trying gdown fallback with resume enabled...", flush=True)
    for attempt in range(1, 4):
        try:
            result = gdown.download(id=FILE_ID, output=str(pdf_path), quiet=False, resume=True)
        except Exception as exc:
            print(f"gdown attempt {attempt} failed: {exc}", flush=True)
            result = None
        if result and valid_pdf(pdf_path):
            print(f"Download complete: {pdf_path.stat().st_size / (1024 * 1024):.1f} MB", flush=True)
            return
        current_size = pdf_path.stat().st_size if pdf_path.exists() else 0
        print(f"gdown attempt {attempt} incomplete ({current_size} bytes).", flush=True)

    raise SystemExit("Google Drive download failed after resumable curl and gdown attempts.")


def main():
    pdf_path = OUT / "source.pdf"
    print("Starting Google Drive download. This runs on GitHub's server, not your device.", flush=True)
    download_pdf(pdf_path)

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
    (OUT / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    doc.close()
    pdf_path.unlink(missing_ok=True)
    print(json.dumps(manifest, ensure_ascii=False, indent=2), flush=True)


if __name__ == "__main__":
    main()
