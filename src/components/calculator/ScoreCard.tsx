/**
 * @fileoverview ScoreCard for the Canada PR / Express Entry CRS calculator.
 *
 * Accepts normalized CrsInputs (and optional engine config / cutoff override),
 * deterministically calls computeCrs, evaluateExpressEntryEligibility, and
 * generateNextSteps, and renders the total CRS score, category breakdown,
 * eligibility flags & notes, prioritized next steps, the non-legal disclaimer,
 * and the rule-review badge (2026-12-03).
 *
 * AdSense-safe: placeholder containers use fixed heights (min-h-[90px]) and are
 * spaced generously away from form controls/buttons so CLS stays low and
 * accidental clicks cannot happen.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

'use client';

import type { CrsEngineConfig, CrsInputs } from '@/lib/calculator/types';
import { computeCrs, DEFAULT_CONFIG } from '@/lib/calculator/crs-engine';
import { evaluateExpressEntryEligibility } from '@/lib/calculator/eligibility';
import { generateNextSteps, type NextStep } from '@/lib/calculator/next-steps';
import { getOriginContext, getResidenceContext } from '@/data/country-context';

import Link from 'next/link';
import React, { useCallback } from 'react';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Rule-set last-reviewed date (kept in sync with calculator lib modules). */
export const RULE_SET_LAST_REVIEWED = '2026-12-03';

/** Non-legal disclaimer shown alongside results. */
export const DISCLAIMER =
  'Not legal or immigration advice — verify rules on Canada.ca.';

