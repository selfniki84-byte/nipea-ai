/**
 * @fileoverview SEO guide: Express Entry vs PNP — 2027–2029 Immigration Levels Plan.
 *
 * Original, thorough, scannable educational guide covering CEC vs FSW vs FST vs
 * PNP (including PNP nomination = +600 CRS points and provincial stream checks),
 * 2027–2029 Immigration Levels Plan context (~380,000 annual PR target,
 * regional/PNP/Francophone emphasis, temporary-to-PR transitions), and practical
 * scenarios mapping applicant profiles to pathways — plus cross-links to
 * /calculator and /guides/crs-score-breakdown.
 *
 * Static / server-rendered: no `use client`, no data fetching, no server data
 * storage. Safe for AdSense (CLS-safe reserved ad slots spaced away from links/buttons).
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
    'Express Entry vs PNP vs 2027–2029 Immigration Levels Plan — Canada PR Pathways',
  description:
    'Compare CEC, FSW, FST, and Provincial Nominee Programs for Canada PR. Learn how PNP nomination = +600 CRS points, how provincial stream checks work, and how the 2027–2029 Immigration Levels Plan (~380,000 annual PR target, regional/PNP/Francophone emphasis) affects your pathway. Not legal advice — verify on Canada.ca.',
  alternates: {
    canonical: `${SITE_URL}/guides/express-entry-vs-pnp-levels-plan`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/guides/express-entry-vs-pnp-levels-plan`,
    title:
      'Express Entry vs PNP vs 2027–2029 Immigration Levels Plan — Canada PR Pathways',
    description:
      'Compare CEC, FSW, FST, and Provincial Nominee Programs for Canada PR. Learn how PNP nomination = +600 CRS points, how provincial stream checks work, and how the 2027–2029 Immigration Levels Plan (~380,000 annual PR target, regional/PNP/Francophone emphasis) affects your pathway. Not legal advice — verify on Canada.ca.',
  },
};

// ---------------------------------------------------------------------------
// Page (static, server-rendered)
// ---------------------------------------------------------------------------

export default function ExpressEntryVsPnpPage() {
  return (
    <div className="flex flex-col flex-1 bg-zinc-50 dark:bg-zinc-900 font-sans">
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 focus:outline-none"
      >
        <GuideHeader
          title="Express Entry vs PNP: Choosing Your Canada PR Pathway"
          subtitle="Compare CEC, FSW, FST, and Provincial Nominee Programs, understand how PNP nomination adds +600 CRS points, and map your profile to a pathway using the calculator."
        />
        {/* Intro */}
        <section className="mb-8">
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4">
            Canada offers several routes to permanent residence. The main federal
            Express Entry programs — Canadian Experience Class (CEC), Federal
            Skilled Worker (FSW), and Federal Skilled Trades (FST) — run alongside
            Provincial Nominee Programs (PNP), which let provinces nominate
            candidates who meet local labour-market needs.
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            This guide compares those pathways, explains how a provincial
            nomination adds <span className="font-semibold text-zinc-900 dark:text-zinc-100">+600 CRS points</span>
            in Express Entry, walks through provincial stream checks, and shows how
            to test each scenario in{' '}
            <a
              href="/calculator"
              className="font-medium text-blue-600 dark:text-blue-400 underline hover:text-blue-500 dark:hover:text-blue-300"
            >
              /calculator
            </a>
            . All figures are simplified estimates —{' '}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              verify current program rules on Canada.ca
            </span>
            .
          </p>
        </section>

        {/* CEC vs FSW vs FST vs PNP */}
        <section className="mb-8">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4 tracking-tight">
            CEC vs FSW vs FST vs PNP at a glance
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4 leading-relaxed">
            All four pathways can lead to permanent residence. Express Entry
            programs rank candidates by CRS score; PNPs add a provincial
            nomination layer on top.
          </p>

          <div className="mb-8 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6">
            <h3 className="text-sm font-bold text-foreground tracking-tight mb-3">
              Canadian Experience Class (CEC)
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-2">
              For people with skilled Canadian work experience.
            </p>
            <ul className="list-disc list-inside space-y-1 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              <li>
                Skilled (NOC TEER 0–3) work experience in Canada — at least 1 year
                in the last 3 years.
              </li>
              <li>No education requirement (education only adds points).</li>
              <li>No job offer required.</li>
              <li>Assessed through Express Entry using CRS.</li>
            </ul>
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Best for: temporary residents (students, workers) already in Canada.
              {' '}
              <CanadaCaReminder topic="CEC eligibility requirements" />
            </p>
          </div>

          <div className="mb-8 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6">
            <h3 className="text-sm font-bold text-foreground tracking-tight mb-3">
              Federal Skilled Worker (FSW)
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-2">
              For skilled workers with foreign experience — no Canadian experience needed.
            </p>
            <ul className="list-disc list-inside space-y-1 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              <li>At least 1 year of continuous skilled (NOC TEER 0–3) work — Canadian or foreign.</li>
              <li>Language: CLB 7 in English or French across all four abilities.</li>
              <li>Education: Canadian credential or foreign credential + ECA.</li>
              <li>Must score 67+ on the FSW points grid (selection factors) to enter the pool.</li>
              <li>No job offer required (a valid offer adds CRS points).</li>
            </ul>
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Best for: skilled workers applying from outside Canada or without
              Canadian experience. {' '}
              <CanadaCaReminder topic="FSW selection factors and minimum 67 points" />
            </p>
          </div>

          <div className="mb-8 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6">
            <h3 className="text-sm font-bold text-foreground tracking-tight mb-3">
              Federal Skilled Trades (FST)
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-2">
              For people qualified in a skilled trade.
            </p>
            <ul className="list-disc list-inside space-y-1 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              <li>At least 2 years of full-time work experience in a skilled trade within the last 5 years.</li>
              <li>Meet job requirements for that trade under NOC.</li>
              <li>Either a valid full-time job offer for at least 1 year, or a certificate of qualification from a Canadian province/territory.</li>
              <li>Language: CLB 5 speaking/listening, CLB 4 reading/writing (English or French).</li>
            </ul>
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Best for: tradespeople (electricians, welders, plumbers, etc.).
              {' '}
              <CanadaCaReminder topic="FST trade certificate and job-offer requirements" />
            </p>
          </div>

          <div className="mb-8 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6">
            <h3 className="text-sm font-bold text-foreground tracking-tight mb-3">
              Provincial Nominee Programs (PNP)
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-2">
              Provinces and territories nominate candidates who fit local needs.
            </p>
            <ul className="list-disc list-inside space-y-1 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              <li>Each province sets its own streams, eligibility, and selection criteria.</li>
              <li>Some streams are aligned with Express Entry; others are base (non-Express Entry) streams.</li>
              <li>A provincial nomination certificate adds <b className="text-zinc-900 dark:text-zinc-100">600 CRS points</b> in Express Entry — effectively guaranteeing an ITA in the next eligible draw.</li>
              <li>Nominees must still apply to IRCC for permanent residence after nomination.</li>
            </ul>
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Best for: candidates with a connection to a province (job offer,
              prior study/work there, or skills the province needs).
              {' '}
              <CanadaCaReminder topic="provincial nominee program streams and nomination process" />
            </p>
          </div>
        </section>

        {/* PNP nomination +600 CRS */}
        <section className="mb-8">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4 tracking-tight">
            How PNP nomination = +600 CRS points works
          </h2>
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6 mb-4">
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
              When a province nominates you through an Express Entry-aligned
              stream, IRCC adds a nomination bonus to your Express Entry profile:
            </p>
            <table className="w-full text-sm border-collapse border border-zinc-200 dark:border-zinc-800 mb-3">
              <thead>
                <tr>
                  <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">Item</th>
                  <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-right text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">CRS points</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">Your base CRS score (without nomination)</td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">e.g. 350</td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">Provincial nomination bonus</td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">+600</td>
                </tr>
                <tr>
                  <td className="text-zinc-700 dark:text-zinc-300 p-3">Total CRS after nomination</td>
                  <td className="text-right font-mono font-semibold text-zinc-800 dark:text-zinc-100 p-3">e.g. 950</td>
                </tr>
              </tbody>
            </table>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Because Express Entry draws regularly invite candidates well below
              950, a nomination makes an ITA highly likely in the next eligible
              draw. Total CRS is capped at 1,200. The 600-point bonus is applied
              by IRCC after the province issues the nomination certificate — the
              calculator models this as an additional-points block.
              {' '}
              <CanadaCaReminder topic="provincial nomination CRS points and draw rules" />
            </p>
          </div>

          <div className="rounded-xl border border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-900/10 p-4 sm:p-6">
            <h3 className="text-sm font-semibold text-amber-900 dark:text-amber-100 mb-2">
              Provincial stream checks — what to verify before relying on a stream
            </h3>
            <ul className="list-disc list-inside space-y-1.5 text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
              <li>Stream is currently open and accepting applications.</li>
              <li>Your occupation/NOC TEER matches the stream&apos;s in-demand list.</li>
              <li>Language test results meet the stream&apos;s minimum CLB/NCLC.</li>
              <li>Work-experience and education requirements are met.</li>
              <li>Any job-offer, settlement-funds, or provincial-connection conditions are satisfied.</li>
              <li>Express Entry-aligned vs. base stream — affects processing path and whether you need an Express Entry profile first.</li>
            </ul>
            <p className="mt-2 text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
              Each province publishes its own criteria; check the province&apos;s
              website and <CanadaCaReminder topic="PNP stream eligibility" /> before applying.
            </p>
          </div>
        </section>

        {/* 2027-2029 levels plan */}
        <section className="mb-8">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4 tracking-tight">
            2027–2029 Immigration Levels Plan context
          </h2>
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6 mb-4">
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
              Canada&apos;s 2027–2029 Immigration Levels Plan targets roughly{' '}
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                380,000 new permanent residents per year
              </span>
              , with continued emphasis on:
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              <li>Regional immigration — spreading newcomers beyond major cities.</li>
              <li>Provincial Nominee Programs (PNP) — a growing share of admissions.</li>
              <li>Francophone immigration — targeted French-speaking streams and draws.</li>
              <li>Temporary-to-PR transitions — pathways for people already in Canada on work or study permits, including CEC-aligned routes.</li>
            </ul>
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              What this may mean for candidates: more invitations could flow
              through PNP and CEC-aligned draws, and French-language proficiency
              may carry added weight. Targets are planning figures, not
              guarantees — draw cutoffs and occupation lists change regularly.
              {' '}
              <CanadaCaReminder topic="the 2027–2029 levels plan and current draw patterns" />
            </p>
          </div>
        </section>

        {/* Express Entry category-based selection */}
        <section className="mb-8">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4 tracking-tight">
            Express Entry category-based selection draws
          </h2>
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6 mb-4">
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
              IRCC runs category-based Express Entry draws that target candidates
              in specific occupations or with specific language proficiency,
              rather than ranking the whole pool by CRS score alone. Recent
              categories have included:
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              <li>
                Science, Technology, Engineering, and Math (STEM) occupations.
              </li>
              <li>Healthcare occupations.</li>
              <li>Skilled trades occupations.</li>
              <li>Transport occupations.</li>
              <li>Agriculture and agri-food occupations.</li>
              <li>
                French-language proficiency (strong French across all four
                abilities).
              </li>
            </ul>
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Category-based draws run alongside general and PNP draws — meeting
              a category does not guarantee an ITA, and draw frequency, cutoffs,
              and eligible occupation lists change regularly. Strong French is
              measured in NCLC; see the{' '}
              <a
                href="/guides/clb-nclc-language-conversion-chart"
                className="font-medium text-blue-600 dark:text-blue-400 underline hover:text-blue-500 dark:hover:text-blue-300"
              >
                CLB/NCLC language conversion chart
              </a>
              for how English CLB and French NCLC levels compare.{' '}
              <CanadaCaReminder topic="category-based Express Entry draw eligibility" />
            </p>
          </div>
        </section>

        {/* Practical scenarios */}
        <section className="mb-8">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4 tracking-tight">
            Practical scenarios: match your profile to a pathway
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4">
            Use these examples to see where your situation fits, then test the
            numbers in{' '}
            <a
              href="/calculator"
              className="font-medium text-blue-600 dark:text-blue-400 underline hover:text-blue-500 dark:hover:text-blue-300"
            >
              /calculator
            </a>
            .
          </p>

          <table className="w-full text-sm border-collapse border border-zinc-200 dark:border-zinc-800 mb-6">
            <thead>
              <tr>
                <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">Profile</th>
                <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">Likely fit</th>
                <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">Why</th>
                <th scope="col" className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 p-3">How to test in /calculator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              <tr>
                <td className="text-zinc-700 dark:text-zinc-300 p-3 font-semibold">1 year of skilled Canadian work, studying or working in Canada now</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">CEC (Express Entry)</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">Canadian experience is the core requirement; no job offer needed.</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">Enter Canadian work experience, education, language; see CRS estimate.</td>
              </tr>
              <tr>
                <td className="text-zinc-700 dark:text-zinc-300 p-3 font-semibold">Skilled worker, foreign experience, no Canadian ties</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">FSW (Express Entry)</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">Foreign skilled experience qualifies; needs CLB 7 and ECA if educated abroad.</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">Enter foreign work, education/ECA, language; check 67-point FSW grid and CRS.</td>
              </tr>
              <tr>
                <td className="text-zinc-700 dark:text-zinc-300 p-3 font-semibold">Qualified tradesperson with a trade certificate or job offer</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">FST (Express Entry)</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">Trade experience plus certificate of qualification or 1-year job offer.</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">Enter trade work experience and language; note trade certificate adds transferability points.</td>
              </tr>
              <tr>
                <td className="text-zinc-700 dark:text-zinc-300 p-3 font-semibold">Lower CRS but a province wants your skills</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">PNP (Express Entry-aligned)</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">Nomination adds +600 CRS points, dominating the score.</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">Run base CRS first, then model +600 additional points for nomination.</td>
              </tr>
              <tr>
                <td className="text-zinc-700 dark:text-zinc-300 p-3 font-semibold">French speaker, CLB 7+ in all four abilities</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">FSW/CEC + French bonus, Francophone streams</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">French-language bonus up to 50 points; Francophone-targeted PNP streams and draws.</td>
                <td className="text-zinc-600 dark:text-zinc-400 p-3">Enter French language levels; see French bonus in additional points.</td>
              </tr>
            </tbody>
          </table>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            These are simplified illustrations, not eligibility determinations.
            Program rules, draw cutoffs, and occupation lists change —{' '}
            <CanadaCaReminder topic="current program and draw requirements" />
          </p>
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
                Core, Spouse, Transferability &amp; Additional points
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
          </div>
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            All figures are simplified estimates — verify current rules on{' '}
            <CanadaCaLink>Canada.ca</CanadaCaLink> before relying on them.
          </p>
        </section>

        {/* Ad slot 1 */}
        <div className="mb-8 mt-8">
          <AdSlot label="Advertisement" />
        </div>

        {/* CTA */}
        <section className="mb-8">
          <div className="rounded-xl border border-blue-200 dark:border-blue-800/50 bg-blue-50 dark:bg-blue-900/10 p-4 sm:p-6">
            <h3 className="text-sm font-bold text-blue-900 dark:text-blue-100 mb-1 tracking-tight">
              Try the calculator
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
              Enter your age, education, language levels, and work experience to
              compare Express Entry vs PNP outcomes and get prioritized next steps.
            </p>
            <CalculatorCta />
          </div>
        </section>

        {/* Ad slot 2 */}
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
