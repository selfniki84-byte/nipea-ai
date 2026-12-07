import { describe, it, expect } from 'vitest';
import { computeCrs, DEFAULT_CONFIG } from '../crs-engine';
import type { CrsInputs, CrsEngineConfig } from '../types';

/** Fully valid single-applicant baseline (no spouse). Age 105 + education 98 + languages 128 + experience 64 + transferability 50 = 445. */
const baseInput: CrsInputs = {
  age: 30,
  educationLevel: 'two-year',
  yearsOfEducation: 2,
  firstLanguage: { speaking: 9, listening: 9, reading: 9, writing: 9 },
  secondLanguage: { speaking: 6, listening: 6, reading: 6, writing: 6 },
  canadianWorkExperienceYears: 3,
  foreignWorkExperienceYears: 0,
  certificateOfQualification: 'none',
  hasValidJobOffer: false,
  jobOfferNocTeer: undefined,
  hasProvincialNomination: false,
  hasSiblingInCanada: false,
  frenchLanguageBonus: false,
  maritalStatus: 'single',
};

function crs(input: Partial<CrsInputs>, config?: CrsEngineConfig) {
  return computeCrs({ ...baseInput, ...input }, config ?? DEFAULT_CONFIG);
}

const bands = (speaking: number, listening = speaking, reading = speaking, writing = speaking) =>
  ({ speaking, listening, reading, writing });
const core = (inputs: Partial<CrsInputs>) => crs(inputs).breakdown.coreHumanCapital;
const transfers = (inputs: Partial<CrsInputs>) => crs(inputs).breakdown.skillTransferability;

describe('IRCC CRS grid reviewed 7 December 2026', () => {
  it('matches a worked single applicant and the configured reference comparison', () => {
    expect(crs({}).breakdown).toEqual({ coreHumanCapital: 395, spouseCommonLaw: 0, skillTransferability: 50, additionalPoints: 0, total: 445 });
    expect(crs({}).isCompetitive).toBe(false);
    expect(crs({}, { ...DEFAULT_CONFIG, referenceCutoff: 445 }).isCompetitive).toBe(true);
  });
  it.each([[17,0],[18,99],[20,110],[29,110],[30,105],[32,94],[42,28],[44,6],[45,0],[60,0]])('scores age %i as %i without a spouse', (age, points) => {
    expect(core({age}) - core({age:45})).toBe(points);
  });
  it('sums mixed first-language levels independently', () => {
    expect(core({firstLanguage:bands(7,8,9,10)}) - core({firstLanguage:bands(1)})).toBe(105);
  });
  it('scores partner factors on the partner grid and caps the second language at 22', () => {
    const profile = {maritalStatus:'spouse-common-law' as const, spouse: {educationLevel:'bachelors' as const, firstLanguage:bands(7,8,9,10), canadianWorkExperienceYears:2}};
    expect(crs(profile).breakdown.spouseCommonLaw).toBe(31);
    expect(core({...profile, secondLanguage:bands(12)}) - core({...profile, secondLanguage:bands(4)})).toBe(22);
    expect(core({...profile, firstLanguage:bands(7,8,9,10)}) - core({...profile, firstLanguage:bands(1)})).toBe(99);
  });
  it.each([['none',0,0],['1.3',20,50],['1.5',40,70],['2',70,100]] as const)('uses occupation tier %s', (tier, premium, offer) => {
    const baseline = core({canadianWorkExperienceYears:0});
    expect(core({canadianWorkExperienceYears:1,experienceBand:tier}) - baseline).toBe(40 + premium);
    expect(core({canadianWorkExperienceYears:0,hasValidJobOffer:true,offerBand:tier}) - baseline).toBe(offer);
  });
  it('selects the higher labour market score without stacking and ignores legacy TEER', () => {
    const baseline = core({canadianWorkExperienceYears:0});
    expect(core({canadianWorkExperienceYears:2,experienceBand:'1.5',hasValidJobOffer:true,offerBand:'2'}) - baseline).toBe(100);
    expect(core({experienceBand:'2',hasValidJobOffer:true,offerBand:'2'}) - baseline).toBe(134);
    expect(core({canadianWorkExperienceYears:0,hasValidJobOffer:true,jobOfferNocTeer:'0',experienceBand:'2'})).toBe(baseline);
  });
  it('requires both elements of a combination and applies category caps', () => {
    expect(transfers({educationLevel:'none',canadianWorkExperienceYears:0})).toBe(0);
    expect(transfers({educationLevel:'masters',firstLanguage:bands(9,9,9,8),canadianWorkExperienceYears:0})).toBe(25);
    expect(transfers({educationLevel:'masters'})).toBe(50);
    expect(transfers({educationLevel:'masters',foreignWorkExperienceYears:3,certificateOfQualification:'provincial'})).toBe(100);
  });
  it.each([[4,0],[5,25],[7,50]])('uses the weakest ability for a trade certificate at %i', (level, expected) => {
    expect(transfers({educationLevel:'none',canadianWorkExperienceYears:0,certificateOfQualification:'provincial',firstLanguage:bands(9,9,9,level)})).toBe(expected);
  });
  it('computes the French bonus in either language order and adds qualifying Canadian study', () => {
    expect(crs({firstLanguageName:'french',firstLanguage:bands(7),secondLanguage:bands(5,5,5,4),canadianStudy:'short'}).breakdown.additionalPoints).toBe(40);
    expect(crs({firstLanguage:bands(5),secondLanguage:bands(7),canadianStudy:'long',hasSiblingInCanada:true}).breakdown.additionalPoints).toBe(95);
    expect(crs({firstLanguageName:'french',firstLanguage:bands(7,7,7,6),frenchLanguageBonus:true}).breakdown.additionalPoints).toBe(0);
  });
  it('reaches the 1270 maximum and caps additional points at 600', () => {
    expect(crs({age:25,educationLevel:'doctorate',firstLanguage:bands(10),secondLanguage:bands(10),canadianWorkExperienceYears:5,experienceBand:'2',foreignWorkExperienceYears:3,hasProvincialNomination:true,hasSiblingInCanada:true}).total).toBe(1270);
  });
  it('flags an underspecified legacy education input without inferring a degree', () => {
    expect(crs({educationLevel:'post-secondary'}).assumptions.join(' ')).toContain('Incomplete estimate');
    expect(core({educationLevel:'post-secondary'})).toBe(core({educationLevel:'none'}));
  });
});
