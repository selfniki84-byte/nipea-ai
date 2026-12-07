/**
 * @fileoverview SEO guide: PR document checklist (GCKey, ECA, IRCC portal).
 *
 * Original, thorough, scannable educational guide covering pre-ITA vs
 * post-ITA document readiness: IRCC account / GCKey setup, Educational
 * Credential Assessment (ECA), designated language test results (English /
 * French CLB/NCLC), work experience reference letters & proof of work, and
 * spouse/common-law + PNP/LMIA supporting items — plus a practical timeline
 * and common pitfalls to double-check on Canada.ca. Includes 2027–2029
 * Immigration Levels Plan context and cross-links to /calculator and sibling
 * guides.
 *
 * Static / server-rendered: no `use client`, no data fetching, no server data
 * storage. Safe for AdSense (CLS-safe reserved ad slots spaced away from
 * links/buttons).
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

import type { Metadata } from 'next';

import { getSiteUrl } from '@/lib/site-url';
import {
  AdSlot,
  CalculatorCta,
  CanadaCaReminder,
  GuideHeader,
  GuideFooterNotice,
  guideLinkClass,
  GuideMain,
} from '@/components/guides/GuideShell';

const SITE_URL = getSiteUrl();

// ---------------------------------------------------------------------------
// Page metadata (SEO)
// ---------------------------------------------------------------------------

export const metadata: Metadata = {
  title:
    'Canada PR Document Checklist — GCKey, IRCC Portal, ECA & Language Tests',
  description:
    'Prepare your Canada PR document checklist before and after an ITA: IRCC account / GCKey setup, Educational Credential Assessment (ECA), designated language test results (CLB/NCLC), work experience reference letters, and spouse / PNP / LMIA supporting items. Includes practical timeline, common pitfalls, and 2027–2029 Immigration Levels Plan context. Verify official rules on Canada.ca. Not legal advice.',
  alternates: {
    canonical: `${SITE_URL}/guides/pr-document-checklist-gckey-eca`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/guides/pr-document-checklist-gckey-eca`,
    title:
      'Canada PR Document Checklist — GCKey, IRCC Portal, ECA & Language Tests',
    description:
      'Prepare your Canada PR document checklist before and after an ITA: IRCC account / GCKey setup, Educational Credential Assessment (ECA), designated language test results (CLB/NCLC), work experience reference letters, and spouse / PNP / LMIA supporting items. Includes practical timeline, common pitfalls, and 2027–2029 Immigration Levels Plan context. Verify official rules on Canada.ca. Not legal advice.',
  },
};

// ---------------------------------------------------------------------------
// Page (static, server-rendered)
// ---------------------------------------------------------------------------

export default function PrDocumentChecklistPage() {
  return (
    <div className="flex flex-1 flex-col bg-me-bg">
      <GuideMain>
        <GuideHeader
          title="Canada PR Document Checklist: GCKey, IRCC Portal, ECA & Language Tests"
          subtitle="Gather and organize your Express Entry documents before and after an ITA — IRCC account / GCKey readiness, ECA, designated language test results, work-experience proof, and supporting items for spouse, PNP, and LMIA."
        />
        {/* Intro */}
        <section className="mb-8">
          <p className="text-me-body text-me-fg-secondary mb-4">
            Receiving an Invitation to Apply (ITA) is only the start — you
            typically have <b className="text-me-fg">60 days</b>
            to submit a complete permanent residence application. Missing,
            expired, or mismatched documents are a leading cause of refusal or
            return, so assembling your file early (pre-ITA) and finalizing it
            quickly (post-ITA) is critical.
          </p>
          <p className="text-me-body text-me-fg-secondary">
            This guide walks through what to prepare before and after an ITA:
            IRCC account / GCKey and portal readiness, Educational Credential
            Assessment (ECA), designated language test results (English CLB /
            French NCLC), work-experience reference letters and proof of work,
            plus spouse / common-law and PNP / LMIA supporting items. All
            figures and requirements are simplified estimates —{' '}
            <span className="font-semibold text-me-fg">
              verify current document rules and deadlines on Canada.ca
            </span>
            before you submit.
          </p>
        </section>

        {/* Pre-ITA readiness */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Pre-ITA readiness: build your document foundation
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            You don’t need an ITA to start gathering most documents. Building
            the file early avoids last-minute scrambling once the 60-day clock
            starts.
          </p>

          <div className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-fg mb-3">
              IRCC account, GCKey & portal readiness
            </h3>
            <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
              <li>
                Create an IRCC secure account using{' '}
                <span className="font-semibold text-me-fg">
                  GCKey
                </span>
                (or a Sign-In Partner where available).
              </li>
              <li>
                Record your GCKey username / recovery details in a safe place —
                losing access delays profile and application management.
              </li>
              <li>
                Confirm you can reach the IRCC portal and that your profile /
                application dashboard loads before you need to submit documents.
              </li>
              <li>
                Use a reliable email you check regularly; IRCC sends
                correspondence and requests through the portal and email.
              </li>
            </ul>
            <p className="mt-3 text-me-body text-me-fg-secondary">
              Account setup and GCKey recovery are handled through official
              IRCC channels.{' '}
              <CanadaCaReminder topic="IRCC account and GCKey sign-in" />
            </p>
          </div>

          <div className="mb-8 bg-me-surface-elevated rounded-me-lg border border-me-border p-me-standard sm:p-me-card">
            <h3 className="text-me-card-title text-me-fg mb-3">
              Educational Credential Assessment (ECA)
            </h3>
            <p className="text-me-body text-me-fg-secondary mb-3">
              If you studied outside Canada, an ECA confirms your foreign
              credential is valid and equivalent to a Canadian one. It’s required
              for FSW and earns CRS education points in Express Entry.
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
                Check expiry and validity: some ECAs are valid for 5 years for
                Express Entry purposes.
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
              Express Entry and most PR programs require results from an
              IRCC-designated language test, reported in Canadian Language
              Benchmark (CLB) for English or Niveaux de compétence linguistique
              canadien (NCLC) for French.
            </p>
            <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
              <li>
                Take a designated test (e.g. IELTS CELPIP General for English;
                TEF Canada / TCF Canada for French) — general, not academic,
                modules where applicable.
              </li>
              <li>
                All four abilities matter: speaking, listening, reading, writing.
              </li>
              <li>
                Results are typically valid for <b className="text-me-fg">2 years</b>
                from the test date — schedule so results stay valid through
                submission.
              </li>
              <li>
                Enter exact CLB/NCLC levels in your Express Entry profile;
                mismatches with the test report can cause problems post-ITA.
              </li>
              <li>
                Strong French (NCLC 7+ across all four abilities) can unlock
                the French-language bonus and Francophone streams.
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
              IRCC assesses skilled work experience (NOC TEER 0–3 for most
              Express Entry streams) using reference letters and supporting
              proof. Weak reference letters are a common refusal reason.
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
                Duties must match the NOC TEER you claim — lead with the NOC
                description, not just your internal job title.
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
              If you’re applying with a spouse or common-law partner, or relying
              on a provincial nomination or job offer, additional documents are
              required.
            </p>
            <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
              <li>
                Spouse / common-law: marriage certificate or proof of
                common-law cohabitation, spouse’s ECA and language results,
                and spouse’s work experience documents (for CRS spouse points).
              </li>
              <li>
                PNP: provincial nomination certificate, stream offer letter,
                and any province-specific forms or fees.
              </li>
              <li>
                Job offer: keep a signed offer letter and the evidence that it meets IRCC requirements. An LMIA is no longer required for an Express Entry job offer.
              </li>
              <li>
                Police certificates and medical exam instructions usually come
                post-ITA — identify which countries require certificates early,
                as they can take weeks or months.
              </li>
              <li>
                Proof of funds (where required): bank statements showing
                accessible settlement funds meeting IRCC thresholds by family size.
              </li>
            </ul>
            <p className="mt-3 text-me-body text-me-fg-secondary">
              Spousal sponsorship, PNP streams, LMIA validity, police
              certificates, and proof-of-funds rules differ by program and
              province —{' '}
              <CanadaCaReminder topic="spouse, PNP, job-offer / LMIA, and proof-of-funds requirements" />
            </p>
          </div>
        </section>

        {/* Post-ITA readiness */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-4">
            Post-ITA readiness: finalize within 60 days
          </h2>
          <p className="text-me-body text-me-fg-secondary mb-4">
            Once you receive an ITA, the 60-day submission window starts. Use
            your pre-ITA file as the base and add ITA-specific items.
          </p>
          <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
            <li>
              Log into your IRCC portal via GCKey and confirm the ITA and
              document checklist appear correctly.
            </li>
            <li>
              Upload clear, legible scans/photos of every required document;
              blurry or cropped pages can trigger requests or refusal.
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
              Submit before the 60-day deadline — late or incomplete
              applications can be refused or returned.
            </li>
          </ul>
          <p className="mt-3 text-me-body text-me-fg-secondary">
            ITA document checklists, medical and police-certificate
            instructions, and deadlines are issued by IRCC per application —{' '}
            <CanadaCaReminder topic="post-ITA document submission and 60-day deadline" />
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
                <th scope="col" className="border-b border-me-border bg-me-surface text-left text-me-secondary font-semibold text-me-fg p-2 sm:p-3">Typical lead time</th>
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
                  ITA issued — 60-day clock starts. Log into portal, review
                  personalized checklist, begin uploads.
                </td>
                <td className="text-me-fg-secondary p-2 sm:p-3">Day 0</td>
              </tr>
              <tr>
                <th scope="row" className="text-me-fg p-2 sm:p-3 font-semibold text-left">Days 1–50</th>
                <td className="text-me-fg-secondary p-2 sm:p-3">
                  Upload documents; complete medical; order police
                  certificates; pay fees.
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
            Timelines are illustrative and depend on your country, program, and
            third-party processing. IRCC-issued deadlines (e.g. the 60-day
            ITA window) override general guidance —{' '}
            <CanadaCaReminder topic="current processing times and ITA submission deadlines" />
          </p>
        </section>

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
              test results older than 2 years at submission are not accepted.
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
              some countries take months — order as soon as you know which are
              required.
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

        {/* 2027-2029 levels plan */}
        <section className="mb-8 rounded-me-lg border border-me-warning-border bg-me-warning-bg p-me-standard sm:p-me-card">
          <h2 className="text-me-section-title text-me-warning-fg mb-3">
            2027–2029 Immigration Levels Plan context
          </h2>
          <p className="text-me-body text-me-warning-fg mb-3">
            Canada’s 2027–2029 Immigration Levels Plan targets roughly{' '}
            <span className="font-semibold text-me-warning-fg">
              380,000 new permanent residents per year
            </span>
            , with continued emphasis on regional immigration, Provincial
            Nominee Programs (PNP), Francophone immigration, and
            temporary-to-PR transitions (including Canadian Experience Class
            pathways).
          </p>
          <p className="text-me-body text-me-warning-fg">
            What this may mean for document planning: more invitations could
            flow through PNP and CEC-aligned draws, so PNP certificates,
            Canadian work-experience proof, and French-language results may be
            especially valuable. Targets are planning figures, not guarantees —
            draw cutoffs, occupation lists, and program rules change
            regularly.{' '}
            <CanadaCaReminder topic="the 2027–2029 levels plan and current draw patterns" />
          </p>
        </section>

        {/* Verify section */}
        <section className="mb-8">
          <h2 className="text-me-section-title text-me-fg mb-3">
            Verify before you rely on these figures
          </h2>
          <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
            <li>
              IRCC account / GCKey setup and portal access —{' '}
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
              Police certificates, medical exams, and the 60-day ITA submission
              deadline — follow IRCC’s personalized checklist exactly.
            </li>
            <li>
              Draw cutoffs, occupation lists, and Francophone / job-offer /
              LMIA rules — change regularly; verify on Canada.ca before acting.
            </li>
          </ul>
        </section>

        {/* Cross-links */}
        <section className="mb-8 rounded-me-lg border border-me-info-border bg-me-info-bg p-me-standard sm:p-me-card">
          <h2 className="text-me-section-title text-me-fg mb-2">
            Related guides
          </h2>
          <ul className="list-disc pl-5 space-y-me-compact text-me-body text-me-fg-secondary">
            <li>
              Country of origin &amp; residence context (ECA, language tests,
              police certificates, inland vs. outland):
              <a
                href="/guides/country-context"
                className={guideLinkClass}
              >
                Country Context guide
              </a>
              .
            </li>
            <li>
              How Express Entry CRS points are built up (Core / Spouse /
              Transferability / Additional):
              <a
                href="/guides/crs-score-breakdown"
                className={guideLinkClass}
              >
                CRS score breakdown guide
              </a>
              .
            </li>
            <li>
              Choosing between CEC / FSW / FST and PNP, plus 2027–2029 Levels
              Plan context:
              <a
                href="/guides/express-entry-vs-pnp-levels-plan"
                className={guideLinkClass}
              >
                Express Entry vs PNP &amp; 2027–2029 Levels Plan guide
              </a>
              .
            </li>
            <li>
              Qualifying high-wage offers and the French-language CRS bonus:
              <a
                href="/guides/lmia-job-offer-and-french-bonus"
                className={guideLinkClass}
              >
                LMIA / job offer &amp; French bonus guide
              </a>
              .
            </li>
            <li>
              How English CLB and French NCLC test levels compare:
              <a
                href="/guides/clb-nclc-language-conversion-chart"
                className={guideLinkClass}
              >
                CLB / NCLC language conversion chart
              </a>
              .
            </li>
          </ul>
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
        </section>

        {/* Ad slot 1 — reserved, spaced away from links/buttons */}
        <div className="mb-8 mt-8">
          <AdSlot label="Advertisement" />
        </div>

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
