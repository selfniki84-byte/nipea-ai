
import { RelatedGuides } from '@/components/guides/GuideDiscovery';
import { pageMetadata } from '@/lib/page-metadata';
import {
  AdSlot,
  CalculatorCta,
  CanadaCaReminder,
  GuideHeader,
  GuideFooterNotice,
  guideLinkClass,
  GuideMain,
} from '@/components/guides/GuideShell';

// ---------------------------------------------------------------------------
// Page metadata (SEO)
// ---------------------------------------------------------------------------

export const metadata = pageMetadata(
  '/guides/lmia-job-offer-and-french-bonus',
  'LMIA, Job Offers and French Bonus Points for CRS',
  'Compare job offers and Canadian experience in the calculator, and check French-language bonuses.',
);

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
          <p>A job offer or a Labour Market Impact Assessment (LMIA) alone does not establish your CRS score. Check the current ranking criteria before counting points.</p>
          <p>In this calculator, “labour market integration” compares Canadian experience with a qualifying offer. Only the higher estimate enters the core score. The calculator models offer tiers of 1.3×, 1.5× and 2× as 50, 70 and 100 points. It models experience premiums of 20, 40 and 70 on top of work duration. Confirm the occupation and qualifying period with IRCC before selecting a tier.</p>
          <h3 className="text-me-card-title">When an offer matters for eligibility</h3>
          <p>Under the <a className={guideLinkClass} href="https://laws-lois.justice.gc.ca/eng/regulations/SOR-2002-227/section-82.html">Federal Skilled Worker rules on arranged employment</a>, qualifying employment can earn 10 FSW selection points. These are separate from CRS ranking. The offer must come from one eligible employer for continuous full-time work in Canada in TEER 0–3 for at least one year after a permanent resident visa is issued. Other conditions apply.</p>
          <p>Federal Skilled Trades has certificate and job-offer routes. The <a className={guideLinkClass} href="https://laws-lois.justice.gc.ca/eng/regulations/SOR-2002-227/section-87.2.html">trades regulations</a> describe offers from up to two employers for continuous full-time work in the eligible trade for at least one year after visa issuance. Check which conditions and public policy exemptions apply to your invitation date. The calculator reports “Offer route unassessed” when its work and language checks pass without a declared certificate.</p>
          <h3 className="text-me-card-title">Working in Canada</h3>
          <p>An offer alone does not give you work authorization. Check whether you need a permit, whether it names the offering employer and whether a valid LMIA or an exemption applies. Confirm any separate provincial stream requirements.</p>
          <a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html">Read the official IRCC grid</a>
        </section>

        {/* French-language bonus mechanics */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Francophone / French-language bonus mechanics
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Check French-language draw criteria separately from ranking points. In the simplified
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
              Check the language threshold and other conditions for each round or provincial stream. A bonus alone cannot secure an invitation.
            </p>
            <p className="text-me-body text-me-warning-fg">
              {' '}
              <CanadaCaReminder topic="category-based French-language draws and Francophone PNP streams" />
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-me-section-title">Worked example</h2>
          <p>In the calculator, two qualifying Canadian years without an accompanying spouse give 53 points. The 1.5× experience premium brings that to 53 + 40 = 93. A qualifying 2× offer scores 100, so the model uses 100 instead of 93. French NCLC 7 and English CLB 5 in every ability give a separate 50 unless a nomination already fills the additional block.</p>
        </section>

        <RelatedGuides current="offers">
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
        </RelatedGuides>

        {/* Levels plan */}
        <section className="mb-8 rounded-me-lg border border-me-warning-border bg-me-warning-bg p-me-standard sm:p-me-card">
          <h2 className="text-me-section-title text-me-warning-fg mb-3">
            How to read the Immigration Levels Plan
          </h2>
          <p className="text-me-body text-me-warning-fg mb-3">
            Admission targets describe how many people Canada plans to welcome as permanent residents.
            They do not set the number of invitations or predict a draw cutoff.{' '}
            <CanadaCaReminder topic="the current levels plan and invitation rounds" />
          </p>
        </section>

        {/* Canada.ca reminders */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-3">
            Verify before you rely on these figures
          </h2>
          <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
            <li>
              Valid job offer / LMIA requirements and exempt categories —{' '}
              <CanadaCaReminder topic="job offer and LMIA rules" />
            </li>
            <li>
              Confirm the occupation code and any offer criteria with IRCC.
            </li>
            <li>
              French-language bonus values and accepted tests (TEF/TCF) —{' '}
              <CanadaCaReminder topic="official-language requirements" />
            </li>
            <li>
              Express Entry draw cutoffs can change and are not encoded
              here — check the latest draw results on Canada.ca.
            </li>
            <li>
              Check federal French-language rounds and provincial streams separately. Criteria can change
              over time.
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
              levels to see your estimated CRS breakdown and get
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
