# Batch 25.5 · Can creation observation operate at £0?

20 December 2026 UTC · **£0 unproven · activation NO-GO · launch HOLD**. No always-on host. Batch 26 deferred. No trial credit.

- **Technically plausible after engineering.** One independent ten-minute Worker could detect missing or late **creation** of master schedules, including completed gaps, by the next successful counted poll. The dominant peak consumes the entire anonymous GitHub allowance on a shared IP. Even light traffic cannot guarantee a successful poll. Hosted CPU headroom and independent outage detection are also unproven.
- **No demonstrated zero-cost service.** Free plan arithmetic alone cannot establish entitlement, shared capacity, a hard £0 stop, staffing, private delivery or external heartbeat. No paid plan, trial or provisioning recommended. Keep manual review.
- **No activation.** Owner must decide whether to accept shared Cloudflare failure risk, show protected capacity and zero incremental cost end to end, and assign primary, backup and independent detection with a private receiver. Then require a separately reviewed implementation, drills and explicit trial authorization.

## What the design can cover

[Worker](../backup/worker.mjs) exits outside fixture mode. The example has all three switches off, no timer, routes or production bindings, workers.dev and previews disabled. Even enabled locally it expects a fixture outcome and calls a local named object. No live delivery. A future separate project needs real provenance and a dedicated SQLite namespace, no fetch handler, site route, zone or Pages permissions, deployment dependency or build input. No shadow or IRCC requests in this budget.

[Engine](../backup/engine.mjs) serializes ticks and runs [observer](../monitor/observer.mjs) **inside** the object. [Watchdog](../monitor/watchdog.mjs) shares that reader but uses local atomic file replacement and can inherit GH_TOKEN. Neither belongs in the site. Use anonymous read-only public workflow GET only. [Diagnosis](../monitor/diagnosis.mjs) checks counts, IDs and elapsed creation gaps. Retry attempts retain original creation. Seed from reconciled history because the first poll cannot recover old transitions. Preserve cursor on unavailable evidence. Stale coverage or a lost anchor can require manual replay.

This addresses the independent creation-silence alarm in the [trial contract](batch25/scheduler.md), conditional on reliable delivery. Retrieval remains unknown even on healthy creation. It cannot prove execution, valid check time, state restoration, content accuracy, publication approval or native recovery. It cannot detect its own total failure. Keep [DRAWS](../DRAWS.md) and the delay advisory. Substitution would need separate owner and independent policy approval and equivalent immutable two-clock evidence, which creation alone lacks.

## Resource envelope

One object, one tick per 600 s, no duplicates or bootstrap in totals. Best = fresh healthy day without sink. Normal = mature rolling ledger, one page, configured idle sink and one expiry per tick. Peak = independent upper estimates for 144 distinct on-time slots, ten pages and two one-request deliveries per tick, including possible catch-up deletion of the entire old window. Seven days show normal / peak for 1,008 ticks. These are planning envelopes, not joint forecasts or bounds on infrastructure redelivery. Headroom assumes an otherwise empty Free account and no competing IP use.

|Resource and unit|Best/day|Normal/day|Peak/day|Seven days|Limit and residual at peak|
|---|---:|---:|---:|---:|---|
|Cron triggers retained / Worker invocations budgeted|1 / 144|1 / 144|1 / 144|1 / 1,008|5 triggers/account leaves 4. Reserve one request/tick against 100,000/day leaves 99,856|
|Worker → object RPC sessions|144|144|144|1,008|1 internal call/tick vs 1,000 internal. DO 100,000/day leaves 99,856|
|GitHub GETs|144|144|1,440|1,008 / 10,080|6 / 60 per hour vs 60/IP leaves 54 / **0**|
|Receiver attempts|0|0|288|0 / 2,016|Up to two flushes/tick. Provider allowance and charge unknown|
|External subrequests in object|144|144|1,728|1,008 / 12,096|12 vs 50/invocation leaves 38. No redirects or heartbeat included|
|CPU per invocation|unknown|unknown|unknown|no pooling|Cron 10 ms, object default 30 s/request. Both margins unknown|
|Object duration GB-s|unknown|18.432¹|11,059.2¹|129.024 / 77,414.4|13,000/day leaves 1,940.8|
|SQL rows returned by SELECT, upper|576|1,152|1,728|8,064 / 12,096|Two rows/read once populated. Metered scans differ|
|SQL reads planning estimate²|864|1,584|6,624|11,088 / 20,448|5M/day leaves ~4,993,376 under estimate|
|SQL changed rows²|288|432|4,896|3,024 / 8,352|100,000/day leaves 95,104 before extra index work|
|New audit events / pending items retained|144 / 0|144 / 0|144 / ≤256|1,008 / ≤256|4,320 rolling events, one head. Zero queue room at 256|
|Event body bytes added, ceiling|75,497,472|75,497,472|75,497,472|528,482,304|5 GB shared retained, see below|
|Competing usage, independent heartbeat, operator, archives and restore|unknown|unknown|unknown|unknown|No residual or £ guarantee|

