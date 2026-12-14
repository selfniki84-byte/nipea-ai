# Advertising slot preview

No page imports this module. The existing guide AdSlot and calculator placeholders remain independent. The new inventory contains internal IDs only. All entries default to disabled. AdvertisingSlot also requires a matching template and explicit preview state, and returns null outside test and development even with enabled set. No URL or profile data enters the component.

## Review locally

1. Run `pnpm build` to generate the site's Tailwind CSS.
2. Run `AD_SLOT_DEMO=1 pnpm test advertising`. Vitest prints a new temporary directory with five HTML files. Open them locally or serve only that directory on loopback. Do not publish it.
3. Each file contains display, feed, article and text sponsorship examples. Reload delayed.html to repeat the 1.2 second wait. Compare the copy below each slot before and after the response. The only link is a fictional sponsored destination on a reserved domain.

Only the test fixture schedules a response. Empty and blocked simulate distinct outcomes with the same fallback. The inert, unlabelled reservation stays in place for the rest of the view without retries. Disabled omits the entire slot, including margins. Print hides all slots.

## Future integration

Choose positions explicitly by template. Check available width and distance from controls before replacing any existing placeholder. The desktop rail uses the lg breakpoint. A future loader must also check viewport eligibility before requesting anything. Reserve space on the server and defer only the creative for lower-page units. Keep the reservation through failure and remeasure with actual creative dimensions. Provider selection, consent, URL exposure and production enablement require separate review.
