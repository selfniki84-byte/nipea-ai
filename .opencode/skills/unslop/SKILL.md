# Skill: unslop

**Source:** `heydamir/unslop` (removing generic AI UI patterns and sharpening visual hierarchy)  
**Scope:** `.opencode/skills/unslop/SKILL.md` — local curated copy  
**Load strategy:** Load selectively when building or reviewing UI components, Tailwind layouts, and AdSense placements. Not auto-loaded every turn.

## Purpose
Remove generic AI-generated UI patterns and sharpen visual hierarchy so the app looks purposeful, not templated.

## When to load this skill
- Creating or editing React/Tailwind UI components
- Reviewing visual design and layout spacing
- Placing AdSense slots (must stay clear of form controls, buttons, links)
- Auditing for "generic AI" UI clichés

## Core rules

1. **No generic AI UI patterns.** Avoid overused AI clichés: excessive gradients, glossy/glass buttons, "delve"/"tapestry"/"unlock"-style copy, rounded-everything, and generic hero sections.
2. **Sharpen visual hierarchy.** Use clear heading scale, intentional whitespace, deliberate accent color (one), and strong contrast. Every element should earn its place.
3. **Purposeful spacing.** Use `mt-8 mb-8` / `gap-6` spacing between content sections; keep AdSense slots away from form controls, buttons, and links.
4. **AdSense-safe layout.** Reserve slot heights (`min-h-[90px]` / `min-h-[250px]`), label slots `"Advertisement"`, and never place ads deceptively near inputs/buttons.
5. **Mobile-first.** Check responsive behavior at small breakpoints; avoid horizontal scroll and cramped tap targets.

## Upstream sync / verify
- Confirm the latest `heydamir/unslop` pattern list and UI do/don't guidance from the upstream repo.
- Cross-check AdSense placement rules against AGENTS.md "Product & Monetization Goal".
