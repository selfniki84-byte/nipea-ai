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

import type { Metadata } from 'next';
import Link from 'next/link';

import { getSiteUrl } from '@/lib/site-url';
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

const SITE_URL = getSiteUrl();

// Quick scannable pre-application checks per top origin country.
// Document / pathway reminders only — country context never awards CRS points.
const COUNTRY_CHECKLISTS: Record<string, string[]> = {
  IN: [
    'ECA from an IRCC-designated organization (degree + transcripts)',
    'CGPA/percentage noted — ECA credential tier decides CRS points, not conversion',
    'Indian police certificate (order early; can take weeks)',
    'IELTS CELPIP General or TEF/TCF; results valid 2 years',
  ],
  PH: [
    'ECA: transcript + diploma from a designated organization',
    'Professional license (e.g. PRC) if claiming skilled work',
    'NBI clearance / police certificate',
    'Confirm a designated language test is available near you',
  ],
  NG: [
    'ECA + transcript verification',
    'Police certificate',
    'Proof of funds meeting IRCC thresholds by family size',
    'Language test results valid through submission',
  ],
  GB: [
    'ECA usually straightforward for UK degrees; keep degree certificate',
    'DBS / police certificate',
    'IELTS CELPIP General or TEF/TCF',
    'No ECA needed for credentials earned in Canada',
  ],
  AE: [
    'Good conduct / police clearance certificate',
    'Degree attestation + ECA from designated organization',
    'Confirm designated language-test availability',
    'Residence-status documents',
  ],
  US: [
    'US-earned credentials may not need an ECA; foreign credentials do',
    'FBI background check / police certificate',
    'Language test only if claiming CRS language points',
    'Proof of funds where required',
  ],
  CN: [
    'ECA: degree certificate + transcript (English translation where needed)',
    'Police certificate',
    'Confirm designated language-test availability',
    'Keep final degree certificate for post-ITA',
  ],
  BR: [
    'ECA: diploma + transcript',
    'Certificate of good conduct (antecedentes)',
    'Designated language test',
    'Proof of funds where required',
  ],
  OTHER: [
    'Check the designated ECA organization for your country',
    'Confirm local police-certificate requirements and timing',
    'Verify accepted language tests near you',
    'Review inland vs. outland application context',
  ],
};

// ---------------------------------------------------------------------------
// Page metadata (SEO)
// ---------------------------------------------------------------------------

