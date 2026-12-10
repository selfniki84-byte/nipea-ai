# STATUS.md — Canada PR Points & Pathways Platform

## M02.5 — Final UI acceptance (complete)

- **iPhone Safari, 9 December 2026:** The reported mobile WebKit check passed for horizontal scrolling of wide tables in the immigration guides. The screen recording shows a Vercel deployment URL. The Git SHA of the recorded deployment is unverified.
- **Calculator print checklist:** [PR #7](https://github.com/selfniki84-byte/nipea-ai/pull/7) merged at `7176c82`. The corrected nine-page US Letter PDF for the PGWP Graduate preset was reviewed in Chromium. Language labels and values stay together on pages 3–4. Page 6 contains the 357 CRS score, intact factor rows, and the full Program eligibility estimate card. [Corrected PDF](https://github.com/selfniki84-byte/nipea-ai/raw/3baba3d712c2c2158cf077ba5c34d0bb65b6599b/PGWP-Graduate-checklist-US-Letter.pdf)

## CRS accuracy review before M02.3

- The calculator scoring corrections merged in [PR #4](https://github.com/selfniki84-byte/nipea-ai/pull/4) at `d16e5ae`. The 7 December 2026 source review covered the scoring corrections. A full audit of the separate program eligibility estimator remains outstanding.

## M02.2 — Immigration guide reading experience

- Merged in PR #3 at `19d9069`. The Mobile WebKit table-scrolling result is recorded under M02.5.
- All six guides use the MapleEntry reading layout, with keyboard- and touch-accessible scrolling for wide tables.
- Starting point on `master` was `3b4213ff7b653aa454d56859bb22e9bdf58ebd4a` with 120 tests.

## M02.1 — Homepage

- Merged in [PR #2](https://github.com/selfniki84-byte/nipea-ai/pull/2) at `3b4213f`.
- The root renders the MapleEntry homepage with calculator entry points, pathway guidance, and featured guide links.
- The remaining page-level UI stages previously planned under M01.4–M01.7 are consolidated into M02.

1. M02.1 — Homepage
2. M02.2 — Immigration guides
3. M02.3 — Calculator inputs
4. M02.4 — Calculator results
5. M02.5 — Final UI acceptance (complete)

## M01.3-P — Application Shell Polish & Codex Migration

- M01.3-P was independently approved and merged at `547bbc4ad169f7dc88b443ba34a0757344e2da33` on `master`. The verified baseline had 114 tests.
- Escape closes the mobile disclosure before returning keyboard focus to its trigger. The focus regression test checks the panel's visibility and the trigger's expanded state at the moment focus returns.
- Delivery requires passing GitHub Actions CI and independent approval before merging.

## Workflow

ChatGPT owns architecture, milestone specifications, and independent review. Codex Cloud is the primary implementation agent, and OpenCode is the fallback. GitHub is the permanent source of truth. Deliver changes through feature branches and pull requests as described in [AGENTS.md](AGENTS.md).

## Active skills

The nine shared skills remain in `.opencode/skills/` and are loaded selectively. See [AGENTS.md](AGENTS.md) for the inventory.

## M00 — Engineering Foundation

M00 consolidated the active skills, archived legacy material, and established the project guidance. Its starting baseline was `efda2c8` on `master`.
