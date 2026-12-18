# MapleEntry launch review · 18 December 2026 UTC

**Hold public launch.** Target 25–31 December only after the checks below. Review this diagnostics and documentation PR independently. No change to delivery, public dates, notices, services or scoring.

## Schedule and unsent escalation

Opening export at 18:24:53 from midnight matched six distinct master runs on one page. All attempt 1, failure, creation and start identical to the second. All six ZIP digests matched GitHub. Times below are UTC. Validation time means check start. Cached reuse remains possible.

|Run|Event|Created|Job started|Valid|Prior scheduled|Miss estimate|Outcome|
|---|---|---|---|---|---|---|---|
|50189457462|manual|00:07:51|00:07:56|00:08:02.304|none|0|review|
|50196661679|manual|00:55:15|00:55:25|00:55:31.567|none|0|review|
|50210117715|schedule|02:31:51|02:31:54|02:32:09.836|none|0|review|
|50270484195|schedule|09:53:08|09:53:12|09:53:16.984|02:32:09.836|6|review, delayed|
|50301018078|manual|13:03:54|13:04:03|13:04:08.447|09:53:16.984|2|unchanged, delayed|
|50337404628|schedule|16:23:40|16:23:48|16:23:54.046|09:53:16.984|6|unchanged, delayed|

Failures absent before first schedule, zero thereafter. The last job logged “IRCC • unchanged”, “Missed hourly checks (estimated) 6”, “Recovered after delay” and exit 1 at 16:23:56. The 6h30m37.062s gap includes both the manual estimate and the earlier four-miss estimate. Count it once. No creation in complete windows starting 00:23–01:23, 03:23–08:23, 10:23–15:23 and 17:23 inclusive. The 18:23 window was partial. The first calculation from midnight assumes a due slot, whereas the first artifact has no prior clock.

**Technical recovery unmet.** One further elapsed miss at opening, streak zero. A second would register at 18:53:54.046 if silence continues. Require a fresh scheduled baseline then two timely distinct hourly validations, continuity across intervening attempts and no later gap. Independent reconciliation and sign-off remain open.

**Unsent to Actions support.** Please investigate upstream schedule creation on master for [09:53](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50270484195) through [16:23](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50337404628) and subsequent silence. Only [manual](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50301018078) intervened. Creation to job took 4–9 seconds here. Can you identify deferred, suppressed or dropped triggers or incidents for the missing windows above? Intended slots and cause are unknown.

Keep Actions as sole writer. Its existing token and runner minutes suffice for validation but silence cannot alert itself. Propose an independent hourly read-only watchdog after approval, using a repository-scoped Actions read credential, separate alert destination and a capped polling budget (about 744 polls per 31 days plus pagination and notification fees, quote pending). Deduplicate by workflow, branch and last scheduled attempt, persist one open incident, distinguish API outage, never dispatch. Roll back by disabling polling, revoking access and returning to the manual log. Diagnostics cannot restore delivery.

## Editorial fallback log

