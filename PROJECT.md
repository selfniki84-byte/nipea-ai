# PROJECT.md — Canada PR Points & Pathways Platform

## Product goals
A production-grade Canadian immigration intelligence and editorial platform for prospective immigrants, international students, and skilled workers. Users estimate Canada PR points/eligibility, understand next steps, and explore 2027–2029 immigration pathways plus recent policy/LMIA/Express Entry updates.

## Monetisation
Google AdSense only. Target $0 development cost. Prioritise fast page loads, low CLS (< 0.1), helpful original guidance, and strict AdSense policy compliance (no scraped thin pages, no deceptive buttons/ads near inputs, clear non-legal disclaimers).

## Architecture direction
- Next.js (App Router) + TypeScript + Tailwind CSS + pnpm.
- Calculator logic pure, deterministic, unit-tested in `src/lib/calculator/`; UI components thin.
- Client-side calculation + shareable state/summaries; zero server storage of personal immigration inputs without explicit consent.
- Hosted on Cloudflare under the MapleEntry brand.
- Calculator logic protected unless explicitly authorised by a future milestone (Milestone 3 treated as historical).

## Milestones
- M00 — Engineering Foundation: skills consolidation, AGENTS.md/PROJECT.md/STATUS.md rewrite, verification.
- M01.3-P — Application Shell Polish & Codex Migration. Covers mobile navigation Escape focus and the development workflow. Calculator logic remains protected.

### M02 — Page-level UI

M02 consolidates the remaining page-level UI work previously planned under M01.4–M01.7.

- M02.1 — Homepage (merged in [PR #2](https://github.com/selfniki84-byte/nipea-ai/pull/2) at `3b4213f`)
- M02.2 — Immigration guide reading experience (merged in PR #3 at `19d9069`)
- M02.3 — Calculator inputs
- M02.4 — Calculator results
- M02.5 — Final UI acceptance

### Guide discovery — first slice

Add a static `/guides` index for the six published immigration guides. A reader starting at the homepage should be able to choose “View all guides” and reach any of the six articles. Keep the four existing featured links on the homepage.

- Use the existing guide titles, destinations and MapleEntry page components. Give each article a short description that helps the reader choose it.
- Give the index a unique page title, description and canonical URL. Include it once in the sitemap.
- Verify the homepage entry point, all six destinations, keyboard focus and the page layout at 320 px and desktop width. Run typecheck, lint, tests and the production build.
- Limit implementation to guide discovery. The existing articles and calculator are outside this slice.

### Guide discovery — return to the index

Readers who open any of the six articles directly should be able to choose another guide. Add a visible “All guides” link to `/guides` near each article heading using the shared guide layout. The index itself should not link to itself from its heading.

Verify all six article links, keyboard activation and visible focus, and a complete article → index → different article journey at 320 px and desktop width. Keep this slice limited to article navigation and run the standard quality checks.

## Permanent development workflow
ChatGPT defines the architecture and milestone specifications and independently reviews changes. Codex Cloud is the primary implementation agent, with OpenCode as the fallback. The agents use the shared skills and safeguards in [AGENTS.md](AGENTS.md).

GitHub is the permanent source of truth. Codex Cloud delivers authorised milestone changes via feature-branch commits and pull requests. Passing GitHub Actions CI and independent approval are required before merging.
