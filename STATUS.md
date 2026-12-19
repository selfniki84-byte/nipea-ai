# STATUS.md — Canada PR Points & Pathways Platform

## FST external source audit — 10 December 2026

The external review verified the following Federal Skilled Trades (FST) requirements against the [PR #15 merge `abd3e48fac97b57894a0827f08b23654257a8412`](https://github.com/selfniki84-byte/nipea-ai/pull/15). This audit covers the FST estimate. The calculator’s global “Rules last reviewed” date is 7 December 2026.

| Requirement verified by the external review | What the calculator assesses |
| --- | --- |
| **Skilled trades experience.** At least two years of qualifying work (3,120 hours of full-time work or the part-time equivalent) in the five years before applying, in the same eligible trade. The work must meet the applicable NOC job requirements and duties and count only after the applicant qualified to practise where they worked. [IRCC FST eligibility](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/federal-skilled-trades.html) · [Justice Laws, IRPR section 87.2](https://laws-lois.justice.gc.ca/eng/regulations/SOR-2002-227/section-87.2.html) | Screens for at least two reported years by adding Canadian and foreign work duration. The eligible trade, five-year window, countable hours, duties and qualification to practise require verification outside the calculator. |
| **Official-language proficiency.** CLB/NCLC 5 in speaking and listening and 4 in reading and writing in one official language, with approved test results less than two years old when creating the Express Entry profile and submitting the permanent residence application. [IRCC language tests and validity](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-test.html) | Checks all four reported benchmarks in either the first or second official language on its own. Test approval and result validity require verification outside the calculator. |
| **Certificate of qualification.** A certificate in the eligible trade issued by a competent Canadian provincial, territorial or federal authority is one way to meet the certificate-or-offer requirement. [IRCC FST eligibility](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/federal-skilled-trades.html) | Uses the applicant’s certificate declaration. A declaration plus the work and language screens can produce a “Conditional match.” The issuing authority and trade coverage require verification outside the calculator. |
| **Valid job offer.** A qualifying offer of continuous, paid, full-time work for at least one year in the eligible trade, from up to two employers, is the alternative to a certificate. [IRCC valid job offers](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/job-offer.html) · [Justice Laws, IRPR section 87.2](https://laws-lois.justice.gc.ca/eng/regulations/SOR-2002-227/section-87.2.html) | Leaves the offer route unassessed. If the work and language screens clear and no certificate is declared, the result is “Offer route unassessed.” |

### Future offer-route work

- Effective 3 November 2026, IRCC no longer requires a Labour Market Impact Assessment (LMIA) for a job offer to qualify under the Federal Skilled Trades Program. [IRCC valid job offers](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/job-offer.html)
- Reconcile IRCC’s job-offer guidance with [IRPR section 87.2](https://laws-lois.justice.gc.ca/eng/regulations/SOR-2002-227/section-87.2.html) before implementing offer-route assessment.

### FST offer-route follow-up — 11 December 2026

The 11 December external review verified Part 2 and its FST exemption list alongside IRCC’s FST job-offer guidance. Cloud could not open the two IRCC pages. The policy applies to a submitted FST application following an invitation issued on or after 3 November 2026 and remains effective until revoked. Officers may grant the listed exemptions when the Part 2 conditions are met. [IRCC temporary public policy](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/public-policies/exempt-lmia-express-entry.html)

The exemptions concern specific requirements in IRPR 87.2(3)(d).

- **(ii)(A), (B) and (D)** cover the positive LMIA basis for the permit, including the requirement that the underlying assessment remain in force, current work for an employer named on the permit, and the requirement for the offering employers to be named on the permit, respectively.
- **(iii)(A), (C) and (D)** cover current work for an employer named on the permit, the requirement for the offering employers to be named on the permit, and at least one year of full-time work experience (or the part-time equivalent) over a continuous period with the offering employers, respectively.
- **(iv)(C)** covers officer approval of the offer based on a valid LMIA. **(v)(C)** is exemptible only insofar as it incorporates (iv)(C).

IRCC still specifies a maximum of two offering employers. All other unexempted requirements continue to apply. [IRCC temporary public policy](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/public-policies/exempt-lmia-express-entry.html) · [IRCC job-offer guidance, Federal Skilled Trades Program](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/job-offer.html)

The calculator retains **“Offer route unassessed.”** Its current inputs do not establish the offer terms, the eligible trade, or which offer pathway applies in this case. An officer must assess whether the offer is genuine.

## M02.5 — Final UI acceptance (complete)

- **iPhone Safari, 9 December 2026:** The reported mobile WebKit check passed for horizontal scrolling of wide tables in the immigration guides. The screen recording shows a Vercel deployment URL. The Git SHA of the recorded deployment is unverified.
- **Calculator print checklist:** [PR #7](https://github.com/selfniki84-byte/nipea-ai/pull/7) merged at `7176c82`. The corrected nine-page US Letter PDF for the PGWP Graduate preset was reviewed in Chromium. Language labels and values stay together on pages 3–4. Page 6 contains the 357 CRS score, intact factor rows, and the full Program eligibility estimate card. [Corrected PDF](https://github.com/selfniki84-byte/nipea-ai/raw/3baba3d712c2c2158cf077ba5c34d0bb65b6599b/PGWP-Graduate-checklist-US-Letter.pdf)

## CRS accuracy review before M02.3

- The calculator scoring corrections merged in [PR #4](https://github.com/selfniki84-byte/nipea-ai/pull/4) at `d16e5ae`. The 7 December 2026 source review covered the scoring corrections.

## Program eligibility audit (complete)

- **Federal Skilled Worker (FSW)** merged at `4b165d9`. Corrected first-language points by ability, the all-four CLB/NCLC 5 cutoff for second-language points, and work experience bands. Explicitly confirmed arranged employment contributes 10 selection points and 5 adaptability points, subject to the 10-point adaptability cap. Results show reported minimums, points toward 67, and outstanding requirements. The PR records review of the IRCC program page and IRPR section 83 on 10 December 2026. Users still need to verify qualifying work continuity and supporting evidence. Broader adaptability inputs remain follow-up work. [PR #9](https://github.com/selfniki84-byte/nipea-ai/pull/9)
- **Canadian Experience Class (CEC)** merged at `c62f258`. The eligibility card, priority-one pathway guidance, and copied checklist share one assessment of reported Canadian work and first-language results. The estimate prompts users to verify the TEER of completed work at CLB/NCLC 5 or 6 and preserves omitted language results as missing across recalculation and shared links. Qualifying work and test results still require official verification. [PR #10](https://github.com/selfniki84-byte/nipea-ai/pull/10)
- **Federal Skilled Trades (FST)** merged at `494d250`. The shared assessment screens reported Canadian and foreign work against two years and checks CLB/NCLC 5/5/4/4 in one official language. A declared certificate supports a conditional match. A qualifying trade offer remains an unassessed alternative. The calculator links to IRCC for verification. Cloud returned HTTP 403 for the official references supplied in the PR, leaving that source verification open. [PR #11](https://github.com/selfniki84-byte/nipea-ai/pull/11)

## Guide discovery (complete)

- **Homepage entry and guide index** merged at `fb57474`. The homepage's **View all guides** link opens the `/guides` index of all six articles. [PR #12](https://github.com/selfniki84-byte/nipea-ai/pull/12)
- **Article return navigation** merged at `d027ebc`. Each article has an **All guides** link back to the index. The Chromium checks reported in PR #13 passed all 12 keyboard journeys at 320 px and 1440 px, going from each of the six articles through the index to a different article. The checks reported visible keyboard focus and no horizontal page overflow. [PR #13](https://github.com/selfniki84-byte/nipea-ai/pull/13)

The project owner confirmed deployment. The production Vercel Git SHA remains independently unverified.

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

## M05.1-G and M05.2-A — merged in PR #38

- [Inventory and isolated preview coverage](src/components/advertising/README.md#m051-g-inventory-audit) covers 14 disabled positions, 11 wired. No provider, consent or tracking activation.
- [Calculator data flow and release checks](PRIVACY.md) record the site-wide no-referrer change, link exposure and provider exclusions. URL format and scoring are unchanged.
- Production-build baseline from PR #37 used both sitemaps (18 pages, no contact route). A throttled desktop Terms run shifted 0.133 with web fonts and zero when fonts were blocked. Investigate publisher font metrics separately. These are lab observations. Playwright WebKit downloads returned HTTP 403 Domain forbidden.

## M05.2-B/C · 14 December 2026 · pending independent review

- Exact PR #38 base acbc4c2. [Consent contract](CONSENT-AND-ANALYTICS.md)
  stays isolated. [Owner gates and search audit](PUBLISHER-READINESS.md)
  remain open. No live providers, publisher records or verification tokens.
- Chromium production builds restored synthetic presets 357/320/322/963.
  PGWP Letter matched all eight pages in text and 90 dpi rendering.
  All 18 pages checked at 320/375/390/768/1024/1440 without page overflow.
  Playwright WebKit build 2405 downloads returned 403 Domain forbidden.
- M05.3 follow-up only. At 1440×900 with cache disabled, 150 ms latency
  and 200 KB/s down, summed unexpected shifts were 0.1332 on Terms,
  0.0035 on home and 0.0010 on guides. Blocking fonts reduced all to zero.
  No ad nodes. Investigate Geist fallback metrics and line wrapping with
  repeated cold loads before changing typography.

## Batch 6 review candidate

M06.1-E uses the owner-supplied 17 December 2026 independent scoring review. The previous CLB draft hold is resolved for those examples. Public date pending. M06.2-A/B/C adds a read-only monitor and a simulated new round. See DRAWS.md for activation, manual sources and limitations. Scheduled retrieval verified, hourly reliability pending. No automated publishing.

### M06.2-B.1 · 17 December 2026

The independent review supplied six IRCC records. The corrected parser and fixture CLI flag only rounds 459–461 for editorial review. PR #45 extended public history through 461 after independent review. See DRAWS.md for successful scheduled retrieval and manual reconciliation. See the [verification record](docs/M06.2-SOURCE-VERIFICATION.md). Automatic publication remains disabled.

The CLB 9 arithmetic remains approved at 387 → 469 (A), 367 → 398 (B) and 367 → 370 (alternative speaking). No scoring changes.

### M06.2-B.2 · Historical IRCC identities

The independent reviewer replayed 462 reconstructed official rows and verified the narrow fix for `91a` and `91b`. The local synthetic history plus official fixture yielded 462 inputs, six monitored records, three additions, zero corrections and zero missing records. Codex direct retrieval remained blocked by HTTP 403 at the proxy. Actual scheduled GitHub execution remains unverified. Public history ends at 458 and rounds 459–461 await editorial approval. See the [verification record](docs/M06.2-SOURCE-VERIFICATION.md).
