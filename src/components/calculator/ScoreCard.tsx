/**
 * @fileoverview ScoreCard for the Canada PR / Express Entry CRS calculator.
 *
 * Accepts normalized CrsInputs (and optional engine config / cutoff override),
 * deterministically calls computeCrs, evaluateExpressEntryEligibility, and
 * generateNextSteps, and renders the total CRS score, category breakdown,
 * eligibility flags & notes, prioritized next steps, the non-legal disclaimer,
 * and the rule-review badge (2026-12-07).
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

'use client';

import type {
  CrsBreakdown,
  CrsEngineConfig,
  CrsInputs,
} from '@/lib/calculator/types';
import { CEC_RULES_URL, CEC_VERIFICATION, LANGUAGE_TEST_URL } from '@/lib/calculator/cec';
import { computeCrs, DEFAULT_CONFIG } from '@/lib/calculator/crs-engine';
import { FST_RULES_URL } from '@/lib/calculator/fst';
import {
  evaluateExpressEntryEligibility,
  LAST_REVIEWED as FSW_LAST_REVIEWED,
  type ExpressEntryFlags,
} from '@/lib/calculator/eligibility';
import {
  generateNextSteps,
  type NextStep,
} from '@/lib/calculator/next-steps';
import { Badge, Button, Card } from '@/components/ui';
import { getOriginContext, getResidenceContext } from '@/data/country-context';

import Link from 'next/link';
import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Rule-set last-reviewed date (kept in sync with calculator lib modules). */
export const RULE_SET_LAST_REVIEWED = DEFAULT_CONFIG.lastReviewed;

/** Non-legal disclaimer shown alongside results. */
export const DISCLAIMER =
  'Not legal or immigration advice — verify rules on Canada.ca.';

function firstLanguageWarning(flags: ExpressEntryFlags): string | undefined {
  if (!flags.language.belowMinFirstLanguage) return undefined;

  const warning = 'First-language results below CLB/NCLC 4 fall short of the Federal Skilled Worker (FSW) and Canadian Experience Class (CEC) language minimums.';
  return flags.fstAssessment.meetsEstimate
    ? warning + ' The reported second-language results meet the language benchmarks used in the Federal Skilled Trades (FST) estimate.'
    : warning;
}

// ---------------------------------------------------------------------------
// Presentational sub-components
// ---------------------------------------------------------------------------

interface BreakdownRowProps {
  label: string;
  value: number;
  max?: number;
}

function BreakdownRow({ label, value, max }: BreakdownRowProps) {
  return (
    <li className="flex items-baseline justify-between gap-3 py-2.5 text-sm print:break-inside-avoid-page">
      <span className="text-me-fg-secondary">{label}</span>
      <span className="shrink-0 font-semibold tabular-nums">
        {value}{max !== undefined && <span className="font-normal text-me-fg-secondary"> / {max}</span>}
      </span>
    </li>
  );
}

interface FlagRowProps {
  label: string;
  value: boolean;
  hint?: string;
}

function FlagRow({ label, value, hint }: FlagRowProps) {
  return (
    <div className="flex items-start justify-between gap-3 py-2.5 text-sm print:break-inside-avoid-page">
      <dt>
        <span className="font-medium">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-me-fg-secondary">{hint}</span>}
      </dt>
      <dd className="shrink-0">
        <Badge variant={value ? 'success' : 'neutral'}>{value ? 'Yes' : 'No'}</Badge>
      </dd>
    </div>
  );
}

interface NoteProps {
  title: string;
  body: string;
  variant?: 'info' | 'warn' | 'ok';
}

function Note({ title, body, variant = 'info' }: NoteProps) {
  const base =
    'rounded-me border p-3 text-sm print:py-1 print:break-inside-avoid-page';
  const variants: Record<string, string> = {
    info:
      'border-me-info-border bg-me-info-bg text-me-info-fg',
    warn:
      'border-me-warning-border bg-me-warning-bg text-me-warning-fg',
    ok:
      'border-me-success-border bg-me-success-bg text-me-success-fg',
  };
  return (
    <div className={`${base} ${variants[variant]}`}>
      <p className="font-semibold mb-1">{title}</p>
      <p className="text-xs leading-relaxed">{body}</p>
    </div>
  );
}

