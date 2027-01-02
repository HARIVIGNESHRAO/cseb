# Dhura AI BETA · local release review

**HOLD the private Vercel preview.** No publication rights established. Local tests use the private verified study snapshot, a failing model runtime fixture and synthetic questions. Nothing in this review establishes hosted capacity or student satisfaction. No changes to the original PDFs, catalog, service worker, Google records, remote repository or hosted configuration.

## What changed

- src/app/dhura-ai, src/app/page.js, src/components/Navbar.js and src/study/StudyLauncher.js provide a catalog picker and lazy, isolated panel behind NEXT_PUBLIC_STUDY_PILOT=1 at build time. Existing subject, viewer and saved-PDF launchers share it. Unset and rebuild to disable. This does not revoke already downloaded files. Keep review data outside the deploy root even with the switch off.
- src/study/retrieve.mjs and StudyChat.js filter conversational wording, normalize word endings, score phrases, distance and likely definitions, downweight scans and syllabus mentions, retain source whitespace and rank up to three results. Strong matches can use source-checked summaries. Other responses are passages, not generated explanations. A specific follow-up carries the previous topic. Open-ended continuation can drift. Prediction filters and all-term matching reduce unsupported results but cannot guarantee semantic relevance. No model downloads in standard use. Existing optional worker needs explicit action, suitable browser and a separately supplied runtime. It selects a substring and falls back to the passage. No model weights installed or tested.
- StudyTools.js offers extractive highlights, citations, repeated phrases, MCQs and flashcards when corresponding material exists. OCR, handwriting, equations and diagrams require original PDF checks. No new practice material was approved. Prior extraction limitations are in [quality review](study-quality.md) and [inventory](study-coverage.md). Four unreadable resources and five locked entries remain excluded. The older card counts predate the verified 58-card snapshot.
- History.js and history.mjs persist locally in IndexedDB, scoped by subject, material, source filter and revisions. Latest chat restores on reopening the same scope. New chat, individual deletion, clear across scopes and plain JSON export/import are available. A changed revision hides old conversations until global clearing. Last 10 conversations per scope, last 10 turns each, 240 characters per question, one job per open panel, no daily quota. Tabs do not coordinate writes. Avoid concurrent editing. Storage is origin-local, unencrypted and subject to eviction. Exports contain sensitive study history. Only import trusted backups. Imports up to 256 KiB are reconstructed from plain strings, at most 6000 response characters per turn, never trusted citations, HTML or review flags. Re-ask for current links. Clearing cannot erase downloaded backups.
- Worker search timeout 30 seconds, model 90 seconds, file fetch 10 seconds. Cancellation terminates the worker. Unmount releases workers and a render boundary protects the host page. Up to four search indexes in worker memory. Versioned cached shards are reused. Whole-subject searches can fetch several shards. Storage denial allows temporary use. Cached files may remain until browser eviction or user action. Do not clear site data casually as this also removes saved PDFs.
- Working tree growth against HEAD is approximately 115 KB of source, tests and documentation including the earlier pilot. No new service or dependency in this beta iteration. The wider uncommitted pilot adds MiniSearch. Private JSON totals 9,245,187 bytes across 214 files outside Git. Median gzip shard 13,647 bytes, maximum 88,781, 169 shards. No extracted passages, model weights or private packs included in the checkout.

## Quality evidence

Each question used the first document of one of 44 searchable collections, including calendars and papers. One synthetic question each, without real student data. The new 44 were frozen before retrieval changes. The old set was already known. Useful means the first response directly addresses the question or gives the requested example. Counts are conservative assistant judgments, not independent educator grading. Partial lists, headings, reversed procedures and incidental mentions fail. Four fresh anchors were absent as literal phrases in the first file.

| Set | Earlier useful | Beta useful | Earlier topical | Beta topical |
|---|---:|---:|---:|---:|
| Prior 44 | 12 (27.3%) | 26 (59.1%) | 20 | 38 |
| Fresh 44 | 4 (9.1%) | 10 (22.7%) | 9 | 29 |

Prior baseline comes from the earlier review. Fresh comparison ran both implementations on the same verified packs. Scores do not establish overall factual accuracy. Fresh successes included distributed computing, compiler purpose and the waterfall model. A binary-to-decimal query returned decimal-to-binary instructions. Some exam snippets lacked a complete problem. The fresh data structures answer regressed to a bibliography. Keep these failures visible in future evaluations.

