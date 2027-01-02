> Historical SPPM pilot results. Use [catalog preparation and verification](study-expansion.md) for the current application.

# SPPM private study pilot

Local branch based on 003270e. The launcher requires NEXT_PUBLIC_SPPM_PILOT=1 at build time. Keep it unset in ordinary builds. The four knowledge packs, review inputs, OCR output and optional runtime belong outside Git. Distribution permission and instructor approval are outstanding. Never upload a review workspace.

## Private reproduction

Use Python 3, Poppler (pdftotext and pdftoppm), English Tesseract, Node 22 and npm. Run in the repository with authorized local inputs. The script creates an isolated temporary directory, copies application sources and public assets, and leaves credentials behind. Bind the private server only to loopback. Anyone able to access this server can read its static files.

```sh
ROOT="$PWD"
REVIEW=$(python3 scripts/prepare-study.py /absolute/private/path/to/review.json)
node scripts/evaluate-study.mjs "$REVIEW"
cd "$REVIEW"
npm ci
NEXT_PUBLIC_SPPM_PILOT=1 NEXT_TELEMETRY_DISABLED=1 npm run build
npm run start -- -H 127.0.0.1 -p 3908
```

Open /subject/sppm/unit1, unit2 or unit3 and select **Study with SPPM**. Try “What are the CMM levels?” in Unit 1, then “Tell me more about it”. Save the PDF and ask a question while online before trying the same resource under /offline. Only downloaded packs can be searched offline. Download the actual PDF separately for offline page access. The papers link needs the original file online unless already available separately.

Omit the review argument to generate passages only. Review input is a private JSON object keyed by unit1, unit2 and unit3. Each entry contains revision (first 20 hex digits of the source PDF SHA-256) and answers (array of terms as a list of phrases, page as a one-based integer and text as a checked summary). Check every citation before using the reviewed label. The pilot summaries were checked against the notes by the coding assistant. No faculty endorsement is implied. Recheck extracted text, OCR and diagrams manually. Change the schema path and cache namespace when publishing new review revisions for unchanged PDFs. The paper hash is pinned in StudyChat.js and must also be updated if that scan changes.

## Data flow

The viewer and saved library import only a launcher. Opening it loads the panel. The first question starts a dedicated MiniSearch worker, which loads the requested unit and/or paper pack, scopes lookups to the selected sources and caches validated JSON in dhur-study-v1. Queries use all significant terms, boost contiguous phrases and deprioritize syllabus headings. Exact topic aliases select checked summaries. Other matches are source passages. Follow-ups can use the preceding topic and additional text from the same page. This is lexical search with bounded context, not free-form generation. The last ten turns live in component memory. Clear, close or navigate away to discard them. Cache Storage persists separately until eviction or removal. Use a private profile and clear the review origin after use.

Existing PDF asset versions, saved library, PDF links and service-worker static asset caching are reused. No changes to study completion state, feedback, visits or their payloads. No student question is attached to an external AI link, feedback request or analytics event by the assistant.

## Optional local model

The prepared private workspace includes browser assets from @huggingface/transformers 3.8.1 only. For a fresh reproduction, optionally extract transformers.min.js, ort-wasm-simd-threaded.jsep.mjs and ort-wasm-simd-threaded.jsep.wasm from that package's dist directory into the private workspace public/study/runtime directory. No runtime assets are required for search. Do not put these files or model weights in the repository. Leave the optional button alone until the model download is approved.

The separate model worker is started only by the explicit download action. It requests Xenova/distilbert-base-cased-distilled-squad at bdbb0a5e9c617c3c7ea9f3cbaf2be3ad871bcd7d, q8 ONNX (65,811,627 bytes from file metadata) plus tokenizer/configuration. The runtime assets total 22,528,676 bytes before compression. Hugging Face can see download requests. Inference is intended to run locally on the first notes excerpt. Extracted spans must occur in that excerpt and meet a provisional score threshold of 0.5. This threshold is uncalibrated. No weights downloaded or live inference verified. Browser Cache Storage may retain model assets if enabled. Search timeout 12 seconds, model timeout 90 seconds. Cancellation terminates the active worker. No shared inference server.

## Verification

Run node --test tests/*.mjs and npm run lint in the checkout. For the isolated Chrome test use a separate disposable pilot workspace with a deliberate failure stub in place of the optional runtime. The test refuses to run against the actual runtime. Supply a locally installed Playwright module path if required.

```sh
cd "$REVIEW"
mkdir -p public/study/runtime
test ! -e public/study/runtime/transformers.min.js &&
  printf '%s\n' 'await new Promise(r=>setTimeout(r,1800)); throw Error("test failure");' > public/study/runtime/transformers.min.js
PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs node "$ROOT/scripts/check-study.mjs"
```

Production-mode Webpack build produced 242 pages. Lint had 0 errors and 9 warnings. Tests passed 39 of 41 including four new retrieval tests. The same two BEFA timing assertions still fail. Production npm audit reported zero vulnerabilities. Chrome, Firefox and WebKit passed the original 235 academic routes, local PDF byte checks, search, semester persistence, ZIP creation, PDF download, offline library, assistant citations on three units and offline Unit 1 retrieval. External requests were blocked. Browser consoles logged network failures during isolation and offline transitions, including unavailable Vercel Insights. No live integration tests.

The 18 hand-selected cases scored 17/18 before phrase ranking and 18/18 after tuning (12 target pages, six no-match checks). No independent holdout or general accuracy estimate. The cancellation and failure tests used a delayed synthetic runtime error. The timeout test shortened the timer. These checks do not establish successful model inference.

Chrome at 360 × 760 with 4× CPU throttling and requested network emulation of 75 ms latency, 200 KB/s down and 100 KB/s up measured compressed positive network bodies, excluding duplicate service-worker events. Worker and cached requests may not receive identical throttling. Lazy panel plus retrieval JS and CSS totaled 10,993 bytes through the first search, excluding existing route code and the small inline launcher. Knowledge bodies were 25,385, 25,927, 9,424 and 3,293 bytes for units 1–3 and papers. A first query in each unit took 335, 348 and 330 ms from automated Ask click to visible match after opening the panel. One follow-up took 427 ms, a warm repeat 55 ms, an offline query 83 ms. Single-run local observations only. One full set per 500 browsers projects about 37.5 MB excluding PDFs, models, base app, headers and repeat downloads. No concurrency test.

Before any release verify redistribution rights, review all six summaries and OCR, add independent questions, and test representative low-memory Android and iOS devices for cache eviction, cold start, PDF page jumps, storage and memory. Verify inference speed, correctness, model license and cancellation on real hardware if the optional download is approved.
