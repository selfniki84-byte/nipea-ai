/**
 * @fileoverview Calculator page for the Canada PR / Express Entry CRS calculator.
 *
 * Composes InputForm and ScoreCard in a responsive mobile-first layout with
 * stateless URL query parameter synchronization. Safe parsing/clamping ensures
 * malformed or missing query params never crash or cause hydration mismatch.
 *
 * The `useSearchParams()` read is wrapped in `<Suspense>` so the page can be
 * statically prerendered (fallback) and then hydrate with real query values on
 * the client — satisfying Next.js's requirement that useSearchParams live under
 * a Suspense boundary.
 *
 * Displays the non-legal disclaimer and rule-review badge (2026-12-03) clearly.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

'use client';

import type { CrsInputs } from '@/lib/calculator/types';
import { InputForm } from '@/components/calculator/InputForm';
import { ScoreCard, DISCLAIMER, RULE_SET_LAST_REVIEWED } from '@/components/calculator/ScoreCard';

import React, { Suspense, useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Query parameter keys used for stateless URL synchronization. */
const QUERY_KEYS = {
  age: 'age',
  educationLevel: 'edu',
  yearsOfEducation: 'eduYears',
  firstLanguageSpeaking: 'flSpeaking',
  firstLanguageListening: 'flListening',
  firstLanguageReading: 'flReading',
  firstLanguageWriting: 'flWriting',
  secondLanguageSpeaking: 'slSpeaking',
  secondLanguageListening: 'slListening',
  secondLanguageReading: 'slReading',
  secondLanguageWriting: 'slWriting',
  canadianWorkExperienceYears: 'canExp',
  foreignWorkExperienceYears: 'forExp',
  certificateOfQualification: 'cert',
  hasValidJobOffer: 'jobOffer',
  jobOfferNocTeer: 'jobTeer',
  hasProvincialNomination: 'pnp',
  hasSiblingInCanada: 'sibling',
  frenchLanguageBonus: 'frenchBonus',
  maritalStatus: 'marital',
} as const;

// Local default inputs mirroring InputForm's DEFAULT_INPUTS (not exported,
// so we duplicate here to avoid modifying InputForm.tsx).
const LOCAL_DEFAULT_INPUTS: CrsInputs = {
  age: 30,
  educationLevel: 'post-secondary',
  yearsOfEducation: 2,
  firstLanguage: { speaking: 7, listening: 7, reading: 7, writing: 7 },
  secondLanguage: { speaking: 1, listening: 1, reading: 1, writing: 1 },
  canadianWorkExperienceYears: 0,
  foreignWorkExperienceYears: 0,
  certificateOfQualification: 'none',
  hasValidJobOffer: false,
  jobOfferNocTeer: undefined,
  hasProvincialNomination: false,
  hasSiblingInCanada: false,
  frenchLanguageBonus: false,
  maritalStatus: 'single',
};

// ---------------------------------------------------------------------------
// Safe parsing helpers (never throw, never cause hydration mismatch)
// ---------------------------------------------------------------------------

function safeNumber(
  value: string | null | undefined,
  fallback: number,
  min: number,
  max: number,
): number {
  if (value === null || value === undefined || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
}

function safeBoolean(value: string | null | undefined, fallback: boolean): boolean {
  if (value === null || value === undefined) return fallback;
  return value === '1' || value === 'true' || value === 'yes';
}

type NocTeer = '0' | '1' | '2' | '3' | '4' | '5';

function safeNocTeer(value: string | null | undefined): NocTeer | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const valid: NocTeer[] = ['0', '1', '2', '3', '4', '5'];
  return valid.includes(value as NocTeer) ? (value as NocTeer) : undefined;
}

type CanadianEducation = 'none' | 'secondary' | 'post-secondary';

function safeEducation(
  value: string | null | undefined,
  fallback: CanadianEducation,
): CanadianEducation {
  const valid: CanadianEducation[] = ['none', 'secondary', 'post-secondary'];
  if (value === null || value === undefined || value === '') return fallback;
  return valid.includes(value as CanadianEducation) ? (value as CanadianEducation) : fallback;
}

type MaritalStatus = 'single' | 'spouse-common-law';

function safeMarital(
  value: string | null | undefined,
  fallback: MaritalStatus,
): MaritalStatus {
  const valid: MaritalStatus[] = ['single', 'spouse-common-law'];
  if (value === null || value === undefined || value === '') return fallback;
  return valid.includes(value as MaritalStatus) ? (value as MaritalStatus) : fallback;
}