// Map next-step categories to contextual guide links (directional internal links).
const NEXT_STEP_GUIDE_LINKS: Record<string, { label: string; href: string }> = {
  eligibility: {
    label: 'Express Entry vs PNP pathways',
    href: '/guides/express-entry-vs-pnp-levels-plan',
  },
  'crs-score': {
    label: 'CRS score breakdown',
    href: '/guides/crs-score-breakdown',
  },
  language: {
    label: 'LMIA / job offer & French bonus',
    href: '/guides/lmia-job-offer-and-french-bonus',
  },
  'job-offer': {
    label: 'LMIA / job offer & French bonus',
    href: '/guides/lmia-job-offer-and-french-bonus',
  },
  pathways: {
    label: 'Express Entry vs PNP pathways',
    href: '/guides/express-entry-vs-pnp-levels-plan',
  },
  documents: {
    label: 'PR document checklist (GCKey, ECA)',
    href: '/guides/pr-document-checklist-gckey-eca',
  },
  'edge-case': {
    label: 'Country context guide',
    href: '/guides/country-context',
  },
  general: {
    label: 'CRS score breakdown',
    href: '/guides/crs-score-breakdown',
  },
} as const;

// ---------------------------------------------------------------------------
// Client-side copy/print report (pure, deterministic, zero server persistence)
// ---------------------------------------------------------------------------

function reportStep(step: NextStep, nominated: boolean): NextStep {
  if (step.category === 'pathways') {
    return nominated ? {
      ...step,
      title: 'Check your Express Entry account',
      description: 'An accepted Express Entry nomination fills the 600-point additional factors allowance. Invitations still depend on the round. Check your account for an invitation and follow its instructions if invited.',
    } : {
      ...step,
      description: 'Check which provincial streams use Express Entry. Only an accepted Express Entry nomination fills the 600-point additional factors allowance. Base provincial streams use a separate process.',
    };
  }
  // The generator has no step IDs. Match whole titles within the category.
  if (step.category === 'language' && step.title === 'Improve first-language results to CLB 7+ where possible') {
    return { ...step, title: 'Check your first-language results',
      description: 'FSW requires CLB or NCLC 7 in every ability. Compare estimates before deciding whether to retest. The score change depends on your other results.' };
  }
  if (step.category === 'language' && step.title === 'Leverage strong French proficiency for Francophone bonus / streams') {
    return { ...step, description: step.description.replace('CLB/NCLC', 'NCLC') };
  }
  if (step.category === 'documents') {
    switch (step.title) {
      case 'Obtain an Educational Credential Assessment (ECA)':
        return { ...step, title: 'Check whether you need an ECA',
          description: 'Canadian credentials need no assessment. For foreign credentials used for FSW eligibility or CRS education points, obtain an immigration ECA from a designated organization.' };
      case 'Secure valid language test results':
        return { ...step, description: 'Use IELTS General Training, CELPIP-General, PTE Core, TEF Canada or TCF Canada. Results for all four abilities must be under two years old both when you complete your profile and when you apply for permanent residence.' };
    }
  }
  return step;
}

const drawContext = 'Invitation cutoffs vary by round and category. Past cutoffs cannot guarantee an invitation.';

interface ScoreChecklistData {
  total: number;
  breakdown: CrsBreakdown;
  assumptions: string[];
  flags: ExpressEntryFlags;
  steps: NextStep[];
  inputs: CrsInputs;
  originCode?: string;
  residenceCode?: string;
  lastReviewed: string;
  disclaimer: string;
}

/** Build a plain-text "Score & Checklist" report for clipboard copy / print.
 *  Includes the CRS breakdown, eligibility flags & notes, non-CRS country
 *  context guidance, prioritized next steps, and the non-legal disclaimer. */
