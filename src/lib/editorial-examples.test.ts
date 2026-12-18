import { it, expect } from 'vitest';
import { computeCrs } from './calculator/crs-engine';
import type { CrsInputs } from './calculator/types';

const all = (level: number) => ({ speaking: level, reading: level, listening: level, writing: level });
const single: CrsInputs = {
  age: 27, maritalStatus: 'single', educationLevel: 'masters', yearsOfEducation: 6,
  firstLanguage: all(8), secondLanguage: all(1), foreignWorkExperienceYears: 3,
  canadianWorkExperienceYears: 0, canadianStudy: 'none', certificateOfQualification: 'none',
  hasValidJobOffer: false, hasProvincialNomination: false, hasSiblingInCanada: false,
  frenchLanguageBonus: false,
};
const accompanied: CrsInputs = {
  ...single, maritalStatus: 'spouse-common-law', educationLevel: 'bachelors',
  yearsOfEducation: 4, foreignWorkExperienceYears: 1, firstLanguage: { ...all(9), writing: 8 },
  spouse: { educationLevel: 'bachelors', firstLanguage: all(7), canadianWorkExperienceYears: 0 },
};

// Hand sums in docs/M06.1-CLB-DRAFT.md. Regression evidence, not official verification.
it.each([
  [single, 110 + 135 + 92, 0, 25 + 25, 387],
  [{ ...single, firstLanguage: all(9) }, 110 + 135 + 124, 0, 50 + 50, 469],
  [accompanied, 100 + 112 + 109, 20, 13 + 13, 367],
  [{ ...accompanied, firstLanguage: all(9) }, 100 + 112 + 116, 20, 25 + 25, 398],
  [{ ...accompanied, firstLanguage: { ...accompanied.firstLanguage, speaking: 10 } }, 324, 20, 26, 370],
] as const)('reconciles draft case %#', (profile, coreHumanCapital, spouseCommonLaw, skillTransferability, total) => {
  expect(computeCrs(profile).breakdown).toEqual({
    coreHumanCapital, spouseCommonLaw, skillTransferability, additionalPoints: 0, total,
  });
});

it.each([[8, 109, 13], [9, 116, 25]])('isolates each contribution at writing CLB %i', (writing, language, pair) => {
  const profile = { ...accompanied, firstLanguage: { ...all(9), writing } };
  const score = (changes: Partial<CrsInputs>) => computeCrs({ ...profile, ...changes }).breakdown;
  expect(score({ educationLevel: 'none', firstLanguage: all(1) }).coreHumanCapital).toBe(100);
  expect(score({ firstLanguage: all(1) }).coreHumanCapital - 100).toBe(112);
  expect(score({}).coreHumanCapital - 212).toBe(language);
  expect(score({ spouse: { ...profile.spouse!, firstLanguage: all(1) } }).spouseCommonLaw).toBe(8);
  expect(score({ spouse: { ...profile.spouse!, educationLevel: 'none' } }).spouseCommonLaw).toBe(12);
  expect(score({ foreignWorkExperienceYears: 0 }).skillTransferability).toBe(pair);
  expect(score({ educationLevel: 'none' }).skillTransferability).toBe(pair);
});
