/**
 * @fileoverview SEO guide: IELTS/CELPIP/PTE/TEF/TCF to CLB/NCLC conversion chart.
 *
 * Original, scannable educational guide showing how major language test scores
 * map to Canadian Language Benchmark (CLB / NCLC) levels (CLB 4 through CLB 10+),
 * plus how CLB 7 / 9 / 10 unlock skill-transferability and Francophone bonus
 * points in Express Entry. Includes Canada.ca verification reminders and CTAs to
 * /calculator.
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
  GuideMain,
  GuideTableScroll,
} from '@/components/guides/GuideShell';

const SITE_URL = getSiteUrl();

// ---------------------------------------------------------------------------
// Page metadata (SEO)
// ---------------------------------------------------------------------------

export const metadata: Metadata = {
  title:
    'CLB / NCLC Language Conversion Chart — IELTS, CELPIP, PTE Core, TEF & TCF to Canadian Levels',
  description:
    'Convert IELTS General, CELPIP-General, PTE Core, TEF Canada, and TCF Canada scores to CLB/NCLC levels (CLB 4 through CLB 10+). Learn how CLB 7, 9, and 10 unlock skill-transferability and Francophone bonus points in Express Entry. Verify official rules on Canada.ca. Not legal advice.',
  alternates: {
    canonical: `${SITE_URL}/guides/clb-nclc-language-conversion-chart`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/guides/clb-nclc-language-conversion-chart`,
    title:
      'CLB / NCLC Language Conversion Chart — IELTS, CELPIP, PTE Core, TEF & TCF to Canadian Levels',
    description:
      'Convert IELTS General, CELPIP-General, PTE Core, TEF Canada, and TCF Canada scores to CLB/NCLC levels (CLB 4 through CLB 10+). Learn how CLB 7, 9, and 10 unlock skill-transferability and Francophone bonus points in Express Entry. Verify official rules on Canada.ca. Not legal advice.',
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const testNames = {
  'ielts-general-training': 'IELTS General Training',
  'celpip-general': 'CELPIP-General',
  'pte-core': 'PTE Core',
  'tef-canada': 'TEF Canada',
  'tcf-canada': 'TCF Canada',
};

function testTable({
  id,
  test = testNames[id],
  rows,
  note,
}: {
  id: keyof typeof testNames;
  test?: string;
  rows: Array<{
    clb: string;
    listening: string;
    reading: string;
    writing: string;
    speaking: string;
  }>;
  note: string;
}) {
  return (
    <div className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
      <div className="mb-3 flex flex-wrap items-center gap-me-compact">
        <h3 id={id} className="scroll-mt-24 md:scroll-mt-32 text-me-card-title text-me-fg">
          {test}
        </h3>
        <span className="inline-flex items-center gap-1 rounded-me border border-me-border bg-me-surface px-2 py-0.5 text-me-caption font-semibold text-me-fg-secondary">
          CLB / NCLC
        </span>
      </div>
      <GuideTableScroll label={test}>
        <table className="w-full min-w-[24rem] text-me-secondary border-separate border-spacing-0 border border-me-border">
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 border-r border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                CLB / NCLC
              </th>
              <th scope="col" className="border-b border-me-border bg-me-surface whitespace-nowrap text-center text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                Listening
              </th>
              <th scope="col" className="border-b border-me-border bg-me-surface whitespace-nowrap text-center text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                Reading
              </th>
              <th scope="col" className="border-b border-me-border bg-me-surface whitespace-nowrap text-center text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                Writing
              </th>
              <th scope="col" className="border-b border-me-border bg-me-surface whitespace-nowrap text-center text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                Speaking
              </th>
            </tr>
          </thead>
          <tbody className="[&_td]:border-b [&_td]:border-me-border [&_th]:border-b [&_th]:border-me-border">
            {rows.map((row) => (
              <tr key={row.clb}>
                <th scope="row" className="text-me-fg font-mono p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">
                  {row.clb}
                </th>
                <td className="text-center text-me-fg-secondary p-2 sm:p-3">
                  {row.listening}
                </td>
                <td className="text-center text-me-fg-secondary p-2 sm:p-3">
                  {row.reading}
                </td>
                <td className="text-center text-me-fg-secondary p-2 sm:p-3">
                  {row.writing}
                </td>
                <td className="text-center text-me-fg-secondary p-2 sm:p-3">
                  {row.speaking}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </GuideTableScroll>
      <p className="mt-3 text-me-body text-me-fg-secondary">
        {note}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page (static, server-rendered)
// ---------------------------------------------------------------------------

export default function ClbNclcConversionChartPage() {
  return (
    <div className="flex flex-1 flex-col bg-me-bg">
      <GuideMain>
        <GuideHeader
          title="CLB / NCLC Language Conversion Chart"
          subtitle="Map IELTS, CELPIP, PTE Core, TEF Canada, and TCF Canada scores to Canadian Language Benchmark levels — and see how CLB 7 / 9 / 10 unlock CRS points."
        />
        {/* Intro */}
        <section className="mb-8">
          <p className="text-me-body text-me-fg-secondary mb-4">
            IRCC scores English and French language ability using the Canadian
            Language Benchmark (CLB) for English and the Niveaux de compétence
            linguistique canadien (NCLC) for French. Each accepted test reports
            per-skill scores (listening, reading, writing, speaking), which map
            to a CLB/NCLC level. Core CRS language points are calculated separately for each ability and added together. Some transferability combinations require all four abilities to meet a threshold.
          </p>
          <p className="text-me-body text-me-fg-secondary">
            The tables below are simplified reference ranges used by this
            site&apos;s calculator. They are{' '}
            <span className="font-semibold text-me-fg">
              estimates to verify on Canada.ca
            </span>
            ; official equivalencies, test validity, and accepted score
            combinations change over time.
          </p>
          <CanadaCaReminder topic="the official CLB / NCLC test-equivalency tables" />
        </section>

        {/* Conversion tables */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Test score to CLB / NCLC conversion (CLB 4 – CLB 10+)
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Ranges are per skill. CLB 10+ means CLB 10 or higher (the top tier
            for CRS purposes).
          </p>

          {/* Keep fragment jumps immediate so they do not compete with keyboard focus scrolling. */}
          <nav aria-labelledby="jump-to-test" className="mb-4 [html:has(&)]:scroll-auto!">
            <p id="jump-to-test" className="mb-2 text-me-secondary font-semibold text-me-fg">
              Jump to your test
            </p>
            <ul className="flex flex-wrap gap-me-compact">
              {Object.entries(testNames).map(([id, label]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="inline-flex min-h-[var(--me-target-min)] items-center rounded-me border border-me-border-interactive bg-me-surface-elevated px-3 py-1 text-me-secondary font-medium text-me-fg hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-me-focus focus-visible:ring-offset-2 focus-visible:ring-offset-me-bg"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {testTable({
            id: 'ielts-general-training',
            rows: [
              { clb: '4', listening: '4.5', reading: '3.5', writing: '4.0', speaking: '4.0' },
              { clb: '5', listening: '5.0', reading: '4.0', writing: '5.0', speaking: '5.0' },
              { clb: '6', listening: '5.5', reading: '5.0', writing: '5.5', speaking: '5.5' },
              { clb: '7', listening: '6.0', reading: '6.0', writing: '6.0', speaking: '6.0' },
              { clb: '8', listening: '7.5', reading: '6.5', writing: '6.5', speaking: '6.5' },
              { clb: '9', listening: '8.0', reading: '7.0', writing: '7.0', speaking: '7.0' },
              { clb: '10+', listening: '8.5–9.0', reading: '8.0–9.0', writing: '7.5–9.0', speaking: '7.5–9.0' },
            ],
            note:
              'IELTS is reported in 0.5-band increments. Overall band is the average of the four skills; IRCC uses per-skill CLB mapping.',
          })}

          {testTable({
            id: 'celpip-general',
            rows: [
              { clb: '4', listening: '4', reading: '4', writing: '4', speaking: '4' },
              { clb: '5', listening: '5', reading: '5', writing: '5', speaking: '5' },
              { clb: '6', listening: '6', reading: '6', writing: '6', speaking: '6' },
              { clb: '7', listening: '7', reading: '7', writing: '7', speaking: '7' },
              { clb: '8', listening: '8', reading: '8', writing: '8', speaking: '8' },
              { clb: '9', listening: '9', reading: '9', writing: '9', speaking: '9' },
              { clb: '10+', listening: '10–12', reading: '10–12', writing: '10–12', speaking: '10–12' },
            ],
            note:
              'CELPIP-General scores each skill from 1 to 12. Only the CELPIP-General (not CELPIP-General LS) is accepted for PR.',
          })}

          {testTable({
            id: 'pte-core',
            rows: [
              { clb: '4', listening: '23–28', reading: '28–35', writing: '31–40', speaking: '33–40' },
              { clb: '5', listening: '29–36', reading: '36–42', writing: '41–51', speaking: '41–51' },
              { clb: '6', listening: '37–43', reading: '43–51', writing: '52–60', speaking: '52–60' },
              { clb: '7', listening: '44–52', reading: '52–61', writing: '61–70', speaking: '61–70' },
              { clb: '8', listening: '53–64', reading: '62–72', writing: '71–78', speaking: '71–78' },
              { clb: '9', listening: '65–76', reading: '73–82', writing: '79–86', speaking: '79–86' },
              { clb: '10+', listening: '77–90', reading: '83–90', writing: '87–90', speaking: '87–90' },
            ],
            note:
              'PTE Core scores each skill from 10 to 90. PTE Core is accepted for Express Entry and most PR pathways.',
          })}

          {testTable({
            id: 'tef-canada',
            test: 'TEF Canada (French)',
            rows: [
              { clb: '4', listening: '145–180', reading: '151–180', writing: '181–225', speaking: '181–225' },
              { clb: '5', listening: '181–216', reading: '181–246', writing: '226–270', speaking: '226–270' },
              { clb: '6', listening: '217–248', reading: '247–279', writing: '271–309', speaking: '271–309' },
              { clb: '7', listening: '249–279', reading: '280–314', writing: '310–348', speaking: '310–348' },
              { clb: '8', listening: '280–315', reading: '315–348', writing: '349–370', speaking: '349–370' },
              { clb: '9', listening: '316–348', reading: '349–370', writing: '371–392', speaking: '371–392' },
              { clb: '10+', listening: '349+', reading: '371+', writing: '393+', speaking: '393+' },
            ],
            note:
              'TEF Canada listening, reading, writing, and speaking modules are required. Scores shown are per skill on the TEF scale.',
          })}

          {testTable({
            id: 'tcf-canada',
            test: 'TCF Canada (French)',
            rows: [
              { clb: '4', listening: '181–212', reading: '151–180', writing: '3–4', speaking: '3–4' },
              { clb: '5', listening: '213–248', reading: '181–216', writing: '5–6', speaking: '5–6' },
              { clb: '6', listening: '249–279', reading: '217–248', writing: '7–8', speaking: '7–8' },
              { clb: '7', listening: '280–315', reading: '249–279', writing: '9–10', speaking: '9–10' },
              { clb: '8', listening: '316–348', reading: '280–315', writing: '11–12', speaking: '11–12' },
              { clb: '9', listening: '349–371', reading: '316–348', writing: '13–14', speaking: '13–14' },
              { clb: '10+', listening: '372–399', reading: '349–399', writing: '15–16', speaking: '15–16' },
            ],
            note:
              'TCF Canada listening and reading are scored up to 698; writing and speaking up to 20. All four modules are required for PR.',
          })}
        </section>

        {/* CLB 7 / 9 / 10 unlocks */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-3">
            How CLB 7 / 9 / 10 unlock CRS points
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
              <h4 className="text-sm font-bold text-me-fg tracking-tight mb-2">
                CLB 7
              </h4>
              <p className="text-me-body text-me-fg-secondary mb-3">
                Strong first-language threshold. CLB 7 across all four abilities is
                commonly the minimum for Federal Skilled Worker eligibility and feeds
                the first-language + education / Canadian-experience
                transferability combinations.
              </p>
              <p className="text-me-body font-semibold text-me-primary">
                Unlocks: FSW minimum &amp; transferability combos
              </p>
            </div>
            <div className="bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
              <h4 className="text-sm font-bold text-me-fg tracking-tight mb-2">
                CLB 9
              </h4>
              <p className="text-me-body text-me-fg-secondary mb-3">
                At CLB 9 in every ability, a qualifying advanced credential or three years of eligible foreign experience can earn 50 points in its language combination.
              </p>
              <p className="text-me-body font-semibold text-me-primary">
                Higher transferability tier
              </p>
            </div>
            <div className="bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
              <h4 className="text-sm font-bold text-me-fg tracking-tight mb-2">
                CLB 10+
              </h4>
              <p className="text-me-body text-me-fg-secondary mb-3">
                Each first-language ability at CLB 10 earns 34 points without an accompanying spouse or 32 with one. Higher levels earn the same.
              </p>
              <p className="text-me-body font-semibold text-me-primary">
                Unlocks: top language band
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-me-lg border border-me-warning-border bg-me-warning-bg p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-warning-fg mb-3">
              French / Francophone bonus (CLB/NCLC 7+)
            </h3>
            <p className="text-me-body text-me-warning-fg mb-3">
              Strong French — CLB/NCLC 7 or higher across all four abilities — can
              unlock the French-language additional-points bonus (up to 50 points in
              this simplified grid) and Francophone-targeted Express Entry draws and
              provincial streams. Bilingual candidates (strong English + strong
              French) may stack both language bonuses where the grid allows.
            </p>
            <CanadaCaReminder topic="French-language bonus and Francophone stream requirements" />
          </div>

          <p className="mt-4 text-me-body text-me-fg-secondary">
            Skill-transferability combinations award up to 50 points each (block
            capped at 100) and reward strong first language paired with education,
            Canadian work experience, foreign experience, or a certificate of
            qualification.{' '}
            <CanadaCaReminder topic="skill-transferability combination rules" />
          </p>
        </section>

        {/* Ad slot 1 — reserved, spaced away from links/buttons */}
        <div className="mb-8 mt-8">
          <AdSlot label="Advertisement" />
        </div>

        {/* Related links + CTA */}
        <section className="mb-8 rounded-me-lg border border-me-info-border bg-me-info-bg p-me-standard sm:p-me-card">
          <h2 className="text-me-section-title text-me-fg mb-3">
            Next steps &amp; related guides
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
                Core / Spouse / Transferability / Additional points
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
                Core points for offers &amp; French
              </span>
            </Link>
          </div>
          <p className="mt-3 text-me-body text-me-fg-secondary">
            All figures are simplified estimates — verify current rules on{' '}
            <CanadaCaLink>Canada.ca</CanadaCaLink> before relying on them.
          </p>
        </section>

        {/* Ad slot 2 — reserved, spaced away from links/buttons */}
        <div className="mb-8 mt-8">
          <AdSlot label="Advertisement" />
        </div>

        {/* Footer disclaimer + badge */}
        <GuideFooterNotice />

        <div className="mt-8">
          <CalculatorCta />
        </div>
      </GuideMain>
    </div>
  );
}
