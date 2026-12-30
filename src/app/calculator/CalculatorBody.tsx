/**
 * @fileoverview Client calculator body for the Canada PR / Express Entry CRS calculator.
 *
 * Reads URL search params under a Suspense boundary (provided by the server
 * page), parses/clamps inputs, and composes InputForm + ScoreCard. Pure
 * client component — no route metadata here (that lives on the server page).
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

'use client';

import { pgwpGraduate } from '@/lib/calculator/pgwp-graduate';

import { educationLabels, wageBands, type CanadianEducation, type WageBand, type SpouseFactors, type LanguageAbility, type CrsInputs } from '@/lib/calculator/types';
import { InputForm, DEFAULT_INPUTS } from '@/components/calculator/InputForm';
import { ScoreCard, DISCLAIMER, RULE_SET_LAST_REVIEWED } from '@/components/calculator/ScoreCard';
import { CountryPicker } from '@/components/calculator/CountryPicker';
import { WhatIfBooster } from '@/components/calculator/WhatIfBooster';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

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
  hasFswArrangedEmployment: 'fswArrangedEmployment',
  offerBand: 'offerBand',
  experienceBand: 'experienceBand',
  firstLanguageName: 'firstLang',
  canadianStudy: 'study',
  jobOfferNocTeer: 'jobTeer',
  hasProvincialNomination: 'pnp',
  hasSiblingInCanada: 'sibling',
  frenchLanguageBonus: 'frenchBonus',
  maritalStatus: 'marital',
  spouseEducation: 'spouseEdu',
  spouseLanguageSpeaking: 'spouseLangSpeaking',
  spouseLanguageListening: 'spouseLangListening',
  spouseLanguageReading: 'spouseLangReading',
  spouseLanguageWriting: 'spouseLangWriting',
  spouseCanadianWorkExperienceYears: 'spouseCanExp',
} as const;

const PROFILE_KEYS = Object.values(QUERY_KEYS);

const FIRST_LANGUAGE_QUERY_KEYS = {
  speaking: QUERY_KEYS.firstLanguageSpeaking,
  listening: QUERY_KEYS.firstLanguageListening,
  reading: QUERY_KEYS.firstLanguageReading,
  writing: QUERY_KEYS.firstLanguageWriting,
} satisfies Record<keyof LanguageAbility, string>;
const firstLanguageAbilities = Object.keys(FIRST_LANGUAGE_QUERY_KEYS) as (keyof LanguageAbility)[];

// ---------------------------------------------------------------------------
// Quick presets (sample profiles applied through the existing URL state)
// ---------------------------------------------------------------------------

/** Pre-built input profiles for common applicant situations. Each preset only
 *  touches CrsInputs fields (never country codes) and is synced to the URL via
 *  the existing handleSubmit/serializeInputsToUrl flow, so the resulting link
 *  is shareable and country of origin/residence stay client-side only. */
const QUICK_PRESETS: { label: string; inputs: Partial<CrsInputs> }[] = [
  { label: 'PGWP Graduate', inputs: pgwpGraduate },
  {
    label: 'Skilled Worker Abroad',
    inputs: {
      age: 32,
      educationLevel: 'bachelors',
      yearsOfEducation: 3,
      firstLanguage: { speaking: 7, listening: 7, reading: 7, writing: 7 },
      secondLanguage: { speaking: 1, listening: 1, reading: 1, writing: 1 },
      canadianWorkExperienceYears: 0,
      foreignWorkExperienceYears: 3,
      hasValidJobOffer: false,
      hasProvincialNomination: false,
      hasSiblingInCanada: false,
      frenchLanguageBonus: false,
      maritalStatus: 'single',
    },
  },
  {
    label: 'Francophone NCLC 7+',
    inputs: {
      age: 30,
      educationLevel: 'two-year',
      yearsOfEducation: 2,
      firstLanguage: { speaking: 7, listening: 7, reading: 7, writing: 7 },
      secondLanguage: { speaking: 1, listening: 1, reading: 1, writing: 1 },
      canadianWorkExperienceYears: 0,
      foreignWorkExperienceYears: 2,
      hasValidJobOffer: false,
      hasProvincialNomination: false,
      hasSiblingInCanada: false,
      firstLanguageName: 'french',
      frenchLanguageBonus: true,
      maritalStatus: 'single',
    },
  },
  {
    label: 'PNP +600',
    inputs: {
      age: 30,
      educationLevel: 'two-year',
      yearsOfEducation: 2,
      firstLanguage: { speaking: 7, listening: 7, reading: 7, writing: 7 },
      secondLanguage: { speaking: 1, listening: 1, reading: 1, writing: 1 },
      canadianWorkExperienceYears: 1,
      foreignWorkExperienceYears: 1,
      hasValidJobOffer: false,
      hasProvincialNomination: true,
      hasSiblingInCanada: false,
      frenchLanguageBonus: false,
      maritalStatus: 'single',
    },
  },
];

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

