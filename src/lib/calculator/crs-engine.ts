/**
 * @fileoverview CRS (Comprehensive Ranking System) calculation engine for Canada PR / Express Entry.
 *
 * Rule-set assumptions (reviewed 2026-12-03):
 * - CRS = Comprehensive Ranking System used by IRCC Express Entry.
 * - Core / human-capital, skill-transferability, and additional-points blocks follow the
 *   IRCC CRS grid as published on Canada.ca.
 * - LMIA = Labour Market Impact Assessment; a valid LMIA-backed job offer can add CRS points
 *   under the additional-points block (NOC TEER 0 = 200 pts; other eligible NOC TEER = 50 pts).
 * - 2027–2029 Immigration Levels Plan: ~380,000 annual PR target, regional/PNP/Francophone
 *   emphasis, temporary-to-PR transition measures.
 *
 * IMPORTANT: Dynamic Express Entry draw cutoffs, eligible occupation lists, LMIA validity
 * criteria, and provincial nominee program (PNP) rules change frequently and are NOT encoded
 * here. All figures below are estimates requiring verification on Canada.ca before any
 * immigration decision is made. This is NOT legal or immigration advice.
 */

import type {
  AdditionalPoints,
  CanadianEducation,
  CrsBreakdown,
  CrsEngineConfig,
  CrsInputs,
  CrsResult,
  LanguageAbility,
  SpouseFactors,
} from './types';

/** Default engine config. referenceCutoff is an ESTIMATE — verify latest Express Entry draw cutoff on Canada.ca. */
export const DEFAULT_CONFIG: CrsEngineConfig = {
  referenceCutoff: 500,
  lastReviewed: '2026-12-03',
};

/** Assumptions returned with every result so users know what to verify on Canada.ca. */
export const DEFAULT_ASSUMPTIONS: string[] = [
  'CRS point values follow the IRCC grid published on Canada.ca (reviewed 2026-12-03); verify the current grid before relying on results.',
  'Express Entry draw cutoffs change every draw and are NOT encoded here; the competitive flag uses a reference estimate only.',
  'LMIA-backed job-offer points (TEER 0 = 200, other eligible TEER = 50) depend on a valid LMIA / job offer meeting IRCC criteria — verify on Canada.ca.',
  'Provincial nomination (600 pts) and PNP eligibility are province-specific and NOT encoded here; verify with the relevant province and Canada.ca.',
  'French-language and sibling-in-Canada bonuses depend on documented proficiency/family ties; verify evidence requirements on Canada.ca.',
  '2027–2029 Immigration Levels Plan (~380,000 annual PR target, regional/PNP/Francophone emphasis) is a planning target, not a guarantee of invites.',
];

// ---------------------------------------------------------------------------
// CLB / NCLC points lookup helpers
// ---------------------------------------------------------------------------

/** CLB levels 4-12 mapped to first-official-language points (without spouse). */
const FIRST_LANGUAGE_POINTS_NO_SPOUSE: Record<number, number> = {
  4: 6, 5: 6, 6: 9, 7: 17, 8: 23, 9: 31, 10: 34, 11: 34, 12: 34,
};

/** CLB levels 4-12 mapped to first-official-language points (with spouse). */
const FIRST_LANGUAGE_POINTS_WITH_SPOUSE: Record<number, number> = {
  4: 6, 5: 6, 6: 9, 7: 17, 8: 20, 9: 25, 10: 28, 11: 29, 12: 32,
};

/** CLB levels mapped to second-official-language points (max 24 no spouse / 22 with spouse). */
const SECOND_LANGUAGE_POINTS_NO_SPOUSE: Record<number, number> = {
  4: 1, 5: 1, 6: 1, 7: 3, 8: 6, 9: 6,
};
const SECOND_LANGUAGE_POINTS_WITH_SPOUSE: Record<number, number> = {
  4: 1, 5: 1, 6: 1, 7: 3, 8: 5, 9: 6,
};

