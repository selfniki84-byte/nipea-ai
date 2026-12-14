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

import { RelatedGuides } from '@/components/guides/GuideDiscovery';
import { pageMetadata } from '@/lib/page-metadata';
import {
  AdSlot,
  CalculatorCta,
  CanadaCaLink,
  CanadaCaReminder,
  GuideHeader,
  guideLinkClass,
  GuideFooterNotice,
  GuideMain,
  GuideTableScroll,
} from '@/components/guides/GuideShell';

// ---------------------------------------------------------------------------
// Page metadata (SEO)
// ---------------------------------------------------------------------------

export const metadata = pageMetadata(
  '/guides/clb-nclc-language-conversion-chart',
  'CLB and NCLC Language Test Conversion Chart',
  'Compare IELTS General Training, CELPIP-General, PTE Core, TEF Canada and TCF Canada scores with English CLB and French NCLC levels. Check official conversions before applying.',
);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const irccTables = 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-test.html';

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
  levelSeven,
  note,
}: {
  id: keyof typeof testNames;
  test?: string;
  levelSeven?: [listening: string, reading: string, writing: string, speaking: string];
  note: string;
}) {
  const benchmark = id === 'tef-canada' || id === 'tcf-canada' ? 'NCLC' : 'CLB';
  return (
    <div className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
      <div className="mb-3 flex flex-wrap items-center gap-me-compact">
        <h3 id={id} className="scroll-mt-24 md:scroll-mt-32 text-me-card-title text-me-fg">
          {test}
        </h3>
        <span className="inline-flex items-center gap-1 rounded-me border border-me-border bg-me-surface px-2 py-0.5 text-me-caption font-semibold text-me-fg-secondary">
          {benchmark}
        </span>
      </div>
      <GuideTableScroll label={test}>
        <table className="w-full min-w-[24rem] text-me-secondary border-separate border-spacing-0 border border-me-border">
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 border-r border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                {benchmark}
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
            {['4', '5', '6', '7', '8', '9', '10+'].map(level => (
              <tr key={level}>
                <th scope="row" className="text-me-fg font-mono p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">
                  {level}
                </th>
                {level === '7' && levelSeven ? levelSeven.map((range, index) => (
                  <td key={index} className="text-center text-me-fg-secondary p-2 sm:p-3">
                    {range}
                  </td>
                )) : (
                  <td colSpan={4} className="text-center text-me-fg-secondary p-2 sm:p-3">
                    Check IRCC for all four skills
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </GuideTableScroll>
      <p className="mt-3 text-me-body text-me-fg-secondary">
        {note}{' '}
        <a className={guideLinkClass} href={irccTables}>Check {testNames[id]} scores with IRCC</a>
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
          subtitle="Compare listening, reading, writing and speaking scores with English CLB and French NCLC levels."
        />
        {/* Intro */}
        <section className="mb-8">
          <p className="text-me-body text-me-fg-secondary mb-4">
            English uses the Canadian Language Benchmarks (CLB). French uses the Niveaux de compétence linguistique canadiens (NCLC). Check listening, reading, writing and speaking separately. Some thresholds must be met in every ability.
          </p>
          <p className="text-me-body text-me-fg-secondary">
            The calculator takes benchmark levels. This chart includes only level 7 examples for PTE Core, TEF Canada and TCF Canada. Before entering a level, use the <a className={guideLinkClass} href={irccTables}>IRCC language test tables</a> for your exact test and test date. Check that your results will still be valid when you apply.
          </p>
          <CanadaCaReminder topic="the official CLB / NCLC test-equivalency tables" />
        </section>

        {/* Conversion tables */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Test scores and benchmark levels 4–10+
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Ranges include both endpoints. For missing scores, check the <a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/corporate/publications-manuals/operational-bulletins-manuals/standard-requirements/language-requirements/language-testing.html">IRCC equivalency tables</a>. Do not interpolate or average scores.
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
            note: 'Use the individual General Training bands in the IRCC table.',
          })}
          {testTable({
            id: 'celpip-general',
            note: 'Look up each CELPIP-General skill separately.',
          })}
          {testTable({
            id: 'pte-core',
            levelSeven: ['60–70', '60–68', '69–78', '68–75'],
            note: 'Use the PTE Core table for these scores.',
          })}
          {testTable({
            id: 'tef-canada',
            test: 'TEF Canada (Express Entry previous-score equivalency)',
            levelSeven: ['249–279', '207–232', '310–348', '310–348'],
            note: 'For Express Entry, use the “Équivalence ancien score” column for each skill. Do not enter “Score / 699” or compare it with this row. For tests before December 11, 2023, check the earlier scale. For tests from December 11, 2023 through May 6, 2024, check IRCC’s special instructions and any revised results from the test provider before entering or updating scores. Always match the table to your test date.',
          })}
          {testTable({
            id: 'tcf-canada',
            test: 'TCF Canada (French)',
            levelSeven: ['458–502', '453–498', '10–11', '10–11'],
            note: 'Listening and reading use a different scale from writing and speaking.',
          })}
        </section>

        {/* CLB 7 / 9 / 10 unlocks */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-3">
            How the calculator models levels 7, 9 and 10
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
              <h4 className="text-sm font-bold text-me-fg tracking-tight mb-2">
                CLB 7 / NCLC 7
              </h4>
              <p className="text-me-body text-me-fg-secondary mb-3">
                At level 7 in every first-language ability, the calculator checks combinations with education and foreign experience. Check FSW language requirements separately.
              </p>
              <p className="text-me-body font-semibold text-me-primary">
                Check all four abilities
              </p>
            </div>
            <div className="bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
              <h4 className="text-sm font-bold text-me-fg tracking-tight mb-2">
                CLB 9 / NCLC 9
              </h4>
              <p className="text-me-body text-me-fg-secondary mb-3">
                At level 9 in every ability, a qualifying advanced credential or three years of eligible foreign experience can earn 50 points in its language combination.
              </p>
              <p className="text-me-body font-semibold text-me-primary">
                Higher transferability tier
              </p>
            </div>
            <div className="bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
              <h4 className="text-sm font-bold text-me-fg tracking-tight mb-2">
                CLB 10+ / NCLC 10+
              </h4>
              <p className="text-me-body text-me-fg-secondary mb-3">
                Each first-language ability at level 10 earns 34 points without an accompanying spouse or 32 with one. Higher levels earn the same.
              </p>
              <p className="text-me-body font-semibold text-me-primary">
                Unlocks: top language band
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-me-lg border border-me-warning-border bg-me-warning-bg p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-warning-fg mb-3">
              French-language bonus (NCLC 7+)
            </h3>
            <p className="text-me-body text-me-warning-fg mb-3">
              The calculator models 25 additional points for French NCLC 7 or higher in every ability, rising to 50 with English CLB 5 or higher in every ability. A nomination can fill the entire additional block. Second-language points are calculated separately.
            </p>
            <CanadaCaReminder topic="French-language bonus and Francophone stream requirements" />
          </div>

          <p className="mt-4 text-me-body text-me-fg-secondary">
            In the calculator, education and foreign work can each combine with language or Canadian experience. A qualifying trade certificate can combine with language. Each group is capped at 50 and the combined limit is 100.{' '}
            <CanadaCaReminder topic="skill-transferability combination rules" />
          </p>
        </section>

        {/* Ad slot 1 — reserved, spaced away from links/buttons */}
        <div className="mb-8 mt-8">
          <AdSlot label="Advertisement" />
        </div>

        <RelatedGuides current="language">
          <p className="mt-3 text-me-body text-me-fg-secondary">
            All figures are simplified estimates — verify current rules on{' '}
            <CanadaCaLink>Canada.ca</CanadaCaLink> before relying on them.
          </p>
        </RelatedGuides>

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
