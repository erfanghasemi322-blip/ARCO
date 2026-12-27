#!/usr/bin/env python3
"""Publish extracted PDF text in small GitHub-readable chunks for source-based review."""
import argparse
import subprocess
import time
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("--source-dir", default=".")
args = parser.parse_args()
root = Path(args.source_dir)

candidates = [root / "arco-pdf-output", root]
source_dir = next((p for p in candidates if (p / "full-text.txt").is_file()), None)
if source_dir is None:
    matches = list(root.glob("**/full-text.txt"))
    if not matches:
        raise SystemExit(f"Extracted full-text.txt is missing under {root}")
    source_dir = matches[0].parent

source = source_dir / "full-text.txt"
manifest_source = source_dir / "manifest.json"
pages_source = source_dir / "pages.jsonl"
target = Path("arco-pdf-text-export")
target.mkdir(exist_ok=True)

data = source.read_bytes()
chunk_size = 1024 * 1024
for old in target.glob("part-*.txt"):
    old.unlink()

for index, start in enumerate(range(0, len(data), chunk_size), 1):
    (target / f"part-{index:03d}.txt").write_bytes(data[start:start + chunk_size])

if manifest_source.exists():
    (target / "manifest.json").write_bytes(manifest_source.read_bytes())
if pages_source.exists():
    (target / "pages.jsonl").write_bytes(pages_source.read_bytes())

# Keep only the relevant scanned source and solution pages for exact visual verification.
images_source = root / "images"
if not images_source.exists():
    images_source = source_dir / "images"
review_images = target / "review-images"
if review_images.exists():
    import shutil
    shutil.rmtree(review_images)
review_images.mkdir(parents=True, exist_ok=True)
review_pages = [1, 2, 3, 209] + list(range(22, 35)) + list(range(346, 366)) + list(range(381, 400))
copied_images = 0
for page in review_pages:
    for image_path in images_source.glob(f"page-{page:05d}-image-*.jpeg"):
        (review_images / image_path.name).write_bytes(image_path.read_bytes())
        copied_images += 1
print(f"Copied {copied_images} relevant page images for exact review.")

subprocess.run(["git", "config", "user.name", "github-actions[bot]"], check=True)
subprocess.run(["git", "config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com"], check=True)
subprocess.run(["git", "add", "-f", str(target)], check=True)
subprocess.run(["git", "commit", "-m", "Publish extracted ARCO PDF text for source review"], check=True)
for attempt in range(1, 6):
    subprocess.run(["git", "fetch", "origin", "main"], check=True)
    subprocess.run(["git", "rebase", "origin/main"], check=True)
    pushed = subprocess.run(["git", "push", "origin", "HEAD:main"], check=False)
    if pushed.returncode == 0:
        break
    if attempt == 5:
        raise SystemExit("Could not publish after 5 push attempts because main kept changing.")
    print(f"Push race detected; retrying ({attempt}/5)...", flush=True)
    time.sleep(attempt * 2)
print(f"Published {len(data)} bytes in {(len(data) + chunk_size - 1) // chunk_size} text chunks from {source}.")