/** Canadian work-experience years -> core points (max 80 no spouse / 70 with spouse). */
const CANADIAN_EXP_POINTS_NO_SPOUSE: Record<number, number> = {
  1: 35, 2: 46, 3: 56, 4: 62, 5: 70,
};
const CANADIAN_EXP_POINTS_WITH_SPOUSE: Record<number, number> = {
  1: 25, 2: 35, 3: 50, 4: 53, 5: 60,
};

/** Age points (no spouse) capped at age 32 = 110. */
const AGE_POINTS_NO_SPOUSE: Record<number, number> = {
  17: 0, 18: 90, 19: 95, 20: 100, 21: 105, 22: 108, 23: 110,
  24: 110, 25: 110, 26: 110, 27: 110, 28: 110, 29: 110, 30: 110, 31: 110,
  32: 110, 33: 105, 34: 95, 35: 85, 36: 70, 37: 55, 38: 40, 39: 25,
  40: 15, 41: 10, 42: 0,
};
/** Age points (with spouse) capped at age 32 = 100. */
const AGE_POINTS_WITH_SPOUSE: Record<number, number> = {
  17: 0, 18: 90, 19: 95, 20: 100, 21: 100, 22: 100,
  23: 100, 24: 100, 25: 100, 26: 100, 27: 100, 28: 100, 29: 100, 30: 100,
  31: 100, 32: 100, 33: 95, 34: 85, 35: 75, 36: 65, 37: 50, 38: 40,
  39: 30, 40: 20, 41: 10, 42: 0,
};

