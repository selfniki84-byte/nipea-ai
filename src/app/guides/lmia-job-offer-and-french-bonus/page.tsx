/**
 * @fileoverview SEO guide: LMIA / job offer and French-language bonus in CRS.
 *
 * Original, thorough, scannable educational guide covering late-2026 job-offer /
 * LMIA validation nuances, NOC TEER point structure (TEER 0 = 200 pts, other
 * eligible TEER = 50 pts, or 0 pts when unvalidated/missing), Francophone /
 * French language bonus mechanics (up to 50 additional points), CLB/NCLC
 * thresholds, practical interaction examples, 2027–2029 Immigration Levels Plan
 * context, and Canada.ca verification reminders — with CTAs to /calculator and
 * cross-links to other guides.
 *
 * Static / server-rendered: no `use client`, no data fetching, no server data
 * storage. Safe for AdSense (CLS-safe reserved ad slots spaced away from
 * links/buttons).
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

import type { Metadata } from 'next';

import { getSiteUrl } from '@/lib/site-url';
import {
  AdSlot,
  CalculatorCta,
  CanadaCaReminder,
  GuideHeader,
  GuideFooterNotice,
  guideLinkClass,
  GuideMain,
  GuideTableScroll,
} from '@/components/guides/GuideShell';

const SITE_URL = getSiteUrl();

// ---------------------------------------------------------------------------
// Page metadata (SEO)
// ---------------------------------------------------------------------------

export const metadata: Metadata = {
  title:
    'LMIA / Job Offer and French-Language Bonus — CRS Points for Canada PR',
  description:
    'Learn how a valid LMIA-backed job offer and French-language proficiency add CRS points under Express Entry. Covers NOC TEER point structure (TEER 0 = 200 pts, other eligible TEER = 50 pts), French bonus up to 50 points, CLB/NCLC thresholds, and 2027–2029 Immigration Levels Plan context. Verify official rules on Canada.ca. Not legal advice.',
  alternates: {
    canonical: `${SITE_URL}/guides/lmia-job-offer-and-french-bonus`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/guides/lmia-job-offer-and-french-bonus`,
    title:
      'LMIA / Job Offer and French-Language Bonus — CRS Points for Canada PR',
    description:
      'Learn how a valid LMIA-backed job offer and French-language proficiency add CRS points under Express Entry. Covers NOC TEER point structure (TEER 0 = 200 pts, other eligible TEER = 50 pts), French bonus up to 50 points, CLB/NCLC thresholds, and 2027–2029 Immigration Levels Plan context. Verify official rules on Canada.ca. Not legal advice.',
  },
};

// ---------------------------------------------------------------------------
// Page (static, server-rendered)
// ---------------------------------------------------------------------------

export default function LmiaJobOfferFrenchBonusPage() {
  return (
    <div className="flex flex-1 flex-col bg-me-bg">
      <GuideMain>
        <GuideHeader
          title="LMIA / Job Offer and French-Language Bonus: CRS Points Explained"
          subtitle="How a valid LMIA-backed job offer and French proficiency add CRS points under Express Entry, plus NOC TEER values, CLB/NCLC thresholds, and Francophone pathway context."
        />
        {/* Intro */}
        <section className="mb-8">
          <p className="text-me-body text-me-fg-secondary mb-4">
            In Express Entry, points come from four blocks — Core / Human
            Capital, Spouse / Common-law, Skill Transferability, and Additional
            Points. A valid LMIA-backed job offer and strong French-language
            skills both sit in the Additional Points block and can meaningfully
            lift a borderline profile toward an Invitation to Apply (ITA).
          </p>
          <p className="text-me-body text-me-fg-secondary">
            This guide explains how job-offer / LMIA validation works under
            late-2026 rules, the NOC TEER point structure (TEER 0 ={' '}
            <span className="font-semibold text-me-fg">
              200 pts
            </span>
            , other eligible TEER ={' '}
            <span className="font-semibold text-me-fg">
              50 pts
            </span>
            , or <span className="font-semibold text-me-fg">
              0 pts</span>
            when unvalidated or missing), and how the French-language bonus
            (up to 50 additional points) interacts with CLB/NCLC thresholds and
            Francophone draws. All figures are simplified estimates —{' '}
            <span className="font-semibold text-me-fg">
              verify current rules on Canada.ca
            </span>
            before relying on them.
          </p>
        </section>

        {/* Late-2026 job-offer / LMIA validation nuances */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Late-2026 job-offer / LMIA validation nuances
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Not every job offer earns CRS points. Under Express Entry rules, an
            offer generally must be supported by a positive Labour Market Impact
            Assessment (LMIA) — or fall under a recognized LMIA-exempt category
            — and meet IRCC criteria for duration, skill level, and genuineness.
            Recent late-2026 Express Entry / labour-market integration guidance
            reinforces that IRCC scrutinizes whether an offer is real, ongoing,
            and in a skilled NOC TEER before awarding points.
          </p>
          <div className="bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-fg mb-3">
              What an offer typically needs to count
            </h3>
            <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
              <li>
                A genuine, continuous, paid, full-time (or equivalent)
                offer of at least one year.
              </li>
              <li>
                Supported by a positive LMIA, unless a recognized LMIA-exempt
                category applies.
              </li>
              <li>
                In a skilled occupation under NOC TEER 0, 1, 2, or 3 (for the
                simplified additional-points grid used here).
              </li>
              <li>
                Documentation ready: offer letter, LMIA number (where
                applicable), and NOC TEER classification.
              </li>
            </ul>
            <p className="mt-3 text-me-body text-me-fg-secondary">
              Offers that are seasonal, casual, self-employed, or from an
              employer not in good standing generally do not qualify.{' '}
              <CanadaCaReminder topic="valid job offer and LMIA requirements" />
            </p>
          </div>
        </section>

        {/* NOC TEER point structure */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            NOC TEER point structure (Additional Points)
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            When a job offer qualifies, its CRS value depends on the NOC TEER
            of the occupation. In the simplified grid used by this site&apos;s
            calculator:
          </p>
          <table className="w-full text-me-secondary border-collapse border border-me-border mb-4">
            <thead>
              <tr>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                  NOC TEER
                </th>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                  Typical occupations
                </th>
                <th scope="col" className="border-b border-me-border bg-me-surface text-right text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                  Simplified CRS points*
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-me-border">
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">TEER 0</th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Management occupations.
                </td>
                <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                  200
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">
                  TEER 1 / 2 / 3 (other eligible TEER)
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  University/college degree, apprenticeship, or on-the-job
                  training skilled occupations.
                </td>
                <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                  50
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">
                  Unvalidated / missing / ineligible offer
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  No positive LMIA / exempt category, missing documents, or
                  TEER 4/5 offer.
                </td>
                <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                  0
                </td>
              </tr>
            </tbody>
          </table>
          <p className="text-me-body text-me-fg-secondary">
            *Simplified grid used by this site&apos;s calculator — actual IRCC
            values depend on a valid offer meeting program criteria, and a
            provincial nomination (600 pts) dominates additional points.{' '}
            <CanadaCaReminder topic="job-offer / LMIA points and NOC TEER classification" />
          </p>
        </section>

        {/* French-language bonus mechanics */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Francophone / French-language bonus mechanics
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Strong French is rewarded in two ways: a standalone CRS bonus and
            access to Francophone-targeted draws and pathways. In the simplified
            grid used here, French-language proficiency across all four
            abilities (speaking, listening, reading, writing) can add up to{' '}
            <span className="font-semibold text-me-fg">
              50 additional points
            </span>
            .
          </p>
          <div className="bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card mb-4">
            <h3 className="text-me-card-title text-me-fg mb-3">
              Simplified French bonus thresholds
            </h3>
            <table className="w-full text-me-secondary border-collapse border border-me-border mb-3">
              <thead>
                <tr>
                  <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                    French ability (all four)
                  </th>
                  <th scope="col" className="border-b border-me-border bg-me-surface text-right text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                    Simplified points*
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-me-border">
                <tr>
                  <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                    NCLC 7+ (English CLB 5 or lower, or no English result)
                  </th>
                  <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                    up to 50
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                    NCLC 7+ with strong English (CLB 7+ all four abilities)
                  </th>
                  <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                    up to 50 (bilingual bonus context)
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                    Below NCLC 7 / no French result
                  </th>
                  <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                    0
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="text-me-body text-me-fg-secondary">
              *Simplified grid used by this site&apos;s calculator — actual IRCC
              French bonus values depend on official-language test results
              (TEF/TCF) and program rules. English uses CLB; French uses NCLC
              (the French equivalent).{' '}
              <CanadaCaReminder topic="French-language bonus and official-language test requirements" />
            </p>
          </div>
          <div className="rounded-me-lg border border-me-warning-border bg-me-warning-bg p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-warning-fg mb-2">
              Francophone draws and pathway context
            </h3>
            <p className="text-me-body text-me-warning-fg mb-3">
              Category-based Express Entry draws can target French-language
              proficiency, and several provinces run Francophone PNP streams for
              French-speaking skilled workers. Combining French NCLC 7+ with an
              English result can open both the CRS bonus and Francophone-targeted
              invitations — but draw frequency, cutoffs, and eligible streams
              change regularly.
            </p>
            <p className="text-me-body text-me-warning-fg">
              {' '}
              <CanadaCaReminder topic="category-based French-language draws and Francophone PNP streams" />
            </p>
          </div>
        </section>

        {/* Practical comparison & examples */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Practical comparison: job offer + French proficiency together
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Job-offer/LMIA points and French-language bonus points stack
            additively in the Additional Points block (unless a provincial
            nomination applies, which dominates at 600). These simplified
            examples show how the combination moves a candidate&apos;s total.
          </p>
          <div className="mb-4">
            <GuideTableScroll label="Job offer and French bonus examples">
              <table className="w-full min-w-[32rem] text-me-secondary border-collapse border border-me-border">
                <thead>
                  <tr>
                    <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                      Scenario
                    </th>
                    <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                      Valid job offer / LMIA
                    </th>
                    <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                      French proficiency
                    </th>
                    <th scope="col" className="border-b border-me-border bg-me-surface text-right text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                      Estimated additional points*
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-me-border">
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">A. No offer, no French</th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">None (0)</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">Below NCLC 7 (0)</td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      0
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">
                      B. TEER 3 offer + LMIA only
                    </th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">50</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">Below NCLC 7 (0)</td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      50
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">
                      C. French NCLC 7+ only
                    </th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">None (0)</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">NCLC 7+ (up to 50)</td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      up to 50
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">
                      D. TEER 0 offer + LMIA + French NCLC 7+
                    </th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">200</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">NCLC 7+ (up to 50)</td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      up to 250
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">
                      E. TEER 0 offer + French + PNP nomination
                    </th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">200</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">NCLC 7+ (up to 50)</td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      600 (nomination dominates)
                    </td>
                  </tr>
                </tbody>
              </table>
            </GuideTableScroll>
          </div>
          <p className="text-me-body text-me-fg-secondary">
            *Simplified grid used by this site&apos;s calculator — totals are
            capped at 1,200 CRS and a provincial nomination (600 pts) overrides
            other additional points. Run your own numbers in{' '}
            <a
              href="/calculator"
              className={guideLinkClass}
            >
              /calculator
            </a>
            .{' '}
            <CanadaCaReminder topic="additional-points stacking rules and CRS cap" />
          </p>
        </section>

        {/* Cross-links */}
        <section className="mb-8 rounded-me-lg border border-me-info-border bg-me-info-bg p-me-standard sm:p-me-card">
          <h2 className="text-me-section-title text-me-fg mb-2">
            Related guides
          </h2>
          <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
            <li>
              Country of origin &amp; residence context (ECA, language tests,
              police certificates, inland vs. outland):
              <a
                href="/guides/country-context"
                className={guideLinkClass}
              >
                Country Context guide
              </a>
              .
            </li>
            <li>
              Full Core / Spouse / Transferability / Additional point blocks:
              <a
                href="/guides/crs-score-breakdown"
                className={guideLinkClass}
              >
                CRS score breakdown guide
              </a>
              .
            </li>
            <li>
              Choosing between Express Entry, CEC/FSW/FST, and PNP:
              <a
                href="/guides/express-entry-vs-pnp-levels-plan"
                className={guideLinkClass}
              >
                Express Entry vs PNP &amp; 2027–2029 Levels Plan guide
              </a>
              .
            </li>
            <li>
              Documents to gather before and after an ITA (GCKey, ECA, language
              tests, work proof, spouse / PNP / LMIA items):
              <a
                href="/guides/pr-document-checklist-gckey-eca"
                className={guideLinkClass}
              >
                PR Document Checklist guide
              </a>
              .
            </li>
            <li>
              How English CLB and French NCLC test levels compare:
              <a
                href="/guides/clb-nclc-language-conversion-chart"
                className={guideLinkClass}
              >
                CLB / NCLC language conversion chart
              </a>
              .
            </li>
          </ul>
          <p className="mt-3 text-me-body text-me-fg-secondary">
            Test any scenario in{' '}
            <a
              href="/calculator"
              className={guideLinkClass}
            >
              /calculator
            </a>
            .
          </p>
        </section>

        {/* 2027-2029 levels plan */}
        <section className="mb-8 rounded-me-lg border border-me-warning-border bg-me-warning-bg p-me-standard sm:p-me-card">
          <h2 className="text-me-section-title text-me-warning-fg mb-3">
            2027–2029 Immigration Levels Plan context
          </h2>
          <p className="text-me-body text-me-warning-fg mb-3">
            Canada&apos;s 2027–2029 Immigration Levels Plan targets roughly{' '}
            <span className="font-semibold text-me-warning-fg">
              380,000 new permanent residents per year
            </span>
            , with emphasis on regional immigration, Provincial Nominee Programs
            (PNP), Francophone immigration, and temporary-to-PR transitions.
          </p>
          <p className="text-me-body text-me-warning-fg">
            What this may mean for candidates: more invitations could flow
            through PNP and Francophone/category-based draws, and French-language
            proficiency may carry added weight. Targets are planning figures,
            not guarantees — draw cutoffs, occupation lists, and provincial
            rules change regularly.{' '}
            <CanadaCaReminder topic="the 2027–2029 levels plan and current draw patterns" />
          </p>
        </section>

        {/* Canada.ca reminders */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-3">
            Verify before you rely on these figures
          </h2>
          <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
            <li>
              Valid job offer / LMIA requirements and exempt categories —
              <CanadaCaReminder topic="job offer and LMIA rules" />
            </li>
            <li>
              NOC TEER classification for your occupation — points depend on
              the correct TEER.
            </li>
            <li>
              French-language bonus values and accepted tests (TEF/TCF) —
              <CanadaCaReminder topic="official-language requirements" />
            </li>
            <li>
              Express Entry draw cutoffs change every draw and are not encoded
              here — check the latest draw results on Canada.ca.
            </li>
            <li>
              Francophone draws and PNP stream criteria vary by province and
              over time — verify before applying.
            </li>
          </ul>
        </section>

        {/* Ad slot 1 — reserved, spaced away from links/buttons */}
        <div className="mb-8 mt-8">
          <AdSlot label="Advertisement" />
        </div>

        {/* CTA */}
        <section className="mb-8">
          <div className="rounded-me-lg border border-me-info-border bg-me-info-bg p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-fg mb-1">
              Try the calculator
            </h3>
            <p className="text-me-body text-me-fg-secondary mb-3">
              Enter your job offer details, NOC TEER, and English/French language
              levels to see your estimated Additional Points breakdown and get
              prioritized next steps.
            </p>
            <CalculatorCta nested />
          </div>
        </section>

        {/* Ad slot 2 — reserved, spaced away from links/buttons */}
        <div className="mb-8 mt-8">
          <AdSlot label="Advertisement" />
        </div>

        {/* Footer disclaimer + badge */}
        <GuideFooterNotice />
      </GuideMain>
    </div>
  );
}
