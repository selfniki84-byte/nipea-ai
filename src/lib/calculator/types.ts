/**
 * @fileoverview Type definitions for the Canada PR / Express Entry CRS calculator.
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

export type NocTeer = '0' | '1' | '2' | '3' | '4' | '5';

export type LanguageTest = 'clb' | 'niveaux';

export type MaritalStatus = 'single' | 'spouse-common-law';

export type CanadianEducation = 'none' | 'secondary' | 'post-secondary';

export type WorkExperienceLocation = 'canada' | 'foreign';

export type CertificateOfQualification = 'none' | 'provincial';

/** Raw inputs collected from the user. All client-side; nothing is stored server-side. */
export interface CrsInputs {
  /** Principal applicant age in years at time of profile submission. */
  age: number;
  /** Highest level of education completed. */
  educationLevel: CanadianEducation;
  /** Number of years of post-secondary education (used for education points). */
  yearsOfEducation: number;
  /** First official language (English/French) CLB or NCLC level per ability. */
  firstLanguage: LanguageAbility;
  /** Second official language CLB or NCLC level per ability. */
  secondLanguage: LanguageAbility;
  /** Years of skilled work experience in Canada (NOC TEER 0, 1, 2, or 3). */
  canadianWorkExperienceYears: number;
  /** Years of skilled work experience outside Canada (NOC TEER 0, 1, 2, or 3). */
  foreignWorkExperienceYears: number;
  /** Whether the applicant has a certificate of qualification in a trade issued by a Canadian province/territory. */
  certificateOfQualification: CertificateOfQualification;
  /** Whether the applicant has a valid job offer supported by a positive/LMIA-based offer. */
  hasValidJobOffer: boolean;
  /** NOC TEER category of the job offer (determines additional points: TEER 0 = 200, else 50). */
  jobOfferNocTeer?: NocTeer;
  /** Whether the applicant has a provincial nomination certificate (adds 600 CRS points). */
  hasProvincialNomination: boolean;
  /** Whether the applicant has a sibling in Canada who is a citizen or PR (15 additional points). */
  hasSiblingInCanada: boolean;
  /** French-language proficiency bonus (strong French = up to 50 additional points). */
  frenchLanguageBonus: boolean;
  maritalStatus: MaritalStatus;
  /** Spouse/common-law partner factors (only used when maritalStatus === 'spouse-common-law'). */
  spouse?: SpouseFactors;
}

/** Per-ability language levels (speaking, listening, reading, writing). */
export interface LanguageAbility {
  speaking: number;   // CLB / NCLC level
  listening: number;  // CLB / NCLC level
  reading: number;    // CLB / NCLC level
  writing: number;    // CLB / NCLC level
}

/** Spouse / common-law partner factors used in the CRS with-spouse grid. */
export interface SpouseFactors {
  educationLevel: CanadianEducation;
  firstLanguage: LanguageAbility;
  canadianWorkExperienceYears: number;
}

/** Breakdown of CRS points by factor block. */
export interface CrsBreakdown {
  coreHumanCapital: number;
  spouseCommonLaw: number;
  skillTransferability: number;
  additionalPoints: number;
  total: number;
}

/** Output of the CRS engine. */
export interface CrsResult {
  breakdown: CrsBreakdown;
  total: number;
  /** Whether the score is estimated to be competitive based on the provided reference cutoff. */
  isCompetitive: boolean;
  /** Reference Express Entry draw cutoff used for the competitive flag (estimate only). */
  referenceCutoff?: number;
  /** Human-readable assumptions & verification notes. */
  assumptions: string[];
}

/** Configurable constants so the engine can be re-pointed at updated IRCC grids. */
export interface CrsEngineConfig {
  /** Reference Express Entry draw cutoff (estimate; verify latest draw on Canada.ca). */
  referenceCutoff: number;
  /** Last reviewed date for the rule set encoded in this engine. */
  lastReviewed: string;
}

/** Additional-points block (max applicable points summarized here). */
export interface AdditionalPoints {
  provincialNomination: number;    // 600 if nominated
  jobOffer: number;                // 200 (TEER 0) or 50 (other eligible TEER)
  frenchLanguage: number;          // up to 50
  siblingInCanada: number;         // 15
}
