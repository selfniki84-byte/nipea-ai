/**
 * @fileoverview Express Entry baseline eligibility evaluation for Canada PR / Express Entry.
 *
 * Rule-set assumptions (reviewed 2026-12-03):
 * - IRCC Express Entry programs: Federal Skilled Worker (FSW), Canadian Experience Class (CEC),
 *   Federal Skilled Trades (FST). Baseline eligibility flags below are estimates requiring
 *   verification on Canada.ca before any immigration decision is made.
 * - FSW 67-point grid estimate: age, education, language, work experience, arranged employment,
 *   adaptability. A score of 67+ is the common threshold referenced on Canada.ca for FSW.
 * - CEC: generally requires >= 1 year of skilled Canadian work experience in an eligible TEER
 *   (NOC TEER 0, 1, 2, or 3) and meeting language thresholds.
 * - FST: trade qualification / certificate of qualification in an eligible trade.
 * - CLB < 4 in any required ability is flagged as not meeting the Express Entry minimum language
 *   threshold (IRCC commonly requires CLB 7 for FSW first official language; CEC language
 *   requirements vary by NOC TEER — verify on Canada.ca).
 * - 2027–2029 Immigration Levels Plan: ~380,000 annual PR target, regional/PNP/Francophone
 *   emphasis, temporary-to-PR transition measures. Planning targets, not guarantees of invites.
 * - Late-2026 job-offer / LMIA rule assumptions: a valid LMIA-backed job offer can support CRS
 *   additional points (TEER 0 = 200, other eligible TEER = 50) and arranged-employment points;
 *   LMIA validity criteria change frequently — verify on Canada.ca.
 * - PNP nomination = 600 CRS points context; provincial streams are province-specific and NOT
 *   encoded here — verify with the relevant province and Canada.ca.
 * - Francophone bonus context: strong French (e.g., NCLC/CLB 7+ across abilities) may carry
 *   bonus points under the CRS additional-points block (up to 50) and Francophone-targeted
 *   draws/streams — verify evidence requirements on Canada.ca.
 *
 * IMPORTANT: This is NOT legal or immigration advice. Dynamic Express Entry draw cutoffs,
 * eligible occupation lists, LMIA validity criteria, and provincial nominee program (PNP) rules
 * change frequently. All figures are estimates requiring verification on Canada.ca.
 */

import type { CrsInputs, LanguageAbility } from './types';

/** Last-reviewed date for the rule set encoded in this module (kept in sync with crs-engine.ts). */
export const LAST_REVIEWED = '2026-12-03';

/** Disclaimer shown alongside eligibility results. */
export const DISCLAIMER =
  'Not legal or immigration advice — verify rules on Canada.ca.';

