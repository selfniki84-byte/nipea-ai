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
  CrsInputs,
  LanguageAbility,
  MaritalStatus,
  WageBand,
  SpouseFactors,
} from '@/lib/calculator/types';

import { DEFAULT_CONFIG } from '@/lib/calculator/crs-engine';
import { educationLabels, wageBands } from '@/lib/calculator/types';
import { Button, Card, Input, Select } from '@/components/ui';
import { useLayoutEffect, useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Rule-set last-reviewed date for the CRS calculator. */
export const RULE_SET_LAST_REVIEWED = DEFAULT_CONFIG.lastReviewed;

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
  const validateLanguage = (ability: LanguageAbility, benchmark: string): Record<string, FieldError> => {
    const langErrors: Record<string, FieldError> = {};
    for (const skill of LANGUAGE_ABILITIES) {
      const value = safeNumber(ability[skill]);
      if (!Number.isFinite(value)) {
        langErrors[skill] = `Please enter a valid ${benchmark} level.`;
      } else if (value < CLB_MIN || value > CLB_MAX) {
        langErrors[skill] = `${benchmark} must be between ${CLB_MIN} and ${CLB_MAX}.`;
      }
    }
    return langErrors;
  };

  const frenchFirst = inputs.firstLanguageName === 'french';
  const firstLangErrors = validateLanguage(inputs.firstLanguage, frenchFirst ? 'NCLC' : 'CLB');
  const secondLangErrors = validateLanguage(inputs.secondLanguage, frenchFirst ? 'CLB' : 'NCLC');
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
  children: ReactNode;
}

function Section({ title, description, children }: SectionProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="print:break-inside-avoid-page">
      <Card padding="standard" className="space-y-me-standard sm:p-me-card print:p-3 print:space-y-3">
        <div className="space-y-1">
          <h2 id={titleId} className="text-me-section-title">{title}</h2>
          {description && <p className="text-me-secondary text-me-fg-muted">{description}</p>}
        </div>
        {children}
      </Card>
    </section>
  );
}

const FIELD_GRID = 'grid grid-cols-1 gap-me-standard sm:grid-cols-2 [&>*]:min-w-0';
const LANGUAGE_FIELD_GRID = `${FIELD_GRID} print:[&>*]:break-inside-avoid-page`;
const CHOICE_CONTROL =
  'size-5 shrink-0 accent-me-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-me-focus';
const CHOICE_LABEL =
  'flex min-h-[var(--me-target-min)] cursor-pointer items-start gap-me-compact rounded-me border border-me-border-interactive p-me-compact text-me-secondary text-me-fg hover:bg-me-surface has-[:checked]:border-me-primary has-[:checked]:bg-me-primary-soft';
const REFERENCE_LINK =
  'inline-block rounded-sm text-me-secondary font-medium text-me-primary underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-me-focus';

interface NumberInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: FieldError;
  min: number;
  max: number;
  hint?: string;
}

function NumberInput({ onChange, ...props }: NumberInputProps) {
  return <Input {...props} type="number" onChange={(event) => onChange(event.target.value)} />;
}

interface SelectInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  hint?: string;
  containerClassName?: string;
}

function SelectInput({ onChange, options, ...props }: SelectInputProps) {
  return (
    <Select {...props} onChange={(event) => onChange(event.target.value)}>
      {options.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
    </Select>
  );
}

interface ToggleInputProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
}

