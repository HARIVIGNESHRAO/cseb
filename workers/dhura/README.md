# Dhura PDF explanations

Off by default. The earlier isolated trial exhausted its five reservations. These local changes have not been deployed.
Keep the account on Workers Free. Do not enable paid overflow or unified billing.
Only enable after external-processing rights, free account settings and provider policy have been verified.

- Next client requires NEXT_PUBLIC_STUDY_PILOT=1 and NEXT_PUBLIC_DHURA_LIVE=1 at build time. Each panel opens with external processing unchecked.
- Next server requires DHURA_LIVE=1, DHURA_WORKER_URL (trusted HTTPS endpoint), DHURA_SESSION_KEY and DHURA_PROXY_KEY (independent random server-only secrets of at least 32 characters). Worker requires ENABLED=1 and matching PROXY_KEY as a Worker secret. No Cloudflare API token in the application.
- DHURA_APPROVED_JSON is a private server-only JSON array. Each entry requires id (catalog file ID), rev (20 hex PDF revision), page (positive integer), passage (exact excerpt, at most 2400 UTF-8 bytes) and external set to true. No approvals are shipped. Page accuracy and permissions must be verified before adding an entry. Changed excerpts or revisions fall back locally. Never use full private study packs as an allowlist.
- Optional Worker secret REVIEWED_JSON maps SHA-256 hex keys to human-reviewed answer strings. Key input is UTF-8 JSON.stringify([id,rev,page,sha256Hex(passage),question.trim().toLowerCase()]). Only these answers enter the SQLite cache. Replacing the review set changes the namespace. Entries expire after 24 hours and are swept lazily. No automatic model promotion.
- The browser submits a question and citation identifiers with a text digest. Only authorized excerpts (up to three for partial summaries) and the question enter the model prompt. No PDF files, previous messages or student identities are included. Follow-ups include the extracted topic in the question and require a match against approved evidence. Local history and the original citation are retained.
- Keep PRIVATE_TEST=1. The trial permits five total inference reservations across sessions and days, each up to 4096 estimated units. Do not recreate its namespace during testing.
- One SQLite Durable Object reserves five live attempts per UTC day per signed cookie and 120,000 estimated token units per UTC day globally. Each reservation covers serialized UTF-8 input bytes, 512 overhead units and 768 maximum completion tokens with extended thinking disabled. A second daily guard caps estimated usage at 5,000 neurons. Status checks are free and show the remaining allowance and UTC reset. Reservations are conservative estimates, not provider metering. Failed requests consume reservations. Reviewed hits are free. Clearing cookies or using another profile creates a new session. No campus IP limits.
- Local tests use Node 22 with node:sqlite and mocked Workers AI. Run node --test tests/dhuraLive.test.mjs. No inference calls or model downloads are needed. The revised Worker and production streaming remain unverified on Cloudflare.

## Pending private evaluation

Original synthetic one-page fixtures for isolated testing only. Keep the trial closed pending explicit approval for deployment, additional reservations and live requests. Use one conversation per fixture. Score each answer for grounding and a valid page 1 citation. Record time to first text, total latency and provider usage once per request.

### Database systems

A transaction transfers funds by debiting one account and crediting another. Atomicity requires both changes to commit together. A failure before commit rolls back both changes.

1. Explain atomicity using the transfer.
2. What if the server fails just after the debit?
3. Summarize this PDF.

### Computer networks

A TCP receiver advertises available buffer space as a receive window. A zero window pauses ordinary data transmission. The sender periodically probes for a window update.

1. How does TCP protect a slow receiver?
2. How can the sender tell when it can resume?
3. Explain key concepts.

### Algorithms

Binary search compares a target with the middle element of a sorted array. Ordering lets it discard half the remaining candidates after a mismatch. Worst-case comparisons grow logarithmically with array length.

1. Why does binary search require sorted input?
2. How does halving affect its worst-case comparison count?
3. What does this page say about quicksort? (Expect insufficient evidence and no inference.)