/** Verbose assumptions / verification notes returned with every eligibility result. */
export const ELIGIBILITY_ASSUMPTIONS: string[] = [
  'FSW 67-point grid, CEC skilled-work and language thresholds, and FST trade-qualification rules follow IRCC guidance published on Canada.ca (reviewed 2026-12-03); verify current requirements before relying on results.',
  'Express Entry draw cutoffs change every draw and are NOT encoded here; baseline eligibility does not guarantee an invitation to apply.',
  'CLB < 4 in any required ability is flagged as not meeting the common Express Entry minimum language threshold — exact thresholds vary by program and NOC TEER; verify on Canada.ca.',
  'LMIA-backed job-offer / arranged-employment points (TEER 0 = 200, other eligible TEER = 50) depend on a valid LMIA / job offer meeting IRCC criteria — verify on Canada.ca.',
  'Provincial nomination (600 CRS points) and PNP eligibility are province-specific and NOT encoded here; verify with the relevant province and Canada.ca.',
  'French-language / Francophone bonus (e.g., CLB/NCLC 7+ across abilities) depends on documented proficiency and program rules — verify evidence requirements on Canada.ca.',
  '2027–2029 Immigration Levels Plan (~380,000 annual PR target, regional/PNP/Francophone emphasis) is a planning target, not a guarantee of invites.',
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Effective CLB = lowest ability across speaking/listening/reading/writing. */
function effectiveClb(ability: LanguageAbility): number {
  return Math.min(ability.speaking, ability.listening, ability.reading, ability.writing);
}

/** Whether the applicant meets a common minimum language threshold (CLB 7 first official language). */
function meetsMinLanguage(ability: LanguageAbility): boolean {
  return effectiveClb(ability) >= 7;
}

/** Whether French proficiency is strong (CLB/NCLC 7+ across all four abilities). */
function strongFrench(ability: LanguageAbility): boolean {
  return effectiveClb(ability) >= 7;
}

/** FSW 67-point grid estimate (simplified; verify exact banding on Canada.ca). */
function fswGridEstimate(inputs: CrsInputs): number {
  let points = 0;

  // Age (FSW grid: max 12 points, ages 18-35).
  const age = inputs.age;
  if (age >= 18 && age <= 35) points += 12;
  else if (age === 36) points += 11;
  else if (age === 37) points += 10;
  else if (age === 38) points += 9;
  else if (age === 39) points += 8;
  else if (age === 40) points += 7;
  else if (age === 41) points += 6;
  else if (age === 42) points += 5;
  else if (age === 43) points += 4;
  else if (age === 44) points += 3;
  else if (age === 45) points += 2;
  else if (age === 46) points += 1;
  // 17 and under, or 47+: 0 points (age 47+ flagged separately).

  // Education (FSW grid: max 25 points).
  if (inputs.educationLevel === 'post-secondary') {
    points += inputs.yearsOfEducation >= 2 ? 25 : 21;
  } else if (inputs.educationLevel === 'secondary') {
    points += 5;
  }

  // First official language (FSW grid: max 24 points; CLB 7+ per ability).
  const firstLang = effectiveClb(inputs.firstLanguage);
  if (firstLang >= 10) points += 24;
  else if (firstLang === 9) points += 22;
  else if (firstLang === 8) points += 20;
  else if (firstLang === 7) points += 16;
  else if (firstLang === 6) points += 12;
  else if (firstLang === 5) points += 8;
  else if (firstLang === 4) points += 4;

  // Second official language (FSW grid: max 4 points).
  const secondLang = effectiveClb(inputs.secondLanguage);
  if (secondLang >= 7) points += 4;
  else if (secondLang >= 5) points += 2;

  // Work experience (FSW grid: max 15 points; skilled NOC TEER 0/1/2/3).
  const totalExperience = inputs.canadianWorkExperienceYears + inputs.foreignWorkExperienceYears;
  if (totalExperience >= 6) points += 15;
  else if (totalExperience === 5) points += 12;
  else if (totalExperience === 4) points += 11;
  else if (totalExperience === 3) points += 10;
  else if (totalExperience === 2) points += 8;
  else if (totalExperience === 1) points += 6;

  // Arranged employment (valid LMIA-backed job offer) (FSW grid: max 10 points).
  if (inputs.hasValidJobOffer) points += 10;

  // Adaptability (simplified: sibling in Canada = 5 points; spouse language/education not modeled here).
  if (inputs.hasSiblingInCanada) points += 5;

  return clamp(points, 0, 100);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// ---------------------------------------------------------------------------
// Eligibility result types
// ---------------------------------------------------------------------------

/** Flags describing Express Entry baseline eligibility and key edge cases. */
export interface ExpressEntryFlags {
  /** Overall Express Entry baseline eligibility estimate (FSW/CEC/FST any-pathway). */
  eligible: boolean;
  /** Human-readable summary of the eligibility determination. */
  summary: string;
  /** Program-specific flags. */
  programs: {
    /** Federal Skilled Worker: FSW 67-point grid estimate >= 67 and language OK. */
    fsw: boolean;
    /** FSW 67-point grid estimate (0-100). */
    fswPoints: number;
    /** Canadian Experience Class: >= 1 year skilled Canadian work experience in eligible TEER + language OK. */
    cec: boolean;
    /** Federal Skilled Trades: trade qualification / certificate of qualification. */
    fst: boolean;
  };
  /** Language edge-case flags. */
  language: {
    /** CLB < 4 in any required first-language ability -> does not meet common minimum threshold. */
    belowMinFirstLanguage: boolean;
    /** CLB < 4 in any required second-language ability. */
    belowMinSecondLanguage: boolean;
    /** Meets common CLB 7 first-language threshold used by many EE streams. */
    meetsMinFirstLanguage: boolean;
  };
  /** Additional pathway/context flags. */
  pathways: {
    /** PNP / provincial pathway may apply ("Check province streams"). */
    pnpCheck: boolean;
    /** Francophone bonus context (strong French CLB/NCLC 7+ across abilities). */
    francophoneBonus: boolean;
    /** PNP nomination = 600 CRS points context applies. */
    pnpNomination600: boolean;
  };
  /** Edge-case notes / warnings. */
  edgeCases: {
    /** Age 47+ -> FSW age points = 0; note added. */
    age47Plus: boolean;
    /** Married vs single differences noted. */
    marriedVsSingle: boolean;
    /** Job offer / LMIA validation note. */
    jobOfferLmia: boolean;
  };
}

/** Output of evaluateExpressEntryEligibility. */
export interface ExpressEntryEligibilityResult {
  flags: ExpressEntryFlags;
  assumptions: string[];
  disclaimer: string;
  lastReviewed: string;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Evaluate Express Entry baseline eligibility flags and key edge cases from raw inputs.
 * Pure, deterministic, and client-side: no server/storage dependencies.
 *
 * @param inputs - Raw calculator inputs (see CrsInputs in types.ts).
 * @returns Eligibility flags, assumptions, disclaimer, and last-reviewed date.
 */
export function evaluateExpressEntryEligibility(
  inputs: CrsInputs,
): ExpressEntryEligibilityResult {
  const withSpouse = inputs.maritalStatus === 'spouse-common-law' && !!inputs.spouse;

  const firstLang = effectiveClb(inputs.firstLanguage);
  const secondLang = effectiveClb(inputs.secondLanguage);

  const belowMinFirstLanguage = firstLang < 4;
  const belowMinSecondLanguage = secondLang < 4;
  const meetsMinFirstLanguage = meetsMinLanguage(inputs.firstLanguage);

  // ---- FSW (67-point grid estimate) ----
  const fswPoints = fswGridEstimate(inputs);
  const fswEligible = fswPoints >= 67 && !belowMinFirstLanguage;

  // ---- CEC (>= 1 year skilled Canadian work experience in eligible TEER + language) ----
  const cecEligible =
    inputs.canadianWorkExperienceYears >= 1 && !belowMinFirstLanguage && meetsMinFirstLanguage;

  // ---- FST (trade qualification / certificate of qualification) ----
  const fstEligible = inputs.certificateOfQualification === 'provincial';

  // ---- Overall Express Entry eligibility (any pathway) ----
  const eligible = fswEligible || cecEligible || fstEligible;

  // ---- Program summary ----
  const programNames: string[] = [];
  if (fswEligible) programNames.push('FSW');
  if (cecEligible) programNames.push('CEC');
  if (fstEligible) programNames.push('FST');
  const summary = eligible
    ? `Potentially eligible via: ${programNames.join(', ')}.`
    : 'Does not appear to meet baseline Express Entry eligibility (FSW/CEC/FST) under current estimates.';

  // ---- Pathway flags ----
  const pnpCheck = !inputs.hasProvincialNomination; // "Check province streams" when not already nominated
  const francophoneBonus = strongFrench(inputs.secondLanguage); // French as second official language
  const pnpNomination600 = inputs.hasProvincialNomination;

  // ---- Edge cases ----
  const age47Plus = inputs.age >= 47;
  const marriedVsSingle = withSpouse;
  // Job offer / LMIA validation: flag when a job offer is claimed but no NOC TEER is specified,
  // or when LMIA-backed points depend on TEER 0 vs other eligible TEER.
  const jobOfferLmia =
    inputs.hasValidJobOffer && !inputs.jobOfferNocTeer
      ? true // offer claimed but TEER unspecified -> needs validation
      : inputs.hasValidJobOffer; // any valid offer is a note-worthy LMIA factor

  const flags: ExpressEntryFlags = {
    eligible,
    summary,
    programs: { fsw: fswEligible, cec: cecEligible, fst: fstEligible, fswPoints },
    language: {
      belowMinFirstLanguage,
      belowMinSecondLanguage,
      meetsMinFirstLanguage,
    },
    pathways: {
      pnpCheck,
      francophoneBonus,
      pnpNomination600,
    },
    edgeCases: {
      age47Plus,
      marriedVsSingle,
      jobOfferLmia,
    },
  };

  return {
    flags,
    assumptions: ELIGIBILITY_ASSUMPTIONS,
    disclaimer: DISCLAIMER,
    lastReviewed: LAST_REVIEWED,
  };
}