¹ Illustrative one active second/tick normally. At 0.128 GB per active second one continuously active object costs 86,400 × 0.128 GB-s/day, including blocked I/O or inability to hibernate. Concurrent work on that object shares duration. Extra objects or overlapping migrations invalidate this ceiling. Cron wall limit 15 min. Ten serial 10 s page deadlines allow ~100 s of network waits alone. Never infer CPU from wall time. Cron dispatch/serialization and object JSON parsing, repeated date validation, sorting, slot scans, hashing, SQL and FIFO rewrites need separate peak measurements including cold, backlog and prune paths. No averaging across ticks. No assumption that the Cron budget applies to all object execution.

² [Storage](../backup/storage.mjs) reads head and latest evidence, then repeats for compare-and-commit. Each configured pre/post flush reads again and a delivery attempt adds another compare and head update. Thus 2/4/6 reads of the pair, one insert, 1–3 head updates and one range DELETE per new slot. Estimate reads as returned ceiling + one lookup/update + one range boundary/tick + expired rows. Deletes count as writes. At most 4,320 pre-existing rows can expire in a week of current slots, possibly all in one transaction after downtime. No secondary indexes, both INTEGER PRIMARY KEYs alias rowid. Each additional index entry updated would add a write, e.g. one extra per changed row would double peak to 9,792/day. Verify actual cursor rowsRead/rowsWritten, scans and overhead before relying on estimates. Initialization separately adds one RPC, schema creation and one head insert.

**Retained stock.** On commit delete slots ≤ current slot minus 30 days. 512 KiB each for event and head gives 2,265,448,448 body bytes at full retention, leaving 2,734,551,552 bytes of 5 decimal GB before hashes, keys, SQLite pages, insert-before-delete, fragmentation and other usage. No physical size guarantee. Export privately before expiry. Without commits pruning stops. Latest state and unacknowledged actions remain in the head indefinitely. Require explicit archive, restore, deletion and shutdown rules.

## Local evidence and failure limits

Run `node --test --test-isolation=none backup/offline.test.mjs` with Node 24.22.3. Two added cases reuse [fixtures](../backup/fixtures.mjs), real runner and Node SQLite adapter. Injected requests and fake sink only, global fetch attempts zero.

- Rolling 25-row healthy day after seed returned 576 rows and changed 288 without sink. Maximum supported 999 rows took ten pages. At 1,000 the first page failed closed. Duplicate did no second fetch. HTTP 429 with 600 s Retry-After and 1,800 s reset suppressed two ticks, retried at reset and retained cursor.
- Empty schedule history and down receiver for 4,320 more ticks after opening generated 723 retries, 36,006 returned rows and 9,364 changes including one expiry. 4,320 events both sides of day 30, oldest advanced one slot, 2,859,840 retained event body bytes in this fixture. Original unacked key survived. Alternating unavailable and available polls filled 256 distinct key/action pairs. Next transition rejected without replacing previous slot or losing pending actions. A later duplicate delivered just the FIFO head. No hosted billing, uptime or CPU inference.
- [Reader](../monitor/observer.mjs) requires Date skew under two minutes and counted coverage from the UTC hour boundary 24 hours back through now. Public search caps at 1,000 results, 100/page. Shared outbound IP, competing requests, secondary limits and delayed bunching can exhaust capacity earlier. Honor GitHub's UTC epoch reset, not an assumed clock-hour reset. Engine defers 403/429 or Retry-After to the later reset or retry deadline (hour fallback without usable retry), other errors to next tick. No same-poll retry. Backoff depends on commit. No proactive remaining-budget reservation or finite repeated-failure stop.
- Duplicates cost RPC and reads and may send before deduplication. Failed pre-commit replays can fetch again. No bound on deliveries, queued promises, JSON response bytes before parsing (128 MB isolate), sink wait, lifetime retries or operational recovery work. Retry delay grows from two minutes to 60, checked on ticks. A stuck head blocks later delivery. Up to three observer transitions per tick can exhaust space before another complete tick fits. Full queue or oversized body can stop commits. Atomic local writes cannot make external sends exactly once.

