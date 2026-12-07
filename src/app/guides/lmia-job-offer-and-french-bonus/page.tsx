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
} from '@/components/guides/GuideShell';

const SITE_URL = getSiteUrl();

// ---------------------------------------------------------------------------
// Page metadata (SEO)
// ---------------------------------------------------------------------------

export const metadata: Metadata = {
  title:
    'LMIA / Job Offer and French-Language Bonus — CRS Points for Canada PR',
  description:
    'Compare qualifying high-wage job offers and Canadian experience under Labour Market Integration, and check French-language bonuses.',
  alternates: {
    canonical: `${SITE_URL}/guides/lmia-job-offer-and-french-bonus`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/guides/lmia-job-offer-and-french-bonus`,
    title:
      'LMIA / Job Offer and French-Language Bonus — CRS Points for Canada PR',
    description:
      'Compare qualifying high-wage job offers and Canadian experience under Labour Market Integration, and check French-language bonuses.',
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
          subtitle="Compare Canadian experience and a qualifying offer, then calculate the separate French-language bonus."
        />
        <section className="mb-8 space-y-me-standard">
          <h2 className="text-me-section-title">How job offers affect CRS</h2>
          <p>Since 3 November 2026, labour market integration uses the higher of your qualifying Canadian experience score and your qualifying high-wage job offer score. An LMIA is no longer required for an Express Entry job offer.</p>
          <p>Find your occupation on IRCC’s current high-wage list. A qualifying offer in the 1.3×, 1.5× or 2× occupation tier earns 50, 70 or 100 points respectively. Personal salary and TEER alone cannot establish the tier.</p>
          <p>On the experience side, add work-length points and the highest qualifying occupation tier for which you have at least 12 months of eligible experience. The corresponding experience premiums are 20, 40 and 70.</p>
          <a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html">Read the official IRCC grid</a>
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
                    NCLC 7+ (any English ability below CLB 5, or no English result)
                  </th>
                  <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                    25
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                    NCLC 7+ with strong English (CLB 5+ all four abilities)
                  </th>
                  <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                    50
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

        <section className="mb-8">
          <h2 className="text-me-section-title">Worked example</h2>
          <p>Without an accompanying spouse, two years of qualifying Canadian experience earn 53 work-length points. With at least 12 eligible months in the 1.5× tier, the experience score is 93. A qualifying 2× offer earns 100. The labour market integration factor is therefore 100. French at NCLC 7 in all four abilities with English at CLB 5 in each can add 50 in the separate additional-points block.</p>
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
