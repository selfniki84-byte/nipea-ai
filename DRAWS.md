# Updating the draw tracker

The independent project reviewer checked rounds 456–458 and both 10 December BC groups on 13 December 2026 against [IRCC data](https://www.canada.ca/content/dam/ircc/documents/json/ee_rounds_123_en.json) and [WelcomeBC](https://www.welcomebc.ca/immigrate-to-b-c/about-the-bc-provincial-nominee-program/invitations-to-apply). Cloud could not independently access these sources.

1. Check the [round index](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations.html), structured data and numbered instructions or the WelcomeBC selection rows. Hold conflicts for review. Cite public sources and summarize the decision in the PR. Keep private logs and evidence outside Git and the export.
2. In src/lib/draws.ts add each group separately with its own actual verification date. Leave the seed review constant unchanged. Use ISO dates, UTC times, a stable BC slug, null for an unpublished minimum, a pair for ranges and strings for suppressed counts. Check programme units, short labels, selection criteria and links.
3. Replace a corrected entry in place with status corrected, a correction note and the new verification date. Keep IDs stable. Set withdrawn or pending to exclude a record. On a missed check or outage, change the notice argument to delayed or unavailable. Retain previous verification dates and restore reviewed only after checking sources.
4. Update the /draws revision in src/app/sitemap.ts and its SEO expectation only for actual editorial changes. Run typecheck, lint, tests and build. Check both strips, filters and fragments with and without scripts before review.

For M06.2, stage official responses separately, validate schema, dates, source hosts, units and unique keys before publication, and require review of discrepancies or removals. Publish a complete validated snapshot atomically. Retain the last trusted snapshot on failure and signal the delay. Keep visitor rendering independent of upstream requests.

## M06.2 operating guide

The Git snapshot in src/lib/draws.ts is the public source of truth. Production uses selected history and makes no upstream requests. Neither the Next build nor visitors read Actions artifacts. No Vercel cron, writable function storage, custom secrets, database or publish token is needed. The existing CI runs separately on PRs. The new workflow uses Node 24 native TypeScript with no dependency install.

### What to check

- monitor/sources.ts lists the approved destinations. Only the IRCC English JSON feed has an automated adapter. Check the rounds page and relevant instructions against every candidate. Review WelcomeBC and scoring pages manually each week and before relevant publication. Verification dates cover the reviewed claims only. Any rule discrepancy needs independent editorial review and a separate decision.
- Require a valid, unique drawNumber across the feed. Skip older rows before checking field formats. From round 456 require drawName, drawDate (ISO day), drawSize, drawCRS and drawCutOff. Trim surrounding cutoff whitespace and validate ISO UTC or English month timestamps with one or two digits for day and hour. Never substitute the issuance time. Invalid monitored data stops processing and retains the last valid snapshot.
- See [source verification](docs/M06.2-SOURCE-VERIFICATION.md) for the independent six-row sample and remaining live checks. Check continuity, reviewed records, previously observed IDs and independently observed December dates. No invented values for later rounds. Compare by federal number only. BC records retain independent date and group IDs, units, suppressed counts and nullable minimums. Use bcScore and invitations for manual entry checks. Reconfirm the BC scale before accepting a new scoring regime.

### Activation and recovery

1. Check Actions → Official sources on master for original scheduled runs. A separately authorized dispatch can exercise the job but cannot establish scheduled success. The hourly target is minute 23 UTC. Scheduling can slip or stop. Editors should enable GitHub Actions failure notifications and check the Actions history if no run appears. No delivery settings were changed.
2. Inspect the summary and download official-evidence. report.json lists differences against Git (changes) and the prior valid observation (observed). state.json retains the last valid normalized window, response digest, optional validators, attempt time, last valid check and schedule counters. A valid observation can still be pending review. A 304 reuses the prior observation and rechecks it against Git. Check failures retain earlier evidence. Retry-After defers further access. No raw response pages or visitor data are logged.
3. A failed job can mean review required, validation failure, outage or recovered schedule gap. Compare the outcome and success timestamp. Unresolved differences continue to flag until reviewed. The job restores the most recent available artifact among 20 completed runs on the same workflow and branch, including failed runs. After expiry (30 days or repository limit) or loss of that history, resume from Git with unknown check history. Preserve public citations and the reviewed decision with the editorial PR.
4. Two failed or missed scheduled checks indicate delay. Gaps are estimated on the next run with 30 minutes of tolerance. Manual checks do not clear the scheduled failure counter. A stopped scheduler cannot alert by itself. Use the manual notice procedure above when evidence supports a delay. Recheck after recovery before clearing. Public notice changes require review and deployment.
5. Confirm each proposed change independently. Treat new or changed rows as pending. Missing rows never imply withdrawal. Apply the verified, corrected or withdrawn procedure above in a reviewed PR, keeping prior evidence and IDs. Revisit dependent examples including CEC 458 before changing a referenced record. Never promote a report directly.
6. First valid scheduled retrieval confirmed below. Hourly reliability remains open. The simulated new round and correction in src/lib/monitor.test.ts are synthetic. Public automatic refresh is disabled.

### 18 December 2026 activation check

Official sources was active on master at b132b2a. No prior runs appeared in workflow history. [Manual check](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50189457462) dispatched 00:07:51 UTC. Job 154782730815 logged “editorial review required”, last valid check 00:08:02.304 UTC, zero estimated misses. The monitor step failed by design. The outcome establishes validation only. The timestamp is the check start. The restore step passed with no earlier artifact to exercise. No scheduled success established.

Upload succeeded for official-evidence 17178209902. ZIP SHA-256 ad3e13a996e646e75c25c9046201576ccd5e69ad8ddcc0094c56348528d605da verified after downloading via the GitHub connector. Feed SHA-256 5e387b915a3cdd6d4781881cc867edd31546b068804b93455a6f4ab65d49c9db. The retained six records match the reviewed sample. Both change lists show additions 459–461 only. See the [review queue](docs/M06.2-SOURCE-VERIFICATION.md). No publication or recovery claim.

### Batch 8 · 18 December 2026 UTC

Master history through 00:56 returned only manual runs [50189457462](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50189457462) on b132b2a and [50196661679](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50196661679) on be19d27. No scheduled retrieval demonstrated. The second job logged a valid check at 00:55:31.567Z and editorial review required (intentional nonzero exit). This demonstrates a validated snapshot, potentially reused after HTTP 304. No fresh body or specific diff inferred. Upload succeeded, artifact 17182820487 expires 17 January 2027.

Restore step passed but blob access returned 403. Compare both state.json files and report.json observed vs changes before accepting continuity. With unchanged feed, expect no newly observed differences but outstanding differences against Git. Zero estimated misses without a scheduled timestamp does not demonstrate cadence. Manual checks do not exercise scheduled failure counters. Confirm scheduled success resets failures, two failures trigger delay, and missing records retain last good data. Operational acceptance remains open.

### Batch 9 · 18 December 2026 UTC

Independent ChatGPT review supplied with the task verified both manual ZIP digests against GitHub metadata and compared state.json and report.json. The two linked runs above checked at 00:08:02.304Z (17178209902, ad3e13a996e646e75c25c9046201576ccd5e69ad8ddcc0094c56348528d605da) and 00:55:31.567Z (17182820487, b7a42028c3f8e5f5dac9592ad793601ebe48d39c6e36aa035a6f16f8720cd5e8). Only checked and success changed. Same modified value, records 456–461 and feed SHA-256 5e387b915a3cdd6d4781881cc867edd31546b068804b93455a6f4ab65d49c9db. Both required editorial review against Git for 459–461. Newly observed 459–461 then none. Manual continuity passed. Withdraw the earlier HTTP inference.

Cloud verified [master schedule 50210117715](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50210117715), started 02:31:51Z, job 154852259020. Restore and upload passed. ZIP 17188955134 SHA-256 e44370785223f12cda4ff0a7e72e0869510f15901b1d017131c4b53f6a5c1d5a matched GitHub. Scheduled, checked and success 02:32:09.836Z, failures and missed both zero. Same six and feed digest, modified 1797520233000. Valid retrieval, editorial review required (intentional nonzero exit), Git additions 459–461, observed empty. Check later scheduled intervals and post-merge reconciliation before accepting cadence.

## Batch 10 · 18 December 2026 UTC

The workflow was active. All five master runs through 13:04 ended red. The first two manual checks are recorded above. For the following three, SHA-256 of each downloaded ZIP matched GitHub. Each state and report agrees on check start and last valid retrieval. All retain the same six records (456–461), modified value and feed digest as above. No observed changes, corrections, missing records or scheduled failures.

|Run and check start|Git differences|Estimated misses|Artifact and ZIP SHA-256|
|---|---|---:|---|
|[Scheduled 02:32:09.836](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50210117715)|459–461 additions requiring review|0|17188955134 · e44370785223f12cda4ff0a7e72e0869510f15901b1d017131c4b53f6a5c1d5a|
|[Scheduled 09:53:16.984](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50270484195)|Same review, recovered after delay|6|17215055778 · 76450bca8cec6bb95c14c9725f2e563e52fe1fc90d7b1e2e3008e08f8de66404|
|[Manual 13:04:08.447](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50301018078) on merged 5a32379|None, unchanged|2|17227763944 · 08d3196a8d93c98a37816092e4baf655024928826f7123ec80c1c27654f82b6b|

Manual state preserved the exact 09:53 scheduled timestamp and zero failures, demonstrating restoration. The delay alone forced nonzero exit. A valid manual check cannot establish scheduled recovery. The old summary incorrectly implied it could. The stored digest cannot distinguish an identical body from conditional reuse. On 304 the monitor reuses records and digest and still compares against both previous observation and current Git. No new editorial action indicated.

Run creation and start coincide to the second at 02:31:51 and 09:53:08, 7h21m17s apart. Relative to the same hour's :23 UTC these are 8m51s and 30m08s later. Trigger attribution is unavailable. Check starts differ by 7h21m07.148s. Subtract 30 minutes and floor whole hours to obtain six. No intervening executions appear. There is no evidence of hours in the recorded queue or cancellation. Upstream deferral or dropped triggers remain hypotheses.

Per-ref concurrency protects running work, though pending runs may be replaced. Restore searches 20 completed branch runs, including failures, with 30-day retention. A download error blocks checking. Expiry or exhaustion can lose continuity and reset estimates. Review the next day of creation times and artifacts manually, retain copies before expiry and escalate persistent gaps to GitHub with run IDs. This costs editor time but requires no integration. An independently approved heartbeat could detect silence sooner with added service, access and alert maintenance. Keep cadence acceptance open until repeated scheduled checks demonstrate timely continuity.

## Checking a silent schedule (Node 24, Bash, gh and jq)

Run from the repository with read access. Keep the export outside Git. Set from to an hour boundary and use a short interval under the 1,000-result search cap. Include a preceding scheduled run when possible. Stop on any export failure. Never substitute an empty list for an unavailable API.

```bash
set -euo pipefail
# DIR must be a private directory outside the checkout and public folders.
umask 077
: "${DIR:?Set a private evidence directory}"
from=2026-12-18T00:00:00Z
through=$(date -u +%FT%TZ)
gh api --paginate "repos/selfniki84-byte/nipea-ai/actions/workflows/official-sources.yml/runs?branch=master&created=$from..$through&per_page=100" |
  jq -se --arg from "$from" --arg through "$through" '
    if length > 0 and (map(.total_count)|unique|length)==1 then
      {from:$from,through:$through,total:.[0].total_count,
       runs:[.[].workflow_runs[]|{id,event,created_at,run_started_at,run_attempt,conclusion}]}
    else error("unstable pages") end' >"$DIR/history.json"
node monitor/history.mjs "$DIR/history.json" "$through"
```

Replay with an explicit UTC cutoff within the export, e.g. `node monitor/history.mjs history.json 2026-12-18T14:30:00Z` if covered. Run `node monitor/history.test.mjs` for offline fixtures. The envelope records inclusive bounds and API count. Each row gives run ID, event, creation and attempt start UTC, attempt number and conclusion. GitHub lists the latest attempt per run. Inspect earlier attempts via `gh api repos/selfniki84-byte/nipea-ai/actions/runs/ID/attempts/N` when needed. Queue seconds measure creation to first start only. Null means unavailable. Conclusions and retries reflect export time, even on earlier cutoffs.

Each :23 window covers creations until the next :23 exclusive. Absence means no listed schedule creation in a complete window, never proof of a dropped trigger. Partial windows remain open. Separately, estimate elapsed misses between distinct scheduled creations and through cutoff using monitor/check.ts arithmetic (subtract 30 minutes then floor hours, minimum zero). Before the first observation assume the first :23 was due, with the same tolerance. Creation approximates check start. Do not add window counts to estimates. Two estimates in a gap flag delay. Assess combined misses and retrieval failures with state.json as above. Red conclusions alone cannot establish failed retrieval. Manual and repeated attempts never reset this clock.

## Launch fallback

### Phase 1 daily checklist

Follow the [20 December decision and worked examples](docs/BATCH25-6.md). Before launch and every UTC day, including weekends, the publisher assigns an editor, named absence cover, a review time and an independent reviewer. Confirm handover before an absence. Keep this routine even after native recovery.

1. Check Official sources on master. Record the latest run, attempt, result and last valid scheduled check. Compare history since the last pass, including missing :23 windows. For new attempts follow [offline recovery evidence](#offline-recovery-evidence-node-24). Check both clocks, restore continuity, validation and differences even on red jobs. Escalate silence immediately and check sources directly. A missing run may send no email.
2. Compare the [IRCC index](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations.html), [feed](https://www.canada.ca/content/dam/ircc/documents/json/ee_rounds_123_en.json) and populated numbered instructions with published records. Look for later rounds, corrections and removals. Use the [worksheet](docs/batch25/editorial.md) for each affected number, including category/version, restrictions, date, invitations, minimum rank separately, CRS, issuance UTC and distinct tie UTC. Repeat before relevant publication.
3. Weekly and before relevant publication, check both [WelcomeBC tables](https://www.welcomebc.ca/immigrate-to-b-c/about-the-bc-provincial-nominee-program/invitations-to-apply), linked eligibility lists and official scoring rules in monitor/sources.ts against published claims. Log the review and next due date.
4. Record action, independent sign-off and next review. Run the [manual availability check](docs/BATCH25-6.md#manual-availability-check). Keep this blank template here and completed copies in restricted storage outside Git and the site. CI and empty forms cannot establish coverage.

```text
UTC date/time | responsible editor | absence cover and handover:
Latest Actions run/attempt and outcome | scheduled creation and validation UTC | gaps:
IRCC index, feed and numbered instruction URLs, access UTC | published IDs compared:
WelcomeBC and scoring checks or next due:
Candidates, corrections, discrepancies or inaccessible evidence:
Action, escalation and notice decision | reviewer and sign-off UTC:
Availability result | next review UTC and owner:
```

**Missed day or sign-off.** Mark coverage incomplete and tell the publisher immediately. Activate cover, check every change since the last verified pass and obtain independent review before reassessing readiness. Record the real interval and completion time. Never backdate or fill gaps from CI.

**Outage or conflict.** Notify the publisher, retain the trusted snapshot and original verification dates, respect retry limits and hold disputed changes for independent resolution. Keep candidates private until verified. Use the reviewed delayed or unavailable notice procedure above. Keep the current delay advisory during degraded cadence. After service returns, reconcile the gap, recheck official sources and confirm continuity and native recovery before clearing a schedule delay. Restore reviewed status only after verification, independent sign-off and a reviewed notice change. Daily coverage alone cannot clear the delay or advance recovery.

18 December 2026 14:35 UTC read-only rehearsal · Cloud · index, feed, instructions 459–461 and WelcomeBC returned no HTTP response. Live comparison incomplete. The 13:04 artifact shows no differences for 456–461 against its Git snapshot. No new candidate established. Later federal and provincial changes unknown. Publisher assignment, independent review and notice decision outstanding. No public change.

### Unsent support draft · 18 December 2026 14:43:05 UTC

Please investigate schedule delivery for [Official sources](https://github.com/selfniki84-byte/nipea-ai/actions/workflows/official-sources.yml) on master. Paginated history from midnight shows only [02:31:51](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50210117715) and [09:53:08](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50270484195) scheduled, with identical creation and start seconds. No schedule creation in 00:23–02:23, 03:23–09:23 or 10:23–14:23 UTC (end exclusive). The 14:23 window remains partial. No cancellations or retries listed. [Manual run](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50301018078) retained the 09:53 scheduled state. All three retrieved valid records despite nonzero exits. Are trigger deferrals, drops or service incidents visible upstream? We cannot identify the intended slot of each run or establish the cause from queue times.

## Offline recovery evidence (Node 24)

Keep exports and evidence outside Git. Use the counted export above from the start of monitoring, including prior manual state. For long ranges split at UTC midnight (inclusive end one second before next start), re-query smaller windows if capped, verify every page count and contiguous bounds and retain originals. Merge only disjoint windows with distinct IDs, adding totals and keeping outer bounds. This checker rejects combined totals ≥1000. For retries replace each latest-only row with all attempt rows using the same six fields and keep total as distinct runs. Preserve the export-time conclusion. Use a fresh export at close.

For each run inspect the attempt job and upload log. Match the official-evidence ID to that attempt, especially on reruns. If ambiguous leave it missing. Verify ZIP bytes against GitHub metadata before extracting. Example from the repository, with ID, N, ART and an absolute external DIR set by the reviewer.

```sh
set -euo pipefail
api=repos/selfniki84-byte/nipea-ai/actions
out="$DIR/$ID/$N"
mkdir -p "$out"
gh api "$api/runs/$ID/attempts/$N/jobs"
digest=$(gh api --paginate "$api/runs/$ID/artifacts" |
  jq -ser --arg id "$ART" '[.[].artifacts[]|select((.id|tostring)==$id and .name=="official-evidence" and (.expired|not))]|if length==1 then .[0].digest else error("artifact") end')
gh api "$api/artifacts/$ART/zip" >"$out/evidence.zip"
echo "${digest#sha256:}  $out/evidence.zip" | sha256sum -c -
unzip -n "$out/evidence.zip" state.json report.json -d "$out"
node monitor/recovery.mjs "$DIR/history.json" "$through" "$DIR"
node monitor/recovery.test.mjs
```

Use empty output directories. The offline check trusts this provenance and requires the current snapshot schema (456 through at least 461). The timestamp is validation start, including conditional reuse. Creation windows are descriptive. Timely successive first attempts must be 30 to under 90 minutes apart on both creation and check clocks. One elapsed miss interrupts the streak even before the monitor's two-miss delay signal. Manual and retry state is checked against the writer but only original schedules advance the independent clock. Failure breaks continuity. Missing evidence yields insufficient and exit 1. Read technical explicitly even on exit 0. Reconciliation, reviewer approval and launch remain separate.
