import { expect, it } from 'vitest';
import { computeCrs } from './crs-engine';
import { pgwpGraduate } from './pgwp-graduate';
import type { WageBand } from './types';

// Isolate the labour component by subtracting unchanged age, education and language.
for (const maritalStatus of ['single', 'spouse-common-law'] as const) {
  const single = maritalStatus === 'single';
  const profile = { ...pgwpGraduate, maritalStatus, canadianWorkExperienceYears: 0 };
  const base = computeCrs(profile).breakdown.coreHumanCapital;
  function points(canadianWorkExperienceYears: number, experienceBand?: WageBand,
    offerBand?: WageBand, hasValidJobOffer = Boolean(offerBand)) {
    const years = { ...profile, canadianWorkExperienceYears };
    const result = computeCrs({ ...years, experienceBand, offerBand, hasValidJobOffer }).breakdown;
    expect(result.skillTransferability).toBe(computeCrs(years).breakdown.skillTransferability);
    return result.coreHumanCapital - base;
  }

  it(title('duration'), () => {
    expect([0, 0.99, 1, 2, 3, 4, 5, 6].map(y => points(y))).toEqual(single
      ? [0, 0, 40, 53, 64, 72, 80, 80] : [0, 0, 35, 46, 56, 63, 70, 70]);
  });
  it(title('independent bands'), () => {
    expect(points(0.99, '2')).toBe(0);
    expect(points(0, undefined, '2', false)).toBe(0);
    expect(points(0, undefined, undefined, true)).toBe(0);
    expect(points(0, 'none', 'none', true)).toBe(0);
    expect([points(0, 'none', '1.3'), points(0, 'none', '1.5'), points(0, 'none', '2')])
      .toEqual([50, 70, 100]);
    expect([points(1, '1.3'), points(1, '1.5'), points(1, '2')])
      .toEqual(single ? [60, 80, 110] : [55, 75, 105]);
  });
  it(title('one winner and maximum'), () => {
    expect(points(2, '1.5', '2')).toBe(100);
    expect(points(2, '1.5', '1.5')).toBe(single ? 93 : 86);
    expect(points(6, '2', '2')).toBe(single ? 150 : 140);
    if (!single) expect(points(5, 'none', '1.5')).toBe(70);
    expect(points(0, 'none', 'none')).toBe(0);
  });
  function title(test: string) {
    return maritalStatus + ' labour market ' + test;
  }
}
