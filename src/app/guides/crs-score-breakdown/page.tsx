/**
 * @fileoverview SEO guide: Canada CRS score breakdown (Express Entry).
 *
 * Original, thorough, scannable educational guide covering the four CRS
 * point blocks (Core/Human Capital, Spouse/Common-law, Skill Transferability,
 * Additional Points), practical ways to boost points, Immigration
 * Levels Plan context, and Canada.ca verification reminders — with CTAs to
 * /calculator.
 *
 * Static / server-rendered: no `use client`, no data fetching, no server data
 * storage.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

import { RelatedGuides } from '@/components/guides/GuideDiscovery';
import { pageMetadata } from '@/lib/page-metadata';
import {
  GuideAdSlot,
  CalculatorCta,
  CanadaCaLink,
  CanadaCaReminder,
  GuideHeader,
  GuideFooterNotice,
  GuideMain,
  GuideTableScroll,
  guideLinkClass,
} from '@/components/guides/GuideShell';

// ---------------------------------------------------------------------------
// Page metadata (SEO)
// ---------------------------------------------------------------------------

export const metadata = pageMetadata(
  '/guides/crs-score-breakdown',
  'Express Entry CRS Score Breakdown',
  'See how Express Entry points add up. Check your evidence, compare one change at a time and interpret a past round with a printable worksheet.',
);

// ---------------------------------------------------------------------------
// Page (static, server-rendered)
// ---------------------------------------------------------------------------

export default function CrsScoreBreakdownPage() {
  return (
    <div className="flex flex-1 flex-col bg-me-bg">
      <GuideMain>
        <GuideHeader
          title="Canada CRS Score Breakdown: How Express Entry Points Are Calculated"
          subtitle="Understand the four CRS point blocks, how spouse factors and skill transferability work, and ways to explore changes to your score before you enter the pool."
        />
        {/* Intro */}
        <section className="mb-8">
          <p className="text-me-body text-me-fg-secondary mb-4">
            The Comprehensive Ranking System (CRS) ranks eligible Express Entry candidates.
            This calculator models a maximum of 1,270 points. An invitation depends on
            the criteria and rank required in a particular round.
            See the{' '}
            <a href="/methodology#example" className={guideLinkClass}>worked graduate example</a>{' '}
            for a step-by-step calculation. <a className={guideLinkClass} href="#after-estimate">Review your estimate</a> or{' '}
            <a className={guideLinkClass} href="#improve">compare two changes from the same starting score</a>.
          </p>
          <p className="text-me-body text-me-fg-secondary">
            This guide breaks down where points come from —{' '}
            <span className="font-semibold text-me-fg">
              Core / Human Capital
            </span>,{' '}
            <span className="font-semibold text-me-fg">
              Spouse / Common-law
            </span>,{' '}
            <span className="font-semibold text-me-fg">
              Skill Transferability
            </span>, and{' '}
            <span className="font-semibold text-me-fg">
              Additional Points
            </span>{' '}
            — plus realistic ways to improve your score. All figures below
            follow the simplified grid used by this site&apos;s calculator and are{' '}
            <span className="font-semibold text-me-fg">
              estimates to verify on Canada.ca
            </span>
            ; official point values and draw cutoffs change over time.
          </p>
        </section>

        {/* Four blocks */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            The four CRS point blocks
          </h2>

          {/* Core / Human Capital */}
          <div className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
            <div className="mb-3 flex flex-wrap items-center gap-me-compact">
              <h3 className="text-me-card-title text-me-fg">
                Core / Human Capital
              </h3>
              <span className="inline-flex items-center gap-1 rounded-me border border-me-info-border bg-me-info-bg px-2 py-0.5 text-me-caption font-semibold text-me-info-fg">
                Core factors
              </span>
            </div>
            <p className="text-me-body text-me-fg-secondary mb-3">
              Points for the principal applicant&apos;s personal factors: age,
              education, official languages and labour market integration. The model allows up to 570 core points alone or 530 with an accompanying spouse or common-law partner.
            </p>
            <GuideTableScroll label="Core / Human Capital">
              <table className="w-full min-w-[28rem] text-me-secondary border-separate border-spacing-0 border border-me-border">
                <thead>
                  <tr>
                    <th scope="col" className="sticky left-0 border-r border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                      Factor
                    </th>
                    <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                      What counts
                    </th>
                    <th scope="col" className="border-b border-me-border bg-me-surface text-right text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                      Maximum without spouse*
                    </th>
                  </tr>
                </thead>
                <tbody className="[&_td]:border-b [&_td]:border-me-border [&_th]:border-b [&_th]:border-me-border">
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">Age</th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">
                      Age peaks at 20–29 and declines from 30. At age 45 or older it earns zero. FSW selection uses a separate age grid.
                    </td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      110
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">Education</th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">
                      Highest completed credential (secondary vs.
                      post-secondary).
                    </td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      150
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">
                      First official language
                    </th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">
                      English CLB or French NCLC per ability (speaking,
                      listening, reading, writing).
                    </td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      136
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">
                      Second official language
                    </th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">
                      Your other official language.
                    </td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      24
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">
                      Labour market integration
                    </th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">
                      Higher of eligible Canadian experience (length plus high-wage tier) and a qualifying high-wage offer.
                    </td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      150
                    </td>
                  </tr>
                </tbody>
              </table>
            </GuideTableScroll>
            <p className="mt-3 text-me-body text-me-fg-secondary">
              *Simplified-grid maxima used by this site&apos;s calculator — actual
              IRCC grid values award points per language ability and vary with
              marital status.{' '}
              <a href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html" className={guideLinkClass}>Official CRS grid</a>
            </p>
          </div>

          {/* Spouse / Common-law */}
          <div className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
            <div className="mb-3 flex flex-wrap items-center gap-me-compact">
              <h3 className="text-me-card-title text-me-fg">
                Spouse / Common-law
              </h3>
            </div>
            <p className="text-me-body text-me-fg-secondary mb-3">
              If you apply with an accompanying spouse or common-law partner, part of the
              score moves into this block: the spouse&apos;s education, first
              official language, and Canadian work experience.
            </p>
            <GuideTableScroll label="Spouse / Common-law">
              <table className="w-full min-w-[28rem] text-me-secondary border-separate border-spacing-0 border border-me-border">
                <thead>
                  <tr>
                    <th scope="col" className="sticky left-0 border-r border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                      Factor
                    </th>
                    <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                      What counts
                    </th>
                    <th scope="col" className="border-b border-me-border bg-me-surface text-right text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                      Simplified max*
                    </th>
                  </tr>
                </thead>
                <tbody className="[&_td]:border-b [&_td]:border-me-border [&_th]:border-b [&_th]:border-me-border">
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">Spouse education</th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">
                      Highest completed credential.
                    </td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      part of 40
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">
                      Spouse first language
                    </th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">
                      CLB/NCLC per ability.
                    </td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      part of 40
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">
                      Spouse Canadian work experience
                    </th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">
                      Skilled Canadian work, up to 5 years.
                    </td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      part of 40
                    </td>
                  </tr>
                </tbody>
              </table>
            </GuideTableScroll>
            <p className="mt-3 text-me-body text-me-fg-secondary">
              The combined spouse block is capped at <b className="text-me-fg">40 points</b>{' '}
              in this simplified grid (10 for education, 20 for language and 10 for work). Use your actual family situation.{' '}
              <CanadaCaReminder topic="with-spouse CRS tables" />
            </p>
          </div>

          {/* Skill Transferability */}
          <div className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
            <div className="mb-3 flex flex-wrap items-center gap-me-compact">
              <h3 className="text-me-card-title text-me-fg">
                Skill Transferability
              </h3>
            </div>
            <p className="text-me-body text-me-fg-secondary mb-3">
              Bonus points for combinations of factors — e.g. strong language
              plus education, or foreign experience plus Canadian experience.
              With three years of foreign work, the language pair earns 25 when every first-language ability reaches 7 but one falls below 9. At 9 or higher throughout it earns 50. The Canadian work pair uses separate bands for one year and two or more years. With two Canadian years it already earns 50. Both 25 + 50 and 50 + 50 stop at 50 for foreign work. Your overall CRS can still rise.
            </p>
            <p className="mt-3 text-me-body text-me-fg-secondary">
              Education combinations share a 50-point cap. Foreign work combinations share a separate 50-point cap. A qualifying trade certificate and language can earn up to 50.
            </p>
            <table className="w-full text-me-secondary border-collapse border border-me-border">
              <thead>
                <tr>
                  <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                    Combination
                  </th>
                  <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                    Simplified max each*
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-me-border">
                <tr>
                  <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                    Post-secondary education + strong first language
                  </th>
                  <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                    50
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                    Post-secondary education + Canadian work experience
                  </th>
                  <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                    50
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                    Foreign work experience + strong first language
                  </th>
                  <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                    50
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                    Foreign + Canadian work experience
                  </th>
                  <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                    50
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold">
                    Certificate of qualification + strong first language
                  </th>
                  <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                    50
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-me-body text-me-fg-secondary">
              Combined skill-transferability block is capped at{' '}
              <b className="text-me-fg">100 points</b>.{' '}
              <CanadaCaReminder topic="skill-transferability rules" />
            </p>
          </div>

          {/* Additional Points */}
          <div className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
            <div className="mb-3 flex flex-wrap items-center gap-me-compact">
              <h3 className="text-me-card-title text-me-fg">
                Additional Points
              </h3>
            </div>
            <p className="text-me-body text-me-fg-secondary mb-3">
              Standalone bonuses that stack on top of the blocks above (unless
              a provincial nomination applies — see below).
            </p>
            <GuideTableScroll label="Additional Points">
              <table className="w-full min-w-[28rem] text-me-secondary border-separate border-spacing-0 border border-me-border">
                <thead>
                  <tr>
                    <th scope="col" className="sticky left-0 border-r border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                      Factor
                    </th>
                    <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                      What counts
                    </th>
                    <th scope="col" className="border-b border-me-border bg-me-surface text-right text-me-secondary font-semibold text-me-fg p-2 sm:p-3">
                      Simplified points*
                    </th>
                  </tr>
                </thead>
                <tbody className="[&_td]:border-b [&_td]:border-me-border [&_th]:border-b [&_th]:border-me-border">
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">
                      Provincial nomination (PNP)
                    </th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">
                      Accepted Express Entry nomination in this model.
                    </td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      600
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">
                      Canadian study
                    </th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">
                      Eligible Canadian post-secondary credential.
                    </td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      15 or 30
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">
                      French-language bonus
                    </th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">
                      Strong French (NCLC 7+ across all four abilities).
                    </td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      up to 50
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-me-fg p-2 sm:p-3 text-left font-semibold sticky left-0 bg-me-surface border-r border-me-border">Sibling in Canada</th>
                    <td className="text-me-fg-secondary p-2 sm:p-3">
                      Check the sibling’s relationship, age, Canadian residence and citizenship or permanent resident status.
                    </td>
                    <td className="text-right font-mono font-semibold text-me-fg p-2 sm:p-3">
                      15
                    </td>
                  </tr>
                </tbody>
              </table>
            </GuideTableScroll>
            <p className="mt-3 text-me-body text-me-fg-secondary">
              If you accept a qualifying Express Entry nomination, the calculator
              treats additional points as <b className="text-me-fg">600</b>{' '}
              (the nomination fills the entire allowance). Otherwise Canadian study, French, and
              sibling points stack additively. The calculator total is capped at 1,270.
              {' '}
              <CanadaCaReminder topic="additional-points rules and caps" />
            </p>
          </div>
        </section>

        <GuideAdSlot id="guide-body-1" />

        <section id="after-estimate" className="mb-8 scroll-mt-24 space-y-4 text-me-body text-me-fg-secondary [&_h3]:font-semibold">
          <h2 className="text-me-section-title text-me-fg">After your CRS estimate, what should you check first?</h2>
          <h3>1. Check your evidence</h3>
          <p>Keep the original estimate and date it. Mark each answer as documented or assumed. A projected birthday or a credential entered at the wrong level can change your starting point.</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>Recalculate age from your birth date on the date you want to model. Match the test name, version and date to your report. Check listening, reading, writing and speaking separately on the <a className={guideLinkClass} href="/guides/clb-nclc-language-conversion-chart">conversion chart</a>. An overall band can hide a weaker ability.</li>
            <li>Use the <a className={guideLinkClass} href="/guides/pr-document-checklist-gckey-eca#read-eca">Canadian equivalency on your ECA</a> to choose an education level. Check Canadian study dates and completion records separately.</li>
            <li>Line up Canadian and foreign work by date, location and duties. Flag overlapping weeks in your <a className={guideLinkClass} href="/guides/pr-document-checklist-gckey-eca">document checklist</a>.</li>
            <li>Confirm whether your partner will accompany you and check their education, language and work entries. Compare your nomination answer with the stream and acceptance status in your account.</li>
          </ul>
          <h3>2. Check program fit</h3>
          <p>Use the <a className={guideLinkClass} href="/guides/express-entry-vs-pnp-levels-plan">pathways comparison</a> to identify a program and check its entry requirements. Keep separate notes for program eligibility, CRS rank, any program or category restrictions on the round and whether you actually received an invitation to apply. Even a high estimate leaves those questions open. See the <a className={guideLinkClass} href="/methodology">limits of the calculator checks</a>.</p>
          <h3>3. Change one input at a time</h3>
          <p>In the <a className={guideLinkClass} href="/calculator">calculator</a>, try changing only writing as in the <a className={guideLinkClass} href="#improve">language comparison below</a>. Keep the other three abilities fixed. Compare core and transferability points separately before subtracting the old total from the new one. Check for caps if a block stays flat. Keep a target score hypothetical until you have the test report.</p>
          <div className="break-inside-avoid">
            <h3>One-change worksheet</h3>
            <p>Print or copy these prompts once per scenario. Leave out document numbers.</p>
            <ul>
              {['Factor being checked', 'Before', 'After', 'Evidence available', 'Unresolved question'].map(label => (
                <li key={label} className="min-h-12 border-b border-current pt-2">{label}</li>
              ))}
            </ul>
          </div>
          <h3>4. Choose a comparable historical round</h3>
          <p>Find the invitation date and round type in the <a className={guideLinkClass} href="/draws">draw tracker</a>. Could you have met that round’s requirements on that date? If so, compare your estimate for that date with the historical cutoff. At equality, check the published tie-breaking timestamp against your profile submission time. Walk through the <a className={guideLinkClass} href="/guides/compare-crs-with-cec-draws">historical CEC comparison</a> before drawing conclusions. A past result cannot tell you when or at what score another invitation will come.</p>
        </section>

        <section id="improve" className="mb-8 space-y-4 text-me-body text-me-fg-secondary">
          <h2 className="text-me-section-title text-me-fg">How to improve your CRS score in Canada</h2>
          <p>
            Start with points you can document today. Then compare realistic changes by the points
            they add, the time they take and the evidence you would need. Check your program
            requirements first. A higher estimate cannot make an ineligible period of work count.
          </p>
          <h3 className="text-me-card-title text-me-fg">Make a baseline you can reproduce</h3>
          <p>
            Write down the date, your age, whether a partner will accompany you and the Canadian
            equivalency on each education assessment. Enter Canadian and foreign work separately.
            If two jobs overlap, flag those months for review before relying on the total.
            Use the four results on your test report with the{' '}
            <a className={guideLinkClass} href="/guides/clb-nclc-language-conversion-chart">language conversion chart</a>.
            Record each block of your <a className={guideLinkClass} href="/calculator">calculator result</a>.
          </p>
          <h3 className="text-me-card-title text-me-fg">Which change is worth the effort?</h3>
          <p>
            Imagine the 27-year-old in <a className={guideLinkClass} href="/guides/clb-9-crs-score-improvement">example B of the CLB 9 guide</a>.
            With an accompanying spouse, one recognized four-year bachelor’s degree and one qualifying year of foreign work,
            the starting estimate is 367. English writing is CLB 8 and the other three abilities are 9.
            Neither partner has Canadian work experience. The applicant has no Canadian study, second-language points,
            trade certificate, qualifying offer, nomination, sibling in Canada or French bonus.
            The spouse has a recognized bachelor’s degree and CLB 7 in all four abilities.
            Compare two possible outcomes from that same starting point.
          </p>
          <ul className="list-disc pl-5 space-y-me-compact">
            <li><strong>Speaking rises to 10.</strong> Three extra language points bring the estimate to 370. Both transferability amounts stay put.</li>
            <li><strong>Writing rises to 9.</strong> Seven language points plus 12 each from education and foreign work bring the estimate to 398.</li>
          </ul>
          <h3 className="text-me-card-title text-me-fg">Why writing adds 31 points here</h3>
          <p>Age (100) and education (112) stay fixed. English rises from 109 to 116, taking core points from 321 to 328.
            Partner points stay at 20 (8 for education and 12 for language). Additional points stay at zero.</p>
          <p>Writing was the only ability below CLB 9. Now all four reach 9, so both the education–language
            and foreign work–language combinations rise from 13 to 25 each. Transferability goes from 26 to 50.
            That makes 7 + 12 + 12 = 31. A second ability below 9, different credentials or work history,
            or a cap already reached can change the gain. Check the <a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-application-management-system/current.html">Ministerial Instructions</a>.</p>
          <p>
            The difference between those outcomes is 28 points. If writing practice takes longer,
            weigh that difference against the next available test date. A real retest can also
            lower another result. Replace all four scores when the report arrives.
            These examples use the <a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html">IRCC scoring grid</a> reviewed for these profiles on 17 December 2026.
          </p>
          <h3 className="text-me-card-title text-me-fg">Compare plans on the same date</h3>
          <p>
            If you expect another year of work in six months, run a second baseline for that date.
            Update your age in both versions, then change only the work entry in one.
            This separates the value of the experience from the effect of a birthday.
            Repeat with a partner’s documented test results or an assessed credential.
            Keep your actual family circumstances fixed.
          </p>
          <p>
            For French or a possible nomination, compare the additional points block before
            and after each change. Adding the advertised amounts by hand can miss a cap.
            Keep provincial selection scores in a separate column. Only include a nomination
            in your current estimate once you can document it.
          </p>
          <p>
            Choose one next step you can verify, such as requesting a letter with dates,
            duties and hours. Keep the expected gain in a separate row until the evidence
            arrives. A past draw minimum cannot tell you how many points you will need.
          </p>
        </section>
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Which calculator inputs should you check?
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Compare one change at a time. Eligibility, the rest of your profile and existing caps can limit or eliminate any gain.
          </p>
          <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
            <li>
              <span className="font-semibold text-me-fg">
                Improve your first language.</span>{' '}
              Reaching CLB 9 in English or NCLC 9 in French across all abilities may improve transferability in this model.
            </li>
            <li>
              <span className="font-semibold text-me-fg">
                Build Canadian work experience.</span>{' '}
              The calculator counts up to five qualifying years for duration. Check whether the work qualifies.
            </li>
            <li>
              <span className="font-semibold text-me-fg">
                Add a second official language.</span>{' '}
              With French at NCLC 7 or higher in every ability, no English test or CLB 4 or lower throughout gives 25 additional points. CLB 5 or higher throughout gives 50. Check mixed results against IRCC’s grid.
            </li>
            <li>
              <span className="font-semibold text-me-fg">
                Get a post-secondary credential (with ECA if studied outside Canada).</span>{' '}
              Education is worth up to 150 core points and feeds transferability.
            </li>
            <li>
              <span className="font-semibold text-me-fg">
                Check your occupation tier.</span>{' '}
              The calculator compares your eligible offer and Canadian experience. Verify the current grid before selecting a tier.
            </li>
            <li>
              <span className="font-semibold text-me-fg">
                Pursue a provincial nomination.</span>{' '}
              Check the stream first. The calculator replaces other additional points with 600 for an accepted Express Entry nomination.
            </li>
            <li>
              <span className="font-semibold text-me-fg">
                Check your age band.</span>{' '}
              In the calculator, age points peak from ages 20 to 29 and reach zero at 45.
            </li>
            <li>
              <span className="font-semibold text-me-fg">
                Check accompanying status.</span>{' '}
                Use the applicable spouse or common-law partner rules for your application.
            </li>
            <li>
              <span className="font-semibold text-me-fg">
                Use a certificate of qualification or sibling tie.</span>{' '}
              Check certificate eligibility and language levels or the sibling criteria before including either in your estimate.
            </li>
          </ul>
        </section>

        <RelatedGuides current="crs">
          <p className="mt-3 text-me-body text-me-fg-secondary">
            All figures are simplified estimates — verify current rules on{' '}
            <CanadaCaLink>Canada.ca</CanadaCaLink> before relying on them.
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
              CRS grid point values and with-spouse tables —{' '}
              <CanadaCaReminder topic="the official CRS grid" />
            </li>
            <li>
              Express Entry draw cutoffs can change and are not encoded
              here — check the latest draw results on Canada.ca.
            </li>
            <li>
              Check offer and LMIA conditions separately from CRS ranking and FSW selection points.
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

        {/* CTA */}
        <section className="mb-8">
          <div className="rounded-me-lg border border-me-info-border bg-me-info-bg p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-fg mb-1">
              Try the calculator
            </h3>
            <p className="text-me-body text-me-fg-secondary mb-3">
              Enter your age, education, language levels, and work experience to
              see your estimated Core / Spouse / Transferability / Additional
              breakdown and get prioritized next steps.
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
