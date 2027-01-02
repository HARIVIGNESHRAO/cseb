# Dhurandhar AI · Local quality review

**Decision — keep private.** The pilot can find known terms efficiently, but ordinary questions and topic continuity remain unreliable. Rights to publish the study material are unconfirmed. No app code, student records, PDFs or production configuration changed in this review.

## Evaluation

The fixed MiniSearch engine was tested with one newly written student-style question per searchable subject or collection (44, across all six semesters). No genuine student submissions were available for this evaluation. Questions were informed by catalog topics and passages. They were not used to tune the engine. Tests used the first document in each collection, including separate calendar entries that share files. This is a small diagnostic sample, not a representative accuracy estimate.

| Check | Result |
|---|---:|
| Direct keyword present in selected source and returned | 44/44 |
| Conversational question returned a topical passage | 20/44 |
| First passage judged useful by assistant review | 12/44 |
| Insufficient first passage despite topic overlap | 8/44 |
| No match on conversational question | 24/44 |
| Follow-up produced another passage after conversational hit | 16/20 |
| Follow-up retained literal topic phrase | 10/20 |
| Follow-up produced a passage after keyword hit | 39/44 |
| Irrelevant probes rejected | 214/220 |
| Excerpts matched cited page after whitespace normalization | 119/119 |

Useful means the first passage directly addressed the question or identified the requested example. The other eight included headings, tangential examples and truncated explanations. For instance the COA answer stopped just before naming the instruction register. The next passage contained the missing fact. An HTML follow-up drifted to lists. Six collections matched a current-time query to unrelated sections (CP, OOPJ, OS, DAA, SPPM and GATE). Five negative prompts were applied to each collection including topic overlap cases. Phrase retention is a diagnostic, not independent semantic scoring.

## Coverage, summaries and scans

See [document counts](study-coverage.md) for the original coverage snapshot. Its card counts predate this review. All 171 processed entry-to-source pairs matched locally archived PDF revisions. All 461 excerpts from 162 of 163 searchable PDFs were substrings of the corresponding extracted pages. One timetable had no usable highlight. A manual sample of the first highlight per collection found headers, garbled IoT syllabus terms, truncated code in DS and WT, and a fragment in SE. A matching citation does not validate OCR or make extracted text a good summary. Native PDF page jumps can vary by browser.

Five visual spot checks of page 1 compared the PDFs with extracted text. The Cloud Computing and SPPM exam prompts were recognizable. The Cloud Computing instructions misread the number of units. A middleware mid-paper passage had word errors. The 2-1 calendar lost a marks deadline. The handwritten ACD diagram was correctly withheld. Five samples cannot establish a corpus-wide character error rate. Check exam times and formulae against originals.

The collection contains 6,349 searchable pages of 6,725. Four files await readable replacements (ACD Units 1 and 2 and two standalone mid timetables). Five locked placeholders remain excluded (Management Science, Linux Programming, 4-2 mid syllabus, mid timetable and mid papers). The separate Management Science question paper is available. Original extraction flags include 302 low-confidence OCR checks and 672 visual references, with overlap.

## Private practice and integrity

25 new private source-checked MCQ/flashcard pairs, one for each unlocked theory course, bring the total from 33 to 58 across 54 PDF revisions. Most additions use the second catalog document. The ACD item uses Unit 5. All 58 answer aliases retrieved the expected answer and cited page. Four distinct options and a matching key were checked for each. These are assistant-reviewed drafts only. Independent review remains necessary. The revised corpus returned the same 44 conversational results.

Durable path on this Mac is ~/Library/Application Support/Dhurandhar/Study-003270e (owner-only directory, approximately 61 MiB). The original and verified folders are separate. evaluation/subject-verification.csv contains the per-collection grades. The verified app contains private materials under public and must never be uploaded. It has no dependencies installed, environment files or model weights. Run checks from the indicated directories.

```sh
cd "$HOME/Library/Application Support/Dhurandhar/Study-003270e"
(cd original && shasum -a 256 -c ../original.sha256)
shasum -a 256 -c verified.sha256
```

