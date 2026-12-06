---
name: qa
description: Test-backed QA: reproduce bugs first, minimal fixes, regression tests, and no calculator regressions.
---
# Skill: qa

## Purpose
Diagnose calculation, eligibility, hydration, TypeScript, and layout bugs with minimal test-backed fixes; verify no regressions across existing calculator scenarios.

## When to load this skill
- A calculation or eligibility result is wrong
- A TypeScript or hydration error appears in `src/lib/calculator/`
- A CLS or layout-shift issue surfaces
- Any bug fix requiring root-cause analysis

## Core rules

1. **Reproduce first.** Write a failing test that captures the bug before fixing it.
2. **Minimal fix.** Change the smallest amount of code needed; do not refactor unrelated code in the same change.
3. **Test-backed.** Every fix must be accompanied by a test that would have caught the regression.
4. **Verify.** Run `pnpm tsc --noEmit`, `pnpm lint`, `pnpm test`, and `pnpm build` after the fix; confirm no regressions.
5. **Protect calculator logic.** Do NOT modify `types.ts`, `crs-engine.ts`, `eligibility.ts`, `next-steps.ts`, or `__tests__/` without explicit approval.
6. **No secrets.** Never read or log `.env*`, `opencode.json`, API keys, or credentials during diagnosis.