function buildScoreChecklistText(data: ScoreChecklistData): string {
  const lines: string[] = [];
  const push = (s: string) => lines.push(s);
  const ok = (b: boolean) => (b ? 'Yes' : 'No');

  push('CANADA PR / EXPRESS ENTRY — SCORE & CHECKLIST');
  push('==============================================');
  push('');
  push(`Generated: ${new Date().toISOString().slice(0, 10)}`);
  push(`Rules last reviewed: ${data.lastReviewed}`);
  push(
    'Your score is calculated in your browser. Calculator URLs may contain personal profile details and may appear in browser history or hosting logs. Review links before sharing.',
  );
  push('');
  push(data.disclaimer);
  push('');

  // ---- 1. Estimated CRS score ----
  push('----------------------------------------------');
  push('1. ESTIMATED CRS SCORE');
  push('----------------------------------------------');
  push(`Estimated CRS score: ${data.total}`);
  push(drawContext);
  push('Review verified historical rounds on MapleEntry: ' + (typeof window === 'undefined' ? '' : window.location.origin) + '/draws');
  push('');

  push('CRS BREAKDOWN');
  push(`- Core / Human Capital: ${data.breakdown.coreHumanCapital}`);
  push(`- Spouse / Common-law: ${data.breakdown.spouseCommonLaw}`);
  push(`- Skill Transferability: ${data.breakdown.skillTransferability} / 100`);
  push(`- Additional Points: ${data.breakdown.additionalPoints}`);
  push(`Total: ${data.breakdown.total}`);
  push('');

  // ---- 2. Eligibility flags & notes ----
  push('----------------------------------------------');
  push('2. EXPRESS ENTRY ELIGIBILITY & NOTES');
  push('----------------------------------------------');
  const fsw = data.flags.fswAssessment;
  push(`Federal Skilled Worker — ${fsw.points}`);
  for (const minimum of fsw.unmetMinimums) push(`Unmet minimum — ${minimum}`);
  push(`Outstanding FSW checks — ${fsw.outstandingChecks}`);
  push(fsw.omittedFactors);
  push(`FSW rules last reviewed: ${FSW_LAST_REVIEWED}`);
  push(`CEC verification — ${CEC_VERIFICATION}`);
  push(CEC_RULES_URL);
  push(LANGUAGE_TEST_URL);
  push(FST_RULES_URL);
  push(`PNP stream check: ${ok(data.flags.pathways.pnpCheck)}`);
  push(`PNP = 600 pts: ${ok(data.flags.pathways.pnpNomination600)}`);
  push(`Summary: ${data.flags.summary}`);
  push('');

  const notes: string[] = [];
  const languageWarning = firstLanguageWarning(data.flags);
  if (languageWarning) notes.push(`Language warning: ${languageWarning}`);
  if (data.flags.pathways.francophoneBonus) {
    notes.push(
      'Francophone bonus context: Strong French (NCLC 7+ across all four abilities) may qualify for CRS French-language bonus points (up to 50) and Francophone-targeted draws/streams. Verify on Canada.ca.',
    );
  }
  if (data.flags.edgeCases.age47Plus) {
    notes.push(
      'Age 47+ warning: At age 47 or older, FSW age points are 0 under the 67-point grid. Consider CEC with strong Canadian experience, PNP, or a valid job offer.',
    );
  }
  if (data.flags.edgeCases.marriedVsSingle) {
    notes.push(
      'Married vs. single context: Applying with a spouse changes the CRS grid (lower maximums in some blocks, but spouse points can be added). Model both scenarios if your situation may change.',
    );
  }
  if (data.flags.edgeCases.jobOfferLmia) {
    notes.push('Check the IRCC occupation listing for your offer. Labour market integration uses the higher of qualifying experience and qualifying offer points.');
  }
  if (notes.length > 0) {
    push('NOTES:');
    notes.forEach((n) => push(`- ${n}`));
    push('');
  }
  if (data.assumptions.length > 0) {
    push('ASSUMPTIONS & VERIFICATION NOTES:');
    data.assumptions.forEach((a) => push(`- ${a}`));
    push('');
  }

  // ---- 3. Country context (guidance only — never CRS points) ----
  if (data.originCode || data.residenceCode) {
    const origin = getOriginContext(data.originCode ?? 'OTHER');
    const residence = getResidenceContext(data.residenceCode ?? 'OTHER');
    push('----------------------------------------------');
    push('3. COUNTRY CONTEXT (guidance only — never CRS points)');
    push('----------------------------------------------');
    push(`Country of origin (${origin.label}): ${origin.credentialContext}`);
    push(
      `  Grading: ${
        origin.usesCgpaOrPercentage
          ? 'Uses CGPA/percentage grading — IRCC uses ECA-verified credential level, not CGPA conversion.'
          : 'Uses non-CGPA grading — IRCC uses ECA-verified credential level.'
      }`,
    );
    push(`Country of residence (${residence.label}): ${residence.inlandOutland}`);
    push(`  Language tests: ${residence.languageTests.join('; ')}`);
    push(
      'Country context never awards CRS points. Origin and residence context shape document, language-test, police-certificate, and inland/outland guidance only.',
    );
    push('');
  }

  // ---- 4. Prioritized next steps ----
  push('----------------------------------------------');
  push(`4. PRIORITIZED NEXT STEPS (${data.steps.length})`);
  push('----------------------------------------------');
  data.steps.forEach((step, i) => {
    push(`${i + 1}. P${step.priority} — ${step.title}`);
    push(`   ${step.description}`);
    push(`   Category: ${step.category}`);
    const guideLink = NEXT_STEP_GUIDE_LINKS[step.category];
    if (guideLink) {
      push(`   Learn more: ${guideLink.label} (${guideLink.href})`);
    }
    push('');
  });

  push(data.disclaimer);
  push(`Rules last reviewed: ${data.lastReviewed}`);
  push(
    'Verify current draw cutoffs, occupation lists, LMIA validity, and provincial rules on Canada.ca before any immigration decision.',
  );

  return lines.join('\n');
}

