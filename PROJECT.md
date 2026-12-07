# PROJECT.md — Canada PR Points & Pathways Platform

## Product goals
A production-grade Canadian immigration intelligence and editorial platform for prospective immigrants, international students, and skilled workers. Users estimate Canada PR points/eligibility, understand next steps, and explore 2027–2029 immigration pathways plus recent policy/LMIA/Express Entry updates.

## Monetisation
Google AdSense only. Target $0 development cost. Prioritise fast page loads, low CLS (< 0.1), helpful original guidance, and strict AdSense policy compliance (no scraped thin pages, no deceptive buttons/ads near inputs, clear non-legal disclaimers).

## Architecture direction
- Next.js (App Router) + TypeScript + Tailwind CSS + pnpm.
- Calculator logic pure, deterministic, unit-tested in `src/lib/calculator/`; UI components thin.
- Client-side calculation + shareable state/summaries; zero server storage of personal immigration inputs without explicit consent.
- Hosted on Cloudflare; brand pending.
- Calculator logic protected unless explicitly authorised by a future milestone (Milestone 3 treated as historical).

## Milestones
- M00 — Engineering Foundation: skills consolidation, AGENTS.md/PROJECT.md/STATUS.md rewrite, verification.
- M01.3-P — Application Shell Polish & Codex Migration. Covers mobile navigation Escape focus and the development workflow. Calculator logic remains protected.

## Permanent development workflow
ChatGPT defines the architecture and milestone specifications and independently reviews changes. Codex Cloud is the primary implementation agent, with OpenCode as the fallback. The agents use the shared skills and safeguards in [AGENTS.md](AGENTS.md).

GitHub is the permanent source of truth. Codex Cloud delivers authorised milestone changes via feature-branch commits and pull requests. Passing GitHub Actions CI and independent approval are required before merging.
