---
name: engineering
description: Plan-first, test-driven engineering with small scoped edits and deterministic calculator logic.
---
# Skill: engineering

## Purpose
Disciplined engineering workflow: review the spec before coding, drive implementation with tests, and keep changes small and scoped. Calculator logic stays pure, deterministic, and unit-tested in `src/lib/calculator/`.

## When to load this skill
- Starting a new feature, page, or component
- Modifying calculation, eligibility, or next-steps logic
- Adding or changing unit tests
- Refactoring existing modules
- Any task where "make small, scoped edits" applies

## Core rules

1. **Plan first.** Before editing, produce a short plan: goal, files to touch, expected behavior, edge cases, and how you'll verify. Review the spec (or AGENTS.md) against the plan before implementing.
2. **Deterministic calculations.** Calculator logic is the source of truth for points; it must never award CRS points based on country of origin or residence.
3. **Test-driven.** Write or update unit tests for the affected logic; keep tests deterministic.
4. **Small, scoped edits.** One component, calculation module, or guide page per task. Do not bundle unrelated changes.
5. **Verify after.** Run `pnpm tsc --noEmit`, `pnpm lint`, `pnpm test`, and `pnpm build` after non-trivial changes; summarize exact files modified.

## Constraints (from AGENTS.md)
- Do NOT modify `src/lib/calculator/types.ts`, `crs-engine.ts`, `eligibility.ts`, `next-steps.ts`, or `__tests__/` without explicit approval.
- Never read, log, or paste `.env*` / `opencode.json` secrets or credentials.
- Client-side privacy: zero server storage of personal immigration inputs without explicit consent.
