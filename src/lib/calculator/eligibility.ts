/**
 * @fileoverview Express Entry baseline eligibility evaluation for Canada PR / Express Entry.
 *
 * Rule-set assumptions (FSW reviewed 2026-12-10):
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

/** Last review of the FSW rules. */
export const LAST_REVIEWED = '2026-12-10';

/** Disclaimer shown alongside eligibility results. */
export const DISCLAIMER =
  'Not legal or immigration advice — verify rules on Canada.ca.';

/** Verbose assumptions / verification notes returned with every eligibility result. */
export const ELIGIBILITY_ASSUMPTIONS: string[] = [
  'The FSW selection grid was reviewed on 10 December 2026. Verify the current FSW, CEC and FST requirements on Canada.ca.',
  'Express Entry draw cutoffs change every draw and are NOT encoded here; baseline eligibility does not guarantee an invitation to apply.',
  'CLB < 4 in any required ability is flagged as not meeting the common Express Entry minimum language threshold — exact thresholds vary by program and NOC TEER; verify on Canada.ca.',
  'Check program-specific arranged employment eligibility separately from the CRS occupation tier.',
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

/** FSW selection points for the factors represented by the calculator. */
function fswGridEstimate(inputs: CrsInputs, totalExperience: number): number {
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
  const credentialPoints = {
    none: 0, 'post-secondary': 0, secondary: 5, 'one-year': 15, 'two-year': 19,
    bachelors: 21, multiple: 22, masters: 23, doctorate: 25,
  };
  points += credentialPoints[inputs.educationLevel];

  const { speaking, listening, reading, writing } = inputs.firstLanguage;
  for (const ability of [speaking, listening, reading, writing]) {
    if (ability >= 7) points += Math.min(ability - 3, 6);
  }

  if (effectiveClb(inputs.secondLanguage) >= 5) points += 4;
  if (totalExperience >= 6) points += 15;
  else if (totalExperience >= 4) points += 13;
  else if (totalExperience >= 2) points += 11;
  else if (totalExperience >= 1) points += 9;

  const arrangedEmployment = inputs.hasFswArrangedEmployment === true;
  if (arrangedEmployment) points += 10;
  const adaptability = (arrangedEmployment ? 5 : 0) + (inputs.hasSiblingInCanada ? 5 : 0);

  return points + Math.min(adaptability, 10);
}

const FSW_VERIFICATION =
  'Verify at least one qualifying continuous year of paid skilled work (1,560 hours within the past 10 years, counting at most 30 hours per week, in your primary NOC TEER 0–3, matching the lead statement and most main duties). Check valid approved language test results, a completed Canadian credential or valid immigration ECA for foreign education, settlement funds or exemption, admissibility, and intent to live outside Quebec. Entered values, defaults and presets cannot establish documentary evidence.';

const FSW_OMISSIONS =
  'The estimate omits qualifying Canadian work or study by you or your accompanying partner, partner language results, and eligible relatives in Canada other than siblings. Verify that any sibling counted meets IRCC’s FSW relative criteria. All adaptability points together are capped at 10.';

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
    /** FSW points threshold reached with no reported minimum failure or ambiguous credential. */
    fsw: boolean;
    /** FSW 67-point grid estimate (0-100). */
    fswPoints: number;
    /** Canadian Experience Class: >= 1 year skilled Canadian work experience in eligible TEER + language OK. */
    cec: boolean;
    /** Federal Skilled Trades: trade qualification / certificate of qualification. */
    fst: boolean;
  };
  fswAssessment: {
    points: string;
    unmetMinimums: string[];
    outstandingChecks: string;
    omittedFactors: string;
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
  const totalExperience = inputs.canadianWorkExperienceYears + inputs.foreignWorkExperienceYears;
  const fswPoints = fswGridEstimate(inputs, totalExperience);
  const unmetMinimums: string[] = [];
  if (!meetsMinFirstLanguage) {
    unmetMinimums.push('First official language requires CLB/NCLC 7 or higher in each of the four abilities.');
  }
  if (totalExperience === 0) {
    unmetMinimums.push('No skilled work was reported. FSW requires at least one qualifying continuous year.');
  } else if (totalExperience < 1) {
    unmetMinimums.push('The reported Canadian and foreign work experience totals less than one year. FSW requires at least one qualifying continuous year.');
  }
  if (inputs.educationLevel === 'none') {
    unmetMinimums.push('No completed credential was reported. FSW requires a completed secondary-or-higher credential.');
  }

  const clarifyEducation = inputs.educationLevel === 'post-secondary';
  const thresholdReached = fswPoints >= 67;
  const fswEligible = thresholdReached && unmetMinimums.length === 0 && !clarifyEducation;
  const adaptabilityAtCap = inputs.hasFswArrangedEmployment === true && inputs.hasSiblingInCanada;
  const points = thresholdReached
    ? `${fswPoints} points counted. The 67-point threshold is reached.`
    : `${fswPoints} points counted. Below the 67-point threshold${adaptabilityAtCap ? '.' : ' on this partial estimate. Omitted adaptability factors could add points.'}`;
  const fswAssessment = {
    points,
    unmetMinimums,
    outstandingChecks: clarifyEducation
      ? `Clarify the legacy education entry by selecting the completed credential. ${FSW_VERIFICATION}`
      : FSW_VERIFICATION,
    omittedFactors: FSW_OMISSIONS,
  };

  // ---- CEC (>= 1 year skilled Canadian work experience in eligible TEER + language) ----
  const cecEligible =
    inputs.canadianWorkExperienceYears >= 1 && !belowMinFirstLanguage && meetsMinFirstLanguage;

  // ---- FST (trade qualification / certificate of qualification) ----
  const fstEligible = inputs.certificateOfQualification === 'provincial';

  // ---- Overall Express Entry eligibility (any pathway) ----
  const eligible = fswEligible || cecEligible || fstEligible;

  // ---- Program summary ----
  const programNames: string[] = [];
  if (cecEligible) programNames.push('CEC');
  if (fstEligible) programNames.push('FST');
  const otherPrograms = programNames.length
    ? `Potentially eligible via ${programNames.join(', ')}. Verify program requirements.`
    : 'The CEC and FST estimates show no matching pathway.';
  const summary = fswEligible
    ? `The FSW points estimate reaches the threshold. Verify the outstanding FSW requirements. ${otherPrograms}`
    : otherPrograms;

  // ---- Pathway flags ----
  const pnpCheck = !inputs.hasProvincialNomination; // "Check province streams" when not already nominated
  const francophoneBonus = strongFrench(inputs.firstLanguageName === 'french' ? inputs.firstLanguage : inputs.secondLanguage);
  const pnpNomination600 = inputs.hasProvincialNomination;

  // ---- Edge cases ----
  const age47Plus = inputs.age >= 47;
  const marriedVsSingle = withSpouse;
  const jobOfferLmia = inputs.hasValidJobOffer;

  const flags: ExpressEntryFlags = {
    eligible,
    summary,
    fswAssessment,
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
