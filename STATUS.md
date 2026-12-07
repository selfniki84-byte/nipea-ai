# STATUS.md — Canada PR Points & Pathways Platform

## M01.3-P — Application Shell Polish & Codex Migration

- The application shell baseline is `6b5dad5` on `master`.
- Escape closes the mobile disclosure before returning keyboard focus to its trigger. The focus regression test checks the panel's visibility and the trigger's expanded state at the moment focus returns.
- Delivery requires passing GitHub Actions CI and independent approval before merging.

## Workflow

ChatGPT owns architecture, milestone specifications, and independent review. Codex Cloud is the primary implementation agent, and OpenCode is the fallback. GitHub is the permanent source of truth. Deliver changes through feature branches and pull requests as described in [AGENTS.md](AGENTS.md).

## Active skills

The nine shared skills remain in `.opencode/skills/` and are loaded selectively. See [AGENTS.md](AGENTS.md) for the inventory.

## M00 — Engineering Foundation

M00 consolidated the active skills, archived legacy material, and established the project guidance. Its starting baseline was `efda2c8` on `master`.
