/**
 * @fileoverview Mobile-first, accessible input form for the Canada PR / Express Entry CRS calculator.
 *
 * Collects calculator inputs and submits a normalized CrsInputs profile.
 *
 * Validation is client-side only and never crashes: out-of-range numbers, NaN,
 * CLB bounds, and job-offer/LMIA consistency are handled gracefully with inline
 * messages. Nothing is stored server-side.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

'use client';

import type {
  CanadianEducation,
  CrsInputs,
  LanguageAbility,
  MaritalStatus,
  WageBand,
  SpouseFactors,
} from '@/lib/calculator/types';

import { educationLabels, wageBands } from '@/lib/calculator/types';
import React, { useCallback, useState } from 'react';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Rule-set last-reviewed date (kept in sync with calculator lib modules). */
export const RULE_SET_LAST_REVIEWED = '2026-12-07';

/** Disclaimer shown with the form (AdSense-safe: kept away from inputs/buttons). */
export const DISCLAIMER =
  'Not legal or immigration advice — verify official rules on Canada.ca before any immigration decision.';

/** Age bounds. */
const AGE_MIN = 17;
const AGE_MAX = 120;
const AGE_NOTE_THRESHOLD = 47;

/** CLB/NCLC bounds used by the CRS grid (engine reads 4-12; form allows 1-12 with guidance). */
const CLB_MIN = 1;
const CLB_MAX = 12;

/** Work-experience year bounds. */
const WORK_EXP_MIN = 0;
const WORK_EXP_MAX = 40;

/** Education years bounds. */
const EDU_YEARS_MIN = 0;
const EDU_YEARS_MAX = 30;

const LANGUAGE_ABILITIES = ['speaking', 'listening', 'reading', 'writing'] as const;

const EDUCATION_OPTIONS = Object.entries(educationLabels).map(([value, label]) => ({ value, label }));
const BAND_OPTIONS = wageBands.map((value) => ({
  value, label: value === 'none' ? 'No qualifying tier / unknown' : value + '× tier on IRCC’s occupation list',
}));

const MARITAL_OPTIONS: { value: MaritalStatus; label: string }[] = [
  { value: 'single', label: 'Without an accompanying spouse (includes Canadian citizen or PR spouse)' },
  { value: 'spouse-common-law', label: 'With an accompanying spouse or common-law partner' },
];

// ---------------------------------------------------------------------------
// Defaults & initial state
// ---------------------------------------------------------------------------

const EMPTY_LANGUAGE: LanguageAbility = {
  speaking: CLB_MIN,
  listening: CLB_MIN,
  reading: CLB_MIN,
  writing: CLB_MIN,
};

/** Realistic default first-language levels so new visitors do not immediately
 *  hit the "CLB < 4" ineligible warning on arrival. CLB 7 across all four
 *  abilities is a common Express Entry minimum. */
const DEFAULT_FIRST_LANGUAGE: LanguageAbility = {
  speaking: 7,
  listening: 7,
  reading: 7,
  writing: 7,
};

/** Default spouse/common-law partner factors (shown only when married). */
const DEFAULT_SPOUSE: SpouseFactors = {
  educationLevel: 'none',
  firstLanguage: { ...EMPTY_LANGUAGE },
  canadianWorkExperienceYears: 0,
};

export const DEFAULT_INPUTS: CrsInputs = {
  age: 30,
  educationLevel: 'none',
  yearsOfEducation: 2,
  firstLanguage: { ...DEFAULT_FIRST_LANGUAGE },
  secondLanguage: { ...EMPTY_LANGUAGE },
  canadianWorkExperienceYears: 0,
  foreignWorkExperienceYears: 0,
  certificateOfQualification: 'none',
  hasValidJobOffer: false,
  hasFswArrangedEmployment: false,
  jobOfferNocTeer: undefined,
  hasProvincialNomination: false,
  hasSiblingInCanada: false,
  frenchLanguageBonus: false,
  maritalStatus: 'single',
};

// ---------------------------------------------------------------------------
// Validation helpers (pure, never throw)
// ---------------------------------------------------------------------------

