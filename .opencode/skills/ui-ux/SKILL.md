---
name: ui-ux
description: Accessible, mobile-first UI with sharp visual hierarchy, CLS-safe AdSense placement, and no generic AI patterns.
---
# Skill: ui-ux

## Purpose
Build accessible, mobile-first React/Tailwind UI; avoid generic AI-generated clichés; keep layout stable and AdSense-safe.

## When to load this skill
- Creating or editing React/Tailwind UI components and pages
- Reviewing visual design, layout spacing, or AdSense placements
- Auditing focus management, ARIA attributes, keyboard navigation, or CLS

## Core rules

1. **Accessibility.** All interactive elements keyboard-reachable; visible `focus-visible` indicators; `aria-current` on the active link; visible `<label>` on every input; errors linked via `aria-describedby`; skip-to-content link where helpful.
2. **Visual hierarchy.** Clear heading scale, intentional whitespace, one deliberate accent color, strong contrast. No excessive gradients, glossy/glass buttons, "delve"/"tapestry"/"unlock" copy, or rounded-everything clichés.
3. **CLS < 0.1.** Reserve AdSense slot heights (`min-h-[90px]` small / `min-h-[250px]` large); label slots `"Advertisement"`; never insert content above existing content or inject dynamic content that pushes the page.
4. **Mobile responsive.** Test small breakpoints; no horizontal scroll; minimum ~44px tap targets; readable text without zooming.
5. **AdSense spacing.** Keep ads `mt-8 mb-8` / `gap-6` away from form controls, buttons, and links — never deceptive placement.
