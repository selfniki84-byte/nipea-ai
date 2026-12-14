# Advertising slot preview

The six guide pages use GuideAdSlot in GuideShell. It passes only the guide template and an internal placement ID to AdvertisingSlot. Each guide uses guide-body-1, and the longer country, pathways and document guides also use guide-body-2. Both positions sit between complete sections.

All inventory entries default to disabled. AdvertisingSlot also requires a matching template and explicit preview state, and returns null outside test and development even with enabled set. No URL or profile data enters the component.

## Homepage inventory

The homepage passes only the existing placement ID and `home` template. Each slot is a sibling of complete editorial groups.

| Placement | Position | Reservation below 768px / from 768px |
| --- | --- | --- |
| `home-display-1` | After the lead and Essential guides, before Tools and resources | 200 / 144 px |
| `home-feed-1` | After Latest Immigration Updates, before Continue reading. Omitted when there are no updates. | 280 / 250 px |
| `home-display-2` | After Continue reading and Explore by topic, before the closing calculator note and footer | 280 / 250 px |

For a future review, start with the upper display alone. Compare the pair with the in-feed sponsorship if editorial depth supports it. The lower display is an alternative. Showing all three puts two large units around a short reading group on desktop. Use that combination only to stress-test spacing.

## Guides index

On `/guides`, `guides-feed-1` follows the complete CRS points and language tests group (after four guide links). `guides-display-1` follows Application documents, clear of footer navigation. Both are disabled. With six guides, consider at most one active placement in a future review.

Compare `guides-feed-1-<state>.html` and `guides-display-1-<state>.html` individually. Use `guides-all-<state>.html` only to test both together.

## Calculator

The disabled display candidate `calculator-end-1` follows the complete calculator, outside the input and results grid and after the What-If estimate note. The server page passes only the placement ID and template. Keep it disabled pending a separate privacy review of this sensitive route.

Compare `calculator-end-1-<state>.html` for all five states below. The local fixture uses the default example. Expect no slot when disabled and a 280 px reservation below 768 px or 250 px from 768 px in the other states. Only a filled response shows “Advertisement”. Check that printing removes the entire reservation.

## Review locally

1. Run `pnpm build` for current static pages, styles and fonts.
2. Run `AD_SLOT_DEMO=1 pnpm test advertising`. Vitest prints two temporary paths. The original format examples are in “Preview directory”. The calculator, homepage, guides index and six guides are in “Page preview directory”.
3. Open a file such as `home-display-1-filled.html` or `country-context-filled.html` locally. If local files are restricted, run `python3 -m http.server 8123 --bind 127.0.0.1 --directory <page-preview-directory>` with the printed path. Visit `http://127.0.0.1:8123/`. Never publish these files.
4. Compare filled, delayed, empty, blocked and disabled files at the same section break. Reload to repeat the 1.2 second delay. The page fixture renders the real page component inside its static shell with the built CSS and local fonts. It removes application scripts, so use the normal site to test hydrated navigation.

For each state, open `home-display-1-<state>.html`, `home-feed-1-<state>.html` or `home-display-2-<state>.html` for a single placement. Compare `home-pair-<state>.html` (upper display and feed) with `home-all-<state>.html` (all three). The fictional sponsored destination uses the reserved .example domain.

Only the test fixture schedules a response. Empty and blocked simulate distinct outcomes with the same fallback. The inert, unlabelled reservation stays in place for the rest of the view without retries. Disabled omits the entire slot, including margins. Print hides all slots.

## Future integration

Choose positions explicitly by template. Check available width and distance from controls before replacing any existing placeholder. The desktop rail uses the lg breakpoint. A future loader must also check viewport eligibility before requesting anything. Reserve space on the server and defer only the creative for lower-page units. Keep the reservation through failure and remeasure with actual creative dimensions. Provider selection, consent, URL exposure and production enablement require separate review.

## Immigration updates

The registry contains 14 disabled IDs. The two-story hub keeps its list intact.
`updates-feed-1` is inventory only until there are distinct substantial groups.
`updates-end-1` follows the complete list and resources grid before the disclaimer.

Both reviewed stories use `update-body-1` after all of “What changed”.
Only the researcher explainer has a worked example substantial enough for
`update-end-1`, after both comparisons and before “What to do next”.
The Home Care status update stops at one. New slugs get none pending review.
Recheck these breaks when editing a story. All use the large reservation
(280 px below 768 px, 250 px otherwise). Keep every position disabled.

Compare `updates-<state>.html`, `express-entry-researcher-changes-2026-<state>.html`
and `home-care-worker-immigration-pilots-<state>.html` using the local steps above.
These fixtures remove fictional sponsor links, including delayed responses.

## M05.1-G inventory audit

Every row is **off** in production (no node, margin or reservation), hidden in
print, and covered by the five-state local inventory fixture. Page fixtures
also cover every wired position. Heights are CSS minima in pixels below /
from 768 px. All span available width except the rail (hidden below 1024 px).
The ID prefix identifies the template. Article paths below refer to the two
reviewed slugs under /updates. Recheck depth before enabling any position.

| ID | Route | Format | Minimum | Integration, editorial limit and review risk |
|---|---|---|---|---|
|home-display-1|/|display|200/144|Wired after Essential guides. Check upper-page density first.|
|home-feed-1|/|in-feed|280/250|Wired only with updates. Keep the list intact.|
|home-display-2|/|display|280/250|Wired after topics. Alternative to the feed to avoid crowding.|
|guides-feed-1|/guides|in-feed|280/250|Wired after four links. Review against end display.|
|guides-display-1|/guides|display|200/144|Wired after documents. Avoid stacking both.|
|guide-body-1|/guides/*|in-article|280/250|Wired in all six between sections. Preserve tables.|
|guide-body-2|/guides/*|in-article|280/250|Wired only in country, pathways and document guides. Keep short guides excluded.|
|guide-end-1|/guides/*|text sponsor|280/250|Inventory only. No approved end break.|
|guide-rail-1|/guides/*|display|hidden/250 at lg|Inventory only. Gate future requests by width.|
|calculator-end-1|/calculator|display|280/250|Wired after all tools. Sensitive route excluded from providers.|
|updates-feed-1|/updates|in-feed|280/250|Inventory only. Two stories are insufficient.|
|updates-end-1|/updates|display|280/250|Wired after resources. Keep clear of disclaimer.|
|update-body-1|both articles|in-article|280/250|Wired after What changed. Only candidate for Home Care.|
|update-end-1|researcher only|text sponsor|280/250|Wired after worked comparisons. No automatic rollout.|

Legacy ui/AdSlot has no page consumers. Keep its exported API and the size
type used by inventory. Production rejects even explicit overrides. Only
Vitest writes fixture files outside the app. The format fixture now iterates
all IDs, including the three unwired positions. Reserved .example links
are intentional link semantics tests. Never publish the fixtures.
