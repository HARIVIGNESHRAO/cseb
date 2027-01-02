# Catalog study assistant · local verification

See [coverage by subject](study-coverage.md). This replaces the SPPM-only preparation instructions. The app contains only the launcher, UI and worker code. Extracted text, private review data, quizzes, OCR files and knowledge indexes remain outside the checkout. No approval to publish is assumed.

## Reproduce privately

Use Node 22, npm, Python 3.10+, Poppler, Tesseract English and curl. Check redistribution and processing rights before using new material. Start at the repository root with a fresh private workspace. The --remote flag fetches only unlocked PDF catalog links from the allowed academic CDNs. Omit it to process local files only. To include checked answers, add --reviews with a private JSON path.

```sh
ROOT="$PWD"
PRIVATE=$(mktemp -d /tmp/dhur-study.XXXXXXXX)
python3 -B scripts/prepare-study.py --folder "$PRIVATE" --remote
node scripts/evaluate-study.mjs "$PRIVATE/app"
cd "$PRIVATE/app"
npm ci
NEXT_PUBLIC_STUDY_PILOT=1 NEXT_TELEMETRY_DISABLED=1 npm run build
NEXT_TELEMETRY_DISABLED=1 npm run start -- -H 127.0.0.1 -p 3908
```

Use an isolated browser profile, bind only to loopback and do not deploy this folder. Its static files are accessible to anyone who can reach the review server. Keep NEXT_PUBLIC_STUDY_PILOT unset in ordinary builds. Temporary directories can be cleared by the OS. Clear review-origin storage when finished. No questions or conversation transcripts are sent to a provider by the assistant.

## Data preparation

- scripts/study-catalog.mjs resolves the existing subjects, semester sections and PDF descriptors, including previewable resources. Non-PDF entries, videos and external workbenches are outside the PDF counts. Rerun preparation to discover changes. This does not poll the source sites from student browsers.
- scripts/study_sources.py imports at most three remote documents concurrently, without redirects. Each request has a 40 second deadline and a 50 MiB cap. Locked documents are excluded. The private inventory distinguishes missing, non-PDF, transient and excluded sources.
- scripts/study_extract.py aligns pdftotext output with pdfinfo. It rasterizes sparse or damaged pages for English Tesseract OCR. The review build filters low-confidence OCR (mean word confidence below 80), and flags sparse pages, unreadable text and references to diagrams. This cannot detect every diagram or every error in embedded text. Unreliable pages are withheld, not reconstructed. Consult quality.json and the original pages. Rerun in a fresh folder after changing extraction settings.
- scripts/prepare-study.py associates documents with truncated SHA-256 PDF revisions. It creates immutable JSON shards, small subject manifests, extractive highlights, and lists of repeated word pairs with supporting page references. Shared PDF bytes count once in each topic analysis. Separate semester papers are associated by subject code within a semester. Multi-course mid papers remain separate searchable collections to avoid misattribution. Repeated phrases count distinct pages, not exam sittings or probabilities. Boilerplate filtering is heuristic.
- Private review JSON maps the first 20 hexadecimal SHA-256 characters of a PDF to an array of checked items. Each item has terms (question aliases), page (one-based PDF page), text (answer), question, options and correct (option text). Only supply reviewed items. Revised bytes invalidate the mapping. Use --reuse with the existing private folder to repackage the existing inventory after review, never to discover new sources. Old packs are moved outside the served tree.
- The six original pilot summaries and 27 additional entries were source-checked by the assistant. There is no faculty endorsement. The distractors are basic and not independently evaluated. Full course quizzes require more review. No new local or remote language model was used to generate the study corpus.

## Browser architecture

