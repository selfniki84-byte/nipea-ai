# Skill: ecc

**Source:** `affaan-m/ECC` (lean engineering workflows & session hygiene)  
**Scope:** `.opencode/skills/ecc/SKILL.md` — local curated copy  
**Load strategy:** Load selectively at session start/end and when context is getting long. Not auto-loaded every turn (keeps free-tier context lean).

## Purpose
Lean engineering workflows and session hygiene: keep context tight, summarize progress, avoid repetition, and close out sessions cleanly.

## When to load this skill
- At the start of a session to set context boundaries
- When context/history is growing long and you need to compress state
- Before handing off or pausing work (summarize where you left off)
- When you need to avoid re-reading the same files repeatedly

## Core rules

1. **Session hygiene.** Keep the active context minimal; summarize completed work and pending items instead of re-reading everything.
2. **Lean workflows.** Prefer small, focused commands over long multi-step scripts. Reuse prior summaries rather than re-exploring.
3. **Context budget.** For free-tier models, avoid auto-loading large skills; load `ecc` on demand to trim context.
4. **Handoff notes.** End each session with: files modified, command results, next steps, and any blockers.

## Upstream sync / verify
- Confirm the latest `affaan-m/ECC` session-hygiene practices from the upstream repo.
- Align with AGENTS.md "Standard Commands" and "Coding & Safety Rules".
