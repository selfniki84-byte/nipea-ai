/**
 * @fileoverview SEO guide: PR document checklist (GCKey, ECA, IRCC portal).
 *
 * Original, thorough, scannable educational guide covering pre-ITA vs
 * post-ITA document readiness: IRCC account / GCKey access, Educational
 * Credential Assessment (ECA), designated language test results (English /
 * French NCLC), work experience reference letters & proof of work, and
 * spouse/common-law + PNP/LMIA supporting items — plus a practical timeline
 * and common pitfalls to double-check on Canada.ca. Includes
 * Immigration Levels Plan context and cross-links to /calculator and sibling
 * guides.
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
  CanadaCaReminder,
  GuideHeader,
  GuideFooterNotice,
  guideLinkClass,
  GuideMain,
} from '@/components/guides/GuideShell';

// ---------------------------------------------------------------------------
// Page metadata (SEO)
// ---------------------------------------------------------------------------

export const metadata = pageMetadata(
  '/guides/pr-document-checklist-gckey-eca',
  'Canada PR Document Checklist, GCKey and ECA',
  'Prepare your Canada PR document checklist before and after an ITA: IRCC account / GCKey access, Educational Credential Assessment (ECA), designated language test results (CLB/NCLC), work experience reference letters, and spouse / PNP / LMIA supporting items. Includes practical timeline, common pitfalls and admissions planning. Verify official rules on Canada.ca. Not legal advice.',
);

// ---------------------------------------------------------------------------
// Page (static, server-rendered)
// ---------------------------------------------------------------------------

export default function PrDocumentChecklistPage() {
  return (
    <div className="flex flex-1 flex-col bg-me-bg">
      <GuideMain>
        <GuideHeader
          title="Canada PR Document Checklist: GCKey, IRCC Account, ECA & Language Tests"
          subtitle="Gather and organize your Express Entry documents before and after an ITA — IRCC account / GCKey readiness, ECA, designated language test results, work-experience proof, and supporting items for spouse, PNP, and LMIA."
        />
        {/* Intro */}
        <section className="mb-8">
          <p className="text-me-body text-me-fg-secondary mb-4">
            Read the expiry date on your Invitation to Apply (ITA) immediately.
            If you have <b className="text-me-fg">60 days</b>{' '}
            to submit, use the sample timeline below. Always follow your own invitation.
            Accepting an invitation alone does not submit your permanent residence application.
            quickly (post-ITA) is critical.
          </p>
          <p className="text-me-body text-me-fg-secondary">
            This guide walks through what to prepare before and after an ITA:
            IRCC account and GCKey access, Educational Credential
            Assessment (ECA), designated language test results (English CLB /
            French NCLC), work-experience reference letters and proof of work,
            plus spouse / common-law and PNP / LMIA supporting items. All
            figures and requirements are simplified estimates —{' '}
            <span className="font-semibold text-me-fg">
              verify current document rules and deadlines on Canada.ca
            </span>{' '}
            before you submit.
          </p>
        </section>

        {/* Pre-ITA readiness */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Pre-ITA readiness: build your document foundation
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Gather records early and check when each document must be issued.
          </p>

          <div className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-fg mb-3">
              IRCC account and GCKey access
            </h3>
            <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
              <li>
                Check whether your IRCC secure account uses{' '}
                <span className="font-semibold text-me-fg">
                  GCKey
                </span>{' '}
                (or a Sign-In Partner where available).
              </li>
              <li>
                Record your GCKey username / recovery details in a safe place —
                losing access delays profile and application management.
              </li>
              <li>
                Confirm you can access the account that holds your Express Entry profile.
              </li>
              <li>
                Check your account messages and email regularly.
              </li>
            </ul>
            <p className="mt-3 text-me-body text-me-fg-secondary">
              Account setup and GCKey recovery are handled through official
              IRCC channels.{' '}
              <CanadaCaReminder topic="IRCC account and GCKey sign-in" />
            </p>
          </div>

          <div id="read-eca" className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-fg mb-3">
              Educational Credential Assessment (ECA)
            </h3>
            <p className="text-me-body text-me-fg-secondary mb-3">
              Choosing <strong>Highest completed education</strong> in the <a className={guideLinkClass} href="/calculator">calculator</a>?
              For foreign education points, use the completed Canadian equivalency on a valid <a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/education-assessment.html">immigration ECA</a> from an IRCC-designated body. A foreign degree title alone cannot tell you which level to choose.
              Canadian credentials need no ECA.
            </p>
            <p>Three fictional examples using the <a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html">CRS education grid</a></p>
            <ul className="list-disc pl-5 space-y-2 my-3">
              <li>One completed Canadian bachelor’s equivalent → <strong>Bachelor’s degree or a program of three years or longer</strong>.</li>
              <li>A recognized three-year diploma and a separate recognized one-year post-secondary certificate → <strong>Two or more credentials, including a program of three years or longer</strong>. Completion order does not matter.</li>
              <li>“Two years of study” with no completed credential shown → pause and ask the assessing body for clarification before claiming a diploma.</li>
            </ul>
            <p className="mb-3">Enter an accompanying partner’s education separately using their own evidence. Check eligibility for Canadian study points separately from a foreign equivalency.</p>
            <p className="mb-3">For Federal Skilled Worker (FSW) eligibility, provide a Canadian educational credential or your foreign credential with an assessment of authenticity and Canadian equivalency. Usually assess your highest credential. To claim multiple foreign credentials, assess each one you claim. For the multiple-credential choice, at least one program must last three years or more. Check whether your occupation requires a designated professional body.
            </p>
            <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
              <li>
                Obtain the ECA from an IRCC-designated organization (not just
                any evaluation service).
              </li>
              <li>
                Request the ECA report to be issued to you / your IRCC profile
                as required by the program.
              </li>
              <li>
                Keep the original diploma/degree and transcripts — the ECA body
                may ask for them, and you may need them again post-ITA.
              </li>
              <li>
                The assessment must be under five years old both when you complete your profile and when you apply for permanent residence. For example, an assessment issued on 1 May 2022 passes the age check in April 2027 but is too old for submission in June 2027. Arrange a new assessment before relying on those points.
              </li>
            </ul>
            <p className="mt-3 text-me-body text-me-fg-secondary">
              Designated organizations, accepted credentials, and validity
              periods change —{' '}
              <CanadaCaReminder topic="ECA requirements and designated organizations" />
            </p>
          </div>

          <div className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-fg mb-3">
              Designated language test results (English CLB / French NCLC)
            </h3>
            <p className="text-me-body text-me-fg-secondary mb-3">
              Use Canadian Language Benchmarks (CLB) for English and Niveaux de compétence linguistique canadiens (NCLC) for French. Confirm the exact test version before booking.
            </p>
            <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
              <li>
                Check IELTS General Training, CELPIP-General or PTE Core for English and TEF Canada or TCF Canada for French against the current approved list.
              </li>
              <li>
                All four abilities matter: speaking, listening, reading, writing.
              </li>
              <li>
                Results must be less than <b className="text-me-fg">2 years</b>{' '}
                from the test date both when you complete your profile and when you apply for permanent residence. For example, an assessment issued on 1 May 2022 passes the age check in April 2027 but is too old for submission in June 2027. Arrange a new assessment before relying on those points.
              </li>
              <li>
                Use the score fields requested in your profile and check each against your test report.
              </li>
              <li>
                Check French bonus and provincial stream criteria separately.
              </li>
            </ul>
            <p className="mt-3 text-me-body text-me-fg-secondary">
              Test validity, accepted tests, and CLB/NCLC thresholds vary by
              program —{' '}
              <CanadaCaReminder topic="designated language tests and CLB/NCLC requirements" />
            </p>
          </div>

          <div className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-fg mb-3">
              Work experience reference letters & proof of work
            </h3>
            <p className="text-me-body text-me-fg-secondary mb-3">
              Check the evidence required for each job you claim. Use the <a className={guideLinkClass} href="/guides/express-entry-vs-pnp-levels-plan#canadian-work-periods">Canadian work timeline</a> to identify gaps. Examples to discuss with your employer include the following.
            </p>
            <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
              <li>
                Reference letter on company letterhead, signed by a supervisor
                or HR, with your job title, duties, dates, hours per week, and
                salary/wages.
              </li>
              <li>
                Supporting proof: pay stubs, T4s/tax documents, employment
                contracts, ROE (Canada), social security / pension records.
              </li>
              <li>
                Describe your actual work. Compare it with the NOC lead statement and main duties, including all essential duties. A title or TEER category alone is insufficient.
              </li>
              <li>
                Gaps, unverifiable employers, or self-employment without
                third-party proof can be problematic — document carefully.
              </li>
            </ul>
            <p className="mt-3 text-me-body text-me-fg-secondary">
              Reference-letter content, NOC TEER matching, and acceptable proof
              of work are program-specific —{' '}
              <CanadaCaReminder topic="work-experience proof and reference-letter requirements" />
            </p>
          </div>

          <div className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-fg mb-3">
              Spouse / common-law & PNP / LMIA supporting items
            </h3>
            <p className="text-me-body text-me-fg-secondary mb-3">
              Use your personal checklist to identify which of these items apply.
            </p>
            <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
              <li>
                Spouse or partner — gather relationship evidence and support any claims for education, language or work points.
              </li>
              <li>
                Provincial nomination — check the certificate, any required offer and stream-specific forms.
              </li>
              <li>
                Job offer — keep the written terms and check whether you need work authorization records, a valid Labour Market Impact Assessment (LMIA) or evidence of an exemption.
              </li>
              <li>
                Check police certificate instructions for current and past residences and relevant travel. Confirm medical exam timing before you submit. Check whether biometrics are required and follow any collection instructions.
              </li>
              <li>
                Settlement funds — check the required financial records and current amount for your family size. Funds must be available, transferable and free of debt or other obligations. Check the specific exceptions for <a className={guideLinkClass} href="https://laws-lois.justice.gc.ca/eng/regulations/SOR-2002-227/section-76.html">Federal Skilled Workers</a> and <a className={guideLinkClass} href="https://laws-lois.justice.gc.ca/eng/regulations/SOR-2002-227/section-87.2.html">Federal Skilled Trades</a>. An offer alone does not establish an exemption.
              </li>
            </ul>
            <p className="mt-3 text-me-body text-me-fg-secondary">
              Partner documents, PNP streams, LMIA validity, police
              certificates, and proof-of-funds rules differ by program and
              province —{' '}
              <CanadaCaReminder topic="spouse, PNP, job-offer / LMIA, and proof-of-funds requirements" />
            </p>
          </div>
        </section>

        <GuideAdSlot id="guide-body-1" />

        {/* Post-ITA readiness */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Post-ITA readiness: submit before your deadline
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Check the invitation, your continued eligibility and the deadline before deciding whether to proceed.
          </p>
          <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
            <li>
              Open your invitation in the account holding your Express Entry profile and read the personalized document checklist.
            </li>
            <li>
              Follow each upload field’s file type and size instructions. Check all pages for legibility.
            </li>
            <li>
              Complete the principal applicant and spouse forms accurately —
              names, dates, and document details must match across everything.
            </li>
            <li>
              Schedule the immigration medical exam with a panel physician as
              instructed (timing depends on program and instructions).
            </li>
            <li>
              Order police certificates early from every required country —
              processing times vary widely.
            </li>
            <li>
              Pay processing fees and right of permanent residence fee (where
              applicable) before or with submission, as directed.
            </li>
            <li>
              Submit before the invitation expires. Late or incomplete
              applications can be refused or returned.
            </li>
          </ul>
          <p className="mt-3 text-me-body text-me-fg-secondary">
            ITA document checklists, medical and police-certificate
            instructions, and deadlines are issued by IRCC per application —{' '}
            <CanadaCaReminder topic="post-ITA document submission and invitation deadline" />
          </p>
        </section>

        {/* Preparation timeline */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Practical preparation timeline
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Start early — many items (ECA, language tests, police certificates,
            reference letters) run on their own schedules and can take weeks or
            months.
          </p>
          <table className="w-full text-me-secondary border-collapse border border-me-border mb-4">
            <thead>
              <tr>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">Stage</th>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">What to do</th>
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">Sample timing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-me-border">
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">Months before ITA</th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Set up IRCC account / GCKey; request ECA; book language test;
                  draft reference letters; collect spouse / PNP / LMIA items.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">Ongoing</td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">Weeks before ITA</th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Confirm language results still valid; refresh reference
                  letters; check proof-of-funds balances; identify police
                  certificate countries.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">2–8 weeks</td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">After ITA (day 0)</th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Check the deadline, review your checklist and begin uploads.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">Day 0</td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">Days 1–50</th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Gather and upload the required records. Follow medical, police and fee instructions.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">~50 days</td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">Days 51–60</th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Final review — names/dates match across forms and documents;
                  submit before the deadline.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">~10 days</td>
              </tr>
            </tbody>
          </table>
          <p className="text-me-body text-me-fg-secondary">
            This sample assumes a 60-day window. Adjust it to your actual deadline.{' '}
            <CanadaCaReminder topic="current processing times and ITA submission deadlines" />
          </p>
        </section>

        <GuideAdSlot id="guide-body-2" />

        {/* Common pitfalls */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Common document pitfalls to double-check against Canada.ca
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            These are recurring issues that delay or jeopardize applications.
            Verify each against official Canada.ca guidance before relying on it
            — don’t assume outdated forum advice or expired deadlines still
            apply.
          </p>
          <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
            <li>
              <span className="font-semibold text-me-fg">Expired language results:</span>{' '}
              Results must be less than two years old at profile completion and at permanent residence application.
              Schedule retests early enough to stay valid.
            </li>
            <li>
              <span className="font-semibold text-me-fg">Wrong ECA provider:</span>{' '}
              only IRCC-designated organizations count for Express Entry.
            </li>
            <li>
              <span className="font-semibold text-me-fg">Reference-letter gaps:</span>{' '}
              missing duties, dates, hours, salary, signature, or company
              letterhead can lead to work experience being refused.
            </li>
            <li>
              <span className="font-semibold text-me-fg">NOC mismatch:</span>{' '}
              claimed NOC TEER must match actual duties — internal job titles
              don’t override the NOC description.
            </li>
            <li>
              <span className="font-semibold text-me-fg">Inconsistent names/dates:</span>{' '}
              spelling and dates must match across passport, forms, ECA, test
              reports, and reference letters.
            </li>
            <li>
              <span className="font-semibold text-me-fg">Missing police certificates:</span>{' '}
              check timing and issuing authority before ordering.
            </li>
            <li>
              <span className="font-semibold text-me-fg">Stale deadlines or draw cutoffs:</span>{' '}
              draw scores and program rules change; never base a submission
              decision on an outdated cutoff or assumption.
            </li>
            <li>
              <span className="font-semibold text-me-fg">Unverified PNP / job-offer assumptions:</span>{' '}
              stream openness, LMIA validity, and occupation lists change —
              confirm before counting on points or nomination.
            </li>
          </ul>
          <p className="mt-3 text-me-body text-me-fg-secondary">
            Always cross-check document requirements, accepted tests, ECA
            designations, NOC TEER classifications, and deadlines on Canada.ca
            — official rules take precedence over any summary here.{' '}
            <CanadaCaReminder topic="official document requirements and deadlines" />
          </p>
        </section>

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

        {/* Verify section */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-3">
            Verify before you rely on these figures
          </h2>
          <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
            <li>
              IRCC account / GCKey access and profile access —{' '}
              <CanadaCaReminder topic="IRCC sign-in and account recovery" />
            </li>
            <li>
              Designated ECA organizations and credential validity — verify
              before paying for an assessment.
            </li>
            <li>
              Accepted language tests, CLB/NCLC thresholds, and 2-year result
              validity — check current test designations on Canada.ca.
            </li>
            <li>
              Work-experience reference-letter content and acceptable proof of
              work — program- and NOC-specific.
            </li>
            <li>
              Spouse / common-law documents, PNP stream criteria, LMIA /
              job-offer validity, and proof-of-funds thresholds — confirm per
              program and province.
            </li>
            <li>
              Police certificates, medical exams, and the ITA submission
              deadline — follow IRCC’s personalized checklist exactly.
            </li>
            <li>
              Draw cutoffs, occupation lists, and Francophone / job-offer /
              LMIA rules — change regularly; verify on Canada.ca before acting.
            </li>
          </ul>
        </section>

        <RelatedGuides current="documents">
          <p className="mt-3 text-me-body text-me-fg-secondary">
            Test any profile in{' '}
            <a
              href="/calculator"
              className={guideLinkClass}
            >
              /calculator
            </a>
            .
          </p>
        </RelatedGuides>

        {/* CTA */}
        <section className="mb-8">
          <div className="rounded-me-lg border border-me-info-border bg-me-info-bg p-me-standard sm:p-me-card">
            <h2 className="text-me-section-title text-me-fg mb-1">
              Estimate your CRS score
            </h2>
            <p className="text-me-body text-me-fg-secondary mb-3">
              Enter your age, education, language levels, and work experience to
              see your estimated CRS breakdown and prioritized next steps before
              you gather documents.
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
