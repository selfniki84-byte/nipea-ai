# MapleEntry launch gate · 19 December 2026 UTC

**HOLD.** This supersedes the indexing steps in [Batch 23](BATCH22-23.md).
No rule was installed. Without the external control the enabled export still
drops noindex across the apex. The preflight is an operator gate, not a build
attestation. A missing result blocks release.

## Phase 1 launch checklist

- [ ] Verify functioning Official sources automation, documented [daily editorial coverage](../DRAWS.md#phase-1-daily-checklist) and resolution of all material differences. Record native recovery separately. Under the [Batch 25.6 decision](BATCH25-6.md), editorial coverage with degraded cadence can satisfy monitoring below 2/2. No observer trial or trial deadline applies.
- [ ] Recheck calculator accuracy, official editorial evidence and manual held-site availability. Complete the domain, deployment, query protection, privacy, publisher and physical device checks below.
- [ ] Require passing CI, independent release review and explicit owner approval. Keep indexing, ads and analytics off. No automatic launch.

## P0 · protect query responses before enabling indexing

Pages serves calculator.html at /calculator. The staged export excludes the
Next proxy and server headers. Pages applies matching _headers in order,
joining values unless detached. Redirects precede headers. Pages source
patterns do not support query matching. A canonical link consolidates URL
signals but cannot enforce exclusion. Keep crawling allowed so crawlers can
see the response header. Do not depend on hydrated metadata.

After separate owner approval, in the proxied mapleentry.com zone use Rules →
Transform Rules → Modify Response Header. Create **MapleEntry query exclusion**
last in response header transforms. Custom filter expression

```
(http.host eq "mapleentry.com" and (raw.http.request.uri.query ne "" or http.request.uri.query ne ""))
```

Use **Set static** twice, replacing any prior values.

|Header|Value|
|---|---|
|X-Robots-Tag|noindex|
|X-MapleEntry-Query|v1|

Validate fields in the zone editor and inspect rule ordering and existing
rewrites first. Stop on conflicts or unsupported fields. No method or path
filter. This deliberately excludes *all* queried apex variants including
campaign links and framework fetches. It covers original and rewritten queries,
irrespective of decoding, repeats, spelling or route normalization. A bare
question mark has no query content. Clean pages and static assets without
queries are unaffected. Keep www redirect-only and preserve the query. No
Workers, Functions, DNS changes or URL migration needed for this design.

Cloudflare evaluates cache behavior before response header modification.
Apply on every response even when the static object is shared. Do not assume
the cache key, change it, or store a profile-specific body. Review custom
cache rules, downstream proxies, browser caches and stale headers on each
deployment. The constant marker distinguishes a transform match during hold
from Pages noindex alone. Verify both actions in configuration too.

|Final response|Default|Protected hold|Approved release|
|---|---|---|---|
|Clean apex calculator and unrelated clean pages|noindex|noindex|no robots header|
|Queried apex calculator including redirect destinations|noindex|noindex + v1|noindex + v1|
|Pages alias, branch and immutable deployments|noindex|noindex|noindex|

1. Keep MAPLEENTRY_INDEXING unset. Match Pages production branch, commit and
   custom-domain binding to GitHub and check TLS. Run
   `node release/smoke.mjs --hold`. Inspect apex and www over HTTP and HTTPS,
   single permanent redirects where intended, exact path/query preservation,
   real 404 for a missing path, ads.txt, JS and CSS MIME types, publisher pages,
   internal links, robots and both maps. Compare all 20 exported routes with
   live maps, checking uniqueness, clean apex URLs and no old host.
2. Complete Phase 1 monitoring, privacy, editorial and device checks. After approved
   rule activation run `node release/smoke.mjs --protected-hold`. Check GET
   and HEAD, cold and repeated hits in both orders. Record only status, cache
   category and policy results. Require clean canonical and og:url on final
   HTML, one noindex where required, no-referrer, DENY and nosniff. Confirm
   direct, slash, .html and www forms preserve the synthetic query through
   normalization. The probe requires permanent redirects for those variants.
   Check encoded paths and malformed inputs independently. If rejected, ensure
   no indexable calculator content is returned. Repeat on Pages alias and
   version hosts, which must retain noindex without depending on the zone rule.
3. Only after owner release approval set MAPLEENTRY_INDEXING=enabled on
   Cloudflare production master with CF_PAGES=1 and exact canonical origin,
   then rebuild. Repeat clean/profile/cache/alias checks and browser journeys,
   then require `node release/smoke.mjs --production`. Never submit profiles.
   Confirm Search Console Domain ownership, retained verification record and
   existing sitemap status. Only after separate owner authorization submit
   https://mapleentry.com/sitemap.xml and https://mapleentry.com/updates/sitemap.xml.
4. On failure stop promotion. Owner to immediately restore global noindex by
   unsetting the flag and rebuilding, then recheck live headers including cache
   hits. Restore a known-good held Pages deployment only with separate owner
   authorization. Disable the transform only after verified global hold and
   explicit approval, then rerun hold checks. Preserve DNS, Vercel and Git.

## P0 · privacy and publisher review

CalculatorBody uses URLSearchParams and router.replace. A clean visit has
no profile. Draft edits stay in memory until calculation or a preset.
Recognized keys restore bounded inputs, including applicable spouse factors.
Country context stays outside serialization but can enter reports. Navigation
can fetch same-origin resources with profile parameters. Direct opens, redirects,
reloads, share previews and history revisits can transmit them too. No-referrer
limits subsequent referrer disclosure, not request targets. Static HTML and
metadata are shared, results render locally. No scoring API, profile database,
application cookies, local/session persistence, ad or analytics scripts found.
Noindex provides neither confidentiality nor deletion. Copies, history sync,
print headers, saved PDFs and clipboard managers can retain details beyond
reset. Reset replaces only the current URL. Links can be forwarded.

Before release JHD Enterprise Ltd (United Kingdom) should

- Confirm controller identity, address and a working contact. Test inbound
  and outbound mail before publishing a mailbox. Document purposes, lawful
  basis, recipients, transfers and safeguards, retention or criteria, rights,
  complaints to the ICO and how to request access or erasure. Review notices
  at collection and any cookie consent requirements with qualified advice.
- Inspect Pages, zone and security event settings without opening visitor data.
  Inventory URI/query, IP and referrer fields, Web Analytics, injected beacons,
  challenges and cookies. Keep analytics, ads and consent integrations off.
  Check sampling, redaction before export, role access, retention, Logpush
  jobs, external destinations, backup expiry and deletion procedures including
  provider requests. Logpush transports data to separate destinations.
  No account settings, deletion or retention periods verified. Block release
  if profile exposure cannot be acceptably minimized and disclosed.
- Test real iPhone Safari, native clipboard, printing and PDF, keyboard and
  screen reader. Complete Batch 20 and 22 editorial review and record
  DRAWS.md recovery evidence under the Phase 1 checklist. Human publication approval remains mandatory.

## Evidence and reproduction

Codex Cloud, 19 December 2026 UTC. Clean fetched master d020d0aab6bc80cb1ef7ad0bfc3f0b0c4c10b136
equals #58. GitHub check Cloudflare Pages reported successful deployment
22:05:49 on that SHA. Binding to apex unverified. At 22:11 HTTPS CONNECT
was denied (proxy 403) for apex, www and old Vercel. At 22:15 HTTP apex
returned 403 in this environment. Both live CLI modes exited 1 with 11
request and 20 calculator transport failures each. At 22:16 CONNECT denied
for mapleentry-preview.pages.dev and baa4f5a5.mapleentry-preview.pages.dev.
No live TLS, redirects, response, cache, tracking, sitemap or Search Console
claims. Perform all checks above from an authorized network.
Vercel production for #58 reported BLOCKED. nipea-ai.vercel.app resolved
in Vercel metadata to READY 8ba010d95a2305e918387889e44f7bc8a32ec979.
Verify project pause state, old indexing exposure and rollback availability
before any retirement. GitHub scheduled history at 22:11 still ends with
[failed run 11](https://github.com/selfniki84-byte/nipea-ai/actions/runs/50524706466).
Recovery stays 0/2. Keep the delay notice and exclude manual runs.

Node 24.22.3, pnpm 11.25.0. Run in clean disposable checkouts.

```sh
pnpm install --frozen-lockfile
pnpm tsc --noEmit
pnpm lint
pnpm test
node --test release/*.test.mjs
node --test --test-isolation=none release/*.test.mjs
for f in monitor/*.test.mjs; do node --test --test-isolation=none "$f" || exit 1; done
export NEXT_PUBLIC_SITE_URL=https://mapleentry.com
pnpm build
node release/check.mjs "$NEXT_PUBLIC_SITE_URL" .next/server/app
pnpm build:cloudflare
cat out/_headers
```

In another clean local checkout with same origin, frozen install and no out,
simulate only with `CF_PAGES=1 CF_PAGES_BRANCH=master MAPLEENTRY_INDEXING=enabled pnpm build:cloudflare`.
Never deploy this output. Inspect out/_headers and calculator.html in each.
Repeat with preview branch expecting rejection. Initial results passed 513
Vitest, 48 release, 58 monitor, both export states and normal build, 20 routes
each. Fixtures model a shared cached object, not the provider.

Serve held output locally with extensionless HTML, no-referrer and logging
off. Chromium 156.0.8078.79 at 390 and 1366 pixels passed preset PGWP
357, draft age edit disabling copy, calculation, reload, preset restoration,
mock clipboard score, print CSS, width, empty local/session storage, About
and back, reset. No external requests or uncaught errors observed. Profile
fetches observed, prompting the Privacy clarification. Firefox and WebKit
downloads denied (403). Viewports are not device, accessibility or print certification.

## Documentation · 19 December 2026

Read via official cloudflare/cloudflare-docs GitHub source for these pages

- https://developers.cloudflare.com/pages/configuration/headers/
- https://developers.cloudflare.com/pages/configuration/redirects/
- https://developers.cloudflare.com/pages/configuration/serving-pages/
- https://developers.cloudflare.com/rules/transform/response-header-modification/
- https://developers.cloudflare.com/rules/transform/response-header-modification/reference/fields-functions/
- https://developers.cloudflare.com/cache/how-to/cache-rules/settings/
- https://developers.cloudflare.com/logs/logpush/

Direct retrieval blocked by proxy. Independently reconfirm Google and ICO
guidance before approval. The checklist is not legal certification.

- https://developers.google.com/search/docs/crawling-indexing/block-indexing
- https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/
