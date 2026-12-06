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
- M00 — Engineering Foundation (this task): skills consolidation, AGENTS.md/PROJECT.md/STATUS.md rewrite, verification.
- M01+ — future milestones define scope; calculator logic protected.

## Permanent development workflow
ChatGPT specifies → OpenCode implements locally → OpenCode tests → ChatGPT reviews → user commits approved changes → user pushes when authorised → ChatGPT verifies remote changes.
OpenCode never stages, commits, pushes, deploys, resets, stashes, or discards changes.
