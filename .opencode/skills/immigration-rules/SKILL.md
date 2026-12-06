---
name: immigration-rules
description: Official-source Canada PR rules, 2027–2029 levels plan, CRS determinism, and verified rule-review dates.
---
# Skill: immigration-rules

## Purpose
Ground immigration guidance in official Canada.ca rules; keep calculations deterministic; flag dynamic cutoffs, occupation lists, and provincial rules as estimates requiring verification.

## When to load this skill
- Any page, guide, or calculator change touching CRS, Express Entry, PNP, LMIA, language tests, ECA, police certificates, or 2027–2029 levels-plan targets
- Before publishing any policy figure, draw trend, or rule change

## Core rules

1. **Official sources only.** Verify rules on Canada.ca; never fabricate CRS points. Country of origin/residence drives context, pathways, CGPA-ECA, language, and police guidance only — never points.
2. **Deterministic calculations.** The calculator logic in `src/lib/calculator/` is the source of truth for points; editorial text must not contradict it.
3. **Verified rule-review dates.** Display a visible "Rules last reviewed: <date>" badge where the date is confirmed against official sources, not invented.
4. **Disclaimer.** Show "Not legal or immigration advice — verify official rules on Canada.ca" on calculator and guide pages.
5. **Reflect current structures.** 2027–2029 Immigration Levels Plan (380,000 annual PR targets, regional/PNP/Francophone emphasis, temporary-to-PR transitions) and late-2026 Express Entry / Labour Market Integration / job-offer and LMIA changes.
