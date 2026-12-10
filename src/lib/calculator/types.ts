export type NocTeer = '0' | '1' | '2' | '3' | '4' | '5';

export type LanguageTest = 'clb' | 'niveaux';

export type MaritalStatus = 'single' | 'spouse-common-law';

export const educationLabels = {
  none: 'No completed credential',
  secondary: 'Secondary school',
  'post-secondary': 'Older profile — select a specific credential',
  'one-year': 'One-year post-secondary credential',
  'two-year': 'Two-year post-secondary credential',
  bachelors: 'Bachelor’s degree or a program of three years or longer',
  multiple: 'Two or more credentials, including a program of three years or longer',
  masters: 'Master’s or qualifying entry-to-practice professional degree',
  doctorate: 'Doctorate',
} as const;
export type CanadianEducation = keyof typeof educationLabels;
export const wageBands = ['none', '1.3', '1.5', '2'] as const;
export type WageBand = typeof wageBands[number];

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
  /** Abilities displaying a fallback value instead of a reported benchmark. */
  defaultFirstLanguageAbilities?: readonly (keyof LanguageAbility)[];
  /** Second official language CLB or NCLC level per ability. */
  secondLanguage: LanguageAbility;
  /** Years of skilled work experience in Canada (NOC TEER 0, 1, 2, or 3). */
  canadianWorkExperienceYears: number;
  /** Years of skilled work experience outside Canada (NOC TEER 0, 1, 2, or 3). */
  foreignWorkExperienceYears: number;
  /** Whether the applicant has a certificate of qualification in a trade issued by a Canadian province/territory. */
  certificateOfQualification: CertificateOfQualification;
  /** Whether the applicant has a qualifying job offer for CRS labour market integration. */
  hasValidJobOffer: boolean;
  /** Explicit confirmation that the applicant meets FSW arranged-employment requirements. Defaults to false. */
  hasFswArrangedEmployment?: boolean;
  /** Legacy shared-link field. TEER alone does not determine points. */
  jobOfferNocTeer?: NocTeer;
  offerBand?: WageBand;
  experienceBand?: WageBand;
  firstLanguageName?: 'english' | 'french';
  canadianStudy?: 'none' | 'short' | 'long';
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
  canadianStudy: number;
  frenchLanguage: number;          // up to 50
  siblingInCanada: number;         // 15
}
