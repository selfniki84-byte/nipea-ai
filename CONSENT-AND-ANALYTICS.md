# Optional services · 14 December 2026

## Runtime audit

The root renders AppShell, local next/font assets (Google Fonts at build
time) and Next's own client navigation. The update article script contains
JSON-LD. There is no application analytics, Speed Insights, ad SDK, tag
manager, CMP, error reporter, profile logger or optional provider dependency.
AdvertisingSlot rejects production rendering. No application cookie,
localStorage or sessionStorage preference is written. Framework requests
include navigation and prefetch. External source links leave the site on
reader action. Host telemetry, platform injections, access logs and retention
require owner inspection. See [calculator data flow](PRIVACY.md).

## Decision contract

src/lib/consent.ts is exercised only with disposable test adapters. There is
no root effect, hydration change, banner, persistence or production switch.
No service ID or environment variable can enable it. Keep it detached until
an approved integration supplies checked adapters and a trusted decision.

| Snapshot | Result on an allowlisted pathname |
|---|---|
| Missing, unknown, malformed, rejected or revoked | Stop both |
| Accepted or updated | Reconcile each explicit boolean separately |
| Repeated identical decision | Keep current instance per category |
| Route change | Dispose obsolete sessions and start eligible ones |
| Reload after any choice | Unknown until fresh validation |

Each category needs literal enabled=true and a callable start that returns
synchronous, non-throwing teardown. This is a trusted code contract, not a
validator for arbitrary SDKs. Only the single fixed page ID in the pages map
can reach start. No arbitrary events or fields. Draw readership is distinct
from eligibility for an ad slot. Only reviewed inventory could ever serve ads.
All unlisted paths including calculator, reports, trust pages, unknown slugs
and raw URLs are excluded. Never send query, fragment, referrer, history,
profile, age, birth date, scores, screening, education, employment, languages,
partner data, DOM, form, clipboard, print or document data, even in errors.

## Before a live integration

1. Obtain owner approval and validate a category-specific opt-in switch,
   provider ID and CMP decision separately. Fail closed on absence, stale
   consent or invalid values. No optional configuration is needed today.
2. Use a separate document for provider-bearing routes with full navigation
   across the boundary in both directions. Never load a shared global SDK.
   A pathname callback cannot undo history listeners or access to a previous
   page. Reject adapters with automatic collection or uncontrolled queues.
3. Reconcile pathname and consent before dispatch, on navigation, withdrawal,
   pagehide and pageshow (including history restoration). Stop on pagehide,
   discard pending events and revalidate before resuming. On withdrawal clear
   optional identifiers and reload into a clean document if necessary.
4. Repeat the [network checks](PRIVACY.md) including cross-tab withdrawal,
   blocked storage and failed SDK loading. Check the
   [owner gates](PUBLISHER-READINESS.md) before release.
