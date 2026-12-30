# Calculator engineering review

## Where answers go

- CalculatorBody reads useSearchParams under Suspense. It validates and clamps
  recognised values and restores form and result state, including spouse
  details. The static shell and pageMetadata use a fixed path. No calculator
  structured data, profile API, application profile database or intentional
  input logging was found. Keep errors free of URL, form and router dumps.
- Unsubmitted edits, hidden spouse drafts, country of origin and residence,
  what-if scenarios and calculated outputs live in browser state. The report
  can include results, eligibility, country guidance and next steps. Copy
  includes the privacy warning. Print, clipboard managers, file metadata,
  browser-added headers and saved PDFs need separate handling by the reader.
- Calculate and presets use in-memory state. Only Copy profile link builds
  the profile query. It writes to the clipboard without navigating. An edit,
  calculation, preset or reset clears a loaded query using replaceState.
  Existing links remain readable. The query contains age, edu, eduYears,
  firstLang, fl and sl benchmarks (Speaking, Listening, Reading, Writing),
  canExp, forExp, cert, jobOffer, optional fswArrangedEmployment, offerBand,
  experienceBand, study, jobTeer, pnp, sibling, frenchBonus, marital and,
  where applicable, spouseEdu, spouseLang benchmarks and spouseCanExp.
  Default first-language abilities can be omitted. These are personal
  attributes and eligibility evidence. Scores and screening outcomes can be
  inferred by reopening the link.
- History, sync, bookmarks, copied addresses and message previews can retain
  the query. Reset replaces the current address only. Direct requests and
  refreshes expose the query to the host and potentially its CDN and logs.
  Access, retention, browser autofill and infrastructure logs were not
  inspected. Local scoring provides no protection for those copies.
- The prior strict-origin-when-cross-origin policy allowed the entire address
  on same-origin requests, including Next prefetch. A calculator-only header
  could miss client navigation from an existing publisher document. The
  site-wide no-referrer header sacrifices outbound referral attribution and
  internal Referer diagnostics to protect both entry paths. It cannot suppress
  a request's target URL, guarantee what a framework sends in custom headers,
  or erase an incoming referrer supplied by another site.

## Release checks and provider boundary

Before release the publisher must confirm the proposed lawful bases and
balancing assessment, actual enquiry retention and deletion practice,
provider roles, transfers and safeguards, and remaining hosting log unknowns.
Review the privacy notice against those answers. Keep public indexing held.

In a clean calculator session, inspect requests during edits, calculations,
presets, partner toggles, print, clipboard use and reset. Fail on profile data
in any request target, header or body. Reopen a copied link separately and
check the expected initial query, score parity, stale address removal, and
clipboard failure or delay. Repeat in physical Safari.

Run the production build locally with a synthetic preset. Compare a clean
load, submit, preset, direct reload, navigation from the footer and Back,
then repeat via an internal link. Inspect request targets, headers including
RSC and prefetch, bodies and storage. Intercept outside destinations locally.
Expect no outgoing Referer, no query on unrelated links, and a query on the
direct document request. Recheck after framework or hosting changes.

Keep calculator-end-1 disabled. Exclude the calculator from all providers
by default, including consent changes and already-loaded scripts. Require a
provider-specific review before changing that boundary. Prefer separate
documents with hard navigation in both directions and no shared loader,
tag manager or provider service worker. A route check after SPA navigation
cannot revoke scripts or history hooks. Code in the page can read
document.location, document.referrer, history, DOM, form values and results
directly regardless of HTTP referrer policy.

On approved publisher pages allow only fixed route IDs. Strip query and
fragment before creating any event, including error reports, breadcrumbs
and queued events. Disable automatic page views, SPA tracking, history
instrumentation, enhanced measurement, full URL collection and replay.
Test consent grant, withdrawal, Back/Forward cache and new tabs with network
capture. Check provider defaults and hosting log redaction independently.
Future options include fragment-based
restoration or expiring references with a reviewed storage model. Each
requires migration planning for existing links. This review is technical
and gives no legal certification.

## Historical Chromium evidence before explicit sharing

Compared production builds from PR #37 (b67b545) and this change with
synthetic profiles. The PGWP direct-load observation captured 15 secondary
profile-bearing Referer headers before and zero after. Prefetch counts vary
with timing. Refresh, same-origin fetch after SPA entry and footer navigation
also changed from exposed to omitted. Both builds sent the direct query to
the local server. No profile-bearing secondary request URL or request body
was observed in these flows. An intercepted external fetch lost the former
origin-only referrer. No application cookies, local/session storage, IndexedDB
databases or Cache Storage entries were seen at the end of either run.
All four preset scores survived reopening. PGWP Letter output with 0.4 inch
margins and browser headers and footers off matched in extracted text and
rendered pixels across all eight pages.

## Batch 3

The [optional service contract](CONSENT-AND-ANALYTICS.md) has no live
consumer. The public notice now explains future category choices and
withdrawal. No calculator processing or URL behaviour changed. Keep shared
addresses out of Search Console inspection, support tickets and evidence.