The viewer, grouped resources, subject page and saved library load the app lazily. One subject manifest contains resource labels, excerpts, checked cards and references. Selecting a document confines full-text loading to that document unless the student also requests papers. Selecting an entire subject explicitly searches its files. No global text collection is transferred. A worker builds MiniSearch indexes with a four-shard memory limit. The browser caches requested files in dhur-study-v2. Offline access requires a previously opened manifest and queried packs. Save the corresponding PDF separately to access original pages offline. Offline views can show older metadata until reconnected.

Short notes are extractive. Detailed mode expands the matched page context up to 1,600 characters. Only checked items supply authored responses. Other matches remain labeled passages. Context is limited to the previous topic and up to ten displayed turns. No semantic guarantee applies to unusual phrasing. The optional model remains user-initiated, uses a separate worker and expires after 90 seconds. Search jobs have a 30 second timeout. Real model inference was not tested. No model weights were installed.

## Verification and reproduction

- Run node --test tests/*.mjs, python3 -B tests/study_pipeline_test.py and npm run lint. Results were 40 passed and 2 baseline BEFA failures, 4 Python checks passed, 0 lint errors and 9 existing warnings. The enabled production-mode build generated 242 pages.
- Run scripts/evaluate-study.mjs against the private app path. It validates all searchable document packs, page bounds, OCR thresholds, card lookups and an unsupported query for each shard. It also retains the 18 original SPPM cases. All 163 distinct searchable PDFs, 169 shards, 33 answer-key lookups and 18 regression cases passed. Node index construction plus one negative query took 2.20 ms median and 7.71 ms p95 per shard in one run. These are structural and tuned checks, not general AI accuracy.
- For browser verification only, in a separate disposable copy use the following error fixture instead of real model files. Use an existing Playwright installation with Chrome, Firefox and WebKit. Start the script from the private app folder with port 3908 free. Tests expect the private reviewed content.

```sh
mkdir -p public/study/runtime
test ! -e public/study/runtime/transformers.min.js &&
  printf '%s\n' 'await new Promise(r=>setTimeout(r,1800)); throw Error("test failure");' > public/study/runtime/transformers.min.js
export PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs
for engine in chrome inventory firefox webkit; do
  node "$ROOT/scripts/check-study.mjs" "$engine"
done
```

- All 44 searchable subject selectors opened. Chrome, Firefox and WebKit exercised questions across six semesters, sources, papers, lab and syllabus examples, follow-ups, refusal, summary, practice and offline retrieval. Chrome additionally verified cancellation, failure and an accelerated timeout. The original 235 routes, local PDF bytes, semester persistence, search, ZIP creation, downloads and offline library passed on all three engines. Network failures were logged for blocked external services and offline transitions. No live Sheets writes or hosted checks.
- Chrome at 360 × 760, 4× CPU slowdown, requested 75 ms latency, 200 KB/s down and 100 KB/s up reported 12,729 compressed body bytes for lazy UI, CSS and retrieval dependencies, excluding existing route code and launcher. The original pilot measured 10,993 bytes. Unit 1 of SPPM added 2,152 manifest bytes and 25,582 text bytes. Its first question took 669 ms, repeat 54 ms, follow-up 410 ms and offline answer 413 ms. These were single click-to-visible observations. Worker throttling and cache state can vary. Real low-end Android and iOS testing is outstanding.
- Generated JSON occupied 9,230,649 bytes outside Git. Gzip estimate for all files is 2,845,168 bytes. The median document used 13,419 bytes compressed. The 775-page GATE volume used 553,772 bytes spread across shards. Largest individual compressed shard was 88,781 bytes. A 500-browser cold SPPM Unit 1 scenario would transfer about 20.2 MB for assistant assets plus the manifest and notes, excluding base site, PDFs, optional model and headers. No 500-user load test.
- Across 6,725 distinct pages, 673 OCR attempts produced 296 searchable OCR pages. Diagnostics include 302 OCR checks below threshold, 294 unreadable flags and 672 visual-reference flags. Categories overlap. Recheck scans and diagrams, expand independent course evaluation and obtain permission before publication.