18 December 18:25:35 UTC · Cloud attempt · all links below blocked by proxy CONNECT 403 before any source response. No live comparison or reviewer sign-off. Compare the [index](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations.html), [feed](https://www.canada.ca/content/dam/ircc/documents/json/ee_rounds_123_en.json) and linked instructions including any later or disputed round. Git reference values below. The 16:23 artifact reports no changes or observed differences for 456–461. It does not verify issuance times.

|Round|Issued UTC|Category|Invitations|CRS|Tie UTC|
|---|---|---|---|---|---|
|[459](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-rounds/invitations.html?q=459)|2026-12-14 11:28:13|Skilled Military Recruits, 2026-Version 1|2|367|2026-08-08T17:04:31Z|
|[460](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-rounds/invitations.html?q=460)|2026-12-16 11:26:29|French-Language proficiency 2026-Version 2|3000|424|2026-11-30T16:33:44Z|
|[461](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-rounds/invitations.html?q=461)|2026-12-17 11:58:56|Researchers with Canadian Work Experience, 2026-Version 2|500|518|2026-10-06T16:31:49Z|

[WelcomeBC, both tables](https://www.welcomebc.ca/immigrate-to-b-c/about-the-bc-provincial-nominee-program/invitations-to-apply) · Git invitations / provincial points on 17 December for Skills Immigration are Care Childcare 106/87, Care Health 41/72, Care Veterinary <5/85 and Build Construction Trades 126/87. Entrepreneur Base on 15 December was 6/124. No federal tie or CRS inference.

Candidates · none established. Conflicts · none established, current changes unknown. Keep trusted records. Publisher to assign editor, backup and independent reviewer now, retry from accessible network, record URLs, timestamps, deltas and both signatures. Recommend reviewed delayed notice while evidence remains unresolved. No notice published. Daily federal due 19 December 18:06 UTC, weekly BC by 25 December or before publication if sooner. Neither deadline passed at opening. Failed access leaves both unchanged. Escalate access now and any overdue sign-off immediately. Later dates pending.

## Calculator and site

Local production build with NEXT_PUBLIC_SITE_URL=https://nipea-ai.vercel.app, Chromium from 18:28 UTC. Restored 2× / 273, pending 1.3× kept URL and 273, disabled copy and printed previous result. Undo re-enabled copy. Enter focused scorecard-heading and calculated 266, browser clipboard contained 266, reload restored 1.3× / 266. A4 and Letter PDFs before and after had expected tier and score, zero visible inputs/selects and no profile query detected. Screen restoration preserved draft. Pending mocked copy then Reset showed no stale success. Spouse and language drafts disabled copy. Back/Forward across explicit links returned 273/266. Presets PGWP, Skilled Worker Abroad, Francophone, PNP returned 357/320/322/963. Breakdown guide shows 367 → 398. Accepted nomination fills the 600 allowance, gain depends on existing points.

Calculator and methodology had zero horizontal overflow at 320, 375, 390, 768, 1024 and 1440. Work tab reached #work with null opener and empty referrer. No external request or script error observed, one CSS preload warning in initial probe. Empty local/session storage and script-visible cookies on sampled page. Firefox and WebKit binaries unavailable. Production proxy blocked home at 18:25:35 and calculator, methodology, robots and sitemap at 18:29:57. Prior READY is deployment evidence only.

**Physical iPhone Safari pending.** Open /calculator?canExp=2&experienceBand=1.5&jobOffer=1&offerBand=2 and confirm 2× / 273. Edit to 1.3×, check disabled copy, unchanged URL and native print 2× / 273 without controls or profile link. Cancel, confirm draft, undo and redo. Calculate, verify focus, paste 266, print and reopen 1.3× / 266. Check rotation, history, Reset and presets above. Record model, OS, UTC and redacted evidence.

Local crawl at 18:29:57 onward found 20 HTML routes returning 200 with matching alias canonicals and index/follow, including home, guides, work timeline guide, ECA, draws, updates, about, editorial policy, privacy and terms. Robots and both sitemaps returned 200 and referenced the alias. Internal linked paths resolved. Draw dates are historical reviews, no assurance of freshness. Privacy warns about query exposure, host retention uncertainty and copies. Inventory factory disables all 14 placements. No active analytics or ads observed.

## Publisher decisions and pending final week

|Decision|Owner role|Evidence and next action|When|
|---|---|---|---|
|Identity|Publisher|Approve responsible entity and public wording|Before launch|
|Contact|Editor|Test monitored corrections and privacy route|Before launch|
|Domain|Site owner|Confirm permanent origin, redirects, canonical and sitemap agreement|Before launch|
|Search Console|SEO owner|Verify ownership, submit sitemap and inspect samples|After domain choice, before search promotion|
|Hosting logs|Infrastructure owner|Inspect query capture, drains, access, retention and redaction|Before launch|
|Privacy|Privacy lead|Match disclosures to verified practices and approve|Before launch|
|Consent|Privacy lead|Document regional requirements, test rejection and withdrawal|Before optional providers|

25 December pending · reconcile both BC tables, repeat daily federal review and check support status. 26–30 December pending · rerun history, production crawl, browser and hardware matrix and obtain owner evidence. Immediately before release by 31 December repeat source checks, verify final SHA, CI, preview, production alias, rollback readiness and independent approval. Defer if unresolved. Later monetization separately requires seller authorization, account and site approval, ads.txt, applicable certified consent platform, isolation, spacing and rollback testing.
