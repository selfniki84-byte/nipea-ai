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

/** Baseline single applicant with an FSW estimate above 67 and a positive CEC estimate. */
const baseInput: CrsInputs = {
  age: 30,
  educationLevel: 'doctorate',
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
    // By hand: age 30 (12) + doctorate (25) + CLB 9 first (24) + CLB 6 second (4)
    //           + 3 yrs exp (11) = 76 points.
    expect(flags.programs.fsw).toBe(true);
    expect(flags.programs.fswPoints).toBe(76);
  });

  it('FSW: below 67 points or CLB < 7 first language => not FSW eligible', () => {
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

  it('blocks a certificate-only FST match with zero reported work', () => {
    const flags = flagsFor({
      canadianWorkExperienceYears: 0,
      firstLanguage: { speaking: 5, listening: 5, reading: 4, writing: 4 },
      certificateOfQualification: 'provincial',
    });
    expect(flags.programs.fst).toBe(false);
    expect(flags.eligible).toBe(false);
    expect(flags.summary).toContain('Work shortfall');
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

describe('Federal Skilled Trades screening', () => {
  const minimum = { speaking: 5, listening: 5, reading: 4, writing: 4 };
  const profile = {
    certificateOfQualification: 'provincial',
    firstLanguage: minimum,
    secondLanguage: { speaking: 1, listening: 1, reading: 1, writing: 1 },
    canadianWorkExperienceYears: 0,
    foreignWorkExperienceYears: 2,
  } satisfies Partial<CrsInputs>;

  it.each([[0, 1.99], [1, 0.99]])('blocks %s Canadian and %s foreign years', (canadianWorkExperienceYears, foreignWorkExperienceYears) => {
    const flags = flagsFor({ ...profile, canadianWorkExperienceYears, foreignWorkExperienceYears });
    expect(flags.programs.fst).toBe(false);
    expect(flags.eligible).toBe(false);
    expect(flags.fstAssessment.message).toContain('Reported work totals 1.99 years');
  });

  it.each([[0, 2], [1, 1]])('conditionally matches %s Canadian and %s foreign years', (canadianWorkExperienceYears, foreignWorkExperienceYears) => {
    const flags = flagsFor({ ...profile, canadianWorkExperienceYears, foreignWorkExperienceYears });
    expect(flags.programs.fst).toBe(true);
    expect(flags.eligible).toBe(true);
    expect(flags.fstAssessment.message).toContain('same eligible trade within the preceding 5 years');
    expect(flags.fstAssessment.message).toContain('Verify that your Canadian certificate of qualification covers the eligible trade');
  });

  it.each(['speaking', 'listening', 'reading', 'writing'] as const)('names a shortfall in %s', (ability) => {
    const firstLanguage = { ...minimum, [ability]: minimum[ability] - 1 };
    const flags = flagsFor({ ...profile, firstLanguage });
    expect(flags.programs.fst).toBe(false);
    expect(flags.fstAssessment.message).toContain(`${ability} (${minimum[ability] - 1} reported, ${minimum[ability]} required)`);
  });

  it('accepts a complete second language without pooling across languages', () => {
    const firstLanguage = { ...minimum, speaking: 4 };
    const candidate = { ...profile, firstLanguage };
    expect(flagsFor({ ...candidate, secondLanguage: minimum }).programs.fst).toBe(true);
    const mixed = flagsFor({ ...candidate, secondLanguage: { ...minimum, writing: 3 } });
    expect(mixed.programs.fst).toBe(false);
    expect(mixed.fstAssessment.message).toContain('writing (3 reported, 4 required)');
  });

  it('retains work and language shortfalls alongside the unassessed offer route', () => {
    const flags = flagsFor({
      ...profile,
      foreignWorkExperienceYears: 1,
      firstLanguage: { ...minimum, speaking: 4 },
      certificateOfQualification: 'none',
      hasValidJobOffer: true,
      hasFswArrangedEmployment: true,
    });
    expect(flags.programs.fst).toBe(false);
    expect(flags.fstAssessment.message).toContain('Work shortfall');
    expect(flags.fstAssessment.message).toContain('Language shortfall');
    expect(flags.fstAssessment.message).toContain('This form has not assessed that route.');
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

  it('returns assumptions, disclaimer, and lastReviewed 2026-12-10', () => {
    const result = eligibility({});
    expect(Array.isArray(result.assumptions)).toBe(true);
    expect(result.assumptions.length).toBeGreaterThan(0);
    expect(result.disclaimer).toContain('Not legal or immigration advice');
    expect(result.lastReviewed).toBe('2026-12-10');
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

const benchmarks = (level: number) => ({
  speaking: level, listening: level, reading: level, writing: level,
});

const foreignWorker: Partial<CrsInputs> = {
  canadianWorkExperienceYears: 0,
  foreignWorkExperienceYears: 6,
  secondLanguage: benchmarks(1),
};

describe('Federal Skilled Worker selection grid and requirements', () => {
  it.each([
    [45, 66, 'Below the 67-point threshold on this partial estimate', false],
    [44, 67, 'The 67-point threshold is reached', true],
  ])('distinguishes the threshold at age %i', (age, points, wording, fsw) => {
    const flags = flagsFor({ ...foreignWorker, age, firstLanguage: benchmarks(10) });
    expect(flags.programs).toMatchObject({ fsw, fswPoints: points });
    expect(flags.fswAssessment.points).toContain(wording);
    expect(flags.fswAssessment.unmetMinimums).toEqual([]);
    expect(flags.fswAssessment.outstandingChecks).toContain('one qualifying continuous year');
  });

  it.each([
    { input: { firstLanguage: benchmarks(6) }, minimum: 'CLB/NCLC 7 or higher' },
    { input: { firstLanguage: { ...benchmarks(10), reading: 6 } }, minimum: 'CLB/NCLC 7 or higher' },
    { input: { foreignWorkExperienceYears: 0 }, minimum: 'No skilled work was reported' },
    { input: { educationLevel: 'none' as const }, minimum: 'No completed credential was reported' },
  ])('blocks a positive FSW recommendation when $minimum', ({ input, minimum }) => {
    const profile = {
      ...baseInput, ...foreignWorker, secondLanguage: benchmarks(5),
      hasFswArrangedEmployment: true, hasSiblingInCanada: true,
      ...input,
    };
    const flags = evaluateExpressEntryEligibility(profile).flags;
    const { steps } = generateNextSteps(computeCrs(profile), profile, flags);
    expect(flags.programs.fswPoints).toBeGreaterThanOrEqual(67);
    expect(flags.programs.fsw).toBe(false);
    expect(flags.summary).not.toContain('The FSW points estimate reaches the threshold');
    expect(flags.fswAssessment.unmetMinimums).toEqual([expect.stringContaining(minimum)]);
    expect(steps.find(({ title }) => title.includes('Federal Skilled Worker'))?.description)
      .toContain(`Unmet minimum — ${flags.fswAssessment.unmetMinimums[0]}`);
  });

  it.each([
    [0, 0, 81, false, 'No skilled work was reported. FSW requires at least one qualifying continuous year.'],
    [0, 0.5, 81, false, 'The reported Canadian and foreign work experience totals less than one year. FSW requires at least one qualifying continuous year.'],
    [0.5, 0.49, 81, false, 'The reported Canadian and foreign work experience totals less than one year. FSW requires at least one qualifying continuous year.'],
    [0.5, 0.5, 90, true, null],
  ])('checks the work minimum for %s Canadian and %s foreign years', (canadianWorkExperienceYears, foreignWorkExperienceYears, fswPoints, fsw, minimum) => {
    const flags = flagsFor({
      ...foreignWorker, age: 30, educationLevel: 'doctorate', firstLanguage: benchmarks(10),
      canadianWorkExperienceYears, foreignWorkExperienceYears,
      hasFswArrangedEmployment: true, hasSiblingInCanada: true,
    });
    expect(flags.programs).toMatchObject({ fsw, fswPoints });
    expect(flags.fswAssessment.unmetMinimums).toEqual(minimum ? [minimum] : []);
    expect(flags.fswAssessment.outstandingChecks).toContain('one qualifying continuous year of paid skilled work');
  });

  it('asks for legacy education clarification even when 67 points are counted', () => {
    const flags = flagsFor({ ...foreignWorker, educationLevel: 'post-secondary',
      secondLanguage: benchmarks(5), hasFswArrangedEmployment: true, hasSiblingInCanada: true });
    expect(flags.programs).toMatchObject({ fsw: false, fswPoints: 75 });
    expect(flags.fswAssessment.unmetMinimums).toEqual([]);
    expect(flags.fswAssessment.outstandingChecks).toContain('Clarify the legacy education entry');
  });

  it('keeps CEC and FST available independently when FSW fails', () => {
    const flags = flagsFor({ educationLevel: 'none', certificateOfQualification: 'provincial' });
    expect(flags.programs).toMatchObject({ fsw: false, cec: true, fst: true });
    expect(flags.summary).toContain('Potentially eligible via CEC');
    expect(flags.summary).toContain('FST estimate — Conditional match');
  });

  it.each([
    [benchmarks(5), 69],
    [{ ...benchmarks(5), writing: 4 }, 65],
  ])('counts first-language abilities separately and applies the second-language cutoff', (secondLanguage, expected) => {
    const flags = flagsFor({
      ...foreignWorker, age: 30, educationLevel: 'bachelors', foreignWorkExperienceYears: 3,
      firstLanguage: { speaking: 7, listening: 8, reading: 9, writing: 10 }, secondLanguage,
    });
    expect(flags.programs.fswPoints).toBe(expected);
  });

  it.each([[0, 0], [1, 9], [2, 11], [3, 11], [4, 13], [5, 13], [6, 15], [7, 15]])(
    'awards the correct work points for %i years', (foreignWorkExperienceYears, workPoints) => {
      const flags = flagsFor({ ...foreignWorker, age: 38, firstLanguage: benchmarks(10), foreignWorkExperienceYears });
      expect(flags.programs.fswPoints).toBe(58 + workPoints);
    },
  );

  it('awards 67 points at age 44 with CLB 9 and six years of work', () => {
    expect(flagsFor({ ...foreignWorker, age: 44 }).programs.fswPoints).toBe(67);
  });

  it('counts 10 direct points for a confirmed offer and caps combined adaptability at 10', () => {
    const profile: Partial<CrsInputs> = { ...foreignWorker, age: 38, foreignWorkExperienceYears: 1 };
    expect(flagsFor({ ...profile, hasFswArrangedEmployment: true }).programs.fswPoints).toBe(82);
    expect(flagsFor({ ...profile, hasSiblingInCanada: true }).programs.fswPoints).toBe(72);
    expect(flagsFor({
      ...profile, hasFswArrangedEmployment: true, hasSiblingInCanada: true,
      canadianStudy: 'long', maritalStatus: 'spouse-common-law',
      spouse: { educationLevel: 'doctorate', firstLanguage: benchmarks(10), canadianWorkExperienceYears: 3 },
    }).programs.fswPoints).toBe(87);
  });
});