- First excerpts matched source page text on 38/38 prior and 29/29 fresh returns. This checks attribution, not OCR fidelity. Follow-ups returned 32/38 and 26/29 more cited passages. Only 24 and 20 respectively retained the literal anchor. Direct anchor checks passed 44/44 prior and 40/44 fresh.
- Earlier negative prompts rejected 220/220 versus 214/220 previously. Another 10 prompts across 44 collections rejected 433/440. Name and love questions produced seven irrelevant matches. No guarantee of rejection for novel paraphrases.
- scripts/evaluate-study.mjs verified 163 distinct documents, 169 shards, 58 reviewed answer keys and page mappings, and 18/18 original SPPM cases. Node index build plus negative lookup median 3.36 ms, p95 13.41 ms. scripts/benchmark-dhura.mjs ran 2,000 sequential warm lookups on one SPPM shard, 1,000 hits, median 0.075 ms, p95 0.424 ms and max 49.14 ms. This is one process, not concurrent students.

## Local verification

Isolated Node 22.24 workspace, offline npm ci, Next 16.5.3 webpack production builds both with private fixture and with flag unset and no study files. Both passed. Disabled HTML contained the unavailable message and homepage had no beta entry. Nested temporary lockfiles triggered a Next root inference warning. ESLint reported zero errors and nine existing warnings. git diff --check passed.

