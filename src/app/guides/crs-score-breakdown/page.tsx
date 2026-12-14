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
  'Learn how Express Entry CRS points are calculated: Core/Human Capital, spouse factors, skill transferability, and additional points. Includes ways to explore changes to your score and guidance on reading admissions targets. Verify official rules on Canada.ca. Not legal advice.',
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
            for a step-by-step calculation.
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
                      Age peaks at 20–29 and declines from 30. At age 45 or older it earns zero.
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
              If you have a provincial nomination, this site&apos;s simplified grid
              treats additional points as <b className="text-me-fg">600</b>{' '}
              (the nomination dominates). Otherwise Canadian study, French, and
              sibling points stack additively. The calculator total is capped at 1,270.
              {' '}
              <CanadaCaReminder topic="additional-points rules and caps" />
            </p>
          </div>
        </section>

        {/* How to boost */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Practical ways to boost your CRS score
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
              French NCLC 7 or higher in each ability may qualify for a bonus. The estimate depends on English results and the additional points cap.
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

        {/* Ad slot 1 — reserved, spaced away from links/buttons */}
        <div className="mb-8 mt-8">
          <AdSlot label="Advertisement" />
        </div>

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

        {/* Ad slot 2 — reserved, spaced away from links/buttons */}
        <div className="mb-8 mt-8">
          <AdSlot label="Advertisement" />
        </div>

        {/* Footer disclaimer + badge */}
        <GuideFooterNotice />
      </GuideMain>
    </div>
  );
}