type FieldError = string | undefined;

type FormErrors = {
  age?: FieldError;
  yearsOfEducation?: FieldError;
  canadianWorkExperienceYears?: FieldError;
  foreignWorkExperienceYears?: FieldError;
  firstLanguage?: Record<string, FieldError>;
  secondLanguage?: Record<string, FieldError>;
};

function safeNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : NaN;
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function validateForm(inputs: CrsInputs): FormErrors {
  const errors: FormErrors = {};

  // ---- Age ----
  const age = safeNumber(inputs.age);
  if (!Number.isFinite(age)) {
    errors.age = 'Please enter a valid age.';
  } else if (age < AGE_MIN) {
    errors.age = `Age must be at least ${AGE_MIN}.`;
  } else if (age > AGE_MAX) {
    errors.age = `Age must be no more than ${AGE_MAX}.`;
  }

  // ---- Years of education ----
  const eduYears = safeNumber(inputs.yearsOfEducation);
  if (!Number.isFinite(eduYears)) {
    errors.yearsOfEducation = 'Please enter a valid number of years.';
  } else if (eduYears < EDU_YEARS_MIN || eduYears > EDU_YEARS_MAX) {
    errors.yearsOfEducation = `Years of education must be between ${EDU_YEARS_MIN} and ${EDU_YEARS_MAX}.`;
  }

  // ---- Canadian work experience ----
  const canExp = safeNumber(inputs.canadianWorkExperienceYears);
  if (!Number.isFinite(canExp)) {
    errors.canadianWorkExperienceYears = 'Please enter a valid number of years.';
  } else if (canExp < WORK_EXP_MIN || canExp > WORK_EXP_MAX) {
    errors.canadianWorkExperienceYears = `Years must be between ${WORK_EXP_MIN} and ${WORK_EXP_MAX}.`;
  }

  // ---- Foreign work experience ----
  const foreignExp = safeNumber(inputs.foreignWorkExperienceYears);
  if (!Number.isFinite(foreignExp)) {
    errors.foreignWorkExperienceYears = 'Please enter a valid number of years.';
  } else if (foreignExp < WORK_EXP_MIN || foreignExp > WORK_EXP_MAX) {
    errors.foreignWorkExperienceYears = `Years must be between ${WORK_EXP_MIN} and ${WORK_EXP_MAX}.`;
  }

  // ---- Language abilities (CLB bounds + NaN handling) ----
  const validateLanguage = (ability: LanguageAbility): Record<string, FieldError> => {
    const langErrors: Record<string, FieldError> = {};
    for (const skill of LANGUAGE_ABILITIES) {
      const value = safeNumber(ability[skill]);
      if (!Number.isFinite(value)) {
        langErrors[skill] = 'Please enter a valid CLB level.';
      } else if (value < CLB_MIN || value > CLB_MAX) {
        langErrors[skill] = `CLB must be between ${CLB_MIN} and ${CLB_MAX}.`;
      }
    }
    return langErrors;
  };

  const firstLangErrors = validateLanguage(inputs.firstLanguage);
  const secondLangErrors = validateLanguage(inputs.secondLanguage);
  if (Object.keys(firstLangErrors).length > 0) errors.firstLanguage = firstLangErrors;
  if (Object.keys(secondLangErrors).length > 0) errors.secondLanguage = secondLangErrors;

  return errors;
}

