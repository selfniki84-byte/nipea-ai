/**
 * @fileoverview SEO guide: Country of Origin & Country of Residence context for
 * Canada PR applicants.
 *
 * Original, helpful guidance explaining how country of origin and country of
 * residence affect credential assessment (ECA), language-test options,
 * police-certificate considerations, and inland vs. outland application context.
 *
 * KEY GUARDRAIL: Country of origin / residence is used ONLY for context,
 * pathway guidance, and document advice. It NEVER awards CRS points. IRCC awards
 * CRS education points for the ECA-verified credential level, not for any local
 * grading-scale or CGPA conversion.
 *
 * Static / server-rendered: no `use client`, no data fetching, no server data
 * storage. Safe for AdSense (CLS-safe reserved ad slots spaced away from
 * links/buttons).
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

import { RelatedGuides } from '@/components/guides/GuideDiscovery';
import { pageMetadata } from '@/lib/page-metadata';
import {
  AdSlot,
  CalculatorCta,
  CanadaCaLink,
  CanadaCaReminder,
  GuideHeader,
  GuideFooterNotice,
  guideLinkClass,
  GuideMain,
} from '@/components/guides/GuideShell';
import { TOP_COUNTRIES } from '@/data/country-context';

// Guide-only prompts. The calculator also consumes TOP_COUNTRIES.
const countryChecks: Record<string, { education: string; records: string; checklist: string[] }> = {
  IN: {
    education: 'If your transcript shows a CGPA, use the assessment report for Canadian equivalency. Identify the university that awarded the degree.',
    records: 'Check how to request the correct police certificate from your current location.',
    checklist: ['Confirm who sends the marksheets', 'Check the degree title and award date', 'Review police certificate instructions'],
  },
  PH: {
    education: 'Ask whether the assessor needs both the diploma and transcript. Keep professional registration separate from the degree.',
    records: 'Confirm the exact clearance named by IRCC before requesting a local police record.',
    checklist: ['Check the diploma and transcript names', 'Verify any licensing evidence', 'Confirm the clearance type'],
  },
  NG: {
    education: 'Ask whether a statement of results is acceptable while you wait for a final certificate.',
    records: 'Check the issuing authority and the process for former residents if you have moved abroad.',
    checklist: ['Check transcript delivery', 'Verify the police record process', 'Check program-specific settlement funds'],
  },
  GB: {
    education: 'An honours classification alone cannot establish Canadian equivalency. Identify the awarding body if you attended an affiliated college.',
    records: 'Check the certificate requested for immigration before ordering an employment background check.',
    checklist: ['Identify the awarding body', 'Confirm the assessment requirements', 'Verify the certificate type'],
  },
  AE: {
    education: 'For a branch campus, identify where you studied and which institution awarded the credential.',
    records: 'Check which authority handles your request and whether the procedure differs for former residents.',
    checklist: ['Check campus and issuer details', 'Confirm any attestation requirements', 'Review residence dates'],
  },
  US: {
    education: 'A US degree is a foreign credential for Federal Skilled Worker purposes. If you rely on it for that requirement, include a designated assessment.',
    records: 'Confirm the authority specified by IRCC before ordering a state or federal record.',
    checklist: ['Check the conferral date', 'Verify the ECA requirement', 'Check language eligibility even if you studied in English'],
  },
  CN: {
    education: 'If your school issued separate graduation and degree certificates, ask which records and translations to provide.',
    records: 'Check whether the issuing authority needs details of your previous addresses.',
    checklist: ['Compare certificate names', 'Confirm translation instructions', 'List previous residence dates'],
  },
  BR: {
    education: 'Use the exact diploma title. Check whether the assessor needs the final diploma as well as the transcript.',
    records: 'Check the required jurisdiction before requesting federal or state records.',
    checklist: ['Identify the final diploma', 'Confirm transcript delivery', 'Check the issuing authority'],
  },
  OTHER: {
    education: 'Ask the designated assessor for instructions matching the institution and credential.',
    records: 'Check instructions for each relevant country, including how to apply from abroad.',
    checklist: ['Verify the credential issuer', 'Check local test availability', 'Review police certificate instructions'],
  },
};

// ---------------------------------------------------------------------------
// Page metadata (SEO)
// ---------------------------------------------------------------------------

export const metadata = pageMetadata(
  '/guides/country-context',
  'Canada PR Documents and Credentials by Country',
  'Distinguish citizenship, residence, study and credential location when preparing an ECA, language results and police certificates for Canada PR.',
);

// ---------------------------------------------------------------------------
// Page (static, server-rendered)
// ---------------------------------------------------------------------------

export default function CountryContextPage() {
  return (
    <div className="flex flex-1 flex-col bg-me-bg">
      <GuideMain>
        <GuideHeader
          title="Country of Origin & Residence: Canada PR Context"
          subtitle="Use your education and residence history to plan credential assessments, language tests and police certificates."
        />
        {/* Intro */}
        <section className="mb-8">
          <p className="text-me-body text-me-fg-secondary mb-4">
            Your citizenship or nationality, country of birth and current residence can all differ.
            For education, record where you studied and where the awarding institution issued the credential.
            For example, you might study at a branch campus in one country and receive a degree from another.
          </p>
          <div className="bg-me-warning-bg border border-me-warning-border rounded-me p-3 text-me-secondary text-me-warning-fg mb-4">
            <p className="font-semibold mb-1">
              Country context never awards CRS points
            </p>
            <p className="leading-relaxed">
              When you need an Educational Credential Assessment (ECA), use the assessed Canadian equivalency.
              Converting a grade average or CGPA to a percentage cannot establish that equivalency.{' '}
              <CanadaCaReminder topic="ECA and CRS education-point rules" />
            </p>
          </div>
          <p className="text-me-body text-me-fg-secondary">
            Use the cards for each place relevant to your history. For police certificates, check previous and current residences and relevant travel. For language tests, confirm both program acceptance and local availability. Always{' '}
            <span className="font-semibold text-me-fg">
              verify current rules on Canada.ca
            </span>{' '}
            before relying on them.
          </p>
        </section>

        {/* Country cards */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Country-specific guidance
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            &quot;Other Country&quot; is the fallback for any country not explicitly
            listed. Context below is for guidance only and never changes your
            CRS score.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 items-start gap-me-standard">
            {TOP_COUNTRIES.map((country) => (
              <div
                key={country.code}
                className="bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard"
              >
                <h3 className="text-me-card-title text-me-fg mb-me-compact">
                  {country.label}
                </h3>
                <div className="mb-me-standard">
                  <h4 className="text-me-caption font-semibold uppercase tracking-wider text-me-fg-secondary mb-me-compact">
                    Credential and ECA
                  </h4>
                  <p className="text-me-body text-me-fg-secondary mb-me-compact">
                    {(countryChecks[country.code] ?? countryChecks.OTHER).education}
                  </p>
                </div>
                <div className="space-y-me-compact">
                  <h4 className="text-me-caption font-semibold uppercase tracking-wider text-me-fg-secondary">
                    Residence records
                  </h4>
                  <p className="text-me-body text-me-fg-secondary">
                    {(countryChecks[country.code] ?? countryChecks.OTHER).records}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-me-body text-me-fg-secondary">
            If your country isn&rsquo;t listed, see{' '}
            <span className="font-semibold text-me-fg">
              Other Country
            </span>{' '}
            and verify your country&rsquo;s designated ECA documents, accepted
            language tests, and police-certificate requirements on{' '}
            <CanadaCaLink>Canada.ca</CanadaCaLink>.
          </p>
        </section>

        {/* Origin vs residence distinction */}
        <section className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
          <h2 className="text-me-section-title text-me-fg mb-3">
            Where you studied and where you live
          </h2>
          <table className="w-full text-me-secondary border-collapse border border-me-border mb-4">
            <thead>
              <tr>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                  Factor
                </th>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                  Place of study or award
                </th>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                  Country of residence
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-me-border">
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">
                  Credential assessment (ECA)
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Identify the school, awarding institution and credential.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Tell the assessor where you live if it affects delivery.
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">
                  CRS points
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Country alone gives no points. Check Canadian study separately.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  None — country of residence never awards CRS points.
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">
                  Language tests
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Check the test version accepted by your program.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Check local test centres and dates.
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">
                  Police certificate
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Include study periods when reviewing where you lived.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Check the instructions for current and past residences.
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">
                  Inland vs. outland
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  The school address does not establish where you apply from.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Check the rules for applying from inside or outside Canada, including any status conditions.
                </td>
              </tr>
            </tbody>
          </table>
          <p className="text-me-body text-me-fg-secondary">
            Country context informs document preparation and pathway choice only.
            Verify ECA designated organizations, accepted language tests, and
            police-certificate rules on{' '}
            <CanadaCaLink>Canada.ca</CanadaCaLink>.
          </p>
        </section>

        {/* India CGPA / percentage vs ECA credential tier */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-3">
            India: checking a credential against an ECA
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-3">
            Use the <span className="font-semibold text-me-fg">ECA-verified credential level,</span>{' '}
            even if another graduate with a similar degree received a different result.
            These examples show what to check before estimating points.
          </p>
          <table className="w-full text-me-secondary border-collapse border border-me-border mb-4">
            <thead>
              <tr>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                  Indian credential / grading indicator
                </th>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                  What to check with the assessor
                </th>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                  What counts for CRS
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-me-border">
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                  10+2 / diploma below bachelor&rsquo;s degree
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Which completed award is being assessed?
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Assessed Canadian equivalency
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                  3-year bachelor&rsquo;s (B.A. / B.Sc. / B.Com)
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Which institution conferred the degree?
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  ECA-verified credential level, not CGPA/percentage
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                  Professional or engineering degree
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Does a designated professional body apply?
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  ECA-verified credential level
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                  Master&rsquo;s (M.A. / M.Sc. / MBA / M.Tech, 1–2 years)
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Does the assessor need your earlier degree?
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  ECA-verified credential level
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                  M.Phil. / Ph.D.
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Does the report identify the exact award?
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  ECA-verified credential level
                </td>
              </tr>
            </tbody>
          </table>
          <p className="text-me-body text-me-fg-secondary">
            Get your ECA from an IRCC-designated organization and confirm the
            tier before relying on any points estimate —{' '}
            <CanadaCaReminder topic="ECA requirements and designated organizations" />
          </p>
        </section>

        {/* Quick country checklists */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-3">
            Quick checklists by country
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Use the countries relevant to your own history. These
            are document/pathway reminders only — country context never awards
            CRS points. Run your numbers in{' '}
            <a
              href="/calculator"
              className={guideLinkClass}
            >
              /calculator
            </a>
            , gather documents per the{' '}
            <a
              href="/guides/pr-document-checklist-gckey-eca"
              className={guideLinkClass}
            >
              PR document checklist
            </a>
            , and compare English CLB vs French NCLC levels in the{' '}
            <a
              href="/guides/clb-nclc-language-conversion-chart"
              className={guideLinkClass}
            >
              CLB/NCLC conversion chart
            </a>
            .
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 items-start gap-me-standard">
            {TOP_COUNTRIES.map((country) => {
              const items = (countryChecks[country.code] ?? countryChecks.OTHER).checklist;
              return (
                <div
                  key={country.code}
                  className="bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard"
                >
                  <h3 className="text-me-card-title text-me-fg mb-me-compact">
                    {country.label}
                  </h3>
                  <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary mb-3">
                    {items.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                  <p className="text-me-body text-me-fg-secondary">
                    Verify on Canada.ca — never a CRS-points factor.
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Common pitfalls */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-3">
            Common country-context pitfalls to verify on Canada.ca
          </h2>
          <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
            <li>
              <span className="font-semibold text-me-fg">
                Converting CGPA/percentage to Canadian grades:</span>{' '}
              IRCC uses the ECA-verified credential level, not a CGPA conversion.
            </li>
            <li>
              <span className="font-semibold text-me-fg">
                Using a non-designated ECA provider:</span>{' '}
              only IRCC-designated organizations count for Express Entry.
            </li>
            <li>
              <span className="font-semibold text-me-fg">
                Submitting incomplete transcripts:</span>{' '}
              include the final degree certificate and consolidation where
              required.
            </li>
            <li>
              <span className="font-semibold text-me-fg">
                Assuming residence country grants CRS points:</span>{' '}
              check residence and travel history for document requirements.
            </li>
            <li>
              <span className="font-semibold text-me-fg">
                Ordering police certificates late:</span>{' '}
              check when to order and which dates the certificate must cover.
            </li>
          </ul>
          <p className="mt-3 text-me-body text-me-fg-secondary">
            Always cross-check designated ECA organizations, accepted language
            tests, NOC TEER classifications, and deadlines on Canada.ca —
            official rules take precedence over any summary here.{' '}
            <CanadaCaReminder topic="official document requirements and deadlines" />
          </p>
        </section>

        <RelatedGuides current="country">
          <p className="mt-3 text-me-body text-me-fg-secondary">
            Test any profile in{' '}
            <a
              href="/calculator"
              className={guideLinkClass}
            >
              /calculator
            </a>
            . All figures are simplified estimates — verify current rules on{' '}
            <CanadaCaLink>Canada.ca</CanadaCaLink> before relying on them.
          </p>
        </RelatedGuides>

        {/* Ad slot 1 */}
        <div className="mb-8 mt-8">
          <AdSlot label="Advertisement" />
        </div>

        {/* CTA */}
        <section className="mb-8">
          <div className="rounded-me-lg border border-me-info-border bg-me-info-bg p-me-standard sm:p-me-card">
            <h2 className="text-me-section-title text-me-fg mb-1">
              Estimate your CRS score
            </h2>
            <p className="text-me-body text-me-fg-secondary mb-3">
              Enter your age, education, language levels, and work experience to
              see your estimated CRS breakdown and prioritized next steps.
            </p>
            <CalculatorCta nested />
          </div>
        </section>

        {/* Ad slot 2 */}
        <div className="mb-8 mt-8">
          <AdSlot label="Advertisement" />
        </div>

        {/* Footer disclaimer + badge */}
        <GuideFooterNotice />
      </GuideMain>
    </div>
  );
}
