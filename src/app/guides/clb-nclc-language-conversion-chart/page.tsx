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

const levels = ['4', '5', '6', '7', '8', '9', '10+'] as const;
type Scores = readonly [listening: string, reading: string, writing: string, speaking: string];
type ConversionTable = Record<(typeof levels)[number], Scores>;

function testTable({
  id,
  test = testNames[id],
  rows,
  note,
}: {
  id: keyof typeof testNames;
  test?: string;
  rows: ConversionTable;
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
            {levels.map(level => (
              <tr key={level}>
                <th scope="row" className="text-me-fg font-mono p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">
                  {level}
                </th>
                {rows[level].map((score, index) => (
                  <td key={index} className="whitespace-nowrap text-center text-me-fg-secondary p-2 sm:p-3">
                    {score}
                  </td>
                ))}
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
          subtitle="Compare listening, reading, writing and speaking scores with English CLB and French NCLC levels."
        />
        {/* Intro */}
        <section className="mb-8">
          <p className="text-me-body text-me-fg-secondary mb-4">
            English uses the Canadian Language Benchmarks (CLB). French uses the Niveaux de compétence linguistique canadiens (NCLC). Check listening, reading, writing and speaking separately. Some thresholds must be met in every ability.
          </p>
          <p className="text-me-body text-me-fg-secondary">
            Use the test version shown on your report. Enter each ability’s benchmark level in the calculator. Do not average your scores or use expired results.
          </p>
        </section>

        {/* Conversion tables */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Test scores and benchmark levels 4–10+
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Ranges include both endpoints. If a score falls below the first threshold, check the{' '}
            <a className={guideLinkClass} href={irccTables} target="_blank" rel="noopener noreferrer">
              IRCC language conversion tables
              <span className="sr-only whitespace-pre"> (opens in a new tab)</span>
            </a>{' '}
            for your test and test date.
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
            rows: {
              4: ['4.5', '3.5', '4.0', '4.0'],
              5: ['5.0', '4.0', '5.0', '5.0'],
              6: ['5.5', '5.0', '5.5', '5.5'],
              7: ['6.0', '6.0', '6.0', '6.0'],
              8: ['7.5', '6.5', '6.5', '6.5'],
              9: ['8.0', '7.0', '7.0', '7.0'],
              '10+': ['8.5–9.0', '8.0–9.0', '7.5–9.0', '7.5–9.0'],
            },
            note: 'IELTS General Training scores for CLB 4–9 are minimum thresholds. For each ability, use the highest level whose minimum you meet. For example, a listening score of 7.0 meets CLB 7. CLB 8 starts at 7.5.',
          })}
          {testTable({
            id: 'celpip-general',
            rows: {
              4: ['4', '4', '4', '4'],
              5: ['5', '5', '5', '5'],
              6: ['6', '6', '6', '6'],
              7: ['7', '7', '7', '7'],
              8: ['8', '8', '8', '8'],
              9: ['9', '9', '9', '9'],
              '10+': ['10–12', '10–12', '10–12', '10–12'],
            },
            note: 'Use CELPIP-General results for all four abilities.',
          })}
          {testTable({
            id: 'pte-core',
            rows: {
              4: ['28–38', '33–41', '41–50', '42–50'],
              5: ['39–49', '42–50', '51–59', '51–58'],
              6: ['50–59', '51–59', '60–68', '59–67'],
              7: ['60–70', '60–68', '69–78', '68–75'],
              8: ['71–81', '69–77', '79–87', '76–83'],
              9: ['82–88', '78–87', '88–89', '84–88'],
              '10+': ['89–90', '88–90', '90', '89–90'],
            },
            note: 'Use PTE Core results. Each ability has its own score ranges.',
          })}
          {testTable({
            id: 'tef-canada',
            test: 'TEF Canada (Express Entry previous-score equivalency)',
            rows: {
              4: ['145–180', '121–150', '181–225', '181–225'],
              5: ['181–216', '151–180', '226–270', '226–270'],
              6: ['217–248', '181–206', '271–309', '271–309'],
              7: ['249–279', '207–232', '310–348', '310–348'],
              8: ['280–297', '233–247', '349–370', '349–370'],
              9: ['298–315', '248–262', '371–392', '371–392'],
              '10+': ['316–360', '263–300', '393–450', '393–450'],
            },
            note: 'For Express Entry, use the “Équivalence ancien score” column for each ability. Do not enter “Score / 699” values. If you tested from 11 December 2023 through 6 May 2024, CCI may have sent revised scores. Follow IRCC instructions for updating your profile or application. This does not extend test validity.',
          })}
          {testTable({
            id: 'tcf-canada',
            test: 'TCF Canada (French)',
            rows: {
              4: ['331–368', '342–374', '4–5', '4–5'],
              5: ['369–397', '375–405', '6', '6'],
              6: ['398–457', '406–452', '7–9', '7–9'],
              7: ['458–502', '453–498', '10–11', '10–11'],
              8: ['503–522', '499–523', '12–13', '12–13'],
              9: ['523–548', '524–548', '14–15', '14–15'],
              '10+': ['549–699', '549–699', '16–20', '16–20'],
            },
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
            Check current program rules on{' '}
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
