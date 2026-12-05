# AGENTS.md — Canada PR Points & Pathways Calculator

## Product & Monetization Goal
- High-traffic web app helping prospective immigrants, international students, and skilled workers estimate Canada PR points/eligibility, understand next steps, and explore 2027–2029 immigration pathways and recent policy/LMIA/Express Entry updates.
- Monetized via Google AdSense: prioritize fast page loads, clean layout stability (low CLS), helpful original guidance, and strict AdSense policy compliance (no scraped thin pages, no deceptive buttons/ads near inputs, and clear informational/non-legal disclaimers).

## Tech Stack & Recommended Defaults
- Next.js (App Router) + TypeScript + Tailwind CSS + `pnpm` (or `npm` if initialized with npm).
- Keep calculator logic pure, deterministic, and unit-tested in `src/lib/calculator/` so UI components stay thin.
- Never store sensitive personal immigration data on servers without explicit consent; prefer client-side calculation + shareable state/summaries.

## Curated Skills (load selectively, not auto-loaded every turn)
Skills live in `.opencode/skills/<name>/SKILL.md`. Load only the skill(s) relevant to the current task to keep free-tier context and rate limits lean.
- `superpowers` — plan-first, spec-reviewed, test-driven engineering. Load for features, refactors, tests, or anything touching `src/lib/calculator/` or new pages/components.
- `ecc` / `agent-skills` — lean engineering workflows & session hygiene. Load at session start/end, when context is long, or when orchestrating multi-step tool work.
- `unslop` — remove generic AI UI patterns, sharpen visual hierarchy. Load when creating/reviewing UI, Tailwind layouts, or AdSense placements.
- `security-audit` — input/URL/link/header security auditing. Load when touching forms, inputs, links, redirects, or headers.
- `pillar-content-architecture` — hub-and-spoke content & directional internal linking. Load when creating guide/hub pages or adding internal links.
- `launch-kit` — launch positioning, metadata/discovery, rollout assets. Load when preparing release metadata or discovery content.
- `a11y-web-perf` — keyboard nav, focus/ARIA (`aria-current`), Core Web Vitals/CLS (< 0.1), mobile responsiveness. Load when building/reviewing UI, forms, or AdSense slots.
- `Claude-BugHunter` (in `.opencode/reference/claude-bughunter/`) — bug diagnosis reference. Load on demand only (kept out of auto-load to save context/rate limits).

## Domain & Policy Accuracy Rules (Canada PR / 2027–2029 / Late 2026 Updates)
- Include a clear "Not legal or immigration advice — verify official rules on Canada.ca" notice and a visible "Rules last reviewed: 2026-12-03" badge on calculator and guide pages.
- Reflect current rule structures accurately—such as the 2027–2029 Immigration Levels Plan (including 380,000 annual PR targets, regional/PNP/Francophone emphasis, and temporary-to-PR transition measures) and late-2026 Express Entry / Labour Market Integration / job-offer & LMIA changes—while flagging any dynamic draw cutoffs, occupation lists, or provincial rules as estimates requiring official verification.
- Country of Origin/Residence is used for context/pathways/CGPA-ECA/language/police guidance only — never to fabricate CRS points.

## Client-side Privacy & AdSense/CLS Safety
- Client-side privacy: zero server storage of personal immigration inputs without explicit consent; prefer client-side calculation + shareable state/summaries.
- AdSense/CLS safety: reserve advertisement slot heights with `min-h-[90px]` (small) or `min-h-[250px]` (large); label slots `"Advertisement"`; keep ads `mt-8 mb-8` / `gap-6` away from form controls, buttons, and links (no deceptive placement); target CLS < 0.1; mobile-responsive layouts.

## Standard Commands (Update if your package.json differs)
- Dev server: `pnpm dev`
- Typecheck: `pnpm tsc --noEmit`
- Lint: `pnpm lint`
- Build: `pnpm build`
- Tests: `pnpm test`

## Coding & Safety Rules
1. Make small, scoped edits—one component, calculation module, or guide page per task.
2. Never read, log, or paste `.env` secrets, API keys, or private credentials.
3. Do NOT modify `src/lib/calculator/types.ts`, `crs-engine.ts`, `eligibility.ts`, `next-steps.ts`, or `__tests__/` without explicit approval.
4. Run typecheck/lint/build (and tests when adding scoring rules) after non-trivial changes and summarize exact files modified.