function safeLanguageAbility(
  params: URLSearchParams,
  prefix: string,
  fallback: number,
): { speaking: number; listening: number; reading: number; writing: number } {
  return {
    speaking: safeNumber(params.get(`${prefix}Speaking`), fallback, 1, 12),
    listening: safeNumber(params.get(`${prefix}Listening`), fallback, 1, 12),
    reading: safeNumber(params.get(`${prefix}Reading`), fallback, 1, 12),
    writing: safeNumber(params.get(`${prefix}Writing`), fallback, 1, 12),
  };
}

// ---------------------------------------------------------------------------
// URL <-> inputs serialization
// ---------------------------------------------------------------------------

/** Parse inputs from URL search params, safely clamping every field. */
function parseInputsFromUrl(searchParams: URLSearchParams): CrsInputs {
  return {
    age: safeNumber(
      searchParams.get(QUERY_KEYS.age),
      LOCAL_DEFAULT_INPUTS.age,
      18,
      60,
    ),
    educationLevel: safeEducation(
      searchParams.get(QUERY_KEYS.educationLevel),
      LOCAL_DEFAULT_INPUTS.educationLevel,
    ),
    yearsOfEducation: safeNumber(
      searchParams.get(QUERY_KEYS.yearsOfEducation),
      LOCAL_DEFAULT_INPUTS.yearsOfEducation,
      0,
      30,
    ),
    firstLanguage: safeLanguageAbility(
      searchParams,
      QUERY_KEYS.firstLanguageSpeaking.replace('Speaking', ''),
      LOCAL_DEFAULT_INPUTS.firstLanguage.speaking,
    ),
    secondLanguage: safeLanguageAbility(
      searchParams,
      QUERY_KEYS.secondLanguageSpeaking.replace('Speaking', ''),
      LOCAL_DEFAULT_INPUTS.secondLanguage.speaking,
    ),
    canadianWorkExperienceYears: safeNumber(
      searchParams.get(QUERY_KEYS.canadianWorkExperienceYears),
      LOCAL_DEFAULT_INPUTS.canadianWorkExperienceYears,
      0,
      40,
    ),
    foreignWorkExperienceYears: safeNumber(
      searchParams.get(QUERY_KEYS.foreignWorkExperienceYears),
      LOCAL_DEFAULT_INPUTS.foreignWorkExperienceYears,
      0,
      40,
    ),
    certificateOfQualification: safeBoolean(
      searchParams.get(QUERY_KEYS.certificateOfQualification),
      LOCAL_DEFAULT_INPUTS.certificateOfQualification === 'provincial',
    )
      ? ('provincial' as const)
      : ('none' as const),
    hasValidJobOffer: safeBoolean(
      searchParams.get(QUERY_KEYS.hasValidJobOffer),
      LOCAL_DEFAULT_INPUTS.hasValidJobOffer,
    ),
    jobOfferNocTeer: safeNocTeer(searchParams.get(QUERY_KEYS.jobOfferNocTeer)),
    hasProvincialNomination: safeBoolean(
      searchParams.get(QUERY_KEYS.hasProvincialNomination),
      LOCAL_DEFAULT_INPUTS.hasProvincialNomination,
    ),
    hasSiblingInCanada: safeBoolean(
      searchParams.get(QUERY_KEYS.hasSiblingInCanada),
      LOCAL_DEFAULT_INPUTS.hasSiblingInCanada,
    ),
    frenchLanguageBonus: safeBoolean(
      searchParams.get(QUERY_KEYS.frenchLanguageBonus),
      LOCAL_DEFAULT_INPUTS.frenchLanguageBonus,
    ),
    maritalStatus: safeMarital(
      searchParams.get(QUERY_KEYS.maritalStatus),
      LOCAL_DEFAULT_INPUTS.maritalStatus,
    ),
    spouse:
      searchParams.get(QUERY_KEYS.maritalStatus) === 'spouse-common-law'
        ? {
            educationLevel: LOCAL_DEFAULT_INPUTS.spouse?.educationLevel ?? 'post-secondary',
            firstLanguage: LOCAL_DEFAULT_INPUTS.spouse?.firstLanguage ?? {
              speaking: 7,
              listening: 7,
              reading: 7,
              writing: 7,
            },
            canadianWorkExperienceYears: LOCAL_DEFAULT_INPUTS.spouse?.canadianWorkExperienceYears ?? 0,
          }
        : undefined,
  };
}