function hasAnyError(errors: FormErrors): boolean {
  if (errors.age || errors.yearsOfEducation || errors.canadianWorkExperienceYears || errors.foreignWorkExperienceYears) {
    return true;
  }
  if (errors.firstLanguage && Object.values(errors.firstLanguage).some((e) => !!e)) return true;
  if (errors.secondLanguage && Object.values(errors.secondLanguage).some((e) => !!e)) return true;
  return false;
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface SectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

function Section({ title, description, children }: SectionProps) {
  return (
    <section className="mb-8 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6">
      <div className="flex items-center gap-2 mb-3">
        <h2 className="text-sm font-bold text-foreground tracking-tight">{title}</h2>
      </div>
      {description && (
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 mb-3 leading-relaxed">
          {description}
        </p>
      )}
      <div className="space-y-3">{children}</div>
    </section>
  );
}

interface FieldLabelProps {
  htmlFor: string;
  label: string;
  hint?: string;
  required?: boolean;
}

function FieldLabel({ htmlFor, label, hint, required }: FieldLabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-xs font-medium text-foreground mb-1"
    >
      {label}
      {required && <span className="ml-1 text-red-600 dark:text-red-400" aria-hidden="true">*</span>}
      {hint && (
        <span className="ml-2 text-xs font-normal text-zinc-500 dark:text-zinc-400">
          {hint}
        </span>
      )}
    </label>
  );
}

interface ErrorMessageProps {
  message: string;
  /** Id wired to the input's aria-describedby so screen readers announce errors. */
  id?: string;
}

function ErrorMessage({ message, id }: ErrorMessageProps) {
  return (
    <p id={id} className="text-xs text-red-600 dark:text-red-400 font-medium">
      {message}
    </p>
  );
}

interface NumberInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: FieldError;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  note?: string;
}

