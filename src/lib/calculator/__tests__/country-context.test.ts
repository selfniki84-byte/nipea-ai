/**
 * @fileoverview Unit tests for country-context guardrails and lookups.
 *
 * Verifies getCountryContext / getOriginContext / getResidenceContext shapes,
 * OTHER fallback behavior, and that country context never awards CRS points
 * (countryContextCrsPoints throws).
 *
 * Does NOT touch crs-engine.ts, eligibility.ts, next-steps.ts, types.ts, or
 * existing test files.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

import { describe, it, expect } from 'vitest';
import {
  TOP_COUNTRIES,
  getCountryContext,
  getOriginContext,
  getResidenceContext,
  countryContextCrsPoints,
} from '@/data/country-context';

// ---------------------------------------------------------------------------
// getCountryContext
// ---------------------------------------------------------------------------

describe('getCountryContext', () => {
  it('returns the India block for code IN', () => {
    const ctx = getCountryContext('IN');
    expect(ctx.code).toBe('IN');
    expect(ctx.label).toBe('India');
    expect(ctx.origin.label).toBe('India');
    expect(ctx.residence.label).toBe('India');
  });

  it('falls back to OTHER for an unknown code', () => {
    const ctx = getCountryContext('XX');
    expect(ctx.code).toBe('OTHER');
    expect(ctx.label).toBe('Other Country');
  });

  it('falls back to OTHER for an undefined code', () => {
    const ctx = getCountryContext(undefined as unknown as string);
    expect(ctx.code).toBe('OTHER');
  });

  it('is case-insensitive', () => {
    expect(getCountryContext('in').code).toBe('IN');
    expect(getCountryContext('In').code).toBe('IN');
  });

  it('never returns undefined', () => {
    expect(getCountryContext('ZZ')).toBeDefined();
    expect(getCountryContext('')).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// TOP_COUNTRIES / COUNTRY_CONTEXT shape
// ---------------------------------------------------------------------------

describe('COUNTRY_CONTEXT & TOP_COUNTRIES', () => {
  it('lists 8 top countries plus OTHER fallback (9 total)', () => {
    expect(TOP_COUNTRIES.length).toBe(9);
    expect(TOP_COUNTRIES[TOP_COUNTRIES.length - 1].code).toBe('OTHER');
  });

  it('includes the expected top-8 country codes', () => {
    const codes = TOP_COUNTRIES.map((c) => c.code);
    expect(codes).toContain('IN');
    expect(codes).toContain('PH');
    expect(codes).toContain('NG');
    expect(codes).toContain('GB');
    expect(codes).toContain('AE');
    expect(codes).toContain('US');
    expect(codes).toContain('CN');
    expect(codes).toContain('BR');
  });

  it('every block has origin and residence contexts with non-empty labels', () => {
    for (const block of TOP_COUNTRIES) {
      expect(block.origin.label).toBeTruthy();
      expect(block.residence.label).toBeTruthy();
      expect(block.origin.code).toBe(block.code);
      expect(block.residence.code).toBe(block.code);
    }
  });
});

// ---------------------------------------------------------------------------
// getOriginContext / getResidenceContext
// ---------------------------------------------------------------------------

describe('getOriginContext', () => {
  it('returns India origin context with credential context and pitfalls', () => {
    const origin = getOriginContext('IN');
    expect(origin.label).toBe('India');
    expect(origin.credentialContext).toContain('CGPA');
    expect(Array.isArray(origin.pitfalls)).toBe(true);
    expect(origin.pitfalls.length).toBeGreaterThan(0);
    expect(origin.usesCgpaOrPercentage).toBe(true);
  });

  it('returns OTHER origin fallback for unknown code', () => {
    const origin = getOriginContext('ZZ');
    expect(origin.code).toBe('OTHER');
    expect(origin.label).toBe('Other Country');
  });

  it('origin context never contains CRS point values attributed to the country', () => {
    for (const block of TOP_COUNTRIES) {
      const origin = getOriginContext(block.code);
      const combined = [
        origin.credentialContext,
        ...origin.pitfalls,
        origin.ecaHint,
      ].join(' ');
      // Should not contain explicit CRS point awards like "+N CRS points" from country.
      expect(combined).not.toMatch(/\+\d+\s*(CRS\s*)?points/i);
    }
  });
});

describe('getResidenceContext', () => {
  it('returns India residence context with language tests, police, inland/outland', () => {
    const residence = getResidenceContext('IN');
    expect(residence.label).toBe('India');
    expect(Array.isArray(residence.languageTests)).toBe(true);
    expect(residence.languageTests.length).toBeGreaterThan(0);
    expect(residence.policeCertificate).toBeTruthy();
    expect(residence.inlandOutland).toBeTruthy();
  });

  it('returns OTHER residence fallback for unknown code', () => {
    const residence = getResidenceContext('ZZ');
    expect(residence.code).toBe('OTHER');
    expect(residence.label).toBe('Other Country');
  });
});

// ---------------------------------------------------------------------------
// Guardrail: countryContextCrsPoints throws
// ---------------------------------------------------------------------------

describe('countryContextCrsPoints guardrail', () => {
  it('throws if invoked (country context never awards CRS points)', () => {
    expect(() => countryContextCrsPoints()).toThrow(
      /Country of origin\/residence must never award CRS points/,
    );
  });

  it('throws regardless of arguments', () => {
    // @ts-expect-error - function accepts no args; verifying it throws anyway.
    expect(() => countryContextCrsPoints('IN')).toThrow();
  });
});
