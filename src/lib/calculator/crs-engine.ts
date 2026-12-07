// Source: IRCC CRS criteria and Express Entry Ministerial Instructions, ss. 8–32.
import type { CanadianEducation, CrsEngineConfig, CrsInputs, CrsResult, LanguageAbility, WageBand } from './types';

export const DEFAULT_CONFIG: CrsEngineConfig = { referenceCutoff: 500, lastReviewed: '2026-12-07' };
export const DEFAULT_ASSUMPTIONS = [
  'Verify your occupation tier, qualifying experience, job offer and credentials against the current IRCC criteria.',
  'The comparison cutoff is illustrative. Invitation rounds and eligibility requirements vary.',
];

// Order: applicant without accompanying spouse, applicant with spouse, accompanying spouse.
const educationGrid: Record<CanadianEducation, readonly [number, number, number]> = {
  none: [0, 0, 0], secondary: [30, 28, 2], 'one-year': [90, 84, 6],
  'two-year': [98, 91, 7], bachelors: [120, 112, 8], multiple: [128, 119, 9],
  masters: [135, 126, 10], doctorate: [150, 140, 10],
  'post-secondary': [0, 0, 0], // Legacy links lack a scorable credential category.
};

const ageSingle = [99,105,110,110,110,110,110,110,110,110,110,110,105,99,94,88,83,77,72,66,61,55,50,39,28,17,6];
const ageAccompanied = [90,95,100,100,100,100,100,100,100,100,100,100,95,90,85,80,75,70,65,60,55,50,45,35,25,15,5];
const firstSingle = [0,0,0,0,6,6,9,17,23,31,34];
const firstAccompanied = [0,0,0,0,6,6,8,16,22,29,32];
const secondGrid = [0,0,0,0,0,1,1,3,3,6];
const spouseLanguageGrid = [0,0,0,0,0,1,1,3,3,5];
const workSingle = [0,40,53,64,72,80];
const workAccompanied = [0,35,46,56,63,70];
const spouseWork = [0,5,7,8,9,10];
const experiencePoints: Record<WageBand, number> = { none: 0, '1.3': 20, '1.5': 40, '2': 70 };
const offerPoints: Record<WageBand, number> = { none: 0, '1.3': 50, '1.5': 70, '2': 100 };

function lookup(grid: readonly number[], value: number) {
  return grid[Math.min(Math.floor(value), grid.length - 1)] ?? 0;
}
function languagePoints(language: LanguageAbility, grid: readonly number[]) {
  return Object.values(language).reduce((sum, level) => sum + lookup(grid, level), 0);
}
function transferability(inputs: CrsInputs) {
  const minimum = Math.min(...Object.values(inputs.firstLanguage));
  const language = minimum >= 9 ? 2 : minimum >= 7 ? 1 : 0;
  const work = Math.min(2, Math.floor(inputs.canadianWorkExperienceYears));
  const pair = [[0,0,0], [0,13,25], [0,25,50]];
  const edu = inputs.educationLevel;
  const educationTier = ['multiple','masters','doctorate'].includes(edu) ? 2 :
    ['one-year','two-year','bachelors'].includes(edu) ? 1 : 0;
  const foreignTier = inputs.foreignWorkExperienceYears >= 3 ? 2 : inputs.foreignWorkExperienceYears >= 1 ? 1 : 0;
  const combined = (tier: number) => Math.min(50, pair[tier][language] + (pair[tier][work] ?? 0));
  const trade = inputs.certificateOfQualification === 'provincial' && minimum >= 5 ? (minimum >= 7 ? 50 : 25) : 0;
  return Math.min(100, combined(educationTier) + combined(foreignTier) + trade);
}

export function computeCrs(inputs: CrsInputs, config: CrsEngineConfig = DEFAULT_CONFIG): CrsResult {
  const accompanied = inputs.maritalStatus === 'spouse-common-law';
  const partner = accompanied ? inputs.spouse : undefined;
  const age = (accompanied ? ageAccompanied : ageSingle)[Math.floor(inputs.age) - 18] ?? 0;
  const workYears = inputs.canadianWorkExperienceYears;
  const work = lookup(accompanied ? workAccompanied : workSingle, workYears)
    + (workYears >= 1 ? experiencePoints[inputs.experienceBand ?? 'none'] : 0);
  const offer = inputs.hasValidJobOffer ? offerPoints[inputs.offerBand ?? 'none'] : 0;
  const coreHumanCapital = age + educationGrid[inputs.educationLevel][accompanied ? 1 : 0]
    + languagePoints(inputs.firstLanguage, accompanied ? firstAccompanied : firstSingle)
    + Math.min(accompanied ? 22 : 24, languagePoints(inputs.secondLanguage, secondGrid))
    + Math.max(work, offer);
  const spouseCommonLaw = partner ? educationGrid[partner.educationLevel][2]
    + languagePoints(partner.firstLanguage, spouseLanguageGrid)
    + lookup(spouseWork, partner.canadianWorkExperienceYears) : 0;
  const frenchFirst = inputs.firstLanguageName === 'french';
  const french = frenchFirst ? inputs.firstLanguage : inputs.secondLanguage;
  const english = frenchFirst ? inputs.secondLanguage : inputs.firstLanguage;
  const frenchBonus = Math.min(...Object.values(french)) >= 7 ? (Math.min(...Object.values(english)) >= 5 ? 50 : 25) : 0;
  const study = inputs.canadianStudy === 'long' ? 30 : inputs.canadianStudy === 'short' ? 15 : 0;
  const additionalPoints = inputs.hasProvincialNomination ? 600 : frenchBonus + study + (inputs.hasSiblingInCanada ? 15 : 0);
  const skillTransferability = transferability(inputs);
  const total = coreHumanCapital + spouseCommonLaw + skillTransferability + additionalPoints;
  const assumptions = [...DEFAULT_ASSUMPTIONS];
  if (inputs.educationLevel === 'post-secondary' || partner?.educationLevel === 'post-secondary') {
    assumptions.push('Incomplete estimate: select a specific education credential. An unspecified credential earns no education points in this estimate.');
  }
  if (inputs.hasValidJobOffer && !inputs.offerBand) assumptions.push('Select the IRCC occupation tier for your offer. No offer points are included yet.');
  return { total, breakdown: { coreHumanCapital, spouseCommonLaw, skillTransferability, additionalPoints, total },
    isCompetitive: total >= config.referenceCutoff, referenceCutoff: config.referenceCutoff, assumptions };
}
