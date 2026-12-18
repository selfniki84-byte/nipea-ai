/**
 * @fileoverview SEO guide: Express Entry vs PNP — Immigration Levels Plan.
 *
 * Original, thorough, scannable educational guide covering CEC vs FSW vs FST vs
 * PNP, admissions targets and practical scenarios mapping applicant profiles to pathways — plus cross-links to
 * /calculator and /guides/crs-score-breakdown.
 *
 * Static / server-rendered: no `use client`, no data fetching, no server data
 * storage.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

import Link from 'next/link';
import { RelatedGuides } from '@/components/guides/GuideDiscovery';
import { pageMetadata } from '@/lib/page-metadata';
import {
  GuideAdSlot,
  CalculatorCta,
  CanadaCaLink,
  CanadaCaReminder,
  GuideHeader,
  GuideFooterNotice,
  guideLinkClass,
  GuideMain,
  GuideTableScroll,
} from '@/components/guides/GuideShell';

// ---------------------------------------------------------------------------
// Page metadata (SEO)
// ---------------------------------------------------------------------------

export const metadata = pageMetadata(
  '/guides/express-entry-vs-pnp-levels-plan',
  'Express Entry vs PNP and the Immigration Levels Plan',
  'Compare CEC, FSW, FST and provincial nominations, review a Canadian work timeline and distinguish admissions targets from invitation rounds.',
);

// ---------------------------------------------------------------------------
// Page (static, server-rendered)
// ---------------------------------------------------------------------------

export default function ExpressEntryVsPnpPage() {
  return (
    <div className="flex flex-1 flex-col bg-me-bg">
      <GuideMain>
        <GuideHeader
          title="Express Entry vs PNP: Choosing Your Canada PR Pathway"
          subtitle="Compare federal eligibility, provincial nomination and Express Entry ranking before estimating your score."
        />
        {/* Intro */}
        <section className="mb-8">
          <p className="text-me-body text-me-fg-secondary mb-4">
            Canada offers several routes to permanent residence. The main federal
            Express Entry programs — Canadian Experience Class (CEC), Federal
            Skilled Worker (FSW), and Federal Skilled Trades (FST) — run alongside
            Provincial Nominee Programs (PNP), which let provinces nominate
            candidates who meet local labour-market needs.
          </p>
          <p className="text-me-body text-me-fg-secondary">
            This guide shows how the calculator models an accepted provincial
            nomination as <span className="font-semibold text-me-fg">+600 CRS points</span>{' '}
            in Express Entry, walks through provincial stream checks, and shows how
            to test each scenario in{' '}
            <a
              href="/calculator"
              className={guideLinkClass}
            >
              /calculator
            </a>
            . All figures are simplified estimates —{' '}
            <span className="font-semibold text-me-fg">
              verify current program rules on Canada.ca
            </span>
            .
          </p>
          <a className={guideLinkClass} href="#canadian-work-periods">Check Canadian work periods before entering years</a>
        </section>

        {/* CEC vs FSW vs FST vs PNP */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            CEC vs FSW vs FST vs PNP at a glance
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Express Entry ranks eligible candidates. Provincial programs can operate through Express Entry or through a separate application process.
          </p>

          <h3 className="text-me-card-title text-me-fg mb-3">Canadian Experience Class or Federal Skilled Worker?</h3>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Start with where you worked and whether there were gaps. CEC looks for recent skilled work in Canada.
            FSW can count work abroad but requires a continuous stretch in the same primary NOC.
          </p>
          <GuideTableScroll label="Compare CEC and FSW requirements">
            <table className="w-full min-w-[34rem] text-me-secondary text-left [&_th]:p-3 [&_td]:p-3 [&_tr]:border-b [&_tr]:border-me-border">
              <caption className="text-left font-semibold">What to check in your records</caption>
              <thead><tr>
                <th scope="col">Check</th>
                <th scope="col"><a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/canadian-experience-class.html">Canadian Experience Class (CEC)</a></th>
                <th scope="col"><a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/federal-skilled-workers.html?wbdisable=true">Federal Skilled Worker (FSW)</a></th>
              </tr></thead>
              <tbody>
                <tr>
                  <th scope="row">Skilled work (TEER 0–3)</th>
                  <td>At least one year full-time or equivalent part-time in Canada in the past three years. Work must be authorized under temporary resident status. You can combine eligible jobs across NOCs. For remote work you must be physically in Canada working for a Canadian employer.</td>
                  <td>At least one continuous year full-time or equivalent part-time in the same primary NOC within ten years, in Canada or abroad.</td>
                </tr>
                <tr>
                  <th scope="row">Student work and exclusions</th>
                  <td>Exclude full-time study work including co-op and ordinarily self-employment. Check IRCC’s <a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/canadian-experience-class.html">limited exception for physicians providing publicly funded services</a>.</td>
                  <td>Paid, continuous student work can count if it meets all other conditions.</td>
                </tr>
                <tr>
                  <th scope="row">Each language ability</th>
                  <td>TEER 0–1 requires CLB or NCLC 7. TEER 2–3 requires 5.</td>
                  <td>CLB or NCLC 7 in your first official language.</td>
                </tr>
                <tr>
                  <th scope="row">Education</th>
                  <td>No minimum.</td>
                  <td>Canadian secondary school credential or higher, or a completed foreign equivalent with an immigration ECA. See the <a className={guideLinkClass} href="/guides/pr-document-checklist-gckey-eca">document checklist</a>.</td>
                </tr>
                <tr>
                  <th scope="row">Proof of funds</th>
                  <td>Exempt under CEC.</td>
                  <td>Generally required unless you are both authorized to work in Canada and have a valid job offer under IRCC rules.</td>
                </tr>
              </tbody>
            </table>
          </GuideTableScroll>
          <div className="my-6 space-y-3 text-me-body text-me-fg-secondary">
            <p>For either program, match the NOC lead statement and most main duties. A job title alone is insufficient. Count 1,560 paid hours over at least a year, with a combined limit of 30 hours per week across jobs. Even with overtime, six months can only give you six months of credit.</p>
            <p>Exclude unpaid work. Certain non-wage compensation from Canadian entities can qualify for university professors and lecturers in NOC 41200. Check the <Link className={guideLinkClass} href="/updates/express-entry-researcher-changes-2026">researcher update</Link> before counting a payment. This exception does not cover researchers or students generally.</p>
            <p>Both programs require admissibility and intent to live outside Quebec. Quebec work can count for CEC if you can show you plan to settle elsewhere.</p>
            <p>
              Compare employer letters, pay records and permit dates. Seven months at one employer and five at another with a gap
              do not make a continuous FSW year. Check each Canadian period separately for CEC and look for an earlier uninterrupted year abroad for FSW.
            </p>
            <p>
              A continuous year in one skilled Canadian occupation after graduation could support both programs if you meet each set of requirements.
              Check all four <a className={guideLinkClass} href="/guides/clb-nclc-language-conversion-chart">language benchmarks</a> against the applicable minimums.
              Use CLB for English and NCLC for French in speaking, listening, reading and writing.
              After meeting FSW minimums, you need at least 67 out of 100 selection points across language, education, work experience, age, arranged employment and adaptability. This is separate from your <a className={guideLinkClass} href="/guides/crs-score-breakdown">CRS ranking score</a>.
              A work permit alone does not establish the <a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/proof-funds.html">proof of funds exception</a>. Use that page for current family-size amounts. If exempt and prompted to upload proof, submit a letter explaining your CEC application or both grounds for the FSW exemption.
            </p>
            <p>
              Once you’ve checked eligibility, try a <a className={guideLinkClass} href="/guides/clb-9-crs-score-improvement">CLB 9 scenario</a>.
              Use the <a className={guideLinkClass} href="/guides/compare-crs-with-cec-draws">historical CEC example</a> to interpret the <a className={guideLinkClass} href="/draws">draw tracker</a>.
              Past rounds cannot guarantee an invitation.
            </p>
          </div>

          <div className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-fg mb-3">
              Federal Skilled Trades (FST)
            </h3>
            <p className="text-me-body text-me-fg-secondary mb-2">
              For people qualified in a skilled trade.
            </p>
            <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
              <li>At least two years of full-time work or the part-time equivalent in the same eligible trade in the past five years, after qualifying to practise independently.</li>
              <li>Check the NOC duties and employment requirements, including the exception for provincial certification.</li>
              <li>A certificate of qualification in that trade from a competent Canadian provincial, territorial or federal authority, or a qualifying offer of continuous full-time work for at least a year after visa issuance. Check offer conditions and exemptions with IRCC.</li>
              <li>Meet the speaking, listening, reading and writing thresholds in one language (English CLB or French NCLC).</li>
            </ul>
            <p className="mt-2 text-me-body text-me-fg-secondary">
              Best for: tradespeople (electricians, welders, plumbers, etc.).
              {' '}
              <CanadaCaReminder topic="FST trade certificate and job-offer requirements" />
            </p>
          </div>

          <div className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-fg mb-3">
              Provincial Nominee Programs (PNP)
            </h3>
            <p className="text-me-body text-me-fg-secondary mb-2">
              Provinces and territories nominate candidates who fit local needs.
            </p>
            <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
              <li>Check provincial stream requirements and your intention to live in the nominating province.</li>
              <li>Some streams are aligned with Express Entry; others are base (non-Express Entry) streams.</li>
              <li>Meeting stream criteria does not guarantee a nomination. If nominated through Express Entry, check how to accept it in your profile. A base nomination follows a separate process.</li>
              <li>An Express Entry invitation depends on eligibility and rank in the round. You must still apply for permanent residence and receive approval.</li>
            </ul>
            <p className="mt-2 text-me-body text-me-fg-secondary">
              Best for: candidates with a connection to a province (job offer,
              prior study/work there, or skills the province needs).
              {' '}
              <CanadaCaReminder topic="provincial nominee program streams and nomination process" />
            </p>
          </div>
        </section>

        <section id="canadian-work-periods" className="mb-8 scroll-mt-24 space-y-4 text-me-body text-me-fg-secondary [&_h3]:font-semibold">
          <h2 className="text-me-section-title text-me-fg">Which Canadian work periods should you check for Express Entry?</h2>
          <p>Before entering years, draw a line each time your study status, work location, hours, duties or permission to work changed. Keep one calendar even if you have several employers.</p>
          <p>Keep three columns for the same dates. A week can matter differently in each.</p>
          <p><a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/canadian-experience-class.html">Canadian Experience Class (CEC)</a> requires at least one year of qualifying work in Canada in the preceding three years. Count at most 30 hours per week across all jobs toward 1,560 hours. Exclude work during full-time study.</p>
          <p>For <a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/federal-skilled-workers.html?wbdisable=true">Federal Skilled Worker (FSW)</a>, paid student work may count if continuous and otherwise qualifying, including a match to the primary occupation. Check duties before assigning a NOC code. A title alone cannot establish it.</p>
          <p>For Canadian work under <a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-application-management-system/current.html">CRS instructions, section 15.1</a>, look back ten years. Exclude unauthorized work and periods of full-time study. Extra hours cannot create extra calendar time. Duration alone does not establish high-wage points.</p>
          <p>In this fictional example, Sam worked on site in Ottawa throughout 2025’s spring term and the following weeks. All jobs below paid hourly wages. Each question remains open until the records and applicable rules agree.</p>
          <div className="break-inside-avoid space-y-2">
            <h3>April 7 to May 4, 2025 · Full-time study</h3>
            <p>At Cedar Desk, Sam tested software and logged defects for 15 hours a week. Sam has a study permit and class schedule but still needs to check the work conditions.</p>
            <ul className="list-disc pl-5">
              <li><strong>CEC</strong> — Exclude these weeks of full-time study.</li>
              <li><strong>FSW</strong> — Check student work rules and whether pay and duties continued across completion.</li>
              <li><strong>CRS</strong> — Exclude these same weeks under the CRS full-time study rule.</li>
            </ul>
          </div>
          <div className="break-inside-avoid space-y-2">
            <h3>May 5 to June 1 · After completion</h3>
            <p>Same desk and testing duties, now 30 hours weekly. Sam has a completion letter dated May 4 and an open work permit covering May 5 through June 29.</p>
            <ul className="list-disc pl-5">
              <li><strong>CEC</strong> — Verify permit conditions and match the duties to the occupation’s lead statement and main duties.</li>
              <li><strong>FSW</strong> — Request a letter confirming the change in hours and any break between shifts.</li>
              <li><strong>CRS</strong> — Check the occupation’s TEER category and confirm the work location and dates with payroll.</li>
            </ul>
          </div>
          <div className="break-inside-avoid space-y-2">
            <h3>June 2 to 29 · Two employers</h3>
            <p>Sam tested software for Cedar Desk for 20 hours and reproduced bugs for Birch Lab for 15 hours each week. Check both jobs against the same open permit.</p>
            <ul className="list-disc pl-5">
              <li><strong>CEC</strong> — Obtain both timesheets. In each of four weeks, 20 + 15 = 35 hours. At most 30 per week could count, subject to the other checks.</li>
              <li><strong>FSW</strong> — Compare both sets of duties with the primary occupation before joining them.</li>
              <li><strong>CRS</strong> — Mark each week once. Moving the Birch shifts to July instead would change the calendar and require a fresh authorization check.</li>
            </ul>
          </div>
          <div className="break-inside-avoid space-y-2">
            <h3>June 30 to July 27 · Evidence gap</h3>
            <p>Only Cedar Desk remained. Sam kept the tester title but spent 30 hours weekly scheduling staff. An application receipt is the only record for this interval. Authorization remains unresolved. Missing proof alone does not establish ineligibility.</p>
            <ul className="list-disc pl-5">
              <li><strong>CEC</strong> — Seek evidence of authorization for every date before relying on the period.</li>
              <li><strong>FSW</strong> — Even with authorization confirmed, would scheduling still match the primary occupation?</li>
              <li><strong>CRS</strong> — Hold this entry pending both a duties review and the missing status records.</li>
            </ul>
          </div>
          <h3>Build the evidence file</h3>
          <p>Gather employer letters with dates, responsibilities, weekly hours and pay. Cross-check pay slips or tax records, worksite logs, permits and study completion evidence. These are supporting examples. Follow your official application checklist for required documents. See the <a className={guideLinkClass} href="/guides/pr-document-checklist-gckey-eca">document guide</a> for letter details.</p>
          <p>Never infer authorization from graduation, a first shift or an application receipt alone. If status is unclear, you worked for yourself or you may need a special measure, seek advice from an authorized immigration professional before relying on those weeks.</p>
          <p>Review the <a className={guideLinkClass} href="/methodology">model limits</a>, then enter supported years in the <a className={guideLinkClass} href="/calculator">calculator</a>. Keep uncertain periods on your calendar for follow-up.</p>
        </section>

        <GuideAdSlot id="guide-body-1" />

        {/* PNP nomination +600 CRS */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            How the calculator models an Express Entry nomination
          </h2>
          <div className="bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card mb-4">
            <p className="text-me-body text-me-fg-secondary mb-3">
              This example assumes an accepted Express Entry nomination and no other additional points.
            </p>
            <table className="w-full text-me-secondary border-collapse border border-me-border mb-3">
              <thead>
                <tr>
                  <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">Item</th>
                  <th scope="col" className="border-b border-me-border bg-me-surface text-right text-me-secondary font-semibold text-me-fg p-2 sm:p-3">CRS points</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">Subtotal before additional points</th>
                  <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">e.g. 350</td>
                </tr>
                <tr>
                  <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">Provincial nomination bonus</th>
                  <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">+600</td>
                </tr>
                <tr>
                  <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">Total CRS after nomination</th>
                  <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">e.g. 950</td>
                </tr>
              </tbody>
            </table>
            <p className="text-me-body text-me-fg-secondary">
              The calculator replaces the additional block with 600. If your original 350 already included 15 additional points, the estimate would be 350 − 15 + 600 = 935. Neither example predicts an invitation.{' '}
              <CanadaCaReminder topic="provincial nomination CRS points and draw rules" />
            </p>
          </div>

          <div className="rounded-me-lg border border-me-warning-border bg-me-warning-bg p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-warning-fg mb-2">
              Provincial stream checks — what to verify before relying on a stream
            </h3>
            <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-warning-fg">
              <li>Stream is currently open and accepting applications.</li>
              <li>Your occupation/NOC TEER matches the stream&apos;s in-demand list.</li>
              <li>Language test results meet the stream&apos;s minimum CLB/NCLC.</li>
              <li>Work-experience and education requirements are met.</li>
              <li>Any job-offer, settlement-funds, or provincial-connection conditions are satisfied.</li>
              <li>Express Entry-aligned vs. base stream — affects processing path and whether you need an Express Entry profile first.</li>
            </ul>
            <p className="mt-2 text-me-body text-me-warning-fg">
              Check the province’s current requirements before applying.{' '}
              <CanadaCaReminder topic="PNP stream eligibility" />
            </p>
          </div>
        </section>

        {/* Levels plan */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            How to read the Immigration Levels Plan
          </h2>
          <div className="bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card mb-4">
            <p className="text-me-body text-me-fg-secondary mb-3">
              Admission targets describe how many people Canada plans to welcome as permanent residents.
              They do not set the number of invitations or predict a draw cutoff.{' '}
              <CanadaCaReminder topic="the current levels plan and invitation rounds" />
            </p>
          </div>
        </section>

        <GuideAdSlot id="guide-body-2" />

        {/* Express Entry category-based selection */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Express Entry category-based selection draws
          </h2>
          <div className="bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card mb-4">
            <p className="text-me-body text-me-fg-secondary mb-3">
              A round can rank candidates within a particular category. Read the instructions for that round to check the criteria and the number of invitations.
            </p>
            <p className="mt-3 text-me-body text-me-fg-secondary">
              Category-based draws run alongside general and PNP draws — meeting
              a category does not guarantee an ITA, and draw frequency, cutoffs,
              and eligible occupation lists change regularly. Strong French is
              measured in NCLC; see the{' '}
              <a
                href="/guides/clb-nclc-language-conversion-chart"
                className={guideLinkClass}
              >
                CLB/NCLC language conversion chart
              </a>{' '}
              for how English CLB and French NCLC levels compare.{' '}
              <CanadaCaReminder topic="category-based Express Entry draw eligibility" />
            </p>
          </div>
        </section>

        {/* Practical scenarios */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Practical scenarios: match your profile to a pathway
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Use these examples to see where your situation fits, then test the
            numbers in{' '}
            <a
              href="/calculator"
              className={guideLinkClass}
            >
              /calculator
            </a>
            .
          </p>

          <div className="mb-6">
            <GuideTableScroll label="Practical profile examples">
              <table className="w-full min-w-[34rem] text-me-secondary border-collapse border border-me-border">
                <thead>
                  <tr>
                    <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">Profile</th>
                    <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">Likely fit</th>
                    <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">Why</th>
                    <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">How to test in /calculator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-me-border">
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">1 year of skilled Canadian work, studying or working in Canada now</th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">CEC (Express Entry)</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">Canadian experience is the core requirement; no job offer needed.</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">Enter Canadian work experience, education, language; see CRS estimate.</td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">Skilled worker, foreign experience, no Canadian ties</th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">FSW (Express Entry)</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">Check work duties, language thresholds and any foreign credential assessment.</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">Check FSW selection factors separately from your CRS estimate.</td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">Qualified tradesperson with a trade certificate or job offer</th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">FST (Express Entry)</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">Verify the trade, work history, language and certificate or offer.</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">Check certificate and language combinations. The calculator leaves the offer route unassessed.</td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">Lower CRS but a province wants your skills</th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">PNP (Express Entry-aligned)</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">Check the provincial stream and Express Entry eligibility.</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">Compare estimates with and without an accepted nomination.</td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">French speaker, NCLC 7+ in all four abilities</th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">FSW/CEC + French bonus, Francophone streams</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">Check the English results and the criteria for each stream or round.</td>
                    <td className="text-me-fg-secondary p-2 sm:p-3">Enter French language levels; see French bonus in additional points.</td>
                  </tr>
                </tbody>
              </table>
            </GuideTableScroll>
          </div>

          <p className="text-me-body text-me-fg-secondary">
            These are simplified illustrations, not eligibility determinations.
            Program rules, draw cutoffs, and occupation lists change —{' '}
            <CanadaCaReminder topic="current program and draw requirements" />
          </p>
        </section>

        <RelatedGuides current="pathways">
          <p className="mt-3 text-me-body text-me-fg-secondary">
            All figures are simplified estimates — verify current rules on{' '}
            <CanadaCaLink>Canada.ca</CanadaCaLink> before relying on them.
          </p>
        </RelatedGuides>

        {/* CTA */}
        <section className="mb-8">
          <div className="rounded-me-lg border border-me-info-border bg-me-info-bg p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-fg mb-1">
              Try the calculator
            </h3>
            <p className="text-me-body text-me-fg-secondary mb-3">
              Enter your age, education, language levels, and work experience to
              compare Express Entry vs PNP outcomes and get prioritized next steps.
            </p>
            <CalculatorCta nested />
          </div>
        </section>

        {/* Footer disclaimer + badge */}
        <GuideFooterNotice />
      </GuideMain>
    </div>
  );
}
