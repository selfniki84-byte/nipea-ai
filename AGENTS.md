# AGENTS.md — Canada PR Points & Pathways Calculator

## Product & Monetization Goal
- High-traffic web app helping prospective immigrants, international students, and skilled workers estimate Canada PR points/eligibility, understand next steps, and explore 2027–2029 immigration pathways and recent policy/LMIA/Express Entry updates.
- Monetized via Google AdSense: prioritize fast page loads, clean layout stability (low CLS), helpful original guidance, and strict AdSense policy compliance (no scraped thin pages, no deceptive buttons/ads near inputs, and clear informational/non-legal disclaimers).

## Tech Stack & Recommended Defaults
- Next.js (App Router) + TypeScript + Tailwind CSS + `pnpm` (or `npm` if initialized with npm).
- Keep calculator logic pure, deterministic, and unit-tested in `src/lib/calculator/` so UI components stay thin.
- Never store sensitive personal immigration data on servers without explicit consent; prefer client-side calculation + shareable state/summaries.

## Domain & Policy Accuracy Rules (Canada PR / 2027–2029 / Late 2026 Updates)
- Include a clear "Not legal or immigration advice — verify official rules on Canada.ca" notice and a visible "Rule set / Last reviewed" badge on calculator and guide pages.
- Reflect current rule structures accurately—such as the 2027–2029 Immigration Levels Plan (including 380,000 annual PR targets, regional/PNP/Francophone emphasis, and temporary-to-PR transition measures) and late-2026 Express Entry / Labour Market Integration / job-offer & LMIA changes—while flagging any dynamic draw cutoffs, occupation lists, or provincial rules as estimates requiring official verification.

## Standard Commands (Update if your package.json differs)
- Dev server: `pnpm dev`
- Typecheck: `pnpm tsc --noEmit`
- Lint: `pnpm lint`
- Build: `pnpm build`
- Tests: `pnpm test`

## Coding & Safety Rules
1. Make small, scoped edits—one component, calculation module, or guide page per task.
2. Never read, log, or paste `.env` secrets, API keys, or private credentials.
3. Run typecheck/lint/build (and tests when adding scoring rules) after non-trivial changes and summarize exact files modified.