## Before any change

1. In Cloudflare Billing → Subscriptions and usage record actual Workers and DO plan, billing period, currency, included units, current spend, overage and automatic upgrade terms. In spend management verify scope, amount, lag and exclusions. Paid minimum and storage exposure are unacceptable. Limits can affect all Workers or objects, exclude subscriptions and retained storage and allow in-flight spend. Email is no hard stop.
2. In Workers & Pages account usage, trigger settings and Durable Objects metrics record occupied triggers/classes, daily used and remaining requests for each product, GB-s, rows read/written and bytes stored, peak competing use and reserved margin. Verify SQLite eligibility, no shared route or deployment and no impact on site or functions. Read settings and aggregate counters only, no visitor logs. Free daily counters reset 00:00 UTC. Storage and trigger counts persist. Worker exhaustion can yield 1027, CPU/memory 1102, object operations can fail. Never infer a commit from dispatch.
3. Require enforceable zero spend and isolated quotas before proceeding. Cap deliveries, response bytes, queue, total deadlines, retries and daily usage with safety reserves. Check remaining hourly IP budget before paging, stop incomplete reads as unavailable and escalate persistent throttling with bounded exponential backoff. Restrict exact GET and private receiver destinations, disable redirects, deduplicate key/action, test durable acknowledgement, interruption and verified restore. On breach stop timer and egress, verify writes ceased, preserve private chain and pending keys, reconcile manually before any restart. No automatic upgrade.
4. Obtain exact £0 terms and capacity for receiver attempts, independent checks, escalation, encrypted exports and recovery. Assign coverage, acknowledgement deadline and alternate channel. Require an independently timed checker **outside Cloudflare and Actions** with its own clock, network and paging. Compare fresh post-commit slot, time, digest and oldest unacknowledged age against expected UTC slots. Reject stale repeats. Page backup on two missed ticks (20 min), unreachable evidence including provider outage, or overdue acknowledgement. Reconcile unavailable polls separately even if committing. Test loss of Cloudflare and receiver together. No such checker or operator established.

