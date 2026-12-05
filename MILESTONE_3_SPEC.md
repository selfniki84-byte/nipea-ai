# Milestone 3 Spec — Country Context UI + "Click, Click, Click" Flow

**Parent milestone:** Milestone 2 (Architecture & Spec for Country Context + "Click, Click, Click" Flow)
**Spec status:** Acceptance criteria for Milestone 3 (feature UI code) — write this BEFORE feature UI code.
**Rule-set last reviewed:** 2026-12-03
**Not legal or immigration advice — verify rules on Canada.ca.**

---

## 1. Goal

Milestone 3 builds the interactive UI on top of the Milestone 2 country-context data model (`src/data/country-context.ts`) and hub-and-spoke link map:

1. **Country picker** in the calculator — user selects Country of Origin and Country of Residence; context (ECA/credential pitfalls, language tests, police certificates, inland/outland) displays client-side.
2. **"What-If" score boosters** — interactive toggles that show how a change (e.g., add provincial nomination, improve language, TEER 0 job offer) moves the estimated CRS total, without mutating the saved inputs.
3. **Click, Click, Click flow** — from any page (calculator, any guide, country-context hub), the user reaches a useful next step in ≤ 3 clicks, with no dead ends.

**Hard guardrail:** Country of origin / residence NEVER awards CRS points. They drive context/pathway guidance only. The Canada CRS engine (`src/lib/calculator/*`) must not be modified.

---

## 2. Target file paths (to be created or modified in Milestone 3)

### New files
| File | Purpose |
|------|---------|
| `src/components/calculator/CountryPicker.tsx` | Client component: origin + residence select dropdowns + context display panel |
| `src/components/calculator/WhatIfBooster.tsx` | Client component: interactive score-booster toggles showing delta to CRS total |
| `src/app/calculator/CountryContextBanner.tsx` | Optional lightweight country-context callout rendered on the calculator page |
| `src/lib/calculator/__tests__/country-context.test.ts` | Unit tests for `getCountryContext`/`getOriginContext`/`getResidenceContext` guardrails |
| `src/components/calculator/__tests__/CountryPicker.test.tsx` | (Optional) Rendering tests if DOM/jsdom is added later |

### Modified files
| File | Change |
|------|--------|
| `src/app/calculator/CalculatorBody.tsx` | Mount `CountryPicker` + `WhatIfBooster`; pass country context into ScoreCard context note |
| `src/components/calculator/ScoreCard.tsx` | Add a non-CRS "Country context" note (origin/residence guidance only — never points) |
| `src/lib/calculator/types.ts` | **NOT modified** (guardrail) |
| `src/lib/calculator/crs-engine.ts` | **NOT modified** (guardrail) |
| `src/lib/calculator/eligibility.ts` | **NOT modified** (guardrail) |
| `src/lib/calculator/next-steps.ts` | **NOT modified** (guardrail) |
| `src/lib/calculator/__tests__/*` | **NOT modified** (guardrail) |

---

## 3. Edge cases to handle

| Edge case | Expected behavior |
|-----------|-------------------|
| Country code not in `COUNTRY_CONTEXT` | Falls back to `OTHER` block; shows "Other Country" guidance |
| User changes origin/residence after calculating | Context panel re-renders; CRS score unchanged (country never affects points) |
| User selects origin = residence | Both panels show; no error; guidance may repeat (acceptable) |
| "Other Country" selected | Shows generic ECA/language/police/inland-outland fallback guidance |
| What-If booster toggled then calculator re-submitted | Booster is a read-only "view delta" overlay; does not persist or alter submitted inputs |
| Missing/invalid country code passed to `getCountryContext` | Returns `OTHER` block (never throws, never returns undefined) |
| `countryContextCrsPoints()` called | Throws (explicit guardrail — must never award points) |
| SSR hydration of country picker (URL-synced) | Country is NOT stored in URL query params (client-side only, privacy-safe) |
| Screen reader / keyboard | Country selects have visible labels; context panel is a landmarked region |

---

## 4. Acceptance criteria (Milestone 3)

### A. Country picker (context, never points)
1. [ ] Calculator renders a Country of Origin dropdown and a Country of Residence dropdown, prefilled to "Other Country" (or a sensible default).
2. [ ] Selecting a country displays that country's **origin context** (credential/ECA pitfalls, CGPA clarification) and **residence context** (language tests, police certificate, inland/outland).
3. [ ] The displayed context explicitly states country context never awards CRS points (matches `countryContextCrsPoints` guardrail).
4. [ ] Changing the country does **not** change the CRS total, breakdown, or eligibility flags.
5. [ ] Country selection is client-side only; never written to URL query params, never logged/stored server-side.
6. [ ] "Other Country" fallback renders generic guidance without crashing.

### B. What-If score boosters
1. [ ] Booster shows the current CRS total and a list of booster toggles (e.g., +PNP nomination, +TEER 0 job offer, +French bonus, +language CLB).
2. [ ] Toggling a booster shows a delta (e.g., "+600") and a projected new total, clearly labeled as an estimate.
3. [ ] Booster toggles do not mutate the underlying `CrsInputs` or the submitted/URL-synced score.
4. [ ] Booster resets cleanly when the user recalculates with new real inputs.

### C. Click, Click, Click flow (no dead ends)
1. [ ] From `/calculator`: user reaches country-context guidance, a guide, and the next-steps list in ≤ 3 clicks (SiteNav now includes Country Context; ScoreCard shows next steps).
2. [ ] From any `/guides/*` page: user reaches `/calculator`, country-context, and at least one other guide in ≤ 3 clicks (related-guides grid + SiteNav).
3. [ ] From `/guides/country-context`: user reaches `/calculator` and all 4 existing guides in ≤ 3 clicks.
4. [ ] No orphan page: every page links to ≥ 2 other pages; every page is linked from ≥ 1 other page.

### D. Guardrails & compliance
1. [ ] `src/lib/calculator/types.ts`, `crs-engine.ts`, `eligibility.ts`, `next-steps.ts`, and `__tests__/` are **unmodified**.
2. [ ] `countryContextCrsPoints()` throws if invoked (country context never awards points).
3. [ ] Disclaimer "Not legal or immigration advice — verify rules on Canada.ca" and badge "Rules last reviewed: 2026-12-03" appear on calculator and country-context pages.
4. [ ] AdSense slots remain CLS-safe (`min-h-[90px]`/`min-h-[250px]`, `"Advertisement"` label, `mt-8 mb-8` / `gap-6` away from form controls/buttons/links).
5. [ ] `pnpm tsc --noEmit`, `pnpm lint`, `pnpm test`, `pnpm build` all pass.

### E. Tests
1. [ ] New unit test `src/lib/calculator/__tests__/country-context.test.ts` verifies:
   - `getCountryContext('IN')` returns India block; `getCountryContext('XX')` falls back to `OTHER`.
   - `getOriginContext` / `getResidenceContext` return expected shapes.
   - Origin context never contains CRS points values attributed to the country.
2. [ ] All existing calculator tests still pass (no regressions).

---

## 5. Out of scope for Milestone 3
- Modifying the CRS engine or adding country-based CRS points (explicitly prohibited).
- Storing country or any personal input server-side or in URL query params.
- Persisting What-If booster state across sessions.
