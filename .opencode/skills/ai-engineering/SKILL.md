---
name: ai-engineering
description: Grounded AI with rate limits, hard usage budgets, selective skill loading, and lean context.
---
# Skill: ai-engineering

## Purpose
Keep AI usage grounded, rate-limited, and budgeted; load skills selectively to preserve free-tier context and rate limits.

## When to load this skill
- AI-assisted coding or multi-step orchestration
- Session hygiene and context compression
- Any context-heavy task where selective skill loading matters

## Core rules

1. **Grounded AI.** AI output supports — never replaces — official Canada.ca verification and deterministic calculator logic.
2. **Rate limits & budgets.** Enforce hard usage budgets on AI calls; avoid unbounded generation.
3. **Selective skill loading.** Load only the skill(s) relevant to the current task; never auto-load every skill every turn.
4. **Lean context.** Keep active context minimal; summarize completed work and pending items instead of re-reading files.
5. **Session hygiene.** End each session with: files modified, command results, next steps, and blockers.
6. **No secrets.** Never read, log, or paste `.env*`, `opencode.json`, API keys, or credentials.
