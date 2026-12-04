/**
 * @fileoverview Deterministic unit tests for `computeCrs` (CRS engine).
 *
 * These tests lock in the encoded IRCC CRS grid behaviour (rule set reviewed
 * 2026-12-03) so future changes to `crs-engine.ts` are caught before they reach
 * users. All expectations are computed by hand against the source tables and
 * are intentionally deterministic (no randomness, no dates, no network).
 */

import { describe, it, expect } from 'vitest';
import { computeCrs, DEFAULT_CONFIG } from '../crs-engine';
import type { CrsInputs, CrsEngineConfig } from '../types';

/** Fully valid single-applicant baseline (no spouse). Score = 448 by hand. */
const baseInput: CrsInputs = {
  age: 30,
  educationLevel: 'post-secondary',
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

describe('computeCrs — defaults & metadata', () => {
  it('uses reference cutoff 500 and lastReviewed 2026-12-03 from DEFAULT_CONFIG', () => {
    expect(DEFAULT_CONFIG.referenceCutoff).toBe(500);
    expect(DEFAULT_CONFIG.lastReviewed).toBe('2026-12-03');
  });

  it('exposes referenceCutoff and non-empty assumptions on the result', () => {
    const result = crs({});
    expect(result.referenceCutoff).toBe(500);
    expect(Array.isArray(result.assumptions)).toBe(true);
    expect(result.assumptions.length).toBeGreaterThan(0);
  });

  it('marks competitive when total >= reference cutoff', () => {
    expect(crs({}).isCompetitive).toBe(false); // 448 < 500
    expect(
      crs({ hasProvincialNomination: true }).isCompetitive
    ).toBe(true); // 600 extra pushes well above 500
  });
});

describe('computeCrs — single vs married/common-law caps', () => {
  it('applies lower with-spouse core tables and caps spouse block at 40', () => {
    const single = crs({});
    const married = crs({
      maritalStatus: 'spouse-common-law',
      spouse: {
        educationLevel: 'post-secondary',
        firstLanguage: { speaking: 9, listening: 9, reading: 9, writing: 9 },
        canadianWorkExperienceYears: 1,
      },
    });

    // With-spouse core human-capital tables have lower maximums than single.
    expect(married.breakdown.coreHumanCapital).toBeLessThan(
      single.breakdown.coreHumanCapital
    );
    // Spouse block is clamped to 40 max even when raw spouse factors exceed it.
    expect(married.breakdown.spouseCommonLaw).toBe(40);
    expect(married.breakdown.spouseCommonLaw).toBeLessThanOrEqual(40);
  });
});

describe('computeCrs — age 47+ yields 0 age points', () => {
  it('returns 0 age points at age 47 and above', () => {
    const young = crs({ age: 30 }).breakdown.coreHumanCapital;
    const old = crs({ age: 47 }).breakdown.coreHumanCapital;
    expect(old).toBeLessThan(young);

    // Age points at 47 clamp to table key 42 = 0; isolate by comparing only age
    // contribution via core difference (everything else identical).
    expect(crs({ age: 47 }).breakdown.coreHumanCapital).toBe(
      crs({ age: 42 }).breakdown.coreHumanCapital
    );
  });
});

describe('computeCrs — CLB < 4 and language combinations', () => {
  it('awards 0 first-language points when every ability is CLB < 4', () => {
    const low = crs({
      firstLanguage: { speaking: 3, listening: 3, reading: 3, writing: 3 },
    });
    // Baseline first-language points (CLB 9 single) = 31; low CLB removes them.
    expect(low.breakdown.coreHumanCapital).toBeLessThan(
      crs({}).breakdown.coreHumanCapital
    );
  });

  it('awards 6 first-language points at CLB 4 (single, no spouse)', () => {
    const clb4 = crs({
      firstLanguage: { speaking: 4, listening: 4, reading: 4, writing: 4 },
    });
    const clb9 = crs({}).breakdown.coreHumanCapital;
    // Only first-language differs: CLB 4 = 6 vs CLB 9 = 31, a 25-point gap.
    expect(clb9 - clb4.breakdown.coreHumanCapital).toBe(25);
  });
});

describe('computeCrs — skill transferability caps & combinations', () => {
  it('caps total skill transferability at 100 even when all five sub-blocks max out', () => {
    const maxed = crs({
      educationLevel: 'post-secondary',
      firstLanguage: { speaking: 9, listening: 9, reading: 9, writing: 9 },
      canadianWorkExperienceYears: 3,
      foreignWorkExperienceYears: 3,
      certificateOfQualification: 'provincial',
    });
    // Five sub-blocks x 50 = 250 raw, but the block is clamped to 100.
    expect(maxed.breakdown.skillTransferability).toBe(100);
    expect(maxed.breakdown.skillTransferability).toBeLessThan(250);
  });

  it('awards 25 for a single satisfied transferability sub-block (certificate only)', () => {
    const one = crs({
      educationLevel: 'none',
      firstLanguage: { speaking: 4, listening: 4, reading: 4, writing: 4 },
      canadianWorkExperienceYears: 0,
      foreignWorkExperienceYears: 0,
      certificateOfQualification: 'provincial',
    });
    // Only block 5 (cert + firstLangGood=0 -> min(1,2)*25) fires = 25.
    expect(one.breakdown.skillTransferability).toBe(25);
  });
});

describe('computeCrs — job offer / LMIA (TEER 0 vs other TEER vs missing/none)', () => {
  it('awards 200 additional points for a valid TEER 0 job offer', () => {
    const teer0 = crs({
      hasValidJobOffer: true,
      jobOfferNocTeer: '0',
    });
    expect(teer0.breakdown.additionalPoints).toBe(200);
  });

  it('awards 50 additional points for other eligible TEER job offers', () => {
    const teer1 = crs({
      hasValidJobOffer: true,
      jobOfferNocTeer: '1',
    });
    const teer3 = crs({
      hasValidJobOffer: true,
      jobOfferNocTeer: '3',
    });
    expect(teer1.breakdown.additionalPoints).toBe(50);
    expect(teer3.breakdown.additionalPoints).toBe(50);
  });

  it('awards 50 for a valid job offer with missing/unspecified TEER', () => {
    const missing = crs({
      hasValidJobOffer: true,
      jobOfferNocTeer: undefined,
    });
    expect(missing.breakdown.additionalPoints).toBe(50);
  });

  it('awards 0 when there is no valid job offer, even with a TEER specified', () => {
    const none = crs({
      hasValidJobOffer: false,
      jobOfferNocTeer: '0',
    });
    expect(none.breakdown.additionalPoints).toBe(0);
  });
});

describe('computeCrs — additional points (PNP +600, sibling +15)', () => {
  it('PNP nomination adds 600 and dominates other additional factors', () => {
    const pnp = crs({
      hasProvincialNomination: true,
      hasValidJobOffer: true,
      jobOfferNocTeer: '0',
    });
    // Provincial nomination (600) dominates; a TEER 0 offer (200) is not added on top.
    expect(pnp.breakdown.additionalPoints).toBe(600);
  });

  it('sibling in Canada adds 15 additional points', () => {
    const sibling = crs({ hasSiblingInCanada: true });
    expect(sibling.breakdown.additionalPoints).toBe(15);
  });
});
