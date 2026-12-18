# Batch 16 · 18 December 2026 UTC

**Hold launch.** Base 0d87fc84a821c973ee0d0989185433104a582129. No activation, publication or change to the writer.

## Delivery

Two counted master exports from midnight through 19:11:02 and 19:16:20 each had six distinct runs, six first attempts, no retries or cancellations. All six job upload IDs matched unique unexpired artifacts and all ZIPs matched GitHub SHA-256 before extraction on each pass. GitHub connector supplied logs and bytes after CLI redirect denial. Manual validations at 00:08, 00:55 and 13:04 retained continuity. All conclusions were failure, with valid observations and no source or runner failure evidenced.

|Scheduled creation = run start|Validation UTC|Outcome|Writer misses|
|---|---|---|---|
|50210117715 · 02:31:51|02:32:09.836|Editorial review|0|
|50270484195 · 09:53:08|09:53:16.984|Editorial review|6|
|50337404628 · 16:23:40|16:23:54.046|Unchanged, delayed|6|

Closed windows without creations began at 00–01, 03–08, 10–15 and 17 UTC at minute 23. 18:23 remained partial. Separate elapsed estimates were 2, 6, 6 and 2 trailing. Both replays returned technical unmet, latest valid baseline 16:23:54.046, trailing gap 2h47m08s then 2h52m26s, streak 0/2. Require baseline plus two consecutive successful original schedules 30 to under 90 minutes apart on both clocks, continuous evidence and no subsequent miss per [DRAWS](../DRAWS.md). Missing evidence means insufficient. Recheck daily and before release.

API showed active workflow and default master. [Writer](../.github/workflows/official-sources.yml) runs hourly at :23 with manual entry, read-only contents/actions, per-ref concurrency, cancellation disabled for running work, five-minute timeout and 20 completed runs searched for 30-day evidence. Pending replacement remains possible. Gaps precede visible starts. No demonstrated repository defect or proven platform cause. [GitHub schedule reference](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) blocked by CONNECT 403, current guidance unconfirmed. Keep timing unchanged.

## Inactive creation watchdog

Use Node 24 from the repository. Replay a counted DRAWS export at its own through time. For live use provide GH_TOKEN via the host secret manager if needed, scoped to this repository with Actions read and metadata only. Use a private durable directory and serialize polls.

```sh
node monitor/watchdog.test.mjs
node monitor/watchdog.mjs --dry-run /absolute/history.json
node monitor/watchdog.mjs --live /absolute/private/official-master.json
```

### Batch 16.1 · Detect gaps between polls

The first live poll seeds the last scheduled creation without alerting on completed historical gaps. It still alerts on current silence, including empty history. A dry run gives the same first-observation view at the export cutoff and never reads or writes incident state. Use the history tool for all historical intervals.

After that, each live poll checks both kinds of gaps on the creation clock using the existing history estimates. Only distinct scheduled runs advance the creation clock. Manual runs are excluded and retries retain the original creation time.

* `completedMissed` sums estimated misses between successive scheduled creations whose ending creation is newer than the saved one. The synthetic leading window is excluded.
* `trailingMissed` measures current silence through poll time. For both measures the first miss starts at 90 minutes and another accrues each hour. Before any creation the first expected slot is :23 with the existing 30-minute tolerance.
* `missed` sums both measures for this poll. Never add poll totals together. An overdue interval can appear first as trailing and later as completed within the same incident.

|JSON status|Exit|Incident action|
|---|---|---|
|overdue|1|Any miss opens one incident or keeps it open. Multiple gaps coalesce even if a timely pair has already followed them.|
|pending|2|Without a miss, keep state open or closed when a timely pair is absent or the latest original is unfinished.|
|healthy|0|With no misses and a latest pair 30 to under 90 minutes apart, resolve once if open and no original is known pending for the latest creation.|
|unavailable|3|API error, timeout, rate limit, stale or incomplete input, or invalid state. Leave the saved observation and incident untouched.|

For 00:23, 01:23, 03:23 and 04:23 UTC creations, polls at 01:30 and 02:30 are healthy. At 03:30 the completed two-hour gap opens one incident even though the newest creation is seven minutes old. At 04:30 cadence resolves it. Later polls ignore that same completed gap. If a poll first discovers a gap after cadence has already resumed, resolution waits for a subsequent healthy poll. Latest-only retries obscure the original conclusion. Retrieval remains unknown in all states. Establish technical recovery separately with the artifact-backed procedure above.

The private state file atomically stores workflow/branch key, open flag, last successful poll time and last scheduled creation (null on empty history). Use one serialized poller. A restart reuses that cursor. Live coverage spans 24–25 hours and rejects totals ≥1000. A missing creation inside coverage, a future or out-of-window poll time, or legacy state missing the creation field returns unavailable. If the saved creation ages out, only an already-open incident can continue across that boundary. After prolonged downtime or state corruption, preserve the old file, reconcile the uncovered period and open incident manually against counted exports, then seed a fresh path. Reinitializing loses deduplication. Poller failure or a crash after persistence may lose delivery. Monitor the poller separately.

