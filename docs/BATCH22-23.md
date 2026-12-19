# MapleEntry | Batches 22 and 23 | 19 December 2026

## Batch 22 · Publisher and editorial review

JHD Enterprise Ltd is the publisher name supplied for About, Terms and Privacy. Keep the address and registration number unpublished pending confirmation. The owner is configuring the mailbox. Test incoming mail and replies before publishing a contact address and routing corrections. The date on the revised disclosures refers to the text update only.

### Source reconciliation

The [IRCC feed](https://www.canada.ca/content/dam/ircc/documents/json/ee_rounds_123_en.json) and the [populated instructions behind the round pages](https://www.canada.ca/content/dam/ircc/documents/json/ee_rounds_4_en.json) both began with 461. The HTML shells alone do not show the round data. Checked the corresponding r456–r461 objects against src/lib/draws.ts, including issue times and tie breaks in UTC. Rank limits matched invitation counts. No change to published data or rule review dates.

|Round|Invitations / CRS|Scope checked in the instructions|
|---|---|---|
|456|600 / 547|STEM v3. One year equivalent in the preceding three years in one listed occupation. Codes 20011, 21220, 21300, 21301, 21310, 21321, 21331, 22300, 22301, 22310, 63100.|
|457|717 / 688|Provincial nomination grouping, section 2(d).|
|458|6,000 / 550|Canadian Experience Class grouping, section 2(b).|
|459|2 / 367|Military v1. Service, training, a qualifying Canadian Armed Forces offer and education requirements apply. Codes 40042, 42102, 43204.|
|460|3,000 / 424|French v2 requires NCLC 7 or higher in every tested ability.|
|461|500 / 518|Researcher v2 lists 41200 only. One year equivalent in Canada in the preceding three years, duties and work authorization matter. The definition includes stipends.|

[WelcomeBC](https://www.welcomebc.ca/immigrate-to-b-c/about-the-bc-provincial-nominee-program/invitations-to-apply) matched the seven tracked entries. On 17 December childcare was 106 at 87, health 41 at 72, veterinary under five at 85 and construction 126 at 87. Preserve the suppression and designation condition for 32104. The 15 December entrepreneur base row was six at 124. The 10 December high-impact rows were 395 at 123 and 332 with wage and occupation criteria and no score. The latter requires both wage thresholds and a listed NOC group. This checks historical rows only. Recheck linked priority lists before publishing any advice on eligibility.

[Current instructions](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-application-management-system/current.html) support the methodology ceiling of 1,270 and core limits of 570 or 530 plus up to 40 for a partner. This is a spot check. Full rule review and independent editorial approval remain open.

### Monitoring

[Scheduled run 11](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50524706466) validated unchanged data at 18:38:18 UTC after four estimated missed hourly checks. The failed job correctly flagged the delay. The previous validation was at 13:26 UTC. No subsequent scheduled run on the same master SHA was visible at 21:51 UTC. Recovery remains 0/2. The delayed notice is a static release decision. Review and remove it only after checking newer rounds and the recovery evidence. Follow DRAWS.md for artifact verification, history and fallback. Do not count manual runs as scheduled successes.

## Batch 23 · Search and hosting transition

1. Keep MAPLEENTRY_INDEXING unset for review. Merging alone cannot lift the hold. Check the live publisher pages, Cloudflare data practices, calculator privacy, print, and the outstanding owner checks in BATCH20.md. Preserve Vercel until stability and rollback are confirmed.
2. Verify the mapleentry.com Domain property in Search Console with the designated owner. Retain its verification record. Do not submit calculator profiles or URLs with query parameters.
3. First follow [Batch 24](BATCH24.md) including the protected hold gate. Only after separate release approval set MAPLEENTRY_INDEXING=enabled for production only and rebuild master in Cloudflare Pages. Only the exact https://mapleentry.com host removes the default noindex header. Verify both the pages.dev alias and a version-specific hostname still return noindex.
4. Run node release/smoke.mjs --production with Node 24 and installed dependencies. It intentionally fails while the hold is on. Inspect both sitemap documents and representative URLs in Search Console. Only with separate owner authorization submit https://mapleentry.com/sitemap.xml and https://mapleentry.com/updates/sitemap.xml. Verify discovery separately from actual indexing.
5. Retire the old host by pausing the nipea-ai Vercel project after sign-off. Preserve rollback and Git history. To reverse indexing, remove the flag and rebuild master. Recheck response headers. For a site regression restore the last known-good Cloudflare deployment and repeat checks.