interface NextStepItemProps {
  step: NextStep;
}

function NextStepItem({ step }: NextStepItemProps) {
  const guideLink = NEXT_STEP_GUIDE_LINKS[step.category];

  return (
    <div
      key={step.title}
      className="flex gap-2 mb-2 print:mb-1 print:break-inside-avoid-page"
    >
      <span
        className={`min-w-[1.5rem] text-center rounded-lg px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-tighter ${step.priority <= 2 ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800' : step.priority === 3 ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800' : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800'}`}
      >
        P{step.priority}
      </span>
      <div className="flex-1">
        <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
          {step.title}
        </p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          {step.description}
        </p>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300 mt-0.5 block">
          {step.category}
        </span>
        {guideLink && (
          <Link
            href={guideLink.href}
            className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 underline decoration-blue-400/30 hover:decoration-blue-600/60 mt-0.5 block print:hidden"
          >
            Learn more: {guideLink.label} →
          </Link>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ScoreCard
// ---------------------------------------------------------------------------

interface ScoreCardProps {
  pending?: boolean;
  /** Normalized calculator inputs. */
  inputs: CrsInputs;
  headingRef?: React.Ref<HTMLHeadingElement>;
  isDefaultExample?: boolean;
  /** Optional engine config / cutoff override (defaults to DEFAULT_CONFIG). */
  config?: CrsEngineConfig;
  /** Action triggered by the "Reset score" button; owned by the page so URL
   *  state can be reset deterministically. */
  onReset?: () => void;
  /** Optional country of origin code (client-side only; context/guidance never CRS points). */
  originCode?: string;
  /** Optional country of residence code (client-side only; context/guidance never CRS points). */
  residenceCode?: string;
}

export function ScoreCard({
  inputs,
  headingRef,
  isDefaultExample,
  config,
  pending = false,
  onReset,
  originCode,
  residenceCode,
}: ScoreCardProps) {
  const engineConfig = config ?? DEFAULT_CONFIG;

  // Pure, deterministic computations (fast enough to run inline each render).
  const crsResult = computeCrs(inputs, engineConfig);
  const eligibility = evaluateExpressEntryEligibility(inputs);
  const nextSteps = generateNextSteps(crsResult, inputs, eligibility.flags);

  const { total, breakdown } = crsResult;
  // The engine's illustrative comparison is not part of the public report.
  const assumptions = crsResult.assumptions.filter(note => !note.startsWith('The comparison cutoff'));
  const { flags } = eligibility;
  const steps = nextSteps.steps
    .filter(step => step.category !== 'crs-score')
    .map(step => reportStep(step, flags.pathways.pnpNomination600));
  const languageWarning = firstLanguageWarning(flags);

  const isPartialScore = inputs.educationLevel === 'post-secondary'
    || inputs.spouse?.educationLevel === 'post-secondary';

  const handleReset = useCallback(() => {
    onReset?.();
  }, [onReset]);

  const scoreChecklistText = buildScoreChecklistText({
    total,
    breakdown,
    assumptions,
    flags,
    steps,
    inputs,
    originCode,
    residenceCode,
    lastReviewed: RULE_SET_LAST_REVIEWED,
    disclaimer: DISCLAIMER,
  });

  const handlePrint = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }, []);

  return (
    <section
      className="mx-auto max-w-4xl py-8"
      aria-labelledby="scorecard-heading"
    >
      <h2 ref={headingRef} id="scorecard-heading" tabIndex={-1} className="text-heading-lg font-bold text-foreground tracking-tight mb-1">
        Your CRS Score &amp; Eligibility
      </h2>

      <div className="mt-2 mb-5 space-y-2">
        <Badge>Rules last reviewed: {RULE_SET_LAST_REVIEWED}</Badge>
        <p className="text-xs leading-relaxed text-me-fg-secondary">{DISCLAIMER}</p>
      </div>

      <div className="mb-6 flex flex-wrap gap-3 print:hidden">
        <CopyButton key={JSON.stringify([pending, originCode, residenceCode])} pending={pending} text={scoreChecklistText} />
        <Button
          onClick={handlePrint}
          aria-label="Print your CRS score, eligibility, country context, and next steps"
        >
          Print checklist
        </Button>
      </div>

      <div className="@container mb-4 print:break-inside-avoid-page">
        <div className="grid gap-4 @md:grid-cols-[2fr_3fr]">
          <section aria-labelledby="crs-total-heading">
            <Card padding="none" className="h-full border-t-4 border-t-me-primary p-4 sm:p-5">
              <h3 id="crs-total-heading" className="text-heading-sm font-semibold">
                {isPartialScore ? 'Partial CRS score' : 'Estimated CRS score'}
              </h3>
              <p className="my-2 text-6xl font-bold tracking-tight tabular-nums text-me-primary">
                {total}
              </p>
              {isDefaultExample && (
                <p className="mb-3 text-sm text-me-fg-secondary">Example score based on default inputs.</p>
              )}
              {isPartialScore && (
                <p className="mb-3 text-sm text-me-fg-secondary">
                  Select the exact credential to include education points.
                </p>
              )}
            </Card>
          </section>

          <section aria-labelledby="crs-factors-heading">
            <Card padding="none" className="h-full p-4 sm:p-5">
              <h3 id="crs-factors-heading" className="text-heading-sm font-semibold">CRS factor breakdown</h3>
              <ul role="list" className="mt-2 divide-y divide-me-border">
                <BreakdownRow label="Core / Human Capital" value={breakdown.coreHumanCapital} />
                <BreakdownRow label="Spouse / Common-law" value={breakdown.spouseCommonLaw} />
                <BreakdownRow label="Skill Transferability" value={breakdown.skillTransferability} max={100} />
                <BreakdownRow label="Additional Points" value={breakdown.additionalPoints} />
                <BreakdownRow label="Total" value={breakdown.total} />
              </ul>
            </Card>
          </section>
        </div>
      </div>

      <section className="mb-4" aria-labelledby="eligibility-heading">
        <Card padding="none" className="p-4 sm:p-5">
          <h3 id="eligibility-heading" className="print:break-after-avoid-page text-heading-base font-semibold">
            Program eligibility estimate
          </h3>
          <div className="my-3 space-y-2">
            <Note title="Federal Skilled Worker points" body={flags.fswAssessment.points} />
            {flags.fswAssessment.unmetMinimums.map((minimum) => (
              <Note key={minimum} title="Unmet FSW minimum" body={minimum} variant="warn" />
            ))}
            <Note title="Outstanding FSW checks" body={flags.fswAssessment.outstandingChecks} />
            <p className="text-xs text-me-fg-secondary">{flags.fswAssessment.omittedFactors}</p>
            <p className="text-xs text-me-fg-secondary">FSW rules last reviewed: {FSW_LAST_REVIEWED}</p>
          </div>

          <div className="@container">
            <div className="grid gap-x-6 gap-y-4 @md:grid-cols-2">
              <div>
                <h4 className="text-sm font-semibold">Express Entry programs</h4>
                <dl className="mt-1 divide-y divide-me-border">
                  <div className="py-2.5 text-sm">
                    <dt className="font-medium">Federal Skilled Trades (FST)</dt>
                    <dd>{flags.fstAssessment.status}</dd>
                    <dd><a className="underline" href={FST_RULES_URL}>Official FST requirements</a></dd>
                  </div>
                </dl>
              </div>
              <div>
                <h4 className="text-sm font-semibold">Provincial nomination</h4>
                <dl className="mt-1 divide-y divide-me-border">
                  <FlagRow label="PNP stream check" value={flags.pathways.pnpCheck} hint="Not yet nominated" />
                  <FlagRow label="PNP = 600 pts" value={flags.pathways.pnpNomination600} hint="Nominated" />
                </dl>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <Note
              title="Summary"
              body={flags.summary}
              variant={flags.eligible ? 'ok' : flags.cecAssessment.checkTeer ? 'info' : 'warn'}
            />
            <div className="space-y-1 text-sm">
              <Note title="Canadian Experience Class verification" body={CEC_VERIFICATION} />
              <p className="flex flex-wrap gap-x-3">
                <a className="underline" href={CEC_RULES_URL}>Official CEC requirements</a>
                <a className="underline" href={LANGUAGE_TEST_URL}>Approved language tests and validity</a>
              </p>
            </div>
            {languageWarning && (
              <Note
                title="Language warning"
                body={languageWarning}
                variant="warn"
              />
            )}
            {flags.pathways.francophoneBonus && (
              <Note
                title="Francophone bonus context"
                body="Strong French (NCLC 7+ across all four abilities) may qualify for CRS French-language bonus points (up to 50) and Francophone-targeted draws/streams. Verify on Canada.ca."
                variant="info"
              />
            )}
            {flags.edgeCases.age47Plus && (
              <Note
                title="Age 47+ warning"
                body="At age 47 or older, FSW age points are 0 under the 67-point grid. Consider CEC with strong Canadian experience, PNP, or a valid job offer."
                variant="warn"
              />
            )}
            {flags.edgeCases.marriedVsSingle && (
              <Note
                title="Married vs. single context"
                body="Applying with a spouse changes the CRS grid (lower maximums in some blocks, but spouse points can be added). Model both scenarios if your situation may change."
                variant="info"
              />
            )}
            {flags.edgeCases.jobOfferLmia && (
              <Note
                title="Qualifying job offer"
                body="Check the IRCC occupation listing for your offer. Labour market integration uses the higher of qualifying experience and qualifying offer points."
                variant="info"
              />
            )}
          </div>
        </Card>
      </section>

      <Card padding="none" className="mb-8 p-4 sm:p-5">
        <h3 className="text-heading-sm font-semibold">How to interpret your CRS score</h3>
        <p className="mt-2 text-sm leading-relaxed text-me-fg-secondary">
          {drawContext}{' '}
          <Link className="underline" href="/draws">Review verified historical rounds</Link>.
        </p>
        {assumptions.length > 0 && (
          <details className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
            <summary className="cursor-pointer underline decoration-zinc-400/30 hover:decoration-zinc-600/60">
              Assumptions & verification notes
            </summary>
            <ul className="list-disc list-inside mt-1 space-y-0.5">
              {assumptions.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </details>
        )}
      </Card>

      {/* ---- Country context note (non-CRS, guidance only) ---- */}
      {originCode || residenceCode ? (
        <section className="print:hidden mb-8 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6">
          <h3 className="text-sm font-bold text-foreground mb-3 tracking-tight flex items-center gap-1.5">
            <span className="text-[12px]">&#127757;</span>
            Country context (guidance only — never CRS points)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
                Country of origin
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-2">
                {getOriginContext(originCode ?? 'OTHER').credentialContext}
              </p>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">
                {getOriginContext(originCode ?? 'OTHER').usesCgpaOrPercentage
                  ? 'Uses CGPA/percentage grading — IRCC uses ECA-verified credential level, not CGPA conversion.'
                  : 'Uses non-CGPA grading — IRCC uses ECA-verified credential level.'}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
                Country of residence
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-2">
                {getResidenceContext(residenceCode ?? 'OTHER').inlandOutland}
              </p>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">
                {getResidenceContext(residenceCode ?? 'OTHER').languageTests.join('; ')}
              </p>
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-3 text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
            <span className="font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
              Country context never awards CRS points
            </span>
            Origin and residence context shape document, language-test,
            police-certificate, and inland/outland guidance only. IRCC awards
            CRS education points for the ECA-verified credential level — never
            for country of origin or residence.
          </div>
        </section>
      ) : null}

      {/* ---- Next Steps ---- */}
      <section className="print:px-1 print:py-2 print:mb-1 mb-8 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4 print:break-after-avoid-page">
          <h3 className="text-sm font-bold text-foreground tracking-tight">
            Prioritized Next Steps
          </h3>
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            {steps.length} step{steps.length !== 1 ? 's' : ''}
          </span>
        </div>
        <a
          className="inline-block py-2 text-sm underline print:hidden"
          href="/guides/crs-score-breakdown#after-estimate"
          target="_blank"
          rel="noopener noreferrer"
        >
          Review your evidence and compare one CRS change (opens in a new tab)
        </a>
        <div className="space-y-0">
          {steps.map((step) => (
            <NextStepItem key={step.title} step={step} />
          ))}
        </div>
        <details className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
          <summary className="cursor-pointer underline decoration-zinc-400/30 hover:decoration-zinc-600/60">
            Next-steps assumptions & verification notes
          </summary>
          <ul className="list-disc list-inside mt-1 space-y-0.5">
            {assumptions.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </details>
      </section>

      {/* ---- Disclaimer + badge (repeated for visibility) ---- */}
      <div className="print:hidden mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-3">
        <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
          {DISCLAIMER}
        </p>
        <span className="inline-flex items-center gap-1 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
          Rules last reviewed: {RULE_SET_LAST_REVIEWED}
        </span>
      </div>

      <div className="mt-8 mb-4 print:hidden">
        <Button variant="ghost" onClick={handleReset}>Reset score</Button>
      </div>
    </section>
  );
}

function CopyButton({ pending, text }: { pending: boolean; text: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const generation = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useLayoutEffect(() => () => {
    generation.current++;
    clearTimeout(timer.current);
  }, []);

  async function handleCopy() {
    if (pending || !text) return;
    const request = ++generation.current;
    clearTimeout(timer.current);
    setStatus('idle');
    function confirm() {
      if (generation.current !== request) return;
      setStatus('copied');
      timer.current = setTimeout(() => setStatus('idle'), 2000);
    }
    try {
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.clipboard?.writeText === 'function'
      ) {
        await navigator.clipboard.writeText(text);
        confirm();
        return;
      }
      // Fallback for older / non-secure contexts.
      if (typeof document !== 'undefined') {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        try {
          ta.select();
          if (document.execCommand('copy')) return confirm();
        } finally {
          ta.remove();
        }
      }
    } catch {
      // A denied permission and an unsuccessful fallback need the same feedback.
    }
    if (generation.current === request) setStatus('failed');
  }

  return (
    <>
      <Button
        disabled={pending}
        aria-describedby={pending ? "pending-edits" : undefined}
        variant="secondary"
        onClick={handleCopy}
        aria-label="Copy your CRS score, eligibility, country context, and next steps to the clipboard"
      >
        {status === 'copied' ? 'Copied!' : 'Copy score & checklist'}
      </Button>
      <span role="status" className={status === 'failed' ? 'order-last basis-full text-sm' : 'sr-only'}>
        {status === 'failed' && 'Copy failed. Try again or select Print checklist.'}
        {status === 'copied' && 'Copied!'}
      </span>
    </>
  );
}
