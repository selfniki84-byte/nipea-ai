# Phase 1 monitoring and launch criteria

20 December 2026 · Owner decision · **Launch HOLD · £0 additional spend**

Use the [daily checklist and blank private log](../DRAWS.md#phase-1-daily-checklist) and [launch checklist](BATCH24.md#phase-1-launch-checklist). This decision supersedes earlier monitoring eligibility and trial dates only. Defer the Worker, independent heartbeat, paging, automatic repair, provincial automation and seven-day observer trial. No start, deadline or trial credit. Keep backup code disabled and tested.

## Monitoring decision

Keep [Official sources](../.github/workflows/official-sources.yml) enabled on master at :23 UTC hourly. This is a target for checking IRCC Express Entry, with no hourly publication promise. Require evidence of working scheduled retrieval, validation, comparison against Git and prior observations, and trusted state retention. Check jobs and artifacts, including failures. A valid result can be red for review or an earlier gap. An enabled workflow alone cannot establish operation. Escalate unexplained silence and hold readiness if operation cannot be verified.

Native recovery remains a measured **2/2** goal. Require a verified baseline and two consecutive original scheduled validations 30 to under 90 minutes apart on **both** creation and validation clocks, continuous state, no later miss, reconciliation and independent sign-off. One elapsed miss breaks the streak. Two missed or failed checks signal delay. No manual work, dispatch, rerun, PR job or simulation earns credit. Keep [diagnostics](../DRAWS.md#offline-recovery-evidence-node-24) unchanged.

These are worked examples for human review. CI tests the diagnostics and release safeguards. The [Pages build guard](../release/pages-headers.mjs) checks indexing configuration. Neither verifies daily coverage nor grants launch approval.

|Fixture|Action and Phase 1 monitoring verdict|
|---|---|
|Healthy day, 00:23, 01:23, 02:23 creations, validations 15 seconds later, continuous evidence and signed comparison|Record agreement and next check. With reconciliation and sign-off, 2/2 and monitoring satisfied.|
|Next creation and validation both two hours later, unchanged valid evidence, daily review verified|Log the miss, investigate silence and keep delay handling. Recovery 0/2. Monitoring satisfied as **editorial coverage with degraded cadence**.|
|Same gap without signed coverage, or a missed review even at 2/2|Blocked. Call in cover and reconcile the uncovered period.|
|Disabled workflow or broken validation despite manual agreement|Blocked. Establish working automation again and verify continuity.|
|Valid new draw or correction, red review result|Blocked pending comparison with populated instructions and independent approval. Stage separately, never auto-publish.|
|IRCC outage, failed retrieval or conflicting fields|Blocked. Retain trusted records and dates, show the appropriate notice through review, retry when permitted and reconcile before restoring reviewed status.|
|Verified daily coverage and functioning automation but unresolved calculator accuracy, privacy, domain, deployment, device or release review|Launch stays blocked regardless of monitoring. Any unresolved source accuracy concern also blocks monitoring.|

## Manual availability check

During the daily pass, from a reviewed checkout with dependencies installed, Node 24 and indexing unset, run `node release/held.mjs` without flags. This is a manual sample, with no timer or alert. Use only its fixed synthetic probes. Never supply visitor inputs. Keep output private.

Inspect the apex rows for `/`, `/calculator` and `/draws`. Require direct HTTP 200, correct page content and clean canonical metadata, noindex and no-referrer. Check that the home navigation, calculator form and draw list render on clean URLs without entering data. Escalate unexpected redirects, wrong content, failed policies, non-success or timeout to the publisher. Record UTC and pass, failure or blocked per route, then recheck after resolution. A blocked probe leaves availability unknown.

Read individual results. Pending protected checks can give exit 1 even when these pages pass. See [held restrictions](BATCH25-4.md#owner-check-on-an-unrestricted-machine). The fixed #63 sample and project alias cannot prove the apex SHA. Keep all production switches held.

## Evidence at review


- [#65](https://github.com/selfniki84-byte/nipea-ai/pull/65) merged at 21:13:50 UTC as 320bfcdc0b5111122709f36946c6fe0dbcb32d55. Fetched master matched, with reviewed second parent 903b9584462cb9a3c6b0992cfd67e44cb1a0ae07, identical tree and no intervening changes. [CI](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50680749181) test and monitor passed. [Pages](https://github.com/selfniki84-byte/nipea-ai/runs/156385725304) reported successful [deployment](https://4f85c63e.mapleentry-preview.pages.dev). Apex identity remains unverified.
- Active workflow. Counted master history from Dec 18 00:00 through Dec 20 21:23:00 UTC matched [12](batch25/attempts.csv) + [2](batch25-2/attempts-delta.csv) + [2](batch25-3/attempts-delta.csv) first attempts by ID, event, attempt, head, creation, start and conclusion. Thirteen schedules and three dispatches. No new job or ZIP to replay. Carry forward [verified integrity and continuity](BATCH25-5.md#acceptance-evidence). 56 of 69 complete :23 windows empty. All twelve successive scheduled gaps exceeded tolerance on both clocks.
- Latest [scheduled run](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50669554040) created 19:27:08, validated 19:27:31.928 UTC. Gaps 4:05:36 and 4:05:36.819, three misses each. Red for delay, unchanged, zero retrieval failures or outstanding snapshot differences. Ages 1:55:52 and 1:55:28.072 at cutoff, one trailing miss each. **Recovery 0/2. Daily coverage unverified.** Independently check populated instructions for 456–461, newer candidates and amendments. Snapshot agreement cannot settle scope, issuance or minimum rank.
- Owner to check GitHub notification settings for Actions failures and match a prior failure to a received notification. Subscription read denied (403), delivery unknown. A missing run can produce no email. Check history directly.
