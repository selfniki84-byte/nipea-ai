# Skill: a11y-web-perf

**Source:** local curated skill (concise accessibility + performance checklist)  
**Scope:** `.opencode/skills/a11y-web-perf/SKILL.md`  
**Load strategy:** Load selectively when building/reviewing UI, forms, AdSense slots, or responsive layouts. Not auto-loaded every turn.

## Purpose
Concise checklist for keyboard navigation, focus/ARIA (`aria-current`), Core Web Vitals/CLS (< 0.1), mobile responsiveness, and AdSense-safe layout.

## When to load this skill
- Creating or editing UI components and pages
- Placing AdSense advertisement slots
- Reviewing focus management, ARIA attributes, or keyboard navigation
- Auditing CLS, mobile responsiveness, or layout stability

## Core rules — Accessibility

1. **Keyboard navigation.** All interactive elements reachable and operable via keyboard; visible focus indicators (`focus-visible`) on all focusable controls.
2. **ARIA.** Use `aria-current` on the active page/link in navigation; correct `aria-label`/`aria-labelledby` on icon buttons and custom controls; valid ARIA roles/states.
3. **Focus order.** Logical DOM/tab order; no focus traps; skip-to-content link where helpful.
4. **Labels & instructions.** Every form input has a visible `<label>`; error messages are associated via `aria-describedby`.

## Core rules — Performance / CLS (< 0.1)

5. **Reserve AdSense slot heights.** Use `min-h-[90px]` (small slots) or `min-h-[250px]` (leaderboard/large slots) so ads don't shift layout.
6. **Label AdSense.** Mark advertisement slots with `"Advertisement"` text; keep ads `mt-8 mb-8` / `gap-6` away from form controls, buttons, and links.
7. **No layout shift.** Avoid inserting content above existing content; size images/media; don't inject dynamic content that pushes the page.
8. **Mobile responsive.** Test at small breakpoints; no horizontal scroll; minimum ~44px tap targets; readable text without zooming.
9. **Fast loads.** Optimize images, avoid render-blocking resources, keep bundle size small.

## Core rules — AdSense / layout safety

10. **Ads away from controls.** `mt-8 mb-8` / `gap-6` spacing between AdSense slots and any form controls, buttons, or links — never deceptive placement.
11. **Disclaimer visible.** Calculator and guide pages show the "Not legal or immigration advice — verify official rules on Canada.ca" notice and "Rules last reviewed: 2026-12-03" badge.

## Upstream sync / verify
- This is a local skill with no upstream repo; validate against AGENTS.md and real Core Web Vitals tooling (PageSpeed Insights / Lighthouse) before launch.
