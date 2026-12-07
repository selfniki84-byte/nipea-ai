# AGENTS.md — Canada PR Points & Pathways Platform

Senior technical lead. Minimise context, scoped edits, selective skill loading.

## Product & monetisation goal
High-traffic web app helping prospective immigrants, international students, and skilled workers estimate Canada PR points/eligibility, understand next steps, and explore 2027–2029 immigration pathways and recent policy/LMIA/Express Entry updates. Monetised via Google AdSense: fast page loads, low CLS (< 0.1), helpful original guidance, strict AdSense compliance (no scraped thin pages, no deceptive buttons/ads near inputs, clear non-legal disclaimers).

## Tech stack & defaults
Next.js (App Router) + TypeScript + Tailwind CSS + pnpm. Calculator logic pure, deterministic, unit-tested in `src/lib/calculator/` so UI components stay thin. Client-side calculation + shareable state/summaries; zero server storage of personal immigration inputs without explicit consent.

## Active skills (.opencode/skills/<name>/SKILL.md)
Load selectively, not auto-loaded every turn. Exactly nine: `engineering`, `immigration-rules`, `ui-ux`, `content-growth`, `monetisation`, `ai-engineering`, `security`, `qa`, `release`. Legacy skills archived to `.opencode/archive/`. Supercedes `superpowers`, `ecc`/`agent-skills`, `unslop`, `security-audit`, `pillar-content-architecture`, `launch-kit`, `research-positioning`, `planner-prd`, `bug-triage`, `feature-builder`, and `claude-bughunter` reference.

## Domain & policy accuracy rules
- Show "Not legal or immigration advice — verify official rules on Canada.ca" and a visible "Rules last reviewed: <verified-date>" badge on calculator and guide pages. Dates are verified against official sources, never invented.
- Reflect current rule structures (2027–2029 Immigration Levels Plan: 380,000 annual PR targets, regional/PNP/Francophone emphasis, temporary-to-PR transitions; late-2026 Express Entry / Labour Market Integration / job-offer & LMIA changes). Flag dynamic draw cutoffs, occupation lists, and provincial rules as estimates requiring official verification.
- Country of origin/residence drives context, pathways, CGPA-ECA, language, and police guidance only — never CRS points.

## Client-side privacy & AdSense/CLS safety
- No server storage of personal inputs without consent; prefer client-side calculation + shareable summaries.
- Reserve AdSense slot heights (`min-h-[90px]` small / `min-h-[250px]` large); label slots `"Advertisement"`; keep ads `mt-8 mb-8` / `gap-6` away from form controls, buttons, and links; target CLS < 0.1; mobile-responsive.

## Coding & safety rules
1. Make small, scoped edits — one component, module, or page per task.
2. Never read, log, or paste `.env*` / `opencode.json` secrets, API keys, or credentials.
3. Do NOT modify `src/lib/calculator/types.ts`, `crs-engine.ts`, `eligibility.ts`, `next-steps.ts`, or `__tests__/` without explicit approval. Calculator logic protected (Milestone 3 treated as historical).
4. Run typecheck/lint/build/tests after non-trivial changes; summarize exact files modified.

## Standard commands
- Dev: `pnpm dev` · Typecheck: `pnpm tsc --noEmit` · Lint: `pnpm lint` · Test: `pnpm test` · Build: `pnpm build`

## Permanent workflow
- ChatGPT owns architecture, milestone specifications, and independent review.
- Codex Cloud is the primary implementation agent. OpenCode is the fallback implementation agent and leaves its changes local and unstaged. Both load the same nine skills selectively from `.opencode/skills/`.
- OpenCode may implement and validate changes locally. Staging, commits, pushes, deployments, resets, stashes, and discards remain outside its fallback role.
- GitHub is the permanent source of truth. Deliver changes through feature branches and pull requests. Codex Cloud may create milestone-specific commits, push feature branches, and open pull requests when authorised.
- GitHub Actions is the mandatory automated quality gate. A pull request requires passing CI and independent approval before merging. Never push directly to `master`.