/** Serialize inputs to a URL search params string (client-side only). */
function serializeInputsToUrl(inputs: CrsInputs): URLSearchParams {
  const params = new URLSearchParams();
  params.set(QUERY_KEYS.age, String(inputs.age));
  params.set(QUERY_KEYS.educationLevel, inputs.educationLevel);
  params.set(QUERY_KEYS.yearsOfEducation, String(inputs.yearsOfEducation));
  params.set(QUERY_KEYS.firstLanguageSpeaking, String(inputs.firstLanguage.speaking));
  params.set(QUERY_KEYS.firstLanguageListening, String(inputs.firstLanguage.listening));
  params.set(QUERY_KEYS.firstLanguageReading, String(inputs.firstLanguage.reading));
  params.set(QUERY_KEYS.firstLanguageWriting, String(inputs.firstLanguage.writing));
  params.set(QUERY_KEYS.secondLanguageSpeaking, String(inputs.secondLanguage.speaking));
  params.set(QUERY_KEYS.secondLanguageListening, String(inputs.secondLanguage.listening));
  params.set(QUERY_KEYS.secondLanguageReading, String(inputs.secondLanguage.reading));
  params.set(QUERY_KEYS.secondLanguageWriting, String(inputs.secondLanguage.writing));
  params.set(QUERY_KEYS.canadianWorkExperienceYears, String(inputs.canadianWorkExperienceYears));
  params.set(QUERY_KEYS.foreignWorkExperienceYears, String(inputs.foreignWorkExperienceYears));
  params.set(QUERY_KEYS.certificateOfQualification, inputs.certificateOfQualification === 'provincial' ? '1' : '0');
  params.set(QUERY_KEYS.hasValidJobOffer, inputs.hasValidJobOffer ? '1' : '0');
  params.set(QUERY_KEYS.jobOfferNocTeer, inputs.jobOfferNocTeer ?? '');
  params.set(QUERY_KEYS.hasProvincialNomination, inputs.hasProvincialNomination ? '1' : '0');
  params.set(QUERY_KEYS.hasSiblingInCanada, inputs.hasSiblingInCanada ? '1' : '0');
  params.set(QUERY_KEYS.frenchLanguageBonus, inputs.frenchLanguageBonus ? '1' : '0');
  params.set(QUERY_KEYS.maritalStatus, inputs.maritalStatus);
  return params;
}

// ---------------------------------------------------------------------------
// Client body (reads useSearchParams under the Suspense boundary)
// ---------------------------------------------------------------------------

function CalculatorBody() {
  const searchParams = useSearchParams();

  // Inputs derived directly from the URL (safe parsing; defaults when missing /
  // malformed). Memoized so InputForm/ScoreCard get a stable reference.
  const urlInputs = useMemo(() => parseInputsFromUrl(searchParams), [searchParams]);

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = useCallback(
    (nextInputs: CrsInputs) => {
      setSubmitted(true);
      const params = serializeInputsToUrl(nextInputs);
      const query = params.toString();
      const target = query ? `${window.location.pathname}?${query}` : window.location.pathname;
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', target);
      }
    },
    [],
  );

  return (
    <>
      {/* Page header with disclaimer + badge */}
      <header className="bg-white dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-700 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                Canada PR Points Calculator
              </h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Estimate your Express Entry CRS score, check eligibility, and see
                prioritized next steps.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
                Rules last reviewed: {RULE_SET_LAST_REVIEWED}
              </span>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {DISCLAIMER}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mobile-first: stack form on top, scorecard below. On sm+ they sit side-by-side. */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Input form (left / top on mobile) */}
          <div
            className="lg:col-span-5 space-y-6"
            aria-label="Calculator inputs"
          >
            <InputForm initialInputs={urlInputs} onSubmit={handleSubmit} />
            {submitted && (
              <div className="rounded-lg border border-green-200 dark:border-green-800/50 bg-green-50 dark:bg-green-900/10 p-3 text-sm text-green-800 dark:text-green-200">
                Results calculated and synced to the URL. Share this link to reproduce your score.
              </div>
            )}
          </div>

          {/* Scorecard (right / bottom on mobile) */}
          <div className="lg:col-span-7">
            <ScoreCard inputs={urlInputs} />
          </div>
        </div>
      </main>
    </>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function CalculatorPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900 font-sans">
        <header className="bg-white dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-700 sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
              Canada PR Points Calculator
            </h1>
            <span className="mt-2 inline-flex items-center gap-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
              Rules last reviewed: {RULE_SET_LAST_REVIEWED}
            </span>
          </div>
        </header>
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse text-zinc-500 dark:text-zinc-400">
            Loading calculator…
          </div>
        </main>
      </div>
    }>
      <CalculatorBody />
    </Suspense>
  );
}
