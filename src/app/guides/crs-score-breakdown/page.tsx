/**
 * @fileoverview SEO guide: Canada CRS score breakdown (Express Entry).
 *
 * Original, thorough, scannable educational guide covering the four CRS
 * point blocks (Core/Human Capital, Spouse/Common-law, Skill Transferability,
 * Additional Points), practical ways to boost points, 2027–2029 Immigration
 * Levels Plan context, and Canada.ca verification reminders — with CTAs to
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
    'Canada CRS Score Breakdown — Core, Spouse, Transferability & Additional Points',
  description:
    'Learn how Express Entry CRS points are calculated: Core/Human Capital, spouse factors, skill transferability, and additional points. Includes practical ways to boost your score and 2027–2029 Immigration Levels Plan context (~380,000 annual PR target). Verify official rules on Canada.ca. Not legal advice.',
  alternates: {
    canonical: `${SITE_URL}/guides/crs-score-breakdown`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/guides/crs-score-breakdown`,
    title:
      'Canada CRS Score Breakdown — Core, Spouse, Transferability & Additional Points',
    description:
      'Learn how Express Entry CRS points are calculated: Core/Human Capital, spouse factors, skill transferability, and additional points. Includes practical ways to boost your score and 2027–2029 Immigration Levels Plan context (~380,000 annual PR target). Verify official rules on Canada.ca. Not legal advice.',
  },
};

// ---------------------------------------------------------------------------
// Page (static, server-rendered)
// ---------------------------------------------------------------------------

export default function CrsScoreBreakdownPage() {
  return (
    <div className="flex flex-col flex-1 bg-zinc-50 dark:bg-zinc-900 font-sans">
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 focus:outline-none"
      >
        <GuideHeader
          title="Canada CRS Score Breakdown: How Express Entry Points Are Calculated"
          subtitle="Understand the four CRS point blocks, how spouse factors and skill transferability work, and practical ways to boost your score before you enter the pool."
        />
        {/* Intro */}
        <section className="mb-8">
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4">
            The Comprehensive Ranking System (CRS) is the points system IRCC uses
            to rank Express Entry candidates. The maximum score is{' '}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              1,200 points
            </span>
            , and candidates with the highest scores receive Invitations to
            Apply (ITAs) in draws that typically happen every few weeks.
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            This guide breaks down where points come from —{' '}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              Core / Human Capital
            </span>,{' '}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              Spouse / Common-law
            </span>,{' '}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              Skill Transferability
            </span>, and{' '}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              Additional Points
            </span>
            — plus realistic ways to improve your score. All figures below
            follow the simplified grid used by this site&apos;s calculator and are
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              estimates to verify on Canada.ca
            </span>
            ; official point values and draw cutoffs change over time.
          </p>
        </section>

        {/* Four blocks */}
        <section className="mb-8">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4 tracking-tight">
            The four CRS point blocks
          </h2>

          {/* Core / Human Capital */}
          <div className="mb-8 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6">
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-bold text-foreground tracking-tight">
                Core / Human Capital
              </h3>
              <span className="ml-auto inline-flex items-center gap-1 rounded-lg border border-blue-200 dark:border-blue-800/50 bg-blue-50 dark:bg-blue-900/10 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:text-blue-400">
                Core factors
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
              Points for the principal applicant&apos;s personal factors: age,
              education, first and second official language, and Canadian work
              experience. With a spouse, the core tables are slightly lower and
              some points shift to the spouse block.
            </p>
            <table className="w-full text-sm border-collapse border border-zinc-200 dark:border-zinc-800">
              <thead>
                <tr>
                  <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
                    Factor
                  </th>
                  <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
                    What counts
                  </th>
                  <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-right text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
                    Simplified max*
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">Age</td>
                  <td className="text-zinc-600 dark:text-zinc-400 p-3">
                    Age at profile submission; points peak in the mid-20s to
                    early 30s and decline after about 32.
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    110
                  </td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">Education</td>
                  <td className="text-zinc-600 dark:text-zinc-400 p-3">
                    Highest completed credential (secondary vs.
                    post-secondary).
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    150
                  </td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">
                    First official language
                  </td>
                  <td className="text-zinc-600 dark:text-zinc-400 p-3">
                    English or French CLB/NCLC per ability (speaking,
                    listening, reading, writing).
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    34
                  </td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">
                    Second official language
                  </td>
                  <td className="text-zinc-600 dark:text-zinc-400 p-3">
                    Your other official language.
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    6
                  </td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">
                    Canadian work experience
                  </td>
                  <td className="text-zinc-600 dark:text-zinc-400 p-3">
                    Skilled (NOC TEER 0–3) work in Canada, up to 5 years.
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    70
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              *Simplified-grid maxima used by this site&apos;s calculator — actual
              IRCC grid values award points per language ability and vary with
              marital status.{' '}
              <CanadaCaReminder topic="the current CRS grid" />
            </p>
          </div>

          {/* Spouse / Common-law */}
          <div className="mb-8 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6">
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-bold text-foreground tracking-tight">
                Spouse / Common-law
              </h3>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
              If you apply with a spouse or common-law partner, part of the
              score moves into this block: the spouse&apos;s education, first
              official language, and Canadian work experience.
            </p>
            <table className="w-full text-sm border-collapse border border-zinc-200 dark:border-zinc-800">
              <thead>
                <tr>
                  <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
                    Factor
                  </th>
                  <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
                    What counts
                  </th>
                  <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-right text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
                    Simplified max*
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">Spouse education</td>
                  <td className="text-zinc-600 dark:text-zinc-400 p-3">
                    Highest completed credential.
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    part of 40
                  </td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">
                    Spouse first language
                  </td>
                  <td className="text-zinc-600 dark:text-zinc-400 p-3">
                    CLB/NCLC per ability.
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    part of 40
                  </td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">
                    Spouse Canadian work experience
                  </td>
                  <td className="text-zinc-600 dark:text-zinc-400 p-3">
                    Skilled Canadian work, up to 5 years.
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    part of 40
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              The combined spouse block is capped at <b className="text-zinc-900 dark:text-zinc-100">40 points</b>
              in this simplified grid. Modeling single vs. with-spouse can
              change which strategy scores higher.{' '}
              <CanadaCaReminder topic="with-spouse CRS tables" />
            </p>
          </div>

          {/* Skill Transferability */}
          <div className="mb-8 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6">
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-bold text-foreground tracking-tight">
                Skill Transferability
              </h3>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
              Bonus points for combinations of factors — e.g. strong language
              plus education, or foreign experience plus Canadian experience.
              Five combinations are scored, each worth up to 25 points.
            </p>
            <table className="w-full text-sm border-collapse border border-zinc-200 dark:border-zinc-800">
              <thead>
                <tr>
                  <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
                    Combination
                  </th>
                  <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
                    Simplified max each*
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">
                    Post-secondary education + strong first language
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    25
                  </td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">
                    Post-secondary education + Canadian work experience
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    25
                  </td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">
                    Foreign work experience + strong first language
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    25
                  </td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">
                    Foreign + Canadian work experience
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    25
                  </td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">
                    Certificate of qualification + strong first language
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    25
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Combined skill-transferability block is capped at{' '}
              <b className="text-zinc-900 dark:text-zinc-100">100 points</b>.
              <CanadaCaReminder topic="skill-transferability rules" />
            </p>
          </div>

          {/* Additional Points */}
          <div className="mb-8 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6">
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-bold text-foreground tracking-tight">
                Additional Points
              </h3>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
              Standalone bonuses that stack on top of the blocks above (unless
              a provincial nomination applies — see below).
            </p>
            <table className="w-full text-sm border-collapse border border-zinc-200 dark:border-zinc-800">
              <thead>
                <tr>
                  <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
                    Factor
                  </th>
                  <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
                    What counts
                  </th>
                  <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-right text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">
                    Simplified points*
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">
                    Provincial nomination (PNP)
                  </td>
                  <td className="text-zinc-600 dark:text-zinc-400 p-3">
                    Nomination certificate from a province/territory.
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    600
                  </td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">
                    Job offer + positive LMIA
                  </td>
                  <td className="text-zinc-600 dark:text-zinc-400 p-3">
                    Valid LMIA-backed offer; TEER determines the value.
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    200 (TEER 0) / 50 (other eligible TEER)
                  </td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">
                    French-language bonus
                  </td>
                  <td className="text-zinc-600 dark:text-zinc-400 p-3">
                    Strong French (CLB/NCLC 7+ across all four abilities).
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    up to 50
                  </td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">Sibling in Canada</td>
                  <td className="text-zinc-600 dark:text-zinc-400 p-3">
                    Sibling who is a Canadian citizen or permanent resident.
                  </td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">
                    15
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              If you have a provincial nomination, this site&apos;s simplified grid
              treats additional points as <b className="text-zinc-900 dark:text-zinc-100">600</b>
              (the nomination dominates). Otherwise job-offer, French, and
              sibling points stack additively. Total CRS is capped at 1,200.
              {' '}
              <CanadaCaReminder topic="additional-points rules and caps" />
            </p>
          </div>
        </section>

        {/* How to boost */}
        <section className="mb-8">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4 tracking-tight">
            Practical ways to boost your CRS score
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4">
            Small gains in the right block can move you into a competitive
            band. High-impact levers, roughly in order of impact:
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            <li>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                Improve your first language.</span>
              Reaching CLB 9+ is often the single biggest lever — retaking IELTS/CELPIP
              (or TEF/TCF for French) can add tens of points.
            </li>
            <li>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                Build Canadian work experience.</span>
              Up to 5 years of skilled (NOC TEER 0–3) Canadian experience scores core
              points and feeds transferability combinations.
            </li>
            <li>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                Add a second official language.</span>
              French CLB 7+ across all four abilities can unlock the French-language
              bonus (up to 50 points) and Francophone-targeted draws/streams.
            </li>
            <li>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                Get a post-secondary credential (with ECA if studied outside Canada).</span>
              Education is worth up to 150 core points and feeds transferability.
            </li>
            <li>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                Secure a valid LMIA-backed job offer.</span>
              Worth 50 points (or 200 for TEER 0 offers) — keep the offer letter,
              LMIA, and NOC TEER documentation ready.
            </li>
            <li>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                Pursue a provincial nomination.</span>
              Worth 600 points in this simplified grid — by far the largest single
              lever, but rules are province-specific.
            </li>
            <li>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                Apply before age points decline.</span>
              Core age points peak in the mid-20s to early 30s and drop after about
              32 (age 47+ earns 0 FSW age points in this simplified grid).
            </li>
            <li>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                Model single vs. with-spouse.</span>
              The with-spouse grid has lower core maxima but adds the spouse block
              (capped at 40) — run both scenarios in the calculator.
            </li>
            <li>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                Use a certificate of qualification or sibling tie.</span>
              A provincial trade certificate feeds transferability; a sibling in
              Canada adds 15 points.
            </li>
          </ul>
        </section>

        {/* Related guides + calculator — scannable cross-links, spaced away from ad slots */}
        <section className="mb-8 rounded-xl border border-blue-200 dark:border-blue-800/50 bg-blue-50 dark:bg-blue-900/10 p-4 sm:p-6">
          <h3 className="text-sm font-bold text-blue-900 dark:text-blue-100 mb-3 tracking-tight">
            Explore related guides
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/guides/country-context"
              className="block rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 sm:p-4 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
            >
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 block mb-1">
                Country Context
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                Origin &amp; residence guidance → /guides/country-context
              </span>
            </Link>
            <Link
              href="/guides/clb-nclc-language-conversion-chart"
              className="block rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 sm:p-4 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
            >
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 block mb-1">
                CLB / NCLC Conversion Chart
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                English CLB vs French NCLC levels
              </span>
            </Link>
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
              href="/guides/express-entry-vs-pnp-levels-plan"
              className="block rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 sm:p-4 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
            >
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 block mb-1">
                Express Entry vs PNP
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                CEC, FSW, FST, PNP &amp; 2027–2029 Levels Plan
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
            <Link
              href="/guides/pr-document-checklist-gckey-eca"
              className="block rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 sm:p-4 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
            >
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 block mb-1">
                PR Document Checklist
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                GCKey, ECA, language tests &amp; 60-day ITA
              </span>
            </Link>
          </div>
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            All figures are simplified estimates — verify current rules on{' '}
            <CanadaCaLink>Canada.ca</CanadaCaLink> before relying on them.
          </p>
        </section>

        {/* 2027-2029 levels plan */}
        <section className="mb-8 rounded-xl border border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-900/10 p-4 sm:p-6">
          <h2 className="text-sm font-bold text-amber-900 dark:text-amber-100 uppercase tracking-wider mb-3 tracking-tight">
            2027–2029 Immigration Levels Plan context
          </h2>
          <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed mb-3">
            Canada&apos;s 2027–2029 Immigration Levels Plan targets roughly{' '}
            <span className="font-semibold text-amber-900 dark:text-amber-100">
              380,000 new permanent residents per year
            </span>
            , with continued emphasis on regional immigration, Provincial Nominee
            Programs (PNP), Francophone immigration, and temporary-to-PR
            transitions (including Canadian Experience Class pathways).
          </p>
          <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
            What this may mean for Express Entry candidates: more invitations
            could flow through PNP and CEC-aligned draws, and French-language
            proficiency may carry added weight. Targets are planning figures,
            not guarantees —{' '}
            <CanadaCaReminder topic="the 2027–2029 levels plan and draw patterns" />
          </p>
        </section>

        {/* Canada.ca reminders */}
        <section className="mb-8">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider mb-3 tracking-tight">
            Verify before you rely on these figures
          </h2>
          <ul className="list-disc list-inside space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            <li>
              CRS grid point values and with-spouse tables —{' '}
              <CanadaCaReminder topic="the official CRS grid" />
            </li>
            <li>
              Express Entry draw cutoffs change every draw and are not encoded
              here — check the latest draw results on Canada.ca.
            </li>
            <li>
              Job offer / LMIA validity rules and NOC TEER classifications —
              points depend on a valid offer meeting IRCC criteria.
            </li>
            <li>
              French-language bonus and Francophone streams — proficiency and
              evidence requirements vary.
            </li>
            <li>
              Provincial nominee program (PNP) streams — each province sets its
              own eligibility and nomination process.
            </li>
          </ul>
        </section>

        {/* Ad slot 1 — reserved, spaced away from links/buttons */}
        <div className="mb-8 mt-8">
          <AdSlot label="Advertisement" />
        </div>

        {/* CTA */}
        <section className="mb-8">
          <div className="rounded-xl border border-blue-200 dark:border-blue-800/50 bg-blue-50 dark:bg-blue-900/10 p-4 sm:p-6">
            <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-1">
              Try the calculator
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
              Enter your age, education, language levels, and work experience to
              see your estimated Core / Spouse / Transferability / Additional
              breakdown and get prioritized next steps.
            </p>
            <CalculatorCta />
          </div>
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
      </main>
    </div>
  );
}