export const metadata: Metadata = {
  title:
    'Country of Origin & Residence Context — Canada PR Credential & Document Guidance',
  description:
    'Understand how your country of origin and country of residence affect Educational Credential Assessment (ECA), language-test options, police certificates, and inland vs. outland Canada PR applications. Country context guides pathways and documents — it never awards CRS points. Verify official rules on Canada.ca. Not legal advice.',
  alternates: {
    canonical: `${SITE_URL}/guides/country-context`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/guides/country-context`,
    title:
      'Country of Origin & Residence Context — Canada PR Credential & Document Guidance',
    description:
      'Understand how your country of origin and country of residence affect Educational Credential Assessment (ECA), language-test options, police certificates, and inland vs. outland Canada PR applications. Country context guides pathways and documents — it never awards CRS points. Verify official rules on Canada.ca. Not legal advice.',
  },
};

// ---------------------------------------------------------------------------
// Page (static, server-rendered)
// ---------------------------------------------------------------------------

export default function CountryContextPage() {
  return (
    <div className="flex flex-1 flex-col bg-me-bg">
      <GuideMain>
        <GuideHeader
          title="Country of Origin & Residence: Canada PR Context"
          subtitle="How your country of origin and country of residence shape ECA, language-test, police-certificate, and inland/outland guidance — plus why country context never awards CRS points."
        />
        {/* Intro */}
        <section className="mb-8">
          <p className="text-me-body text-me-fg-secondary mb-4">
            Your country of origin (where you studied) and country of residence
            (where you live now) do not add or subtract CRS points. They shape
            the documents you gather, the credential assessment you need, the
            language tests available to you, and whether you apply inland
            (inside Canada) or outland (outside Canada).
          </p>
          <div className="bg-me-warning-bg border border-me-warning-border rounded-me p-3 text-me-secondary text-me-warning-fg mb-4">
            <p className="font-semibold mb-1">
              Country context never awards CRS points
            </p>
            <p className="leading-relaxed">
              IRCC awards CRS education points for the <b className="text-me-warning-fg">
                ECA-verified credential level
              </b>{' '}
              — not for a CGPA-to-percentage conversion, local grade translation,
              or your country of residence. Use this guide for document and
              pathway context only.{' '}
              <CanadaCaReminder topic="ECA and CRS education-point rules" />
            </p>
          </div>
          <p className="text-me-body text-me-fg-secondary">
            Select your country below for origin (credential/ECA) and residence
            (language, police, inland/outland) guidance. All figures are
            simplified estimates —{' '}
            <span className="font-semibold text-me-fg">
              verify current rules on Canada.ca
            </span>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TOP_COUNTRIES.map((country) => (
              <div
                key={country.code}
                className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-5 flex flex-col"
              >
                <h3 className="text-me-card-title text-me-fg mb-1">
                  {country.label}
                </h3>
                <div className="mb-3 flex-1">
                  <h4 className="text-me-caption font-semibold uppercase tracking-wider text-me-fg-secondary mb-1">
                    Origin (credential / ECA)
                  </h4>
                  <p className="text-me-body text-me-fg-secondary mb-1">
                    {country.origin.credentialContext}
                  </p>
                  <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
                    {country.origin.pitfalls.slice(0, 2).map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div className="mt-auto">
                  <h4 className="text-me-caption font-semibold uppercase tracking-wider text-me-fg-secondary mb-1">
                    Residence (language / police / inland-outland)
                  </h4>
                  <p className="text-me-body text-me-fg-secondary mb-1">
                    {country.residence.languageTests.join('; ')}
                  </p>
                  <p className="text-me-body text-me-fg-secondary mb-1">
                    {country.residence.policeCertificate}
                  </p>
                  <p className="text-me-body text-me-fg-secondary">
                    {country.residence.inlandOutland}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-me-body text-me-fg-secondary">
            Need a country not listed? Choose{' '}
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
            Origin vs. residence: what each one affects
          </h2>
          <table className="w-full text-me-secondary border-collapse border border-me-border mb-4">
            <thead>
              <tr>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                  Factor
                </th>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                  Country of origin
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
                  Where you studied; determines which transcripts, degree
                  certificate, and grading scale the ECA body evaluates.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Generally does not change the ECA itself — but confirm which
                  documents your residence country&rsquo;s applicants must
                  provide.
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">
                  CRS points
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  None — country of origin never awards CRS points.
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
                  Not a factor for test choice.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Determines which designated tests (IELTS, CELPIP, TEF, TCF,
                  PTE Core) are available/accepted near you.
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">
                  Police certificate
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Not a factor.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Where you order your police clearance certificate from;
                                processing times and issuing authorities vary.
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">
                  Inland vs. outland
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Not a factor.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Whether you apply from inside Canada (inland, valid temporary
                  status) or outside Canada (outland).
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
            India: CGPA / percentage vs ECA credential tier (illustrative)
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-3">
            Indian applicants commonly ask how CGPA or percentage maps to CRS
            education points. It doesn&rsquo;t directly — IRCC awards CRS
            education points for the{' '}
            <span className="font-semibold text-me-fg">
              ECA-verified credential level
            </span>{' '
            }, not for a CGPA-to-percentage conversion or local grade translation.
            The table below is illustrative only; the designated ECA
            organization determines the actual tier.
          </p>
          <table className="w-full text-me-secondary border-collapse border border-me-border mb-4">
            <thead>
              <tr>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                  Indian credential / grading indicator
                </th>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                  Approximate ECA credential tier (indicative)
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
                  Secondary school diploma (indicative)
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  ECA-verified credential level only
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                  3-year bachelor&rsquo;s (B.A. / B.Sc. / B.Com)
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  One-year post-secondary credential (indicative)
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  ECA-verified credential level, not CGPA/percentage
                </td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                  4-year bachelor&rsquo;s / BE / B.Tech / MBBS
                </th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Two-year+ post-secondary credential / bachelor&rsquo;s
                  (indicative)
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
                  One- or two-year post-graduate credential (indicative)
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
                  Doctoral / post-graduate credential (indicative)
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
            Scannable pre-application checks for the top origin countries. These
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TOP_COUNTRIES.map((country) => {
              const items = COUNTRY_CHECKLISTS[country.code] ?? [
                'Check designated ECA organization for your country',
                'Confirm local police-certificate requirements',
                'Verify accepted language tests near you',
              ];
              return (
                <div
                  key={country.code}
                  className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-5 flex flex-col"
                >
                  <h3 className="text-me-card-title text-me-fg mb-2">
                    {country.label}
                  </h3>
                  <ul className="flex-1 list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary mb-3">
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
              it does not — it affects language tests, police certificates, and
              inland/outland context only.
            </li>
            <li>
              <span className="font-semibold text-me-fg">
                Ordering police certificates late:</span>{' '}
              some countries take weeks or months; order early.
            </li>
          </ul>
          <p className="mt-3 text-me-body text-me-fg-secondary">
            Always cross-check designated ECA organizations, accepted language
            tests, NOC TEER classifications, and deadlines on Canada.ca —
            official rules take precedence over any summary here.{' '}
            <CanadaCaReminder topic="official document requirements and deadlines" />
          </p>
        </section>

        {/* Related guides + calculator — directional internal links */}
        <section className="mb-8 rounded-me-lg border border-me-info-border bg-me-info-bg p-me-standard sm:p-me-card">
          <h2 className="text-me-section-title text-me-fg mb-3">
            Explore related guides
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/calculator"
              className="block rounded-me border border-me-border bg-me-surface-elevated p-me-standard text-me-fg hover:bg-me-surface transition-colors"
            >
              <span className="text-me-secondary font-semibold text-me-primary block mb-1">
                CRS Calculator
              </span>
              <span className="text-me-caption text-me-fg-secondary">
                Estimate your CRS score → /calculator
              </span>
            </Link>
            <Link
              href="/guides/crs-score-breakdown"
              className="block rounded-me border border-me-border bg-me-surface-elevated p-me-standard text-me-fg hover:bg-me-surface transition-colors"
            >
              <span className="text-me-secondary font-semibold text-me-primary block mb-1">
                CRS Score Breakdown
              </span>
              <span className="text-me-caption text-me-fg-secondary">
                Core, Spouse, Transferability &amp; Additional points
              </span>
            </Link>
            <Link
              href="/guides/express-entry-vs-pnp-levels-plan"
              className="block rounded-me border border-me-border bg-me-surface-elevated p-me-standard text-me-fg hover:bg-me-surface transition-colors"
            >
              <span className="text-me-secondary font-semibold text-me-primary block mb-1">
                Express Entry vs PNP
              </span>
              <span className="text-me-caption text-me-fg-secondary">
                CEC, FSW, FST, PNP &amp; 2027–2029 Levels Plan
              </span>
            </Link>
            <Link
              href="/guides/lmia-job-offer-and-french-bonus"
              className="block rounded-me border border-me-border bg-me-surface-elevated p-me-standard text-me-fg hover:bg-me-surface transition-colors"
            >
              <span className="text-me-secondary font-semibold text-me-primary block mb-1">
                LMIA / Job Offer &amp; French Bonus
              </span>
              <span className="text-me-caption text-me-fg-secondary">
                Additional points for offers &amp; French
              </span>
            </Link>
            <Link
              href="/guides/pr-document-checklist-gckey-eca"
              className="block rounded-me border border-me-border bg-me-surface-elevated p-me-standard text-me-fg hover:bg-me-surface transition-colors"
            >
              <span className="text-me-secondary font-semibold text-me-primary block mb-1">
                PR Document Checklist
              </span>
              <span className="text-me-caption text-me-fg-secondary">
                GCKey, ECA, language tests &amp; 60-day ITA
              </span>
            </Link>
            <Link
              href="/guides/clb-nclc-language-conversion-chart"
              className="block rounded-me border border-me-border bg-me-surface-elevated p-me-standard text-me-fg hover:bg-me-surface transition-colors"
            >
              <span className="text-me-secondary font-semibold text-me-primary block mb-1">
                CLB / NCLC Conversion Chart
              </span>
              <span className="text-me-caption text-me-fg-secondary">
                English CLB vs French NCLC levels
              </span>
            </Link>
          </div>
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
        </section>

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
