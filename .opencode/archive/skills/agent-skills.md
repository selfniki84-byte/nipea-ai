# Skill: agent-skills

**Source:** `addyosmani/agent-skills` (lean engineering workflows & session hygiene)  
**Scope:** `.opencode/skills/agent-skills/SKILL.md` — local curated copy  
**Load strategy:** Load selectively for agent-tool usage, multi-step automation, and session orchestration. Not auto-loaded every turn.

## Purpose
Lean agent engineering workflows: effective tool use, session orchestration, and reproducible, maintainable agent behavior.

## When to load this skill
- Planning multi-step agent tasks or automation
- Using OpenCode subagents (explore, general) or tools
- Orchestrating a sequence of commands across files
- Improving agent reliability and repeatability

## Core rules

1. **Intentional tool use.** Choose the smallest tool that does the job; avoid chaining unnecessary shell commands.
2. **Parallelize independent work.** Run independent reads/writes together; sequence only dependent steps.
3. **Session orchestration.** Break multi-file tasks into discrete, reviewable steps with verification between them.
4. **Reproducibility.** Document commands run and their outputs so the session can be re-run or audited.
5. **Lean context.** Don't load every skill every turn; load `agent-skills` only when orchestrating.

## Upstream sync / verify
- Confirm the latest `addyosmani/agent-skills` patterns from the upstream repo.
- Keep consistent with AGENTS.md "Coding & Safety Rules" (small scoped edits, verify after).