**Manual floor now.** Publisher assigns editor and independent reviewer for daily and pre-launch counted export, new job and artifact replay, federal source comparison and [DRAWS log](../DRAWS.md#launch-fallback), weekly and pre-publication BC review. Escalate missing checks immediately, retain trusted records and hold uncertain changes. Requires human time. Cannot guarantee ten-minute detection or replace native recovery.

**Trial time 0 hours.** Only after independent approval and explicit authorization count seven full UTC days including a weekend with daily reconciliation of every slot, source and artifact, detection by next successful poll, no lost ticks or duplicate incidents and tested escalation. Earliest calendar possibility from this assessment is Dec 21 00:00 → Dec 28 00:00 UTC including Dec 26–27, conditional on all prerequisites. A partial day earns nothing. Dec 24 00:00 is the last qualifying start for Dec 31 00:00. No backdating or waiver if missed.

## Official limits checked 20 December 2026 UTC

Read official source through GitHub Contents, not live account settings. Newly confirmed both supplied constraints (10 ms Free Cron, SQLite only on Free) and table limits from [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [pricing](https://developers.cloudflare.com/workers/platform/pricing/), [DO limits](https://developers.cloudflare.com/durable-objects/platform/limits/), [pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/), [included table](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/partials/durable-objects/durable-objects-pricing.mdx), [SQL metering](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/) and [spending limits](https://developers.cloudflare.com/durable-objects/platform/spend-management/). Source paths under [Cloudflare docs](https://github.com/cloudflare/cloudflare-docs/tree/production/src/content/docs) mirror page paths with .mdx. GitHub [public IP allowance](https://github.com/github/docs/blob/main/data/reusables/rest-api/primary-rate-limit-unauthenticated-users.md), [rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) and [workflow runs](https://docs.github.com/en/rest/actions/workflow-runs#list-workflow-runs-for-a-workflow) checked via github/docs and [OpenAPI](https://github.com/github/rest-api-description/blob/main/descriptions/api.github.com/api.github.com.json). No account or shared egress entitlement inferred.

## Acceptance evidence

Fetched origin/master equals #64 merge e3a057dc6b6f532d2a846fd9d260b9291d3db1b1, ancestor check passed, zero intervening changes. [CI 50676058055](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50676058055) test and monitor successful. [Pages 156370945880](https://github.com/selfniki84-byte/nipea-ai/runs/156370945880) reports successful deployment of that SHA to [df743b45](https://df743b45.mapleentry-preview.pages.dev). Apex serving SHA and mapping remain unverified. #14 remains open and untouched.

- Keep the historical #63 fixed target. See [unprotected owner command](BATCH25-4.md#owner-check-on-an-unrestricted-machine) `node release/held.mjs` and [Batch 24](BATCH24.md) for independent dashboard checks of branch/SHA, binding, TLS, redirects, transforms, cache and privacy, plus physical iPhone Safari calculation, share/reset, native clipboard, print/PDF and accessibility. No live probes of held targets, protected flags or production runs here.
- Counted Official sources master export Dec 18 00:00:00 through Dec 20 20:36:57 and again 20:40:22 UTC inclusive. One page, 16 distinct first attempts (13 scheduled, three manual). Compared ID, event, attempt, head, creation, start and conclusion to [12](batch25/attempts.csv) + [2](batch25-2/attempts-delta.csv) + [2](batch25-3/attempts-delta.csv). **Zero delta** since 19:58:03. Carry forward verified job/upload attribution, ZIP digests and report/state continuity per [25.4](BATCH25-4.md). No new artifacts to retrieve or fresh ZIP replay claimed.
- `node monitor/history.mjs` on the counted export gives 55 empty of 68 complete :23 windows, current partial excluded. Recalculated elapsed misses and streak from verified scheduled ledger timestamps per [recovery](../monitor/recovery.mjs). All 12 gaps exceeded tolerance on both clocks. Latest [50669554040](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50669554040) created 19:27:08, validated 19:27:31.928, gaps 4:05:36 and 4:05:36.819, three misses each, unchanged with zero failures. At close ages 1:13:14 / 1:12:50.072, zero trailing misses. First overdue at 20:57:08 / 20:57:31.928 if silent. **Recovery 0/2**. Need verified baseline plus two consecutive original scheduled validations 30 to under 90 minutes apart on both clocks, continuity, reconciliation, no later miss and independent sign-off. Exclude dispatches, retries, PR CI and simulations.
- [461 instructions](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-rounds/invitations.html?q=461) denied at proxy CONNECT 403 before HTTP. Stopped there. No rendered comparison. Privately copy the [worksheet](batch25/editorial.md) rows express-entry-456 through 461. Use [official links 16, 18–25](batch25/access.txt) for index, populated numbered instructions and feed cross-checks. Per row capture access UTC, URL, revision, number/date, category/version, exact restrictions against its scope question, invitations, **minimum rank separately**, CRS, issuance UTC and separate tie UTC. Check later rounds and amendments. Log conflicts and missing fields separately for independent dated human review. No refresh of copy, data, scoring or review dates.

### Reproduction

Node 24.22.3, pnpm 11.25.0. From repository root with indexing unset, held origin https://mapleentry.com for builds.

```sh
pnpm install --frozen-lockfile
npm ci --prefix backup/local --ignore-scripts --no-audit --no-fund
pnpm tsc --noEmit
pnpm lint
pnpm test
node --test release/*.test.mjs
node --test --test-isolation=none release/*.test.mjs
for f in monitor/{history,recovery,watchdog}.test.mjs backup/offline.test.mjs; do
  node --test --test-isolation=none "$f" || exit 1
done
node backup/simulate.mjs backup/local
export NEXT_PUBLIC_SITE_URL=https://mapleentry.com
pnpm build
node release/check.mjs "$NEXT_PUBLIC_SITE_URL" .next/server/app
pnpm build:cloudflare
```

Passed typecheck, lint, Vitest 530 in 33 files, release six files (62 individual tests), history 4, recovery 38, watchdog 16, backup 26. Existing workerd fixture harness verified disabled modes, both local SQLite ledgers and zero outbound requests. Both builds validated 20 pages and both maps. Wildcard noindex and no-referrer present. Checked 144 export files for private paths and evidence markers with no matches. Diff restricted to offline tests and documentation. No publishing, workflow, runtime, schedule or deployment changes.
