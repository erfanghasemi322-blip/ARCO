#!/usr/bin/env python3
"""Publish extracted PDF text in small GitHub-readable chunks for source-based review."""
import argparse
import subprocess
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

subprocess.run(["git", "config", "user.name", "github-actions[bot]"], check=True)
subprocess.run(["git", "config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com"], check=True)
subprocess.run(["git", "add", "-f", str(target)], check=True)
subprocess.run(["git", "commit", "-m", "Publish extracted ARCO PDF text for source review"], check=True)
subprocess.run(["git", "fetch", "origin", "main"], check=True)
subprocess.run(["git", "rebase", "origin/main"], check=True)
subprocess.run(["git", "push", "origin", "HEAD:main"], check=True)
print(f"Published {len(data)} bytes in {(len(data) + chunk_size - 1) // chunk_size} text chunks from {source}.")
