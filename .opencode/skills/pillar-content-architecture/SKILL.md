# Skill: pillar-content-architecture

**Source:** `rampstackco/claude-skills` (hub-and-spoke content structure & directional internal linking)  
**Scope:** `.opencode/skills/pillar-content-architecture/SKILL.md` — local curated copy  
**Load strategy:** Load selectively when creating guide pages, hub pages, or adding internal links. Not auto-loaded every turn.

## Purpose
Hub-and-spoke content structure with directional internal linking: pillar (hub) pages link to focused spoke pages, and spokes link back to relevant hubs — supporting SEO and discoverability without scraped thin pages.

## When to load this skill
- Creating or editing guide pages
- Adding a new hub/pillar page
- Adding internal links between pages
- Structuring content for AdSense discovery and SEO

## Core rules

1. **Hub-and-spoke.** Each topic area has one pillar hub page; spoke pages cover subtopics and link back to the hub.
2. **Directional internal linking.** Hubs link out to spokes; spokes link back to hubs and to related spokes. Avoid orphan pages and circular dead-ends.
3. **No scraped thin pages.** All content must be original, helpful guidance — no thin or scraped content (AdSense compliance).
4. **Disclaimer on every content page.** Include the "Not legal or immigration advice — verify official rules on Canada.ca" notice and the "Rules last reviewed: 2026-12-03" badge on calculator and guide pages.
5. **Canada PR focus.** Keep content aligned with the 2027–2029 Immigration Levels Plan, regional/PNP/Francophone emphasis, and late-2026 Express Entry changes; flag dynamic cutoffs/lists as estimates.

## Upstream sync / verify
- Confirm the latest `rampstackco/claude-skills` hub-and-spoke linking conventions from the upstream repo.
- Cross-check domain accuracy rules against AGENTS.md "Domain & Policy Accuracy Rules".
