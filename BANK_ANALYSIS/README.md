# ARCO Question Bank Analysis Index

Last updated: 2026-12-27

## Source PDF
- Google Drive file ID: 1fb8N5HZf7slpFfeITv06WIDVPnlXOyCF
- Original size: 688,180,910 bytes (about 656.3 MiB)
- Total pages: 872
- OCR status in extraction manifest: 872/872 pages processed; 872 extracted page images.
- This is the user's question-bank PDF. Do not ask the user to upload it again unless the source becomes inaccessible.

## Existing OCR outputs in this repository
- `arco-pdf-text-export/manifest.json`: source ID, page count, OCR completion summary.
- `arco-pdf-text-export/pages.jsonl`: structured OCR text for all pages (13,530,880 bytes).
- `arco-pdf-text-export/part-001.txt` and sibling part files: split text exports.
- `arco-pdf-text-export/chapter2-scope-inspection.json`: selected page OCR samples, currently pages 1, 22-40. Pages 22-35 contain Grade 10 Biology Chapter 2, titled «گوارش و جذب مواد».
- `arco-pdf-text-export/chapter2-answer-candidates.json`: 165 OCR page candidates containing answer/key-related terms. This is a candidate index, not a verified answer key.
- `arco-pdf-text-export/chapter2-key-map.json`: do NOT trust as a verified Chapter 2 map. Inspection shows unrelated later-book pages and mixed chapter material.

## Critical distinction
The current inspected pages 22-35 are Grade 10 Biology Chapter 2. The user's next planned task is Grade 12 Biology Chapter 2. These are different targets. Do not reuse the Grade 10 page range or its question keys for Grade 12.

## Required workflow for a future request: Grade 12 Biology Chapter 2
1. Read the full-page OCR index in `pages.jsonl` or the split `part-*.txt` files. Use the book headers and chapter title to locate the Grade 12 Chapter 2 start and end pages. Do not infer the chapter from page number alone.
2. Inspect every page in that range, in order. Record PDF page number, printed book page if visible, گفتار, question ID, complete stem, all options, and any figure/table dependency.
3. Inspect the answer-key section separately. Match keys by the printed internal question IDs, not by OCR page order alone. Verify uncertain Persian digits and answer columns against page images when possible.
4. Exclude figure-dependent questions if the figure cannot be recovered clearly. Do not rewrite or invent missing wording. Preserve the source wording as OCR permits and flag uncertain fragments for review.
5. Produce a persistent chapter-specific JSON/CSV plus a concise audit log in this folder before changing the live exam.
6. For website integration, preserve the existing ARCO exam structure and visual design. Never display internal question IDs to students. Only publish keys after exact question-to-key mapping has been checked.

## Status / honesty note
OCR completion means text extraction ran on all 872 pages. It does NOT mean all 872 pages have been manually verified or semantically analyzed. The Grade 12 Chapter 2 page range and its answer-key mapping are not yet verified in this index. Do not tell the user that this work is complete until those checks and the persistent chapter-specific files exist.

## Newly located source: Grade 11 Biology Chapter 2
- Chapter: «حواس» (Grade 11 Biology)
- Dedicated question-bank section: PDF pages 128-142. The next chapter, «اسکلت و ماهیچه», begins on PDF page 143.
- The earlier estimate of only 26 questions was incorrect: it considered only pages 140-142 and missed the earlier pages 128-139.
- A persistent OCR candidate index is saved at `BANK_ANALYSIS/biology11-chapter2-havas-candidates.json`. It records the candidate internal IDs and answer-explanation page references.
- The candidate index is not itself a published exam. OCR question text/options still need to be reconstructed, figure-dependent items excluded, and each answer option verified against its explanation before publishing 35 items.
- The website currently has no Grade 11 exam array in `arco-online-exam-25azar.js`; only `EXAM2_D10` is present. A Grade 11 route and exam array must be added without altering the existing visual design.