/** Fixed-height AdSense placeholder (CLS-safe). */
function AdSensePlaceholder({ label }: { label: string }) {
  return (
    <div
      className="min-h-[90px] w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/50 flex items-center justify-center text-xs text-zinc-400 dark:text-zinc-500"
      role="region"
      aria-label={label}
    >
      {label}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Presentational sub-components
// ---------------------------------------------------------------------------

interface ScoreBandProps {
  label: string;
  color: string;
  bg: string;
  border: string;
}

function ScoreBand({ label, color, bg, border }: ScoreBandProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${border} ${bg} ${color}`}
    >
      {label}
    </span>
  );
}

interface BreakdownRowProps {
  label: string;
  value: number;
  max?: number;
}

function BreakdownRow({ label, value, max }: BreakdownRowProps) {
  const suffix = max !== undefined ? ` / ${max}` : '';
  return (
    <div className="flex items-baseline justify-between text-sm">
      <span className="text-zinc-600 dark:text-zinc-400">{label}</span>
      <span className="font-mono font-semibold text-zinc-800 dark:text-zinc-100">
        {value}{suffix}
      </span>
    </div>
  );
}

interface FlagRowProps {
  label: string;
  value: boolean;
  hint?: string;
}

function FlagRow({ label, value, hint }: FlagRowProps) {
  return (
    <div className="flex items-start gap-2 text-sm">
      <span className="text-zinc-500 dark:text-zinc-400">{label}</span>
      <span
        className={`font-semibold ${value ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}
      >
        {value ? 'Yes' : 'No'}
      </span>
      {hint && (
        <span className="ml-1 text-xs text-zinc-400 dark:text-zinc-500">({hint})</span>
      )}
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
    'rounded-lg border p-3 text-sm mb-3';
  const variants: Record<string, string> = {
    info:
      'border-blue-200 dark:border-blue-800/50 bg-blue-50 dark:bg-blue-900/10 text-blue-800 dark:text-blue-200',
    warn:
      'border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-900/10 text-amber-800 dark:text-amber-200',
    ok:
      'border-green-200 dark:border-green-800/50 bg-green-50 dark:bg-green-900/10 text-green-800 dark:text-green-200',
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

interface NextStepItemProps {
  step: NextStep;
}

function NextStepItem({ step }: NextStepItemProps) {
  const guideLink = NEXT_STEP_GUIDE_LINKS[step.category];

  return (
    <div
      key={step.title}
      className="flex gap-2 mb-2"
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
        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mt-0.5 block">
          {step.category}
        </span>
        {guideLink && (
          <Link
            href={guideLink.href}
            className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 underline decoration-blue-400/30 hover:decoration-blue-600/60 mt-0.5 block"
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
  /** Normalized calculator inputs. */
  inputs: CrsInputs;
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
  config,
  onReset,
  originCode,
  residenceCode,
}: ScoreCardProps) {
  const engineConfig = config ?? DEFAULT_CONFIG;

  // Pure, deterministic computations (fast enough to run inline each render).
  const crsResult = computeCrs(inputs, engineConfig);
  const eligibility = evaluateExpressEntryEligibility(inputs);
  const nextSteps = generateNextSteps(crsResult, inputs, eligibility.flags);

  const { total, breakdown, referenceCutoff } = crsResult;
  const { flags } = eligibility;
  const { steps, metadata } = nextSteps;

  const scoreBand = ((): { label: string; color: string; bg: string; border: string } => {
    if (total >= (referenceCutoff ?? 500)) {
      return { label: 'Strong', color: 'text-green-700 dark:text-green-300', bg: 'bg-green-50 dark:bg-green-900/10', border: 'border-green-200 dark:border-green-800/30' };
    }
    if (total >= (referenceCutoff ?? 500) - 50) {
      return { label: 'Competitive', color: 'text-amber-700 dark:text-amber-300', bg: 'bg-amber-50 dark:bg-amber-900/10', border: 'border-amber-200 dark:border-amber-800/30' };
    }
    if (total >= (referenceCutoff ?? 500) - 100) {
      return { label: 'Moderate', color: 'text-blue-700 dark:text-blue-300', bg: 'bg-blue-50 dark:bg-blue-900/10', border: 'border-blue-200 dark:border-blue-800/30' };
    }
    return { label: 'Low / Not competitive', color: 'text-red-700 dark:text-red-300', bg: 'bg-red-50 dark:bg-red-900/10', border: 'border-red-200 dark:border-red-800/30' };
  })();

  const handleReset = useCallback(() => {
    onReset?.();
  }, [onReset]);

  return (
    <section
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      aria-labelledby="scorecard-heading"
    >
      <h2 id="scorecard-heading" className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
        Your CRS Score & Eligibility
      </h2>

      {/* Rule-set badge + disclaimer (page-level visibility) */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-4">
        <span className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
          Rules last reviewed: {RULE_SET_LAST_REVIEWED}
        </span>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          {DISCLAIMER}
        </p>
      </div>

      {/* ---- Total score ---- */}
      <div className="mb-6 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-semibold">
              Estimated CRS score
            </p>
            <p className="text-5xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
              {total}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ScoreBand {...scoreBand} />
            {referenceCutoff !== undefined && (
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Reference cutoff ~{referenceCutoff}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BreakdownRow label="Core / Human Capital" value={breakdown.coreHumanCapital} />
          <BreakdownRow label="Spouse / Common-law" value={breakdown.spouseCommonLaw} />
          <BreakdownRow label="Skill Transferability" value={breakdown.skillTransferability} max={100} />
          <BreakdownRow label="Additional Points" value={breakdown.additionalPoints} />
          <div className="col-span-2 border-t border-zinc-200 dark:border-zinc-800 pt-2">
            <BreakdownRow label="Total" value={breakdown.total} />
          </div>
        </div>
      </div>

      {/* ---- Competitive / reference-cutoff status ---- */}
      <div className="mb-6 rounded-lg border p-4 shadow-sm">
        <div className="flex items-start gap-3 mb-2">
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold border ${scoreBand.border.replace('dark:', '')} ${scoreBand.bg} ${scoreBand.color}`}
          >
            !
          </span>
          <div>
            <p className="font-semibold text-zinc-800 dark:text-zinc-100">
              Competitiveness vs. reference cutoff
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {total >= (referenceCutoff ?? 500)
                ? `Your score of ${total} is at or above the reference cutoff (~${referenceCutoff ?? 500}), indicating a competitive profile. Draw cutoffs change every draw — verify the latest on Canada.ca.`
                : total >= (referenceCutoff ?? 500) - 50
                ? `Your score of ${total} is close to the reference cutoff (~${referenceCutoff ?? 500}). You are in the competitive band but not yet clearly above it — small improvements can help.`
                : total >= (referenceCutoff ?? 500) - 100
                ? `Your score of ${total} is below the competitive band (reference cutoff ~${referenceCutoff ?? 500}). Focus on high-impact gains (language, job offer, provincial nomination).`
                : `Your score of ${total} is well below the reference cutoff (~${referenceCutoff ?? 500}) — not currently competitive. Prioritize eligibility and score-building steps before entering the pool.`}
            </p>
          </div>
        </div>
        {crsResult.assumptions.length > 0 && (
          <details className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
            <summary className="cursor-pointer underline decoration-zinc-400/30 hover:decoration-zinc-600/60">
              Assumptions & verification notes
            </summary>
            <ul className="list-disc list-inside mt-1 space-y-0.5">
              {crsResult.assumptions.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </details>
        )}
      </div>

      {/* ---- Eligibility flags & notes ---- */}
      <section className="mb-6 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
          Express Entry Eligibility & Notes
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
          <FlagRow label="Express Entry (any pathway)" value={flags.eligible} />
          <FlagRow label="FSW (67-pt grid)" value={flags.programs.fsw} hint={`${flags.programs.fswPoints} pts`} />
          <FlagRow label="CEC" value={flags.programs.cec} hint="≥1 yr skilled Canadian exp" />
          <FlagRow label="FST" value={flags.programs.fst} hint="Certificate of qualification" />
          <FlagRow label="PNP stream check" value={flags.pathways.pnpCheck} hint="Not yet nominated" />
          <FlagRow label="PNP = 600 pts" value={flags.pathways.pnpNomination600} hint="Nominated" />
        </div>

        <div className="space-y-2">
          <Note
            title="Summary"
            body={flags.summary}
            variant={flags.eligible ? 'ok' : 'warn'}
          />
          {flags.language.belowMinFirstLanguage && (
            <Note
              title="Language warning"
              body="First language shows CLB < 4 in at least one ability, below the common Express Entry minimum threshold. Retake your language test."
              variant="warn"
          />
          )}
          {flags.pathways.francophoneBonus && (
            <Note
              title="Francophone bonus context"
              body="Strong French (CLB/NCLC 7+ across all four abilities) may qualify for CRS French-language bonus points (up to 50) and Francophone-targeted draws/streams. Verify on Canada.ca."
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
              title="Job offer / LMIA validation"
              body={
                inputs.hasValidJobOffer && !inputs.jobOfferNocTeer
                  ? "You indicated a valid job offer but did not specify the NOC TEER. CRS additional points depend on TEER (TEER 0 = 200 pts; other eligible TEER = 50 pts) and a valid LMIA-backed offer."
                  : `A valid LMIA-backed job offer (NOC TEER ${inputs.jobOfferNocTeer ?? 'unspecified'}) can add CRS additional points. Keep your offer letter, LMIA, and NOC TEER documentation ready.`
              }
              variant="info"
          />
          )}
        </div>
      </section>

      {/* ---- Country context note (non-CRS, guidance only) ---- */}
      {originCode || residenceCode ? (
        <section className="mb-6 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-3 flex items-center gap-1">
            🌍 Country context (guidance only — never CRS points)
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
      <section className="mb-6 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Prioritized Next Steps
          </h3>
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            {steps.length} step{steps.length !== 1 ? 's' : ''}
          </span>
        </div>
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
            {metadata.assumptions.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </details>
      </section>

      {/* ---- Disclaimer + badge (repeated for visibility) ---- */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-3">
        <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
          {DISCLAIMER}
        </p>
        <span className="inline-flex items-center gap-1 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
          Rules last reviewed: {RULE_SET_LAST_REVIEWED}
        </span>
      </div>

      {/* ---- AdSense placeholder slots (CLS-safe, fixed height, away from controls) ---- */}
      <div className="mt-8 mb-8 flex flex-col gap-6">
        <AdSensePlaceholder label="Ad placeholder" />
        <AdSensePlaceholder label="Ad placeholder" />
      </div>

      {/* Reset action (kept separate from calculate button, far from AdSense slots) */}
      <div className="mt-6">
        <button
          type="button"
          onClick={handleReset}
          className="text-xs text-zinc-500 dark:text-zinc-400 underline decoration-zinc-400/30 hover:decoration-zinc-600/60 hover:text-zinc-700 dark:hover:text-zinc-300"
        >
          Reset score
        </button>
      </div>
    </section>
  );
}