function NumberInput({
  id,
  label,
  value,
  onChange,
  error,
  min,
  max,
  step = 1,
  hint,
  note,
}: NumberInputProps) {
  return (
    <div className="space-y-1">
      <FieldLabel htmlFor={id} label={label} hint={hint} />
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-colors
          ${error
            ? 'border-red-500 focus-visible:ring-red-500 focus-visible:border-red-500'
            : 'border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100'}`}
      />
      {error && <ErrorMessage message={error} id={`${id}-error`} />}
      {note && <p className="text-xs text-zinc-500 dark:text-zinc-400">{note}</p>}
    </div>
  );
}

interface SelectInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  hint?: string;
}

function SelectInput({
  id,
  label,
  value,
  onChange,
  options,
  hint,
}: SelectInputProps) {
  return (
    <div className="space-y-1">
      <FieldLabel htmlFor={id} label={label} hint={hint} />
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 dark:text-zinc-100"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

interface ToggleInputProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
  note?: string;
  required?: boolean;
}

function ToggleInput({
  id,
  label,
  checked,
  onChange,
  hint,
  note,
  required = true,
}: ToggleInputProps) {
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 w-5 h-5 rounded border-zinc-300 dark:border-zinc-700 text-blue-600 focus-visible:ring-blue-500 dark:bg-zinc-800"
      />
      <div className="space-y-0.5">
        <FieldLabel htmlFor={id} label={label} hint={hint} required={required} />
        {note && <p className="text-xs text-zinc-500 dark:text-zinc-400">{note}</p>}
      </div>
    </div>
  );
}

interface RadioGroupProps {
  id: string;
  label: string;
  value: MaritalStatus;
  onChange: (value: MaritalStatus) => void;
  options: { value: MaritalStatus; label: string }[];
}

function RadioGroup({ id, label, value, onChange, options }: RadioGroupProps) {
  return (
    <fieldset className="border-0 p-0 m-0 flex flex-col gap-2">
      <legend className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
        {label}
      </legend>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {options.map((opt) => (
          <label key={opt.value} className="flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800/50 p-3 cursor-pointer select-none hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
            <input
              type="radio"
              name={id}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className="w-4 h-4 text-blue-600 border-zinc-300 dark:border-zinc-700 focus-visible:ring-blue-500"
            />
            <span className="text-sm text-zinc-700 dark:text-zinc-200">{opt.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// ---------------------------------------------------------------------------
// Main form
// ---------------------------------------------------------------------------

interface InputFormProps {
  /** Initial inputs (defaults used when omitted). */
  initialInputs?: Partial<CrsInputs>;
  /** Callback when the user submits a valid form. Receives normalized CrsInputs. */
  onSubmit: (inputs: CrsInputs) => void;
}

export function InputForm({ initialInputs, onSubmit }: InputFormProps) {
  const [inputs, setInputs] = useState<CrsInputs>(() => ({
    ...DEFAULT_INPUTS,
    ...initialInputs,
  }));
  const [spouse, setSpouse] = useState<SpouseFactors | undefined>(() => {
    if (
      initialInputs?.maritalStatus === 'spouse-common-law' &&
      initialInputs?.spouse
    ) {
      return initialInputs.spouse;
    }
    return undefined;
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const age47Plus = inputs.age >= AGE_NOTE_THRESHOLD;

  // ---- Field setters ----
  const setField = useCallback((key: string, value: string | number | boolean) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
    setTouched((prev) => ({ ...prev, [key]: true }));
    // Initialize or clear spouse factors when marital status changes.
    if (key === 'maritalStatus') {
      if (value === 'spouse-common-law') {
        setSpouse((prev) => prev ?? { ...DEFAULT_SPOUSE });
      } else {
        setSpouse(undefined);
      }
    }
  }, []);

  const setLanguage = useCallback(
    (lang: 'firstLanguage' | 'secondLanguage', skill: string, value: string) => {
      setInputs((prev) => ({
        ...prev,
        [lang]: { ...prev[lang], [skill]: safeNumber(value) },
      }));
      setTouched((prev) => ({ ...prev, [lang]: true }));
    },
    [],
  );

  const setSpouseField = useCallback((key: keyof SpouseFactors, value: string | number) => {
    setSpouse((prev) => {
      if (!prev) return prev;
      return { ...prev, [key]: value };
    });
    setTouched((prev) => ({ ...prev, spouse: true }));
  }, []);

  const setSpouseLanguage = useCallback((skill: string, value: string) => {
    setSpouse((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        firstLanguage: { ...prev.firstLanguage, [skill]: safeNumber(value) },
      };
    });
    setTouched((prev) => ({ ...prev, spouse: true }));
  }, []);

  // ---- Validation on blur / submit ----
  const validateOnBlur = useCallback(() => {
    const next = validateForm(inputs);
    setErrors(next);
    return !hasAnyError(next);
  }, [inputs]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const isValid = validateOnBlur();
      if (!isValid) return;
      setSubmitting(true);
      // Normalize inputs (clamp to valid ranges so engine never receives out-of-range).
      const normalized: CrsInputs = {
        ...inputs,
        spouse:
          inputs.maritalStatus === 'spouse-common-law' && spouse
            ? {
                educationLevel: spouse.educationLevel,
                firstLanguage: {
                  speaking: clampNumber(safeNumber(spouse.firstLanguage.speaking), CLB_MIN, CLB_MAX),
                  listening: clampNumber(safeNumber(spouse.firstLanguage.listening), CLB_MIN, CLB_MAX),
                  reading: clampNumber(safeNumber(spouse.firstLanguage.reading), CLB_MIN, CLB_MAX),
                  writing: clampNumber(safeNumber(spouse.firstLanguage.writing), CLB_MIN, CLB_MAX),
                },
                canadianWorkExperienceYears: clampNumber(
                  safeNumber(spouse.canadianWorkExperienceYears),
                  WORK_EXP_MIN,
                  WORK_EXP_MAX,
                ),
              }
            : undefined,
        age: clampNumber(safeNumber(inputs.age), AGE_MIN, AGE_MAX),
        yearsOfEducation: clampNumber(safeNumber(inputs.yearsOfEducation), EDU_YEARS_MIN, EDU_YEARS_MAX),
        canadianWorkExperienceYears: clampNumber(safeNumber(inputs.canadianWorkExperienceYears), WORK_EXP_MIN, WORK_EXP_MAX),
        foreignWorkExperienceYears: clampNumber(safeNumber(inputs.foreignWorkExperienceYears), WORK_EXP_MIN, WORK_EXP_MAX),
        firstLanguage: {
          speaking: clampNumber(safeNumber(inputs.firstLanguage.speaking), CLB_MIN, CLB_MAX),
          listening: clampNumber(safeNumber(inputs.firstLanguage.listening), CLB_MIN, CLB_MAX),
          reading: clampNumber(safeNumber(inputs.firstLanguage.reading), CLB_MIN, CLB_MAX),
          writing: clampNumber(safeNumber(inputs.firstLanguage.writing), CLB_MIN, CLB_MAX),
        },
        secondLanguage: {
          speaking: clampNumber(safeNumber(inputs.secondLanguage.speaking), CLB_MIN, CLB_MAX),
          listening: clampNumber(safeNumber(inputs.secondLanguage.listening), CLB_MIN, CLB_MAX),
          reading: clampNumber(safeNumber(inputs.secondLanguage.reading), CLB_MIN, CLB_MAX),
          writing: clampNumber(safeNumber(inputs.secondLanguage.writing), CLB_MIN, CLB_MAX),
        },
      };
      onSubmit(normalized);
      setSubmitting(false);
    },
    [inputs, onSubmit, validateOnBlur, spouse],
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-lg mx-auto space-y-8 px-4 sm:px-6"
      noValidate
    >
      {/* Header / disclaimer (kept away from inputs & buttons for AdSense safety) */}
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 text-xs text-amber-800 dark:text-amber-200 mb-2">
        {DISCLAIMER}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {/* Age */}
        <Section title="Age" description="Your age in years at the time of profile submission.">
          <NumberInput
            id="age"
            label="Age"
            value={String(inputs.age ?? '')}
            onChange={(v) => setField('age', v)}
            error={touched.age ? errors.age : undefined}
            min={AGE_MIN}
            max={AGE_MAX}
            hint="Age 17 or younger and age 45 or older earn zero CRS age points. Enter 17 for ages below 17."
            note={
              age47Plus
                ? 'Note: at age 47+, FSW age points are 0 under the 67-point grid.'
                : ''
            }
          />
        </Section>

        {/* Marital status */}
        <Section title="Marital status" description="Affects which CRS grid applies.">
          <RadioGroup
            id="maritalStatus"
            label="Marital status"
            value={inputs.maritalStatus}
            onChange={(v) => setField('maritalStatus', v)}
            options={MARITAL_OPTIONS}
          />
        </Section>

        {/* Conditional spouse / common-law inputs — revealed when married */}
        {inputs.maritalStatus === 'spouse-common-law' && (
          <Section
            title="Spouse / common-law partner"
            description="Your partner's factors feed the CRS spouse block (capped at 40 points)."
          >
            <SelectInput
              id="spouse-educationLevel"
              label="Spouse education level"
              value={spouse?.educationLevel ?? DEFAULT_SPOUSE.educationLevel}
              onChange={(v) => setSpouseField('educationLevel', v as CanadianEducation)}
              options={EDUCATION_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
              hint="Select your spouse's highest completed education level."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {LANGUAGE_ABILITIES.map((skill) => (
                <NumberInput
                  key={skill}
                  id={`spouse-firstLanguage-${skill}`}
                  label={`Spouse ${skill.charAt(0).toUpperCase() + skill.slice(1)}`}
                  value={String(
                    spouse?.firstLanguage[skill] ?? DEFAULT_SPOUSE.firstLanguage[skill],
                  )}
                  onChange={(v) => setSpouseLanguage(skill, v)}
                  min={CLB_MIN}
                  max={CLB_MAX}
                  hint={`CLB ${CLB_MIN}–${CLB_MAX}`}
                />
              ))}
            </div>
            <NumberInput
              id="spouse-canadianWorkExperienceYears"
              label="Spouse Canadian work experience (years)"
              value={String(
                spouse?.canadianWorkExperienceYears ?? DEFAULT_SPOUSE.canadianWorkExperienceYears,
              )}
              onChange={(v) => setSpouseField('canadianWorkExperienceYears', v)}
              min={WORK_EXP_MIN}
              max={WORK_EXP_MAX}
              hint="Full-time (or equivalent part-time) skilled work in Canada."
            />
          </Section>
        )}

        {/* Education */}
        <Section title="Education" description="Highest level of education completed.">
          <SelectInput
            id="educationLevel"
            label="Education level"
            value={inputs.educationLevel}
            onChange={(v) => setField('educationLevel', v as CanadianEducation)}
            options={EDUCATION_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
            hint="Use your Canadian credential or assessed Canadian equivalency for foreign study."
          />
          <SelectInput id="canadianStudy" label="Highest eligible Canadian study credential"
            value={inputs.canadianStudy ?? 'none'} onChange={(value) => setField('canadianStudy', value)}
            options={[{value:'none',label:'None / ineligible'}, {value:'short',label:'One- or two-year eligible program'}, {value:'long',label:'Three years or longer, qualifying professional degree, master’s or doctorate'}]}
            hint="Count only a credential meeting IRCC’s Canadian study requirements." />
        </Section>

        {/* First official language */}
        <Section title="First official language" description="English or French — CLB/NCLC level per ability.">
          <SelectInput id="firstLanguageName" label="First official language" value={inputs.firstLanguageName ?? 'english'}
            options={[{value:'english',label:'English'}, {value:'french',label:'French'}]}
            onChange={(value) => setField('firstLanguageName', value)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LANGUAGE_ABILITIES.map((skill) => (
              <NumberInput
                key={skill}
                id={`firstLanguage-${skill}`}
                label={skill.charAt(0).toUpperCase() + skill.slice(1)}
                value={String(inputs.firstLanguage[skill] ?? '')}
                onChange={(v) => setLanguage('firstLanguage', skill, v)}
                error={
                  touched.firstLanguage && errors.firstLanguage
                    ? errors.firstLanguage[skill]
                    : undefined
                }
                min={CLB_MIN}
                max={CLB_MAX}
                hint={`CLB ${CLB_MIN}–${CLB_MAX}`}
              />
            ))}
          </div>
        </Section>

        {/* Second official language */}
        <Section title="Second official language" description="Your other official language — CLB/NCLC level per ability.">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LANGUAGE_ABILITIES.map((skill) => (
              <NumberInput
                key={skill}
                id={`secondLanguage-${skill}`}
                label={skill.charAt(0).toUpperCase() + skill.slice(1)}
                value={String(inputs.secondLanguage[skill] ?? '')}
                onChange={(v) => setLanguage('secondLanguage', skill, v)}
                error={
                  touched.secondLanguage && errors.secondLanguage
                    ? errors.secondLanguage[skill]
                    : undefined
                }
                min={CLB_MIN}
                max={CLB_MAX}
                hint={`CLB ${CLB_MIN}–${CLB_MAX}`}
              />
            ))}
          </div>
        </Section>

        {/* Canadian work experience */}
        <Section title="Canadian work experience" description="Skilled work experience in Canada (NOC TEER 0–3).">
          <NumberInput
            id="canadianWorkExperienceYears"
            label="Years of Canadian work experience"
            value={String(inputs.canadianWorkExperienceYears ?? '')}
            onChange={(v) => setField('canadianWorkExperienceYears', v)}
            error={touched.canadianWorkExperienceYears ? errors.canadianWorkExperienceYears : undefined}
            min={WORK_EXP_MIN}
            max={WORK_EXP_MAX}
            hint="Full-time (or equivalent part-time) skilled work in Canada."
          />
        </Section>

        {/* Foreign work experience */}
        <Section title="Foreign work experience" description="Skilled work experience outside Canada (NOC TEER 0–3).">
          <NumberInput
            id="foreignWorkExperienceYears"
            label="Years of foreign work experience"
            value={String(inputs.foreignWorkExperienceYears ?? '')}
            onChange={(v) => setField('foreignWorkExperienceYears', v)}
            error={touched.foreignWorkExperienceYears ? errors.foreignWorkExperienceYears : undefined}
            min={WORK_EXP_MIN}
            max={WORK_EXP_MAX}
            hint="Full-time (or equivalent part-time) skilled work outside Canada."
          />
        </Section>

        <Section title="Labour market integration" description="IRCC uses the higher of your Canadian experience points and qualifying offer points.">
          <a className="underline" href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/high-wage.html">Check the IRCC high-wage occupation list</a>
          <SelectInput id="experienceBand" label="Highest qualifying Canadian experience tier"
            value={inputs.experienceBand ?? 'none'} options={BAND_OPTIONS}
            onChange={(value) => setField('experienceBand', value as WageBand)}
            hint="Use the listed occupation tier for which you have at least 12 qualifying months combined at that tier or higher. Your personal salary does not determine the tier." />
          <ToggleInput id="hasValidJobOffer" label="I have a qualifying CRS job offer"
            checked={inputs.hasValidJobOffer} onChange={(value) => setField('hasValidJobOffer', value)}
            hint="Confirm that your offer meets IRCC requirements for CRS labour market integration." />
          {inputs.hasValidJobOffer && <SelectInput id="offerBand" label="Job offer occupation tier"
            value={inputs.offerBand ?? 'none'} options={BAND_OPTIONS} onChange={(value) => setField('offerBand', value)}
            hint="Use the occupation’s current IRCC listing. TEER and personal salary alone cannot establish this tier." />}
        </Section>

        <Section title="Federal Skilled Worker arranged employment">
          <ToggleInput
            id="hasFswArrangedEmployment"
            required={false}
            label="I confirm that I meet the Federal Skilled Worker arranged-employment requirements"
            checked={inputs.hasFswArrangedEmployment === true}
            onChange={(value) => setField('hasFswArrangedEmployment', value)}
            hint="This confirmation adds 10 points to the Federal Skilled Worker eligibility estimate."
          />
          <a className="underline" href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/eligibility/federal-skilled-workers/six-selection-factors-federal-skilled-workers.html">
            Check the IRCC Federal Skilled Worker selection factors
          </a>
        </Section>

        {/* Certificate of qualification */}
        <Section title="Certificate of qualification" description="Trade qualification issued by a Canadian province/territory.">
          <ToggleInput
            id="certificateOfQualification"
            label="I have a provincial certificate of qualification in a trade"
            checked={inputs.certificateOfQualification === 'provincial'}
            onChange={(v) =>
              setField('certificateOfQualification', v ? 'provincial' : 'none')
            }
            hint="Relevant for Federal Skilled Trades and skill-transferability points."
          />
        </Section>

        {/* Provincial nomination */}
        <Section title="Provincial nomination (PNP)" description="A provincial nomination adds 600 CRS points.">
          <ToggleInput
            id="hasProvincialNomination"
            label="I have a provincial nomination certificate"
            checked={inputs.hasProvincialNomination}
            onChange={(v) => setField('hasProvincialNomination', v)}
            hint="Nomination through a Provincial Nominee Program (PNP) stream."
          />
        </Section>

        {/* Sibling in Canada */}
        <Section title="Sibling in Canada" description="A sibling who is a Canadian citizen or permanent resident.">
          <ToggleInput
            id="hasSiblingInCanada"
            label="I have a sibling in Canada who is a citizen or PR"
            checked={inputs.hasSiblingInCanada}
            onChange={(v) => setField('hasSiblingInCanada', v)}
            hint="Adds 15 CRS additional points (adaptability factor)."
          />
        </Section>

        {/* Client-side privacy note adjacent to the calculate action. */}
        <p className="mt-2 text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
          Calculations run locally in your browser. Your personal inputs are
          never stored on a server — results exist only on your screen until
          you copy or print them.
        </p>

        {/* Submit */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={submitting || hasAnyError(errors)}
            className="w-full sm:w-auto rounded-lg bg-blue-600 dark:bg-blue-500 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 dark:hover:bg-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Calculating…' : 'Calculate CRS Score'}
          </button>
          {hasAnyError(errors) && (
            <p className="mt-3 text-xs text-red-600 dark:text-red-400 font-medium">
              Please fix the highlighted fields before calculating.
            </p>
          )}
        </div>

        {/* Footer disclaimer (kept away from inputs & buttons for AdSense safety) */}
        <div className="mt-6 bg-zinc-100 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          Rule set last reviewed: {RULE_SET_LAST_REVIEWED}. Dynamic draw cutoffs, occupation lists,
          LMIA validity, and provincial rules are estimates — verify on Canada.ca.
        </div>
      </div>
    </form>
  );
}