Proposed independent host timer hourly, 744 polls per 31 days, usually one GET each, cap ten pages per poll. Publisher chooses monitored inbox, backup and cost ceiling before enabling. Test empty, stale, outage, restart and one resolution against mocks, shadow live against counted exports, then test routing with owner approval. Disable timer, revoke credential and resume manual log to roll back. No notifications configured.

Detection cannot restore delivery. Repository owner should open a GitHub Support schedule trace with the three run IDs, absent windows and UTC exports. Budget one staff hour under existing support entitlement, confirm plan fees first. Use existing support access, no workflow write or second scheduler. Request upstream remediation and validate with fresh DRAWS exports and both recovery clocks.

## Editorial hold

Direct 19:11:31–32 and Chromium 19:13:56–58 UTC failed before content (CONNECT 403 and ERR_TUNNEL_CONNECTION_FAILED), including alternate IRCC and WelcomeBC landing pages. All live fields and deltas unknown. No fresh verification, later round count or publication authority inferred. Git values below use UTC issuance and separate tie, invitations then CRS.

|[Index](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations.html) / [feed](https://www.canada.ca/content/dam/ircc/documents/json/ee_rounds_123_en.json)|Issue|Category|Count / CRS|Tie|
|---|---|---|---|---|
|[456](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-rounds/invitations.html?q=456)|2026-11-26 12:52:00|STEM occupations, 2026-Version 3|600 / 547|2025-12-02 16:52:51|
|[457](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-rounds/invitations.html?q=457)|2026-12-07 11:14:56|Provincial Nominee Program|717 / 688|2026-10-09 17:41:43|
|[458](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-rounds/invitations.html?q=458)|2026-12-09 11:28:27|Canadian Experience Class|6000 / 550|2026-11-30 07:58:29|
|[459](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-rounds/invitations.html?q=459)|2026-12-14 11:28:13|Skilled Military Recruits, 2026-Version 1|2 / 367|2026-08-08T17:04:31Z|
|[460](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-rounds/invitations.html?q=460)|2026-12-16 11:26:29|French-Language proficiency 2026-Version 2|3000 / 424|2026-11-30T16:33:44Z|
|[461](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-rounds/invitations.html?q=461)|2026-12-17 11:58:56|Researchers with Canadian Work Experience, 2026-Version 2|500 / 518|2026-10-06T16:31:49Z|

[WelcomeBC](https://www.welcomebc.ca/immigrate-to-b-c/about-the-bc-provincial-nominee-program/invitations-to-apply) Git references use provincial invitations / points.

* Skills Immigration, 17 December · Care Childcare 106/87, Health 41/72, Veterinary Care <5/85, Build Construction Trades 126/87. 10 December high impact points 395/123, wage and occupation 332/no minimum published.
* Entrepreneur Immigration, 15 December · Base 6/124.

Escalate access and delayed notice review to publisher now. Editor and backup must repeat federal comparison by 19 December 18:06 and daily, including later rounds, both BC tables by 25 December and before publication. Obtain independent signatures and retain suppression and ranges.

## Release gates

Node 24.22.3 and pnpm 11.25.0 (CI specifies major 11). Frozen install, typecheck, lint and production build passed. History 4, recovery 38, watchdog 16 and Vitest 509 including 60 monitor tests passed. Local Chromium 156 found 20 linked HTML pages with alias canonicals, robots and both sitemaps reachable, no external requests. All 14 placements disabled. Calculator restored 273, preserved draft and print, recalculated 266 with focus, copied, reloaded and traversed history. Reset suppressed pending copy and four presets matched. Production Vercel connector returned 200 for five requested pages and three discovery files. Direct browser tunnel failed. Repeat deployed browser checks including Firefox and WebKit. Keep review dates historical.
**Physical iPhone Safari pending.** Open /calculator?canExp=2&experienceBand=1.5&jobOffer=1&offerBand=2 and confirm 2× / 273. Edit to 1.3×, check disabled copy, unchanged URL and native print 2× / 273 without controls or profile link. Cancel, confirm draft, undo and redo. Calculate, verify focus, paste 266, print and reopen 1.3× / 266. Check rotation, history, Reset and presets above. Record model, OS, UTC and redacted evidence.

28–31 December conditional. Require independent approval, final CI and preview, recovery, editorial sign-off and hardware check. Publisher owns identity, editor tests monitored corrections contact, site owner verifies permanent domain and redirects, infrastructure owner confirms hosting query logs and retention, privacy lead approves disclosures before launch. SEO owner verifies Search Console and sitemap before promotion. Later monetisation needs seller approval, ads.txt, privacy and consent tests, placement checks and rollback. Keep ads and analytics off.
