# Batch 25.4 · 20 December 2026 UTC · launch HOLD

Fetched master was #63 itself, 3a790d73f2b2afd1cdc7564e7c8f7aeedb693e4c. Ancestry verified, zero intervening commits. #14 untouched. Batch 26 deferred. December 28–31 remains conditional.

## Owner check on an unrestricted machine

Use a clean reviewed checkout, Node 24.22.3 and pnpm 11.25.0 with `pnpm install --frozen-lockfile`. Keep indexing unset. From the repository root run

```sh
node release/held.mjs
```

JSON goes to stdout only, summary to stderr. To save privately, use `(umask 077 && node release/held.mjs > "$HOME/maple-held.json")` with a fresh filename outside all repositories and public folders. No output files created by the tool. Keep evidence local. Version 1 records completion UTC, SHA-256 of the five release modules, result and checks by target, name, status and reason. HTTP codes where observed. Header values and Cloudflare cache categories are allowlisted. No cookies, raw response text, request query, IP or provider trace IDs.

Expected healthy **unprotected** hold summary, with no v1 marker

```text
Held samples incomplete · 91 pass, 0 fail, 0 blocked, 4 pending
```

Two pending marker separations and two pending protected checks. If both marker sequences already match, expect 93 pass and two pending. Exit 1 for any incomplete run, including blocked transport (remaining requests to that origin stop), failed assertions or pending checks. Exit 2 for unsupported arguments or disabled TLS verification. Exit 0 covers only complete network samples. Review individual rows and operator gates regardless.

- Supplied external baseline on Dec 20 for #63 was [test and monitor green](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50671524211) and [Pages success](https://github.com/selfniki84-byte/nipea-ai/runs/156356645200) for [deployment63](https://9151ff9c.mapleentry-preview.pages.dev). Compare separately with [project](https://mapleentry-preview.pages.dev) and [apex](https://mapleentry.com). Each must serve 20 clean apex canonicals and og:url, robots and both exact maps, global noindex and security headers including no-referrer. Look for “mixed example” on methodology, CRS breakdown and LMIA guide. Text agreement cannot identify the serving commit.
- HTTP apex, HTTP www and HTTPS www must permanently redirect the synthetic calculator probe directly to the exact HTTPS apex path and query. Canonical probes reject redirects. Existing calculator GET/HEAD checks inspect each Location before requesting a fixed destination, one hop maximum. Ten seconds per request. No supplied destinations or profiles.
- Inspect clean → queried → clean-again on calculator and draws. Require no marker on either clean or any Pages sample. Require absent → v1 → absent for protected apex, always with a single noindex and no-referrer. A shared cache object is possible. Header separation on observed samples cannot attest cache keys, cold/hot coverage or rule order.
- **Only after** [Batch 24](BATCH24.md) prerequisites, approved activation and dashboard confirmation of both actions, append `--protected-hold-confirmed` for protected calculator GET/HEAD. Independently append `--transform-confirmed` for the full all-path HEAD suite. Both flags are required for a complete result. Neither makes configuration changes. Repeat in both cache orders, include encoded and rejected paths, real 404, ads.txt, JS/CSS MIME and publisher journeys per Batch 24. Never run production mode during hold.

**Cloud boundary.** At 19:55:49 UTC the default Node run through the environment proxy returned 91 blocked checks across six origins (one attempted request per origin), two protected checks pending. Separate root HEAD diagnostics gave HTTPS apex CONNECT 403 before TLS and HTTP www 403. No verified redirect, TLS, content, policy or cache result. No protected or production run.

