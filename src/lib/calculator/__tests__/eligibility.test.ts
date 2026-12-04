/**
 * @fileoverview Deterministic unit tests for `evaluateExpressEntryEligibility`
 * and `generateNextSteps`.
 *
 * These tests lock in baseline Express Entry eligibility flag behaviour (rule set
 * reviewed 2026-12-03) and guarantee `generateNextSteps` always returns a
 * non-empty, prioritized list plus metadata. All expectations are deterministic.
 */

import { describe, it, expect } from 'vitest';
import { evaluateExpressEntryEligibility } from '../eligibility';
import { generateNextSteps } from '../next-steps';
import { computeCrs } from '../crs-engine';
import type { CrsInputs } from '../types';
import type { ExpressEntryFlags } from '../eligibility';

/** Baseline eligible-ish single applicant. FSW grid = 69, CEC true, FST false. */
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
  hasProvincialNomination: false,
  hasSiblingInCanada: false,
  frenchLanguageBonus: false,
  maritalStatus: 'single',
};

function eligibility(input: Partial<CrsInputs>) {
  return evaluateExpressEntryEligibility({ ...baseInput, ...input });
}

function flagsFor(input: Partial<CrsInputs>): ExpressEntryFlags {
  return eligibility(input).flags;
}

describe('evaluateExpressEntryEligibility — FSW / CEC / FST programs', () => {
  it('FSW: 67-point grid estimate >= 67 with acceptable language => eligible', () => {
    const flags = flagsFor({});
    // By hand: age 30 (12) + post-sec 2yr (25) + CLB 9 first (22) + CLB 6 second (2)
    //           + 3 yrs exp (10) = 71 points; first language CLB 9 >= 4.
    expect(flags.programs.fsw).toBe(true);
    expect(flags.programs.fswPoints).toBe(71);
  });

  it('FSW: below 67 points or CLB < 4 first language => not FSW eligible', () => {
    const lowScore = flagsFor({ age: 50, canadianWorkExperienceYears: 0 });
    expect(lowScore.programs.fswPoints).toBeLessThan(67);
    expect(lowScore.programs.fsw).toBe(false);

    const lowLang = flagsFor({
      firstLanguage: { speaking: 3, listening: 3, reading: 3, writing: 3 },
    });
    expect(lowLang.programs.fsw).toBe(false);
  });

  it('CEC: >= 1 year skilled Canadian work in eligible TEER + language OK => eligible', () => {
    expect(flagsFor({}).programs.cec).toBe(true); // 3 yrs can exp, CLB 9

    expect(flagsFor({ canadianWorkExperienceYears: 0 }).programs.cec).toBe(
      false
    );
    expect(
      flagsFor({
        canadianWorkExperienceYears: 1,
        firstLanguage: { speaking: 3, listening: 3, reading: 3, writing: 3 },
      }).programs.cec
    ).toBe(false); // CLB < 4 fails CEC language
  });

  it('FST: provincial certificate of qualification => eligible', () => {
    expect(flagsFor({}).programs.fst).toBe(false);
    expect(
      flagsFor({ certificateOfQualification: 'provincial' }).programs.fst
    ).toBe(true);
  });

  it('overall eligible is true when any of FSW/CEC/FST is eligible', () => {
    expect(flagsFor({}).eligible).toBe(true); // FSW + CEC
    expect(
      flagsFor({
        firstLanguage: { speaking: 3, listening: 3, reading: 3, writing: 3 },
        certificateOfQualification: 'none',
      }).eligible
    ).toBe(false); // no pathway qualifies
  });
});

describe('evaluateExpressEntryEligibility — language edge cases', () => {
  it('CLB < 4 in any first-language ability sets belowMinFirstLanguage', () => {
    expect(flagsFor({}).language.belowMinFirstLanguage).toBe(false); // CLB 9
    expect(
      flagsFor({
        firstLanguage: { speaking: 3, listening: 9, reading: 9, writing: 9 },
      }).language.belowMinFirstLanguage
    ).toBe(true); // speaking CLB 3
  });

  it('meetsMinFirstLanguage requires CLB 7+ across all first-language abilities', () => {
    expect(flagsFor({}).language.meetsMinFirstLanguage).toBe(true); // CLB 9
    expect(
      flagsFor({
        firstLanguage: { speaking: 6, listening: 6, reading: 6, writing: 6 },
      }).language.meetsMinFirstLanguage
    ).toBe(false); // CLB 6 < 7
  });
});

