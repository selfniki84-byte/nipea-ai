# Updating the draw tracker

The independent project reviewer checked rounds 456–458 and both 10 December BC groups on 13 December 2026 against [IRCC data](https://www.canada.ca/content/dam/ircc/documents/json/ee_rounds_123_en.json) and [WelcomeBC](https://www.welcomebc.ca/immigrate-to-b-c/about-the-bc-provincial-nominee-program/invitations-to-apply). Cloud could not independently access these sources.

1. Check the [round index](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations.html), structured data and numbered instructions or the WelcomeBC selection rows. Hold conflicts for review. Record evidence in the PR.
2. In src/lib/draws.ts add each group separately with its own actual verification date. Leave the seed review constant unchanged. Use ISO dates, UTC times, a stable BC slug, null for an unpublished minimum, a pair for ranges and strings for suppressed counts. Check programme units, short labels, selection criteria and links.
3. Replace a corrected entry in place with status corrected, a correction note and the new verification date. Keep IDs stable. Set withdrawn or pending to exclude a record. On a missed check or outage, change the notice argument to delayed or unavailable. Retain previous verification dates and restore reviewed only after checking sources.
4. Update the /draws revision in src/app/sitemap.ts and its SEO expectation only for actual editorial changes. Run typecheck, lint, tests and build. Check both strips, filters and fragments with and without scripts before review.

For M06.2, stage official responses separately, validate schema, dates, source hosts, units and unique keys before publication, and require review of discrepancies or removals. Publish a complete validated snapshot atomically. Retain the last trusted snapshot on failure and signal the delay. Keep visitor rendering independent of upstream requests.
