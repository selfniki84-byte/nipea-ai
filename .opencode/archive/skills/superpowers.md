# Skill: superpowers

**Source:** `obra/superpowers` (plan-first, spec-reviewed, test-driven engineering workflow)  
**Scope:** `.opencode/skills/superpowers/SKILL.md` — local curated copy  
**Load strategy:** Load selectively for feature work, refactors, and any task touching `src/lib/calculator/` or new pages/components. Not auto-loaded every turn.

## Purpose
A disciplined, plan-first engineering workflow: review the spec before writing code, drive implementation with tests, and keep changes small and scoped.

## When to load this skill
- Starting a new feature, page, or component
- Modifying calculation logic or eligibility/next-steps logic
- Adding or changing unit tests
- Refactoring existing modules
- Any task where "make small, scoped edits" applies

## Core rules

1. **Plan first.** Before editing code, produce a short plan: goal, files to touch, expected behavior, edge cases, and how you'll verify. Review the spec (or AGENTS.md) against the plan before implementing.
2. **Spec-reviewed.** Confirm requirements against the domain rules (Canada PR focus, Country of Origin/Residence used for context/pathways/CGPA-ECA/language/police guidance — never fake CRS points) and the visible disclaimer/badge rules in AGENTS.md.
3. **Test-driven.** Write or update unit tests for the affected logic before or alongside implementation; keep tests deterministic and in `src/lib/calculator/__tests__/`.
4. **Small, scoped edits.** One component, calculation module, or guide page per task. Do not bundle unrelated changes.
5. **Verify after.** Run `pnpm tsc --noEmit`, `pnpm lint`, `pnpm test`, and `pnpm build` after non-trivial changes; summarize exact files modified.

## Constraints (from AGENTS.md)
- Do NOT modify `src/lib/calculator/types.ts`, `crs-engine.ts`, `eligibility.ts`, `next-steps.ts`, or `__tests__/` without explicit approval.
- Never read, log, or paste `.env*` / `opencode.json` secrets.
- Client-side privacy: zero server storage of personal immigration inputs.

## Upstream sync / verify
- Confirm the latest `obra/superpowers` rules and any workflow refinements from the upstream repo before relying on this copy.
- Verify this SKILL.md stays consistent with AGENTS.md "Coding & Safety Rules".