function ToggleInput({ id, label, checked, onChange, hint }: ToggleInputProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className={CHOICE_LABEL}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={CHOICE_CONTROL}
        />
        <span className="font-medium">{label}</span>
      </label>
      {hint && <p id={`${id}-hint`} className="text-me-caption text-me-fg-muted">{hint}</p>}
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
    <fieldset className="min-w-0">
      <legend className="mb-me-compact text-me-secondary font-medium">{label}</legend>
      <div className="grid gap-me-compact">
        {options.map((option) => (
          <label key={option.value} className={CHOICE_LABEL}>
            <input
              type="radio"
              name={id}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className={CHOICE_CONTROL}
            />
            <span>{option.label}</span>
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
  onDirtyChange?: (dirty: boolean) => void;
  /** Initial inputs (defaults used when omitted). */
  initialInputs?: Partial<CrsInputs>;
  /** Receives normalized inputs and, when hidden, the spouse draft for the form. */
  onSubmit: (inputs: CrsInputs, hiddenSpouse?: SpouseFactors) => void;
}

// Numeric controls may hold strings while editing. Keep blanks distinct from zero.
// Explicit first-language results affect eligibility even when equal to defaults.
function profileKey(inputs: CrsInputs, spouse: SpouseFactors) {
  const number = (value: unknown) => value === '' ? null : Number(value);
  const language = (levels: LanguageAbility) => LANGUAGE_ABILITIES.map(skill => number(levels[skill]));
  return JSON.stringify([
    number(inputs.age), inputs.maritalStatus, inputs.educationLevel, inputs.canadianStudy ?? 'none',
    inputs.firstLanguageName ?? 'english', language(inputs.firstLanguage), inputs.defaultFirstLanguageAbilities ?? [],
    language(inputs.secondLanguage), number(inputs.canadianWorkExperienceYears),
    number(inputs.foreignWorkExperienceYears), inputs.certificateOfQualification,
    inputs.experienceBand ?? 'none', inputs.hasValidJobOffer,
    inputs.hasValidJobOffer ? inputs.offerBand ?? 'none' : null,
    !!inputs.hasFswArrangedEmployment, inputs.hasProvincialNomination, inputs.hasSiblingInCanada,
    inputs.maritalStatus === 'single' ? null : [
      spouse.educationLevel, language(spouse.firstLanguage), number(spouse.canadianWorkExperienceYears),
    ],
  ]);
}

export function InputForm({ initialInputs, onSubmit, onDirtyChange }: InputFormProps) {
  const [inputs, setInputs] = useState<CrsInputs>(() => ({
    ...DEFAULT_INPUTS,
    ...initialInputs,
  }));
  const [spouse, setSpouse] = useState<SpouseFactors>(() => initialInputs?.spouse ?? DEFAULT_SPOUSE);
  const [initialKey] = useState(() => profileKey(inputs, spouse));
  const dirty = profileKey(inputs, spouse) !== initialKey;
  useLayoutEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  const [failedSubmissions, setFailedSubmissions] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const errors = failedSubmissions ? validateForm(inputs) : {};
  const ageHint = inputs.age >= AGE_NOTE_THRESHOLD
    ? 'At age 47 and older, you earn zero CRS and FSW age points.'
    : 'Use your age at profile submission. Enter 17 if you are younger. Age 17 or younger and age 45 or older earn zero CRS age points.';

  useEffect(() => {
    if (failedSubmissions) {
      const field = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      // Keep the error and field clear of the sticky calculator header.
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }, [failedSubmissions]);

  function setField(key: string, value: string | number | boolean) {
    setInputs((previous) => ({ ...previous, [key]: value }));
  }

  function setLanguage(lang: 'firstLanguage' | 'secondLanguage', skill: keyof LanguageAbility, value: string) {
    setInputs((previous) => ({
      ...previous,
      defaultFirstLanguageAbilities: lang === 'firstLanguage'
        ? previous.defaultFirstLanguageAbilities?.filter((ability) => ability !== skill)
        : previous.defaultFirstLanguageAbilities,
      [lang]: { ...previous[lang], [skill]: value === '' ? NaN : safeNumber(value) },
    }));
  }

  function setSpouseField(key: keyof SpouseFactors, value: string) {
    setSpouse((previous) => ({ ...previous, [key]: value }));
  }

  function setSpouseLanguage(skill: keyof LanguageAbility, value: string) {
    setSpouse((previous) => ({
      ...previous,
      firstLanguage: { ...previous.firstLanguage, [skill]: safeNumber(value) },
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (hasAnyError(failedSubmissions ? errors : validateForm(inputs))) {
      setFailedSubmissions((count) => count + 1);
      return;
    }

    // Normalize inputs (clamp to valid ranges so engine never receives out-of-range).
    const normalized: CrsInputs = {
      ...inputs,
      spouse:
        inputs.maritalStatus === 'spouse-common-law'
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
    onSubmit(normalized, inputs.maritalStatus === 'single' ? spouse : undefined);
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-me-standard text-me-fg" noValidate>
      <p className="rounded-me border border-me-warning-border bg-me-warning-bg p-me-compact text-me-secondary text-me-warning-fg">
        {DISCLAIMER}
      </p>

      <Section title="About you">
        <NumberInput
          id="age"
          label="Age in years"
          value={String(inputs.age ?? '')}
          onChange={(value) => setField('age', value)}
          error={errors.age}
          min={AGE_MIN}
          max={AGE_MAX}
          hint={ageHint}
        />
        <RadioGroup
          id="maritalStatus"
          label="Accompanying spouse or partner"
          value={inputs.maritalStatus}
          onChange={(value) => setField('maritalStatus', value)}
          options={MARITAL_OPTIONS}
        />

        {inputs.maritalStatus === 'spouse-common-law' && (
          <fieldset className="min-w-0 space-y-me-standard rounded-me border border-me-border p-me-compact sm:p-me-standard">
            <legend className="px-2 text-me-body font-semibold">Spouse or partner details</legend>
            <SelectInput
              id="spouse-educationLevel"
              label="Highest completed education"
              value={spouse.educationLevel}
              onChange={(value) => setSpouseField('educationLevel', value)}
              options={EDUCATION_OPTIONS}
            />
            <fieldset className="min-w-0">
              <legend className="mb-me-compact text-me-secondary font-semibold">First official language (CLB or NCLC)</legend>
              <div className={LANGUAGE_FIELD_GRID}>
                {LANGUAGE_ABILITIES.map((skill) => (
                  <NumberInput
                    key={skill}
                    id={`spouse-firstLanguage-${skill}`}
                    label={skill.charAt(0).toUpperCase() + skill.slice(1)}
                    value={String(spouse.firstLanguage[skill])}
                    onChange={(value) => setSpouseLanguage(skill, value)}
                    min={CLB_MIN}
                    max={CLB_MAX}
                  />
                ))}
              </div>
            </fieldset>
            <NumberInput
              id="spouse-canadianWorkExperienceYears"
              label="Years of skilled work in Canada"
              value={String(spouse.canadianWorkExperienceYears)}
              onChange={(value) => setSpouseField('canadianWorkExperienceYears', value)}
              min={WORK_EXP_MIN}
              max={WORK_EXP_MAX}
              hint="Count full-time work or the part-time equivalent."
            />
          </fieldset>
        )}
      </Section>

      <Section title="Education">
        <SelectInput
          id="educationLevel"
          label="Highest completed education"
          value={inputs.educationLevel}
          onChange={(value) => setField('educationLevel', value)}
          options={EDUCATION_OPTIONS}
          hint="For education completed abroad, use the Canadian equivalency on your credential assessment."
        />
        <a
          className="inline-block py-2 text-sm underline print:hidden"
          href="/guides/pr-document-checklist-gckey-eca#read-eca"
          target="_blank"
          rel="noopener noreferrer"
        >
          Read your ECA before choosing an education level (opens in a new tab)
        </a>
        <SelectInput
          id="canadianStudy"
          label="Highest eligible Canadian study credential"
          value={inputs.canadianStudy ?? 'none'}
          onChange={(value) => setField('canadianStudy', value)}
          options={[
            { value: 'none', label: 'None or ineligible' },
            { value: 'short', label: 'One- or two-year eligible program' },
            { value: 'long', label: '3+ years, professional degree, master’s or doctorate' },
          ]}
          hint="Count only a credential that meets IRCC’s Canadian study requirements."
        />
      </Section>

      <Section title="Official languages" description="Enter a benchmark from 1 to 12 for each skill. Use CLB for English and NCLC for French.">
        <SelectInput
          id="firstLanguageName"
          containerClassName="print:break-inside-avoid-page"
          label="First official language"
          value={inputs.firstLanguageName ?? 'english'}
          options={[{ value: 'english', label: 'English' }, { value: 'french', label: 'French' }]}
          onChange={(value) => setField('firstLanguageName', value)}
        />
        <a
          className={`${REFERENCE_LINK} print:hidden`}
          href="/guides/clb-nclc-language-conversion-chart"
          target="_blank"
          rel="noopener noreferrer"
        >
          Have your test scores? Convert them to CLB/NCLC (opens in a new tab).
        </a>
        {(['firstLanguage', 'secondLanguage'] as const).map((language) => (
          <fieldset key={language} className="min-w-0 space-y-me-compact border-t border-me-border pt-me-compact">
            <legend className="pr-2 text-me-secondary font-semibold">
              {language === 'firstLanguage' ? 'First-language benchmarks' : 'Second-language benchmarks'}
            </legend>
            {language === 'secondLanguage' && (
              <p className="text-me-caption text-me-fg-muted">
                Leave these at 1 if you have no results for your other official language.
              </p>
            )}
            <div className={LANGUAGE_FIELD_GRID}>
              {LANGUAGE_ABILITIES.map((skill) => (
                <NumberInput
                  key={skill}
                  id={`${language}-${skill}`}
                  label={skill.charAt(0).toUpperCase() + skill.slice(1)}
                  value={Number.isNaN(inputs[language][skill]) ? '' : String(inputs[language][skill])}
                  onChange={(value) => setLanguage(language, skill, value)}
                  hint={language === 'firstLanguage' && inputs.defaultFirstLanguageAbilities?.includes(skill)
                    ? 'Default value. Enter your test result.'
                    : undefined}
                  error={errors[language]?.[skill]}
                  min={CLB_MIN}
                  max={CLB_MAX}
                />
              ))}
            </div>
          </fieldset>
        ))}
      </Section>

      <Section title="Work experience" description="Count full-time skilled work or the part-time equivalent in NOC TEER 0–3.">
        <div className={FIELD_GRID}>
          <NumberInput
            id="canadianWorkExperienceYears"
            label="Years in Canada"
            value={String(inputs.canadianWorkExperienceYears ?? '')}
            onChange={(value) => setField('canadianWorkExperienceYears', value)}
            error={errors.canadianWorkExperienceYears}
            min={WORK_EXP_MIN}
            max={WORK_EXP_MAX}
          />
          <NumberInput
            id="foreignWorkExperienceYears"
            label="Years outside Canada"
            value={String(inputs.foreignWorkExperienceYears ?? '')}
            onChange={(value) => setField('foreignWorkExperienceYears', value)}
            error={errors.foreignWorkExperienceYears}
            min={WORK_EXP_MIN}
            max={WORK_EXP_MAX}
          />
        </div>
        <a
          className="inline-block py-2 text-sm underline print:hidden"
          href="/guides/express-entry-vs-pnp-levels-plan#canadian-work-periods"
          target="_blank"
          rel="noopener noreferrer"
        >
          Check Canadian work periods before entering years (opens in a new tab)
        </a>
        <ToggleInput
          id="certificateOfQualification"
          label="I have a Canadian certificate of qualification in a trade"
          checked={inputs.certificateOfQualification === 'provincial'}
          onChange={(value) => setField('certificateOfQualification', value ? 'provincial' : 'none')}
          hint="Declare a trade certificate issued by a Canadian provincial, territorial or federal authority. It can affect FST eligibility and CRS skill-transferability points."
        />
      </Section>

      <Section title="Labour market integration" description="For CRS, IRCC uses the higher of your Canadian experience points and qualifying offer points.">
        <a className="block py-2 text-sm underline print:hidden" href="/methodology#work" target="_blank" rel="noopener noreferrer">
          Compare experience and offer tiers (opens in a new tab)
        </a>
        <a className={REFERENCE_LINK} href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/high-wage.html">
          Check the IRCC high-wage occupation list
        </a>
        <SelectInput
          id="experienceBand"
          label="Highest qualifying Canadian experience tier"
          value={inputs.experienceBand ?? 'none'}
          options={BAND_OPTIONS}
          onChange={(value) => setField('experienceBand', value as WageBand)}
          hint="Choose the highest listed tier at which you have at least 12 qualifying months combined at that tier or higher. Use the occupation list even if your personal pay differs."
        />
        <ToggleInput
          id="hasValidJobOffer"
          label="I have a qualifying CRS job offer"
          checked={inputs.hasValidJobOffer}
          onChange={(value) => setField('hasValidJobOffer', value)}
          hint="Confirm that your offer meets IRCC’s CRS labour market integration requirements."
        />
        {inputs.hasValidJobOffer && (
          <SelectInput
            id="offerBand"
            label="Job offer occupation tier"
            value={inputs.offerBand ?? 'none'}
            options={BAND_OPTIONS}
            onChange={(value) => setField('offerBand', value)}
            hint="Use the tier in the current IRCC occupation listing. TEER and personal pay alone cannot determine the tier."
          />
        )}
      </Section>

      <Section title="Federal Skilled Worker arranged employment">
        <ToggleInput
          id="hasFswArrangedEmployment"
          label="I confirm that I meet the Federal Skilled Worker arranged-employment requirements"
          checked={inputs.hasFswArrangedEmployment === true}
          onChange={(value) => setField('hasFswArrangedEmployment', value)}
          hint="Confirm a paid, continuous, full-time (at least 30 hours/week), non-seasonal TEER 0–3 offer from one employer for at least one year after you become a permanent resident. An LMIA is no longer required for an Express Entry offer as of 3 November 2026. Check IRCC’s current offer and employer criteria before confirming. This counts for 10 FSW selection points plus 5 adaptability points, subject to the 10-point adaptability cap."
        />
        <a className={REFERENCE_LINK} href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/federal-skilled-workers.html">
          Check IRCC’s Federal Skilled Worker offer and selection criteria
        </a>
      </Section>

      <Section title="Additional CRS points">
        <ToggleInput
          id="hasProvincialNomination"
          label="I accepted a provincial nomination through Express Entry"
          checked={inputs.hasProvincialNomination}
          onChange={(value) => setField('hasProvincialNomination', value)}
          hint="An accepted Express Entry nomination fills the 600-point additional factors allowance. Your score increase depends on the additional points you already have. Base nominations do not add CRS points."
        />
        <ToggleInput
          id="hasSiblingInCanada"
          label="I have a sibling in Canada who is a citizen or permanent resident"
          checked={inputs.hasSiblingInCanada}
          onChange={(value) => setField('hasSiblingInCanada', value)}
          hint="A qualifying sibling can add up to 15 CRS points within the 600-point cap on additional points."
        />
      </Section>

      <div className="space-y-me-compact print:hidden">
        <p className="text-me-secondary text-me-fg-muted">
          Calculations run in your browser. Calculating updates the URL with your profile so you can share it.
        </p>
        <Button type="submit" className="w-full sm:w-auto">Calculate CRS Score</Button>
      </div>

      <p className="rounded-me border border-me-border bg-me-surface p-me-compact text-me-caption text-me-fg-muted">
        Rules last reviewed: {RULE_SET_LAST_REVIEWED}. Verify current draw cutoffs, occupation lists,
        LMIA validity, and provincial rules on Canada.ca.
      </p>
    </form>
  );
}