|Independent gate|Evidence still required|
|---|---|
|Dashboard|Production master deployment SHA, custom-domain mapping, DNS/proxy and TLS, redirect rules, raw and rewritten query match, last transform order, both Set actions and cache rules|
|Publisher and privacy|Confirm controller and contact, disclosures, provider URI/query and IP logging, redaction, export destinations, retention, deletion and access roles. Inspect settings without opening visitor data|
|Device|Physical iPhone Safari, keyboard and screen reader, deployed calculation, share and reset, native clipboard and printing/PDF|
|Editorial|[BC comparison and federal gaps](batch25/editorial.md#batch-254--external-evidence-supplied-for-20-december-2026), independent approval and daily fallback|

## Backup trial decision · no-go today

Prefer an existing independently operated always-on Node 24 host **if** the owner confirms it, its operating costs, security, patching, UTC clock, durable disk, on-call coverage and heartbeat. Start with creation observation only. If no such host exists, reconsider a separate Worker only with verified capacity, acceptable shared Cloudflare failure risk, measured CPU, funded limits and independent paging. Otherwise retain manual review. No provider, entitlement, budget or recipient assumed.

|Component|Implemented and locally tested|Missing before a trial|
|---|---|---|
|[Observer](../monitor/observer.mjs) and [watchdog](../monitor/watchdog.mjs)|Counted rolling public master schedule GET, UTC freshness and continuity checks, private atomic cursor and incident transitions. Creation only, retrieval unknown|Supervised single writer, durable audit and alert delivery. Ensure no GH_TOKEN inherited. Seed via reconciled replay|
|[Engine](../backup/engine.mjs) and [storage](../backup/storage.mjs)|Injected observer/backoff and conditional IRCC shadow checker, slot deduplication, digest chain, SQLite atomic outbox, fake acknowledgements and retry|Real provider provenance instead of cloudflare-local, production storage adapter, restricted live transports, private deduplicating receiver, human acknowledgement and escalation. Separate approval for shadow|
|[Worker](../backup/worker.mjs)|Disabled fixture-only scheduled entry, two local SQLite Durable Objects, zero egress|Separate reviewed non-fixture entry and bindings, no public route, independent external heartbeat for committed timestamps and acknowledgement age. No timer authorized|

[Capacity assumptions](../backup/README.md) and [trial contract](batch25/scheduler.md) need owner verification. Ten-minute observer means 144 ticks/day, typically six anonymous GitHub reads/hour, worst 60 consuming the whole shared-IP allowance. Optional hourly shadow adds 24 ticks and up to 48 IRCC requests/day before infrastructure duplicates. Worker free limits reviewed earlier include five triggers, 10 ms CPU and 50 subrequests, with shared storage. Paid starts at USD 5/month plus usage. Include alerts, storage and heartbeat in either cost ceiling. Local evidence prunes after 30 days on writes. Latest state and unacknowledged items can survive longer.

### Owner decision form

Copy privately. Leave secrets and personal details out of Git.

```text
Host / provider / isolation / mode(s) = <...>
Hard spend ceiling / currency / period / stop control = <...>
Retention / disposal / encrypted backup / restore owner and objective = <...>
Permitted endpoints and methods by mode, receiver and heartbeat = <...>
Primary operator / backup operator / coverage = <...>
Private test destination / incident destination / deduplication = <...>
Acknowledgement deadline / escalation route = <...>
Independent heartbeat operator / failure domain / threshold = <...>
Rollback authority / stop procedure / alternate contact = <...>
Approved revision / approver / earliest UTC start = <...>
```

**Next smallest change after approval.** Add a disabled Node observer service around the existing engine with one locked SQLite writer, allowlisted anonymous GitHub workflow runs GET only for source reads, committed heartbeat evidence and private test receiver adapter. Keep IRCC shadow off. Before enabling any trial, drill stale or rate-limited API, duplicate and missed ticks, crash before/after commit, corruption and verified restore, receiver outage, redelivery and backup acknowledgement. Independently page backup after two missed ticks or overdue acknowledgement from outside Actions and Cloudflare. Rehearse rollback by stopping timers and egress, confirming writes stop, preserving private state and pending keys and reverting to manual review.

**Zero actual trial time.** An approved hypothetical start Dec 21 at 00:00 UTC finishes earliest Dec 28 at 00:00, including Dec 26–27. A partial Dec 21 starts credit Dec 22 and finishes Dec 29. Last possible start for Dec 31 at 00:00 is Dec 24 at 00:00. Require seven full UTC days including a weekend, daily slot and artifact reconciliation, detection by next successful poll, no silent losses or duplicate incidents and proven escalation. Even success needs separate owner and independent policy approval to substitute for native recovery. Both modes remain off.

## Native evidence · zero delta · recovery 0/2

Counted [Official sources](https://github.com/selfniki84-byte/nipea-ai/actions/workflows/official-sources.yml) master exports from Dec 18 00:00:00 inclusive through Dec 20 19:51:27 and 19:58:03 UTC inclusive. One page each, 16 distinct runs, 11 heads, 13 schedules and three dispatches, all first attempts. Every ID, event, SHA, creation, start, attempt and conclusion matched the 19:40:42 baseline. Master unchanged at close. Carry forward prior verification of jobs, upload attribution, IDs, ZIP digests, extraction and report/state continuity from [12](batch25/attempts.csv) + [2](batch25-2/attempts-delta.csv) + [2](batch25-3/attempts-delta.csv) per [Batch 25.3](BATCH25-3.md). No new or changed attempts requiring download. No fresh ZIP replay claimed.

Recalculated with monitor/diagnosis.mjs and the miss and streak logic from monitor/recovery.mjs over the verified ledger timestamps. Both cutoffs had 55 of 67 complete :23 windows empty, excluding occupied partial 19:23. All 12 consecutive schedule gaps exceeded tolerance on both clocks. Latest [50669554040](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50669554040) created 19:27:08, validated 19:27:31.928, gaps 4:05:36 and 4:05:36.819, three estimated misses each. Reconciled unchanged baseline, zero retrieval failures. At opening ages were 24:19 and 23:55.072, at close 30:55 and 30:31.072. Zero trailing misses, watchdog replay pending. First overdue boundaries 20:57:08 and 20:57:31.928 absent further evidence.

Keep the delay advisory. Require two consecutive original scheduled intervals each 30 to under 90 minutes on both clocks, verified state continuity, reconciliation, no later miss and independent review per [DRAWS](../DRAWS.md). No retries, dispatches, fixtures or shadow credit.

## Local verification

Node 24.22.3, pnpm 11.25.0 frozen install and locked npm ci for backup/local. Typecheck and lint passed. Vitest 530 in 33 files including #63 content and score regressions. Release 6 files, 58 tests including six new offline tests. History 4, recovery 38, watchdog 16 and backup 24 passed. Disabled workerd simulation passed with both SQLite ledgers and no outbound requests after allowing loopback. Both held builds passed after font access and a clean retry for a bind failure. Normal release check and Pages export each verified 20 pages and both maps. Export wildcard noindex and no-referrer present. Checked 144 output files for private paths, scripts, ledger, Worker and evidence markers. No matches. Injected local export responses passed baseline assertions with protected gates open. No fixture closes a live gate.
