# IRCC shadow comparison and trial scoring

Offline preparation only. Keep the current scheduled checks, recovery
criterion, manual review and publication process in [DRAWS.md](../DRAWS.md).

## Rehearse a comparison

Use Node 24 with the [IRCC feed](https://www.canada.ca/content/dam/ircc/documents/json/ee_rounds_123_en.json)
and [numbered instructions](https://www.canada.ca/content/dam/ircc/documents/json/ee_rounds_4_en.json)
from the same observation. Keep source downloads and reports outside Git.

```sh
node monitor/rehearse.mts /private/path/feed.json /private/path/instructions.json
```

- Exit 0 means the records match. It proves neither freshness nor coverage.
- Exit 1 means valid changes require review. Keep the before and after
  values and unresolved items until independent editorial resolution.
- Exit 2 means hold. Investigate missing, conflicting or invalid inputs.
  Never infer withdrawal or replace good evidence from incomplete inputs.

Rounds 456–461 use published values and separately read programmes, ranks
and normalized pageContent and fullText fingerprints from IRCC excerpts
inspected on 30 December 2026. Independently confirm these provisional
references against full fresh downloads, the index and rendered instructions
before adoption. Markup changes may also require review. Never automatically
replace expected values. Both data files come from the same publisher.

## Before starting the seven-day trial

1. Authenticate the scheduled caller before reading the job ID and original
   scheduled time at minute 23 UTC. Keep manual tests separate, restrict
   force runs, and provide no publication rights.
2. Use bounded downloads from reviewed endpoints. Reject redirects, persist
   Retry-After, check freshness, and investigate previously seen candidates
   disappearing from either file. Store the publication baseline separately.
3. Use conditional creation per job and slot. Save both digests, original
   scheduled time, validation and durable save times, differences and review
   items. Resume pending deliveries safely. Never signal success before saving.
4. Independently detect silence after 30 minutes. Test both operators, a
   secondary route, acknowledgement and recovery. Check the homepage,
   calculator, draws and both sitemaps every five minutes without queries.
   Prepare the daily comparison before 03:00 Europe/London.
5. Test silence, duplicates, delay, rate limiting, malformed sources,
   valid corrections, failed saves, signal failure, primary delivery failure
   and restoration. Verify capacity and cost before activation.

## Reconcile evidence

Use evaluateTrial in trial.ts with reconciled evidence for one job, in UTC
epoch milliseconds. Supply the first scheduled slot, the actual previous
and following valid save times, and one row per original slot. Exclude
manual attempts and reconcile retries before evaluation. Record independent
alerts, including continuing incident evidence, and a private item ID for
each review. Check exact alert timeliness and acknowledgements separately.

The timing test covers 168 windows and requires 167 or more valid saves
within 30 minutes, no gap of 90 minutes or more including trial boundaries,
no false successful signals and no unexplained windows. A timing pass alone
does not authorize switching. Require material-change detection, independent
review, restoration, operator and cost checks. Extend a failed trial.
Continue rolling 30-day checks after acceptance.
