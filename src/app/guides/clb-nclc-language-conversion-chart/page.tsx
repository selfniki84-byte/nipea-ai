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
  GUIDE_DISCLAIMER,
  RULE_SET_LAST_REVIEWED,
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

function testTable({
  test,
  rows,
  note,
}: {
  test: string;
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
    <div className="mb-8 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6">
      <div className="flex items-center gap-2 mb-3">
        <h3 className="text-sm font-bold text-foreground tracking-tight">
          {test}
        </h3>
        <span className="ml-auto inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 px-2 py-0.5 text-[10px] font-semibold text-zinc-600 dark:text-zinc-400">
          CLB / NCLC
        </span>
      </div>
      <table className="w-full text-sm border-collapse border border-zinc-200 dark:border-zinc-800">
        <thead>
          <tr>
            <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
              CLB / NCLC
            </th>
            <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-center text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
              Listening
            </th>
            <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-center text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
              Reading
            </th>
            <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-center text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
              Writing
            </th>
            <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-center text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
              Speaking
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {rows.map((row) => (
            <tr key={row.clb}>
              <td className="text-zinc-700 dark:text-zinc-300 font-mono font-semibold p-3">
                {row.clb}
              </td>
              <td className="text-center text-zinc-600 dark:text-zinc-400 p-3">
                {row.listening}
              </td>
              <td className="text-center text-zinc-600 dark:text-zinc-400 p-3">
                {row.reading}
              </td>
              <td className="text-center text-zinc-600 dark:text-zinc-400 p-3">
                {row.writing}
              </td>
              <td className="text-center text-zinc-600 dark:text-zinc-400 p-3">
                {row.speaking}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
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
    <div className="flex flex-col flex-1 bg-zinc-50 dark:bg-zinc-900 font-sans">
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 focus:outline-none"
      >
        <GuideHeader
          title="CLB / NCLC Language Conversion Chart"
          subtitle="Map IELTS, CELPIP, PTE Core, TEF Canada, and TCF Canada scores to Canadian Language Benchmark levels — and see how CLB 7 / 9 / 10 unlock CRS points."
        />
        {/* Intro */}
        <section className="mb-8">
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4">
            IRCC scores English and French language ability using the Canadian
            Language Benchmark (CLB) for English and the Niveaux de compétence
            linguistique canadien (NCLC) for French. Each accepted test reports
            per-skill scores (listening, reading, writing, speaking), which map
            to a CLB/NCLC level. Your lowest ability across the four skills
            typically sets your usable level for CRS language points.
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            The tables below are simplified reference ranges used by this
            site&apos;s calculator. They are{' '}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              estimates to verify on Canada.ca
            </span>
            ; official equivalencies, test validity, and accepted score
            combinations change over time.
          </p>
          <CanadaCaReminder topic="the official CLB / NCLC test-equivalency tables" />
        </section>

        {/* Conversion tables */}
        <section className="mb-8">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4 tracking-tight">
            Test score to CLB / NCLC conversion (CLB 4 – CLB 10+)
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4 leading-relaxed">
            Ranges are per skill. CLB 10+ means CLB 10 or higher (the top tier
            for CRS purposes).
          </p>

          {testTable({
            test: 'IELTS General Training',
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
            test: 'CELPIP-General',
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
            test: 'PTE Core',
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
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider mb-3 tracking-tight">
            How CLB 7 / 9 / 10 unlock CRS points
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6">
              <h4 className="text-sm font-bold text-foreground tracking-tight mb-2">
                CLB 7
              </h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-3 leading-relaxed">
                Strong first-language threshold. CLB 7 across all four abilities is
                commonly the minimum for Federal Skilled Worker eligibility and feeds
                the first-language + education / Canadian-experience
                transferability combinations.
              </p>
              <p className="text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                Unlocks: FSW minimum &amp; transferability combos
              </p>
            </div>
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6">
              <h4 className="text-sm font-bold text-foreground tracking-tight mb-2">
                CLB 9
              </h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-3 leading-relaxed">
                Top-tier first language for core language points. Reaching CLB 9
                across all four skills is often the single biggest language lever —
                it maximizes first-language points and pairs with education for the
                full 25-point transferability combination.
              </p>
              <p className="text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                Unlocks: max first-language points + transferability
              </p>
            </div>
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6">
              <h4 className="text-sm font-bold text-foreground tracking-tight mb-2">
                CLB 10+
              </h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-3 leading-relaxed">
                Highest CRS language tier. No additional CRS points beyond CLB 9 for
                most first-language cells, but keeps you in the top band for draws and
                strengthens any French second-language bonus stack.
              </p>
              <p className="text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                Unlocks: top language band
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-900/10 p-4 sm:p-6">
            <h3 className="text-sm font-bold text-amber-900 dark:text-amber-100 mb-3 tracking-tight">
              French / Francophone bonus (CLB/NCLC 7+)
            </h3>
            <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed mb-3">
              Strong French — CLB/NCLC 7 or higher across all four abilities — can
              unlock the French-language additional-points bonus (up to 50 points in
              this simplified grid) and Francophone-targeted Express Entry draws and
              provincial streams. Bilingual candidates (strong English + strong
              French) may stack both language bonuses where the grid allows.
            </p>
            <CanadaCaReminder topic="French-language bonus and Francophone stream requirements" />
          </div>

          <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Skill-transferability combinations award up to 25 points each (block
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
        <section className="mb-8 rounded-xl border border-blue-200 dark:border-blue-800/50 bg-blue-50 dark:bg-blue-900/10 p-4 sm:p-6">
          <h3 className="text-sm font-bold text-blue-900 dark:text-blue-100 mb-3 tracking-tight">
            Next steps &amp; related guides
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/calculator"
              className="block rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 sm:p-4 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
            >
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 block mb-1">
                CRS Calculator
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                Estimate your CRS score → /calculator
              </span>
            </Link>
            <Link
              href="/guides/crs-score-breakdown"
              className="block rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 sm:p-4 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
            >
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 block mb-1">
                CRS Score Breakdown
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                Core / Spouse / Transferability / Additional points
              </span>
            </Link>
            <Link
              href="/guides/lmia-job-offer-and-french-bonus"
              className="block rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 sm:p-4 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
            >
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 block mb-1">
                LMIA / Job Offer &amp; French Bonus
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                Additional points for offers &amp; French
              </span>
            </Link>
          </div>
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            All figures are simplified estimates — verify current rules on{' '}
            <CanadaCaLink>Canada.ca</CanadaCaLink> before relying on them.
          </p>
        </section>

        {/* Ad slot 2 — reserved, spaced away from links/buttons */}
        <div className="mb-8 mt-8">
          <AdSlot label="Advertisement" />
        </div>

        {/* Footer disclaimer + badge */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-3">
          <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
            {GUIDE_DISCLAIMER}
          </p>
          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
            Rules last reviewed: {RULE_SET_LAST_REVIEWED}
          </span>
        </div>

        <div className="mt-8">
          <CalculatorCta />
        </div>
      </main>
    </div>
  );
}
