# Reference: Claude-BugHunter

**Source:** `elementalsouls/Claude-BugHunter`  
**Location:** `.opencode/reference/claude-bughunter/`  
**Load strategy:** NOT auto-loaded. Load only on demand when you need deep bug diagnosis / root-cause analysis, to keep free-tier context and rate limits lean.

## Purpose
Reference skill for diagnosing point calculation bugs, eligibility edge cases, hydration/TypeScript errors, and layout shifts with minimal, test-backed fixes.

## When to load this skill
- A calculation or eligibility result is wrong/off by a few points
- A TypeScript or hydration error appears in `src/lib/calculator/`
- A CLS/layout-shift issue surfaces in production
- You need a root-cause analysis before making a fix

## Core rules

1. **Reproduce first.** Write a failing test (in `src/lib/calculator/__tests__/`) that captures the bug before fixing.
2. **Minimal fix.** Change the smallest amount of code needed; don't refactor unrelated code in the same commit.
3. **Test-backed.** Every fix must be accompanied by a test that would have caught the regression.
4. **Verify.** Run `pnpm tsc --noEmit`, `pnpm lint`, `pnpm test`, and `pnpm build` after the fix.
5. **No secrets.** Never read/log `.env*`, `opencode.json`, API keys, or credentials during diagnosis.

## Constraints (from AGENTS.md)
- Do NOT modify `src/lib/calculator/types.ts`, `crs-engine.ts`, `eligibility.ts`, `next-steps.ts`, or `__tests__/` without explicit approval.
- Country of Origin/Residence is used for context/pathways/CGPA-ECA/language/police guidance only — never fake CRS points.

## Upstream sync / verify
- Confirm the latest `elementalsouls/Claude-BugHunter` diagnosis patterns from the upstream repo before relying on this reference copy.
