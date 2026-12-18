# Publisher launch review · 14 December 2026

Editorial publication can continue. Keep all optional services off.

## Search evidence

Vercel reported the production alias nipea-ai.vercel.app ready on acbc4c2.
PROJECT.md's Cloudflare hosting reference is historical. Proxy CONNECT 403
blocked direct production requests including HTTP redirect, HTTPS, robots,
sitemaps and ads.txt. No authenticated Search Console evidence or repository
verification token was found. DNS or external verification remains unknown.

The production-mode local crawl used NEXT_PUBLIC_SITE_URL=https://nipea-ai.vercel.app.
All 18 linked HTML pages returned 200 with index/follow, no-referrer and
matching HTTPS canonical and OG URLs. Both update articles include JSON-LD.
No orphan or broken internal page target was found. Anchors, external links,
rich result eligibility and actual Google indexing remain unverified.
The calculator uses a fixed canonical even for queries. Canonicalisation
does not protect shared links. Never submit query variants.

Robots allows / and lists /sitemap.xml (15 clean URLs including calculator,
guides and trust pages). The updates hub links /updates/sitemap.xml
(hub and two published stories). Drafts, archives and parameters stay out.
Only draws has a main lastmod (13 December). Updates use editorial modified
dates and the latest for the hub. Check dates against substantive edits
including removals. Avoid build timestamps. Preview builds now add HTTP
noindex when VERCEL_ENV=preview. Verify that header and absence on production.
Keep VERCEL_PROJECT_PRODUCTION_URL aligned with the confirmed alias.

## Owner checklist

Blocks indicate internal launch gates. None of these gaps alone prevents
ordinary publication. P0 items precede activation. P1 items improve discovery
and trust.

| Priority and item | Current evidence | Owner action | Blocks ads | Blocks editorial |
|---|---|---|---|---|
| P0 domain | Vercel alias, control of parent DNS unproven | Confirm durable hostname, HTTPS redirect and AdSense acceptance of this exact hosted name. If rejected, evaluate owned domain and migrate canonicals before verification | Yes | No |
| P1 Search Console | Ownership unknown | Add HTTPS URL-prefix property, use Google's supplied HTML file at root or supplied homepage meta tag and retain it. Use DNS TXT for a Domain property only with DNS control | No | No |
| P1 sitemaps | Two local 200 XML responses | After verification submit both separately, inspect processing, Pages exclusions and Google-selected canonical via URL Inspection on clean URLs | No | No |
| P1 Analytics | No GA integration | If desired create property and web stream, record measurement ID privately, approve configuration and disable automatic collection before testing | No | No |
| P0 CMP | No CMP or persistence | Select a certified TCF integration for applicable markets, test choices, rejection and withdrawal. Keep calculator free of providers | Yes | No |
| P0 AdSense account and ID | No seller authority | Confirm account eligibility, ownership, payment details and real publisher ID in account | Yes | No |
| P0 site approval | No approval evidence | Add exact site, verify using account-offered non-script method where possible, request review and wait for Ready and policy clearance | Yes | No |
| P0 ads.txt | Root static text/plain 200, comment only | Copy exact account-issued authorization after verification of identity, replace pre-launch test with exact seller check, verify public fetch and crawler status | Yes, internal | No |
| P0 privacy | Notice describes disabled state | Review actual vendors, purposes, retention, regions, cookies, choices and withdrawal with counsel and update before use | Yes | No |
| P0 infrastructure | Query reaches host | Inspect Vercel access, drains and retention, minimise/redact query logs and restrict access | Yes | No |
| P0 isolation and testing | Mocks only | Require document separation, synthetic network tests, keyboard, mobile, WebKit, print, CLS and creative spacing review | Yes | No |
| P0 emergency stop | No live switch needed today | Before integration prove a global off switch. On incident stop requests, revoke sessions, disable vendor delivery, restore last provider-free build and verify clean reloads and returning tabs | Yes | No |
| P1 contact | No public enquiry channel | Publish a monitored corrections and privacy route with warnings against sending profiles | No | No |

## Policy and editorial distinctions

Google policies address publisher control, useful original content,
misrepresentation, navigation, privacy disclosures and misleading or
accidental clicks. For personalised AdSense ads in the EEA, UK and
Switzerland plan for a Google-certified CMP integrated with IAB TCF.
Check current restrictions on other serving modes too. Non-personalised
ads can still use storage. Consent Mode alone is not a CMP. Reconfirm
regional rules before enabling anything. No claim of legal clearance,
mandatory custom domain, minimum article count or guaranteed acceptance.

Internal review found independent branding, About, Terms, disclaimers,
editorial policy, methodology, sourced comparisons, calculators and worked
examples. Keep the two-story hub uncluttered and expand substantive reporting
and author accountability. Contact is a trust recommendation. Start future
reviews with one clearly labelled Advertisement between complete groups,
away from controls. Avoid stacking, auto ads and empty pages. See
[inventory](src/components/advertising/README.md) for exact breaks.
Live density, creative behaviour and click risk cannot be certified offline.

## Official references for owner recheck

Review attempted 14 December 2026. Network restrictions blocked Google Help.
These are reference links, not confirmation of current wording.

- [Verification](https://support.google.com/webmasters/answer/9008080) and [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [AdSense eligibility](https://support.google.com/adsense/answer/9724) and [site management](https://support.google.com/adsense/answer/9122071)
- [Publisher policies](https://support.google.com/publisherpolicies/answer/10502938) and [placements](https://support.google.com/adsense/answer/1346295)
- [CMP requirements](https://support.google.com/adsense/answer/13554116) and [EU consent policy](https://www.google.com/about/company/user-consent-policy/)
- [ads.txt](https://support.google.com/adsense/answer/7584263)

## Batch 9 · 18 December 2026 UTC

Independent ChatGPT review supplied with the task confirmed the production alias on PR #44, 20 public canonical pages, both sitemaps, robots and comment-only ads.txt. This supersedes the earlier crawl count. The permanent domain decision, Search Console ownership and both sitemap submissions still require owner evidence. Verify the public contact route separately from hosting log access and retention. Keep analytics and all 14 placements off. Consent platform, AdSense account status, site approval and seller ID remain unverified. No account action taken. Physical iPhone Safari and VoiceOver checks remain separate release tasks.