function safeBand(value: string | null): WageBand {
  return wageBands.find((tier) => tier === value) ?? 'none';
}

function safeEducation(
  value: string | null | undefined,
  fallback: CanadianEducation,
): CanadianEducation {
  const valid = Object.keys(educationLabels);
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
export function parseInputsFromUrl(searchParams: URLSearchParams): CrsInputs {
  return {
    age: safeNumber(
      searchParams.get(QUERY_KEYS.age),
      DEFAULT_INPUTS.age,
      17,
      120,
    ),
    educationLevel: safeEducation(
      searchParams.get(QUERY_KEYS.educationLevel),
      DEFAULT_INPUTS.educationLevel,
    ),
    yearsOfEducation: safeNumber(
      searchParams.get(QUERY_KEYS.yearsOfEducation),
      DEFAULT_INPUTS.yearsOfEducation,
      0,
      30,
    ),
    firstLanguage: safeLanguageAbility(
      searchParams,
      QUERY_KEYS.firstLanguageSpeaking.replace('Speaking', ''),
      DEFAULT_INPUTS.firstLanguage.speaking,
    ),
    defaultFirstLanguageAbilities: firstLanguageAbilities.filter((ability) => {
      const value = searchParams.get(FIRST_LANGUAGE_QUERY_KEYS[ability]);
      return !value || !Number.isFinite(Number(value));
    }),
    secondLanguage: safeLanguageAbility(
      searchParams,
      QUERY_KEYS.secondLanguageSpeaking.replace('Speaking', ''),
      DEFAULT_INPUTS.secondLanguage.speaking,
    ),
    canadianWorkExperienceYears: safeNumber(
      searchParams.get(QUERY_KEYS.canadianWorkExperienceYears),
      DEFAULT_INPUTS.canadianWorkExperienceYears,
      0,
      40,
    ),
    foreignWorkExperienceYears: safeNumber(
      searchParams.get(QUERY_KEYS.foreignWorkExperienceYears),
      DEFAULT_INPUTS.foreignWorkExperienceYears,
      0,
      40,
    ),
    certificateOfQualification: safeBoolean(
      searchParams.get(QUERY_KEYS.certificateOfQualification),
      DEFAULT_INPUTS.certificateOfQualification === 'provincial',
    )
      ? ('provincial' as const)
      : ('none' as const),
    hasValidJobOffer: safeBoolean(
      searchParams.get(QUERY_KEYS.hasValidJobOffer),
      DEFAULT_INPUTS.hasValidJobOffer,
    ),
    hasFswArrangedEmployment: searchParams.get(QUERY_KEYS.hasFswArrangedEmployment) === '1',
    offerBand: searchParams.has(QUERY_KEYS.offerBand) ? safeBand(searchParams.get(QUERY_KEYS.offerBand)) : undefined,
    experienceBand: safeBand(searchParams.get(QUERY_KEYS.experienceBand)),
    firstLanguageName: searchParams.get(QUERY_KEYS.firstLanguageName) === 'french' ? 'french' : 'english',
    canadianStudy: searchParams.get(QUERY_KEYS.canadianStudy) === 'long' ? 'long' : searchParams.get(QUERY_KEYS.canadianStudy) === 'short' ? 'short' : 'none',
    jobOfferNocTeer: safeNocTeer(searchParams.get(QUERY_KEYS.jobOfferNocTeer)),
    hasProvincialNomination: safeBoolean(
      searchParams.get(QUERY_KEYS.hasProvincialNomination),
      DEFAULT_INPUTS.hasProvincialNomination,
    ),
    hasSiblingInCanada: safeBoolean(
      searchParams.get(QUERY_KEYS.hasSiblingInCanada),
      DEFAULT_INPUTS.hasSiblingInCanada,
    ),
    frenchLanguageBonus: safeBoolean(
      searchParams.get(QUERY_KEYS.frenchLanguageBonus),
      DEFAULT_INPUTS.frenchLanguageBonus,
    ),
    maritalStatus: safeMarital(
      searchParams.get(QUERY_KEYS.maritalStatus),
      DEFAULT_INPUTS.maritalStatus,
    ),
    spouse:
      searchParams.get(QUERY_KEYS.maritalStatus) === 'spouse-common-law'
        ? {
            educationLevel: safeEducation(
              searchParams.get(QUERY_KEYS.spouseEducation),
              'none',
            ),
            firstLanguage: safeLanguageAbility(
              searchParams,
              QUERY_KEYS.spouseLanguageSpeaking.replace('Speaking', ''),
              1,
            ),
            canadianWorkExperienceYears: safeNumber(
              searchParams.get(QUERY_KEYS.spouseCanadianWorkExperienceYears),
              0,
              0,
              40,
            ),
          }
        : undefined,
  };
}

/** Serialize inputs to a URL search params string (client-side only). */
export function serializeInputsToUrl(inputs: CrsInputs): URLSearchParams {
  const params = new URLSearchParams();
  params.set(QUERY_KEYS.age, String(inputs.age));
  params.set(QUERY_KEYS.educationLevel, inputs.educationLevel);
  params.set(QUERY_KEYS.yearsOfEducation, String(inputs.yearsOfEducation));
  for (const ability of firstLanguageAbilities) {
    if (!inputs.defaultFirstLanguageAbilities?.includes(ability)) {
      params.set(FIRST_LANGUAGE_QUERY_KEYS[ability], String(inputs.firstLanguage[ability]));
    }
  }
  params.set(QUERY_KEYS.secondLanguageSpeaking, String(inputs.secondLanguage.speaking));
  params.set(QUERY_KEYS.secondLanguageListening, String(inputs.secondLanguage.listening));
  params.set(QUERY_KEYS.secondLanguageReading, String(inputs.secondLanguage.reading));
  params.set(QUERY_KEYS.secondLanguageWriting, String(inputs.secondLanguage.writing));
  params.set(QUERY_KEYS.canadianWorkExperienceYears, String(inputs.canadianWorkExperienceYears));
  params.set(QUERY_KEYS.foreignWorkExperienceYears, String(inputs.foreignWorkExperienceYears));
  params.set(QUERY_KEYS.certificateOfQualification, inputs.certificateOfQualification === 'provincial' ? '1' : '0');
  params.set(QUERY_KEYS.hasValidJobOffer, inputs.hasValidJobOffer ? '1' : '0');
  if (inputs.hasFswArrangedEmployment === true) {
    params.set(QUERY_KEYS.hasFswArrangedEmployment, '1');
  }
  params.set(QUERY_KEYS.offerBand, inputs.offerBand ?? 'none');
  params.set(QUERY_KEYS.experienceBand, inputs.experienceBand ?? 'none');
  params.set(QUERY_KEYS.firstLanguageName, inputs.firstLanguageName ?? 'english');
  params.set(QUERY_KEYS.canadianStudy, inputs.canadianStudy ?? 'none');
  params.set(QUERY_KEYS.jobOfferNocTeer, inputs.jobOfferNocTeer ?? '');
  params.set(QUERY_KEYS.hasProvincialNomination, inputs.hasProvincialNomination ? '1' : '0');
  params.set(QUERY_KEYS.hasSiblingInCanada, inputs.hasSiblingInCanada ? '1' : '0');
  params.set(QUERY_KEYS.frenchLanguageBonus, inputs.frenchLanguageBonus ? '1' : '0');
  params.set(QUERY_KEYS.maritalStatus, inputs.maritalStatus);
  // Serialize spouse factors when married so the URL round-trips the spouse
  // block back into `parseInputsFromUrl` on back/forward navigation.
  if (inputs.maritalStatus === 'spouse-common-law' && inputs.spouse) {
    params.set(QUERY_KEYS.spouseEducation, inputs.spouse.educationLevel);
    params.set(
      QUERY_KEYS.spouseLanguageSpeaking,
      String(inputs.spouse.firstLanguage.speaking),
    );
    params.set(
      QUERY_KEYS.spouseLanguageListening,
      String(inputs.spouse.firstLanguage.listening),
    );
    params.set(
      QUERY_KEYS.spouseLanguageReading,
      String(inputs.spouse.firstLanguage.reading),
    );
    params.set(
      QUERY_KEYS.spouseLanguageWriting,
      String(inputs.spouse.firstLanguage.writing),
    );
    params.set(
      QUERY_KEYS.spouseCanadianWorkExperienceYears,
      String(inputs.spouse.canadianWorkExperienceYears),
    );
  }
  return params;
}

// ---------------------------------------------------------------------------
// Client body (reads useSearchParams under the Suspense boundary)
// ---------------------------------------------------------------------------

function CalculatorBody() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Stable key derived from the current URL query state; used to reset the
  // "synced to URL" banner whenever a new URL loads (incl. back/forward nav).
  const urlKey = useMemo(() => searchParams.toString(), [searchParams]);

  // A shared profile can match the defaults. Unrelated query parameters do not supply a profile.
  const hasProfile = PROFILE_KEYS.some((key) => searchParams.has(key));

  // Inputs derived directly from the URL (safe parsing; defaults when missing /
  // malformed). Memoized so InputForm/ScoreCard get a stable reference.
  const urlInputs = useMemo(() => parseInputsFromUrl(searchParams), [searchParams]);

  // Tracks the URL query key at the last submit. The banner only shows while
  // the current URL still matches that key, so navigating (incl. back/forward)
  // to a different query state hides it automatically — no effect needed and it
  // can never stay stuck across navigations.
  const [submittedKey, setSubmittedKey] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const showBanner = !dirty && submittedKey !== null && submittedKey === urlKey;

  const [spouseDraft, setSpouseDraft] = useState<{
    currentKey: string;
    targetKey: string;
    spouse: SpouseFactors;
  } | null>(null);
  const [formRevision, setFormRevision] = useState(0);
  const stickyHeader = useRef<HTMLDivElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const pendingResultFocus = useRef<{ from: string; to: string } | null>(null);
  const [calculateCount, setCalculateCount] = useState(0);

  useEffect(() => {
    const request = pendingResultFocus.current;
    if (!request) return;
    if (urlKey !== request.to) {
      if (urlKey !== request.from) pendingResultFocus.current = null;
      return;
    }

    // Let the form remount and the browser settle its scroll position first.
    const frame = requestAnimationFrame(() => {
      if (pendingResultFocus.current !== request) return;
      pendingResultFocus.current = null;
      const heading = resultHeading.current;
      const header = stickyHeader.current;
      if (!heading || !header) return;

      heading.focus({ preventScroll: true });
      const top = heading.getBoundingClientRect().top - header.offsetHeight - 16;
      // Override global smooth scrolling so focus and the score arrive together.
      window.scrollTo({ top: window.scrollY + top, behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [calculateCount, urlKey]);

  // Carry the hidden draft across its own submit navigation. Discard it on
  // departure so back/forward and shared profiles initialize from their URLs.
  if (spouseDraft && spouseDraft.currentKey !== urlKey) {
    setSpouseDraft(spouseDraft.targetKey === urlKey ? { ...spouseDraft, currentKey: urlKey } : null);
  }

  // Country of origin / residence are client-side only (never URL-synced,
  // never logged or stored server-side). Default to OTHER fallback.
  const [countryGuidanceOpen, setCountryGuidanceOpen] = useState(false);
  const [originCode, setOriginCode] = useState<string>('OTHER');
  const [residenceCode, setResidenceCode] = useState<string>('OTHER');

  const handleSubmit = useCallback(
    (nextInputs: CrsInputs, hiddenSpouse?: SpouseFactors, action?: 'calculate') => {
      const params = serializeInputsToUrl(nextInputs);
      const query = params.toString();
      pendingResultFocus.current = action === 'calculate' ? { from: urlKey, to: query } : null;
      // The URL can already match, so each Calculate press also schedules its own focus check.
      if (action === 'calculate') setCalculateCount((count) => count + 1);
      setSpouseDraft(hiddenSpouse ? { currentKey: urlKey, targetKey: query, spouse: hiddenSpouse } : null);
      // Remember the post-submit query key so the banner shows after navigation
      // applies the new URL, then clears on any subsequent navigation.
      setSubmittedKey(query || null);
      const target = query ? `${pathname}?${query}` : pathname;
      router.replace(target, { scroll: false });
    },
    [pathname, router, urlKey],
  );

  const calculate = (inputs: CrsInputs, hiddenSpouse?: SpouseFactors) => {
    if (serializeInputsToUrl(inputs).toString() === urlKey) {
      setFormRevision(revision => revision + 1);
    }
    handleSubmit(inputs, hiddenSpouse, 'calculate');
  };

  // Deterministically reset inputs/state to defaults and clear URL query state
  // instead of being a no-op. Replaces the URL with the bare pathname so the
  // form/scorecard re-derive defaults on the next render.
  const resetCalculator = useCallback(() => {
    pendingResultFocus.current = null;
    setSubmittedKey(null);
    setSpouseDraft(null);
    setFormRevision((revision) => revision + 1);
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  // Apply a quick-preset profile through the existing URL-sync flow.
  const applyPreset = useCallback(
    (preset: Partial<CrsInputs>) => {
      const full: CrsInputs = { ...DEFAULT_INPUTS, ...preset };
      // A preset can match the current URL while the form has unsaved edits.
      if (serializeInputsToUrl(full).toString() === urlKey) {
        setFormRevision((revision) => revision + 1);
      }
      handleSubmit(full);
    },
    [handleSubmit, urlKey],
  );

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-zinc-900 font-sans">
      {/* Page header with disclaimer + badge */}
      <div ref={stickyHeader} className="bg-white dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-700 sticky top-0 z-10 print:static">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                Canada PR Points Calculator
              </h1>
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
      </div>

      <div>
        {/* Quick presets: apply a sample profile via the existing URL state. */}
        <section className="mb-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 sm:p-4 print:hidden">
          <div className="flex items-center gap-2 mb-2">
            <h2 className="text-xs font-bold text-foreground uppercase tracking-wider">
              Quick presets
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.inputs)}
                className="min-h-11 px-3 py-2 rounded-lg text-xs font-medium border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-700 dark:text-zinc-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-200 dark:hover:border-blue-800/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
              >
                {preset.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Choose a sample profile to load its values and shareable link.
          </p>
        </section>

        <button
          type="button"
          aria-expanded={countryGuidanceOpen}
          aria-controls="country-guidance"
          onClick={() => setCountryGuidanceOpen((open) => !open)}
          className="mb-2 flex min-h-11 items-center gap-2 rounded px-2 text-sm font-medium text-me-primary focus-visible:outline-2 focus-visible:outline-me-focus print:hidden"
        >
          <span aria-hidden="true">{countryGuidanceOpen ? '▾' : '▸'}</span>
          Country and document guidance
        </button>
        <div id="country-guidance" className={countryGuidanceOpen ? 'block print:hidden' : 'hidden'}>
          <CountryPicker
            originCode={originCode}
            onOriginChange={setOriginCode}
            residenceCode={residenceCode}
            onResidenceChange={setResidenceCode}
          />
        </div>

        {/* Mobile-first: stack form on top, scorecard below. On sm+ they sit side-by-side. */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 print:block">
          {/* Input form (left / top on mobile) */}
          <div
            className="lg:col-span-5 space-y-8 print:hidden"
            aria-label="Calculator inputs"
            role="region"
          >
            <InputForm
              key={`${formRevision}:${urlKey}`}
              initialInputs={spouseDraft && spouseDraft.targetKey === urlKey
                ? { ...urlInputs, spouse: spouseDraft.spouse }
                : urlInputs}
              onDirtyChange={setDirty}
              onSubmit={calculate}
            />
            {showBanner && (
              <div className="print:hidden rounded-lg border border-green-200 dark:border-green-800/50 bg-green-50 dark:bg-green-900/10 p-3 text-sm text-green-800 dark:text-green-200">
                Results calculated and synced to the URL. Share this link to reproduce your score.
              </div>
            )}
          </div>

          {/* Scorecard + What-If boosters (right / bottom on mobile) */}
          <div className="lg:col-span-7 space-y-8">
            <div role="status" className="empty:hidden print:hidden">
              {dirty && (
                <p id="pending-edits" className="rounded-lg border p-3 text-sm">
                  <strong>{hasProfile ? 'Previous results and projections' : 'Example results and projections'}</strong>
                  {' '}You have uncalculated changes. Select Calculate to update your results.
                  Copying is disabled until you calculate or undo your edits. The link still shows the previous profile.
                </p>
              )}
            </div>
            <PrintProfile inputs={urlInputs} example={!hasProfile} />
            <ScoreCard
              pending={dirty}
              key={formRevision + ':' + urlKey}
              inputs={urlInputs}
              headingRef={resultHeading}
              isDefaultExample={!hasProfile}
              onReset={resetCalculator}
              originCode={originCode}
              residenceCode={residenceCode}
            />
            <WhatIfBooster inputs={urlInputs} pending={dirty} />
          </div>
        </div>
      </div>
    </div>
  );
}

export { CalculatorBody };

function PrintProfile({ inputs, example }: { inputs: CrsInputs; example: boolean }) {
  const language = (levels: LanguageAbility) =>
    [levels.speaking, levels.listening, levels.reading, levels.writing].join('/');
  const tier = (band?: WageBand) => band && band !== 'none' ? band + '×' : 'none supplied';
  const yesNo = (value?: boolean) => value ? 'yes' : 'no';
  const spouse = inputs.spouse;
  return (
    <section className="print-profile hidden print:block print:break-inside-avoid-page text-sm">
      <h2 className="font-bold">{example ? 'Default example only' : 'Last calculated result'}</h2>
      <p>Age {inputs.age} · {spouse ? 'With spouse or partner' : 'Single'} · Education {educationLabels[inputs.educationLevel]}
        {' '}· Years of education {inputs.yearsOfEducation} · Canadian study {inputs.canadianStudy}</p>
      <p>Speaking/listening/reading/writing · {inputs.firstLanguageName === "french" ? "French (NCLC)" : "English (CLB)"} {language(inputs.firstLanguage)}
        {' '}· {inputs.firstLanguageName === "french" ? "English (CLB)" : "French (NCLC)"} {language(inputs.secondLanguage)}</p>
      {!!inputs.defaultFirstLanguageAbilities?.length && <p>Default first-language values for {inputs.defaultFirstLanguageAbilities.join(', ')}</p>}
      <p>Canadian work {inputs.canadianWorkExperienceYears} years · Experience tier {tier(inputs.experienceBand)}
        {' '}· Foreign work {inputs.foreignWorkExperienceYears} years</p>
      <p>Valid offer {yesNo(inputs.hasValidJobOffer)} {inputs.hasValidJobOffer && <>· Offer tier {tier(inputs.offerBand)}</>}
        {' '}· FSW arranged employment {yesNo(inputs.hasFswArrangedEmployment)} · Certificate {inputs.certificateOfQualification}</p>
      <p>Nomination {yesNo(inputs.hasProvincialNomination)} · Sibling in Canada {yesNo(inputs.hasSiblingInCanada)}</p>
      {spouse && <p>Partner · {educationLabels[spouse.educationLevel]} · Language {language(spouse.firstLanguage)}
        {' '}· Canadian work {spouse.canadianWorkExperienceYears} years</p>}
    </section>
  );
}