describe('evaluateExpressEntryEligibility — pathway & context flags', () => {
  it('PNP: check province streams when not nominated; 600-pt context when nominated', () => {
    expect(flagsFor({}).pathways.pnpCheck).toBe(true); // not nominated
    expect(flagsFor({}).pathways.pnpNomination600).toBe(false);

    const nominated = flagsFor({ hasProvincialNomination: true });
    expect(nominated.pathways.pnpCheck).toBe(false);
    expect(nominated.pathways.pnpNomination600).toBe(true);
  });

  it('Francophone: strong French CLB 7+ across second-language abilities sets bonus flag', () => {
    expect(flagsFor({}).pathways.francophoneBonus).toBe(false); // CLB 6 second
    expect(
      flagsFor({
        secondLanguage: { speaking: 7, listening: 7, reading: 7, writing: 7 },
      }).pathways.francophoneBonus
    ).toBe(true);
  });
});

describe('evaluateExpressEntryEligibility — edge cases / warnings', () => {
  it('age 47+ sets the age47Plus warning flag', () => {
    expect(flagsFor({ age: 46 }).edgeCases.age47Plus).toBe(false);
    expect(flagsFor({ age: 47 }).edgeCases.age47Plus).toBe(true);
    expect(flagsFor({ age: 50 }).edgeCases.age47Plus).toBe(true);
  });

  it('married/common-law sets marriedVsSingle flag', () => {
    expect(flagsFor({}).edgeCases.marriedVsSingle).toBe(false); // single
    expect(
      flagsFor({
        maritalStatus: 'spouse-common-law',
        spouse: {
          educationLevel: 'secondary',
          firstLanguage: { speaking: 7, listening: 7, reading: 7, writing: 7 },
          canadianWorkExperienceYears: 0,
        },
      }).edgeCases.marriedVsSingle
    ).toBe(true);
  });

  it('job offer / LMIA flag notes unspecified TEER', () => {
    expect(flagsFor({}).edgeCases.jobOfferLmia).toBe(false); // no offer
    expect(
      flagsFor({ hasValidJobOffer: true, jobOfferNocTeer: '0' }).edgeCases
        .jobOfferLmia
    ).toBe(true); // valid offer is a note-worthy LMIA factor
    expect(
      flagsFor({ hasValidJobOffer: true, jobOfferNocTeer: undefined }).edgeCases
        .jobOfferLmia
    ).toBe(true); // offer claimed but TEER unspecified
  });

  it('returns assumptions, disclaimer, and lastReviewed 2026-12-03', () => {
    const result = eligibility({});
    expect(Array.isArray(result.assumptions)).toBe(true);
    expect(result.assumptions.length).toBeGreaterThan(0);
    expect(result.disclaimer).toContain('Not legal or immigration advice');
    expect(result.lastReviewed).toBe('2026-12-03');
  });
});

describe('generateNextSteps — non-empty prioritized output', () => {
  it('always returns at least one step, sorted by priority, with metadata', () => {
    const crsResult = computeCrs(baseInput);
    const flags = flagsFor({});
    const result = generateNextSteps(crsResult, baseInput, flags);

    expect(Array.isArray(result.steps)).toBe(true);
    expect(result.steps.length).toBeGreaterThan(0);

    // Sorted by priority ascending.
    const priorities = result.steps.map((s) => s.priority);
    expect(priorities).toEqual([...priorities].sort((a, b) => a - b));

    // Every step has required fields.
    for (const step of result.steps) {
      expect(typeof step.title).toBe('string');
      expect(step.title.length).toBeGreaterThan(0);
      expect(typeof step.description).toBe('string');
      expect(typeof step.priority).toBe('number');
      expect(typeof step.category).toBe('string');
    }

    // Metadata present and rule-reviewed.
    expect(result.metadata.disclaimer).toContain('Not legal or immigration advice');
    expect(result.metadata.lastReviewed).toBe('2026-12-03');
    expect(typeof result.metadata.crsScore).toBe('number');
    expect(typeof result.metadata.crsBand).toBe('string');
    expect(typeof result.metadata.eligible).toBe('boolean');
    expect(Array.isArray(result.metadata.assumptions)).toBe(true);
  });

  it('includes an age 47+ edge-case step when applicable', () => {
    const crsResult = computeCrs({ ...baseInput, age: 50 });
    const flags = flagsFor({ age: 50 });
    const result = generateNextSteps(crsResult, { ...baseInput, age: 50 }, flags);

    const hasAgeStep = result.steps.some((s) =>
      s.title.toLowerCase().includes('age 47')
    );
    expect(hasAgeStep).toBe(true);
  });

  it('includes a PNP step when not yet nominated', () => {
    const crsResult = computeCrs(baseInput);
    const flags = flagsFor({});
    const result = generateNextSteps(crsResult, baseInput, flags);

    const hasPnpStep = result.steps.some((s) =>
      s.category === 'pathways' && s.title.toLowerCase().includes('pnp')
    );
    expect(hasPnpStep).toBe(true);
  });
});
