#!/usr/bin/env python3
"""Publish extracted PDF text in small GitHub-readable chunks for source-based review."""
import json
import subprocess
from pathlib import Path

source = Path("arco-pdf-output/full-text.txt")
manifest_source = Path("arco-pdf-output/manifest.json")
if not source.exists():
    raise SystemExit("Extracted full-text.txt is missing")

target = Path("arco-pdf-text-export")
target.mkdir(exist_ok=True)
data = source.read_bytes()
chunk_size = 8 * 1024 * 1024

for old in target.glob("part-*.txt"):
    old.unlink()

for index, start in enumerate(range(0, len(data), chunk_size), 1):
    (target / f"part-{index:03d}.txt").write_bytes(data[start:start + chunk_size])

if manifest_source.exists():
    (target / "manifest.json").write_text(
        manifest_source.read_text(encoding="utf-8"), encoding="utf-8"
    )

subprocess.run(["git", "config", "user.name", "github-actions[bot]"], check=True)
subprocess.run(["git", "config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com"], check=True)
subprocess.run(["git", "add", "-f", str(target)], check=True)
subprocess.run(["git", "commit", "-m", "Publish extracted ARCO PDF text for source review"], check=True)
subprocess.run(["git", "push", "origin", "HEAD:main"], check=True)
print(f"Published {len(data)} bytes in {(len(data) + chunk_size - 1) // chunk_size} text chunks.")