/** Education points (no spouse). */
const EDUCATION_POINTS_NO_SPOUSE: Record<'none' | 'secondary' | 'post-secondary', number> = {
  none: 0, secondary: 30, 'post-secondary': 150,
};
/** Education points (with spouse). */
const EDUCATION_POINTS_WITH_SPOUSE: Record<'none' | 'secondary' | 'post-secondary', number> = {
  none: 0, secondary: 28, 'post-secondary': 140,
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function agePoints(age: number, withSpouse: boolean): number {
  const table = withSpouse ? AGE_POINTS_WITH_SPOUSE : AGE_POINTS_NO_SPOUSE;
  const key = clamp(age, 17, 42);
  return table[key] ?? 0;
}

function languagePoints(ability: LanguageAbility, first: boolean, withSpouse: boolean): number {
  // Use the lowest ability across the four abilities as the effective CLB (IRCC uses the
  // lowest band for points in simplified grids; confirm exact banding on Canada.ca).
  const effective = Math.min(ability.speaking, ability.listening, ability.reading, ability.writing);
  const table = first
    ? withSpouse
      ? FIRST_LANGUAGE_POINTS_WITH_SPOUSE
      : FIRST_LANGUAGE_POINTS_NO_SPOUSE
    : withSpouse
      ? SECOND_LANGUAGE_POINTS_WITH_SPOUSE
      : SECOND_LANGUAGE_POINTS_NO_SPOUSE;
  return table[effective] ?? 0;
}

function canadianExperiencePoints(years: number, withSpouse: boolean): number {
  const yearsCapped = clamp(years, 0, 5);
  const table = withSpouse ? CANADIAN_EXP_POINTS_WITH_SPOUSE : CANADIAN_EXP_POINTS_NO_SPOUSE;
  return table[yearsCapped] ?? 0;
}

function educationPoints(level: CanadianEducation, withSpouse: boolean): number {
  const table = withSpouse ? EDUCATION_POINTS_WITH_SPOUSE : EDUCATION_POINTS_NO_SPOUSE;
  return table[level] ?? 0;
}

// ---------------------------------------------------------------------------
// Factor blocks
// ---------------------------------------------------------------------------

function coreHumanCapital(inputs: CrsInputs, withSpouse: boolean): number {
  const age = agePoints(inputs.age, withSpouse);
  const edu = educationPoints(inputs.educationLevel, withSpouse);
  const firstLang = languagePoints(inputs.firstLanguage, true, withSpouse);
  const secondLang = languagePoints(inputs.secondLanguage, false, withSpouse);
  const canExp = canadianExperiencePoints(inputs.canadianWorkExperienceYears, withSpouse);
  return age + edu + firstLang + secondLang + canExp;
}

function spousePoints(spouse: SpouseFactors | undefined): number {
  if (!spouse) return 0;
  const edu = educationPoints(spouse.educationLevel, true); // spouse block uses "with spouse" table
  const firstLang = languagePoints(spouse.firstLanguage, true, true);
  const canExp = canadianExperiencePoints(spouse.canadianWorkExperienceYears, true);
  return clamp(edu + firstLang + canExp, 0, 40);
}

function skillTransferability(inputs: CrsInputs): number {
  let total = 0;

  // Education + first language (max 50)
  const eduPostSec = inputs.educationLevel === 'post-secondary' ? 1 : 0;
  const firstLangGood = languagePoints(inputs.firstLanguage, true, false) >= 17 ? 1 : 0;
  total += Math.min(eduPostSec + firstLangGood, 2) * 25;

  // Education + Canadian work experience (max 50)
  const canExpGood = inputs.canadianWorkExperienceYears >= 3 ? 1 : 0;
  total += Math.min(eduPostSec + canExpGood, 2) * 25;

  // Foreign work experience + first language (max 50)
  const foreignGood = inputs.foreignWorkExperienceYears >= 3 ? 1 : 0;
  total += Math.min(foreignGood + firstLangGood, 2) * 25;

  // Foreign work experience + Canadian work experience (max 50)
  total += Math.min(foreignGood + canExpGood, 2) * 25;

  // Certificate of qualification + first language (max 50)
  const cert = inputs.certificateOfQualification === 'provincial' ? 1 : 0;
  total += Math.min(cert + firstLangGood, 2) * 25;

  return clamp(total, 0, 100);
}

function additionalPoints(inputs: CrsInputs): AdditionalPoints {
  const provincialNomination = inputs.hasProvincialNomination ? 600 : 0;
  const jobOffer = inputs.hasValidJobOffer
    ? inputs.jobOfferNocTeer === '0'
      ? 200
      : 50
    : 0;
  const frenchLanguage = inputs.frenchLanguageBonus ? 50 : 0; // simplified cap; verify on Canada.ca
  const siblingInCanada = inputs.hasSiblingInCanada ? 15 : 0;
  return { provincialNomination, jobOffer, frenchLanguage, siblingInCanada };
}

function additionalTotal(ap: AdditionalPoints): number {
  // Provincial nomination (600) dominates; other additional factors stack additively
  // subject to CRS caps. Simplified: if nominated, 600; otherwise sum the rest.
  if (ap.provincialNomination > 0) return 600;
  return clamp(ap.jobOffer + ap.frenchLanguage + ap.siblingInCanada, 0, 600);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Compute the CRS score and breakdown from raw inputs.
 * Pure and deterministic: same inputs always produce the same output.
 */
export function computeCrs(
  inputs: CrsInputs,
  config: CrsEngineConfig = DEFAULT_CONFIG,
): CrsResult {
  const withSpouse = inputs.maritalStatus === 'spouse-common-law' && !!inputs.spouse;

  const core = coreHumanCapital(inputs, withSpouse);
  const spouse = withSpouse ? spousePoints(inputs.spouse) : 0;
  const transferability = skillTransferability(inputs);
  const add = additionalPoints(inputs);
  const additional = additionalTotal(add);

  const total = clamp(core + spouse + transferability + additional, 0, 1200);

  const breakdown: CrsBreakdown = {
    coreHumanCapital: core,
    spouseCommonLaw: spouse,
    skillTransferability: transferability,
    additionalPoints: additional,
    total,
  };

  const isCompetitive = total >= config.referenceCutoff;

  return {
    breakdown,
    total,
    isCompetitive,
    referenceCutoff: config.referenceCutoff,
    assumptions: DEFAULT_ASSUMPTIONS,
  };
}
