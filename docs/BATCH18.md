# Batch 18 · 18 December 2026 UTC

**Launch on hold.** 28–31 December remains conditional. Public access to the production alias establishes reachability only. Base 5c3db1a (PR #53), push 50376615049 passed test 155417145225 and monitor 155417145602. PR run 50373947203 passed test 155407837304 and monitor 155407837848 separately. Open #14 concerns STATUS.md only.

## Offline rehearsal

Use clean worktrees without environment files and pnpm install --frozen-lockfile. Run each build in a separate fresh directory or move .next outside the project between builds. The existing font build needs network access. The checker uses installed jsdom on Node 24, reads only local Next app output, runs no scripts and follows no links.

```sh
node --test --test-isolation=none release/check.test.mjs
VERCEL_ENV=production NEXT_PUBLIC_SITE_URL=https://nipea-ai.vercel.app VERCEL_PROJECT_PRODUCTION_URL=nipea-ai.vercel.app pnpm build
node release/check.mjs https://nipea-ai.vercel.app .next/server/app
# In the second clean checkout
VERCEL_ENV=production NEXT_PUBLIC_SITE_URL=https://mapleentry.com VERCEL_PROJECT_PRODUCTION_URL=nipea-ai.vercel.app pnpm build
node release/check.mjs https://mapleentry.com .next/server/app
```

Both builds passed for 20 concrete HTML pages (17 main, three updates). Wrong expectation against alias exited 1 at robots, corrected rerun passed. Fixtures cover stale hosts, duplicate canonical, query leakage and external citations. This checks the current static route layout. Revisit enumeration for dynamic-only routes. Existing SEO, site-url, updates collection and publisher tests cover source generation and navigation.

site-url.ts validates build inputs. page-metadata.ts builds canonical and Open Graph URLs from static paths. Twitter uses summary text. Two guide graphs and update Article, author, publisher and breadcrumb URLs use the same helper. Footer and publisher links are relative. No hardcoded production origin defect found. ScoreCard uses browser origin for the copied draws link, so test the final host after redirects. Robots lists only /sitemap.xml. It omits /updates/sitemap.xml and the main map contains no update entries. Submit both explicitly.

## Owner sequence after approval

1. Site owner proves registrar and DNS control, records existing zone, aliases, production variables and known good deployment. Decide primary apex or www, verify both in the intended Vercel project and confirm the ability to redirect the existing alias. mapleentry.com is only a proposal.
2. Plan TTL reduction and a reversible cutover. Preserve mail and verification records. Apply provider-specified DNS and ownership records only after authorization. Check authoritative and public resolution, conflicting records, TLS issuance and certificate coverage for each host before routing visitors.
3. Expose Vercel system variables, verify VERCEL_ENV=production and VERCEL_PROJECT_PRODUCTION_URL, set production NEXT_PUBLIC_SITE_URL to the approved HTTPS origin. Freshly build reviewed source for production. Never promote preview output. Verify destination directly before enabling redirects.
4. Test temporary redirects first, then permanent 308 after verification. From HTTP and HTTPS variants, www/apex and alias, check Location at every hop with a finite limit. Require one destination, no loop or reverse rule, unchanged path and encoded synthetic query, final HTTPS 200 and no redirect on canonical HTTPS. Test root, calculator, deep guide and update, robots and both maps. Never use personal profiles.
5. Repeat rendered checks on the matching build and inspect live headers, canonical, social, JSON-LD, links, crawl rules and sitemap locations. Preview should remain noindex. Verify production indexability and logs policy. SEO owner verifies Search Console property, submits both maps, inspects sample URLs and tracks redirect errors, duplicate selection and coverage.
6. On TLS, redirect, metadata or privacy failure, stop promotion, disable forwarding before reversing routes, restore prior DNS, aliases and production variables, restore known good production output or rebuild it. Recheck TLS, synthetic links, maps and Search Console. Allow for DNS and permanent redirect caches.

## Publisher decisions

|Owner|Decision|Evidence needed|Impact|
|---|---|---|---|
|Publisher|Approve operator, jurisdiction and attribution|Nipea AI provisional, UK stated, no newer approval found. About, terms and footer describe independent MapleEntry. Update schema credits MapleEntry as author and publisher. Confirm accountable author and independent reviewer.|Hold identity and bylines|
|Editor|Approve corrections and contact route|Editorial policy describes revisions. No public mailbox or mailto in rendered pages. Publisher tests exclude email. Supplied mailto:enterprisejhd@gmail.com parses with exact recipient and no query. Verify control and monitored intake before a separate publication change.|Hold contact|
|Infrastructure and privacy leads|Approve query exposure and notice|Obtain host log fields, query handling, access, retention, deletion and cookie evidence. Privacy explicitly leaves these unknown. No basis for a zero logging claim.|Hold privacy|
|QA|Approve device and deployment|Repeat [hardware procedure](BATCH16.md#release-gates) and deployed browser checks.|Hold Safari|

Calculator and terms qualify estimates and advice. The synthetic Chromium run restored 273, kept the URL and disabled copy during a draft, printed 2× and 273 under print media, recalculated 266 with heading focus, copied 266 and a clean draws link, reloaded and traversed two profiles, then reset to a clean URL. Calculate and reset replace history entries. Five requests carried synthetic state on the same host across this exercise. No external requests or referrers observed. No-referrer does not hide the request target from hosting. Reset cannot revoke clipboard, saved links, printouts or earlier history. No live ads, analytics or consent integration. Firefox and WebKit downloads blocked. Native print and physical iPhone Safari remain pending.

## Schedule and support

Counted master export from midnight through 23:42:17, seven first attempts, no retries or cancellations. All seven job upload IDs matched and ZIP SHA-256 digests verified before recovery replay. [DRAWS](../DRAWS.md) and [Batch 16](BATCH16.md) cover the prior six. New schedule 50389807839, job 155464441267, artifact 17267237945, SHA-256 0767276d9110ae4c003a3025838593424636e0ab21ffea67ec225d8037b3dc78. Creation and start 21:14:44, valid unchanged check 21:15:03.079, four estimated misses before validation. Red conclusion reflects delay. History has one trailing estimated miss, dry watchdog overdue, recovery unmet 0/2. The 19:23 window closed empty. 21:14 falls in the 20:23 window. 23:23 remains partial.

**Unsent GitHub support request** — Please investigate hourly :23 schedule delivery for selfniki84-byte/nipea-ai, master, official-sources.yml on 18–19 December UTC through 19 December 11:39:22. Scheduled on 18 December, creations 50210117715 02:31:51, 50270484195 09:53:08, 50337404628 16:23:40 and 50389807839 21:14:44, then on 19 December 50420287364 00:44:34 and 50454955716 06:33:21, started in their creation seconds. Complete windows starting at minute 23 in hours 00–01, 03–08, 10–15, 17–19 and 21–23 on 18 December and 01–05 and 07–10 on 19 December show no scheduled creations. Can you confirm upstream trigger timing, deferrals or incidents? Neither intended slots nor cause are established.

Recommend the repository admin open that investigation first using existing support entitlement and read-only run evidence. Assume staff time, no new infrastructure charge, verify plan. Track one case per workflow and incident, close on resolution, no writer changes to revert. Support cannot guarantee timing. An independently timed read-only watchdog would detect silence sooner but requires approved hosting, scheduler and alert costs, Actions read access, persistent incident deduplication and an on-call owner. Disable timer and revoke access to roll back. Neither approach should dispatch duplicate work. Keep daily editorial fallback. Accept recovery only with full evidence, valid original scheduled baseline then two consecutive original validations spaced 30 to under 90 minutes on both clocks, continuous state and no later miss. Manual checks and retries cannot bridge gaps.

## Outstanding independent review

18 December around 20:03 UTC, all nine [official URLs and historical field references](BATCH16.md#editorial-hold) blocked at CONNECT 403. No independent current differences or later records established. The 13 records are historical. Automated unchanged feed evidence covers neither independent instructions nor BC.

* Assigned editor and backup by 19 December 18:06 UTC and daily must open IRCC JSON, populated index, instructions 456–461 and every later round. Compare sequence, category/version, issuance UTC separately from tie UTC, invitations, rank, CRS, eligibility and occupation restrictions against Git. Investigate gaps, corrections and newer IDs.
* By 25 December and before publication inspect both WelcomeBC tables including newer rows. Check dates, streams, counts and provincial points for 10 and 17 December Skills groups and 15 December Entrepreneur Base. Preserve veterinary <5 and NOC 32104 designation, childcare restriction, health and construction criteria, and both wage thresholds and NOC criteria with no published score for the wage group.
* Record UTC, source URLs, candidates and discrepancies separately. Escalate blocked or conflicting evidence to publisher now. Require independent sign-off and notice review before any publication. No review dates changed.