- node --test tests/*.mjs passed 44 of 46. The two existing November timetable boundary tests still fail. Confirm official dates separately. No academic edits. python3 -B tests/study_pipeline_test.py passed 4/4.
- Chrome, Firefox and WebKit each fetched 235 distinct catalog paths with HTTP 200 and matched local PDF bytes. All passed semester persistence, search, three-entry ZIP, PDF download, offline library and reading. No external CDN availability checks. Browser requests to live integrations were blocked. Expected local analytics script failures appeared in the console.
- scripts/check-study.mjs passed on all three engines, including citations, follow-ups, subject switching, practice, details and offline saved links. Chrome verified cancellation, simulated missing model and accelerated timeout. Inventory checked 44 selectors. scripts/check-dhura-history.mjs passed a 320 px Chrome hub, reload, export/import, new, delete and clear flow. Separate Chrome probes verified storage denial and HTTP 503 on a manifest. Full browser restart, actual disk exhaustion, keyboard-only and assistive technology audits and physical iOS/low-memory Android tests remain outstanding. Labels, native controls, focus outlines, live status, log and persistent disclaimer are present.
- Chrome 360 px, 4× CPU throttling, 200 KB/s and 75 ms latency yielded first SPPM answer 725 ms, follow-up 446 ms, warm repeat 86 ms and offline 960 ms. At 320 px, 6× CPU, 75 KB/s and 250 ms these were 1167, 418, 77 and 949 ms. Single runs include browser action/render time. Parallel local activity varied. No production latency claim.

### Transfer model

Chrome cold SPPM Unit 1 response bodies totaled 1,005,750 bytes before opening. First question added 42,921 bytes including 15,044 bytes of chunks and CSS, 2,295 manifest and 25,582 knowledge. Offline save added 695,393 bytes. Decimal MB per one cold visit per student, no retries, headers, repeat visits, additional subjects or model. Multiply by actual cold sessions. Browser caching may reduce repeats.

| Students | Assistant increment | Route + assistant | Including save |
|---:|---:|---:|---:|
| 500 | 21.46 | 524.34 | 872.03 |
| 1,000 | 42.92 | 1048.67 | 1744.06 |
| 2,000 | 85.84 | 2097.34 | 3488.13 |
| 5,000 | 214.61 | 5243.36 | 8720.32 |

Optional weights alone are 65,811,627 bytes from a third party plus tokenizer/runtime overhead previously estimated around 23 MB. If everyone opted in once that would add roughly 44, 89, 178 or 444 GB across providers. Keep optional. No shared inference server. Check project usage and mobile memory before expanding.

## Defensive review

- src/app/api/guards.mjs and both routes enforce JSON write origin checks where headers exist, exact field sets, 8192 actual bytes, five-second body deadline, restricted HTTPS Apps Script destinations, eight-second upstream signals, no automated retries and generic errors. Client fetch timeout 15 seconds. Feedback shares src/feedbackRules.mjs with the form, validates ratings 1–5 and quotes spreadsheet formula prefixes. Existing English-only rules can reject legitimate multilingual names. HTTP success alone cannot prove a Sheet row was recorded. Validate again in Apps Script. Visitor ID must be 32 hex characters and counter a nonnegative safe integer from bounded JSON. No-store reads. Missing local configuration uses bounded process memory, not a shared temporary file. Hosted missing configuration fails closed. VERCEL_ENV=preview refuses forwarding. Confirm platform environment detection and omit production URLs entirely on previews.
- Per-instance bounded hashed keys limit identical feedback to two per minute, feedback to 120 per minute per instance, one visitor identifier to 30 per minute and all counter requests to 300 per ten seconds per instance. No campus IP bans. Short bursts can still suppress optional widgets. Origin and browser identifiers are spoofable. Cold starts, multiple instances and direct public Script access bypass these controls. FingerprintJS visitor tracking remains a separate privacy concern. Review disclosure, retention and consent separately. AI questions do not enter this integration.
- tests/dhura.test.mjs exercised malformed inputs, content type, foreign origin, oversized streams, synthetic upstream requests, duplicate throttle, spreadsheet escaping, invalid counts, timeout, preview refusal, untrusted backups and retrieval. All passed. No live Sheets calls. Browser text uses React escaping, citations use local PDF or HTTPS sources. Existing inline HTML sinks are fixed theme and development scripts. next.config.mjs adds nosniff, referrer and device policies and CSP restrictions on base URI, framing, form actions and workers. This partial CSP does not block arbitrary scripts. Test a stricter nonce/hash policy in report-only mode before enforcement. Check legacy PDF embeds and videos on actual devices.
- Full npm audit returned zero known advisories at check time. npm reported deprecated ESLint 9.39.5. Plan a separate compatible tooling upgrade. Tracked file checks found only the environment template and no common key/dump artifacts. Targeted source and changed-file pattern checks found no matching key markers. This does not certify all history. The previously committed reaction credential remains exposed. No secret values inspected or recorded. No reaction route restored.
- Future sync should remain opt-in with verified identity, per-user authorization for every operation, encrypted transport, end-to-end encrypted records, separate device keys, revocation, recovery, explicit conflict handling and deletion/retention controls. Never use visitor fingerprints for access control or log prompts.

## Maintenance and release gates

1. Process updated permitted local catalog entries in a fresh private directory using the command below. Follow [preparation notes](study-expansion.md) for approved remote sources and private reviews. Never deploy the generated application. Validate OCR, diagram exclusions, source revisions, page links and permissions per document.
2. Obtain educator review and a second independent evaluation. Improve incomplete explanations, irrelevant matches and follow-up drift. Verify dates before resolving the two existing failures.
3. Owner must confirm the obsolete [Apps Script deployment](https://developers.google.com/apps-script/concepts/deployments) is archived under Deploy → Manage deployments for every reaction-only ID. If shared, isolate the obsolete action before retiring it. Preserve visitor/feedback deployments and historical rows. Revoke any reused exposed secret with explicit authorization. Never restore exposed values.
4. Verify [GitHub branch protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) where available, require PR review and passing checks, disable force pushes and deletion. Review secret scanning and account MFA. Hosted settings were not inspected.
5. Check [Vercel WAF plan limits](https://vercel.com/docs/vercel-firewall/vercel-waf/usage-and-pricing). Use included DDoS protection and free narrow method/path rules on API routes only. Observe legitimate campus bursts first. Avoid blanket challenges, paid rules and IP-only quotas. Confirm restricted preview access including static paths. If unavailable, stay local. Use synthetic permitted fixtures, no production variables, no live analytics or Sheets. Recheck actual hosting usage and disable automatic production promotion.
6. Repeat device, accessibility, privacy and offline checks. Get owner approval before any hosted action. Roll back by disabling the build flag and returning to the verified student build, preserving PDF caches and historical records. A disabled switch alone cannot retract published static assets.

```sh
PRIVATE=$(mktemp -d /tmp/dhur-study.XXXXXXXX)
python3 -B scripts/prepare-study.py --folder "$PRIVATE"
# Run the following only on a complete private fixture with SPPM units,
# linked exam paper and reviewed answers. Local-only extraction may omit these.
node scripts/evaluate-study.mjs "$PRIVATE/app"
node scripts/benchmark-dhura.mjs "$PRIVATE/app"
```