Both checks passed (386 original and 361 revised/evaluation files). This is local storage, not a second-device backup.

## Local performance

Production-mode build 242/242. Node tests 40 passed, two pre-existing BEFA timing failures. Python checks 4/4. Chrome, Firefox and WebKit passed the ordinary assistant and saved-PDF workflows. External requests were blocked, with corresponding console errors. Simulated model failures, cancellation and shortened timeout used a test stub. No neural inference was tested.

| Chrome profile | First SPPM query | Follow-up | Repeat | Offline |
|---|---:|---:|---:|---:|
| 360 px, 4× CPU, 75 ms, 200 KB/s down, 100 KB/s up | 703 ms | 415 ms | 69 ms | 415 ms |
| 320 px, 6× CPU, 250 ms, 75 KB/s down, 37.5 KB/s up | 1,218 ms | 422 ms | 73 ms | 85 ms on rerun |

The 320 px profile passed the new OS practice question. A test-script scope error interrupted its first offline transition. The corrected focused rerun passed with a 1,735 ms cold question. One full-subject DBMS query took 2,338 ms at 320 px. Timings are click-to-visible observations, taken after opening the panel. Profiles used original and revised content respectively. They are not real-device measurements or controlled performance comparisons.

## Transfer planning

Decimal units. A fresh isolated Chrome session measured positive response body sizes with service-worker traffic. External services were blocked. Rows below are alternative scenarios or incremental actions, not additive monthly totals.

| Scenario | One browser | 500 cold browsers |
|---|---:|---:|
| SPPM Unit 1 route, before opening assistant | 1,004,958 B | 502.48 MB |
| Increment for lazy code, CSS, manifest and first search | 40,606 B | 20.30 MB |
| Increment for offline save, including 692,481 B PDF | 695,397 B | 347.70 MB |
| Combined local journey | 1,740,961 B | 870.48 MB |
| Estimated DBMS full subject plus assistant code | 102,555 B | 51.28 MB |
| Estimated GATE collection plus assistant code | 567,343 B | 283.67 MB |
| Every knowledge file once plus assistant code | 2,863,535 B | 1.43 GB |
| All 167 distinct source PDFs once across original hosts | 377,417,802 B | 188.71 GB |
| Optional weights and uncompressed browser runtime | 88,340,303 B | 44.17 GB |

Assistant code and CSS accounted for 12,729 B within the 40,606 B. Revised knowledge totals 9,245,187 B raw and about 2,850,806 B gzip. Median document 13,528 B compressed. Full collection downloads are hypothetical. Models also need tokenizer and configuration assets. Model downloads go to the model host, and external PDFs to their respective CDNs. Hosting bills cannot be inferred from these totals. Multiply cold transfers by cache misses per browser, then add other routes, headers, checks, upgrades and retries. Offline searches of cached packs need no network transfer. No concurrency test was performed.

## Release checklist

1. Confirm written permission per source for extracted content, practice material and redistribution. Exclude unapproved files.
2. Resolve strict keyword failures and topic drift. Retest on an independent set of consented questions with subject reviewers.
3. Replace low-quality scans or withhold them. Review summaries, formulae, page links, answers and distractors before enabling each subject.
4. Resolve the original two BEFA discrepancies against the official timetable. Recheck all 235 URLs, download integrity, ZIPs and offline update compatibility on the proposed release.
5. Verify physical low-memory Android and iPhone behavior, including PDF page jumps, offline eviction, accessibility and slow downloads.
6. Keep model inference optional. Before activation obtain approval for a model test and verify licensing, consent, actual transfers, cancellation and device memory.
7. Check hosting allowances using actual usage, separate preview integrations from production and exclude all private files from Git and deployments.
8. Obtain approval for a limited preview of approved sources. Verify requests carry no student questions to external services. Rehearse rollback with the study flag disabled and saved PDFs intact.
9. Obtain explicit production approval before promotion. Recheck academic access and monitor real bandwidth after release.
