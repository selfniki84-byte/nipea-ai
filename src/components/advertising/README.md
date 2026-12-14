# Advertising slot preview

The six guide pages use GuideAdSlot in GuideShell. It passes only the guide template and an internal placement ID to AdvertisingSlot. Each guide uses guide-body-1, and the longer country, pathways and document guides also use guide-body-2. Both positions sit between complete sections. Calculator placeholders remain independent.

All inventory entries default to disabled. AdvertisingSlot also requires a matching template and explicit preview state, and returns null outside test and development even with enabled set. No URL or profile data enters the component.

## Review locally

1. Run `pnpm build` for current static pages, styles and fonts.
2. Run `AD_SLOT_DEMO=1 pnpm test advertising`. Vitest prints two temporary paths. The original format examples are in “Preview directory”. The six guides are in “Guide preview directory”.
3. Open a guide file such as `country-context-filled.html` locally. If local files are restricted, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory <guide-preview-directory>` with the printed path. Visit `http://127.0.0.1:8000/`. Never publish these files.
4. Compare filled, delayed, empty, blocked and disabled files at the same section break. Reload to repeat the 1.2 second delay. The guide fixture renders the real page component inside its static shell with the built CSS and local fonts. It removes application scripts, so use the normal site to test hydrated navigation.

Only the test fixture schedules a response. Empty and blocked simulate distinct outcomes with the same fallback. The inert, unlabelled reservation stays in place for the rest of the view without retries. Disabled omits the entire slot, including margins. Print hides all slots.

## Future integration

Choose positions explicitly by template. Check available width and distance from controls before replacing any existing placeholder. The desktop rail uses the lg breakpoint. A future loader must also check viewport eligibility before requesting anything. Reserve space on the server and defer only the creative for lower-page units. Keep the reservation through failure and remeasure with actual creative dimensions. Provider selection, consent, URL exposure and production enablement require separate review.
