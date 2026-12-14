import { expect, it, vi } from 'vitest';
import { createConsentBoundary, type Consent } from './consent';

const both = { state: 'accepted', analytics: true, advertising: true } as const;

function fixture() {
  const stopAnalytics = vi.fn();
  const stopAds = vi.fn();
  const analytics = vi.fn(() => stopAnalytics);
  const advertising = vi.fn(() => stopAds);
  const config = {
    analytics: { enabled: true, start: analytics },
    advertising: { enabled: true, start: advertising },
  };
  return { sync: createConsentBoundary(config), analytics, advertising, stopAnalytics, stopAds };
}

it.each([
  [undefined, 0, 0],
  [{ state: 'unknown' }, 0, 0],
  [{ state: 'rejected' }, 0, 0],
  [{ ...both, advertising: false }, 1, 0],
  [{ ...both, analytics: false }, 0, 1],
  [both, 1, 1],
  [{ ...both, analytics: 'true' } as unknown as Consent, 0, 0],
] as const)('gates each category for %j', (consent, analytics, ads) => {
  const f = fixture();
  f.sync('/guides', consent);
  f.sync('/guides', consent);
  expect(f.analytics).toHaveBeenCalledTimes(analytics);
  expect(f.advertising).toHaveBeenCalledTimes(ads);
});

it.each([both, { state: 'rejected' }] as const)('requires a new decision after refresh from %j', previous => {
  fixture().sync('/', previous);
  const refreshed = fixture();
  refreshed.sync('/');
  expect(refreshed.analytics).not.toHaveBeenCalled();
  expect(refreshed.advertising).not.toHaveBeenCalled();
});

it('stops withdrawn categories and revokes remaining permission', () => {
  const f = fixture();
  f.sync('/', both);
  f.sync('/', { ...both, state: 'updated', advertising: false });
  expect(f.stopAds).toHaveBeenCalledOnce();
  expect(f.stopAnalytics).not.toHaveBeenCalled();
  f.sync('/', { state: 'revoked' });
  expect(f.stopAnalytics).toHaveBeenCalledOnce();
  expect(f.stopAds).toHaveBeenCalledOnce();
});

it('refuses missing or invalid configuration', () => {
  const start = vi.fn();
  createConsentBoundary()('/', both);
  for (const enabled of [false, undefined, 'true', 1]) {
    createConsentBoundary({ analytics: { enabled: enabled as boolean, start } })('/', both);
  }
  expect(start).not.toHaveBeenCalled();
});

it('disposes both adapters across sensitive history entries and passes only fixed IDs', () => {
  const f = fixture();
  const profile = { ...both, referrer: '/calculator?age=39&probe=MapleB3x791', score: 457 };
  for (const path of ['/calculator', '/guides', profile.referrer, '/guides', '/calculator',
    '/privacy', '/print', '/guides?probe=MapleB3x791', '/unknown', '/']) {
    f.sync(path, profile);
  }
  for (const start of [f.analytics, f.advertising]) {
    expect(start.mock.calls).toEqual([['guides'], ['guides'], ['home']]);
  }
  expect(f.stopAnalytics).toHaveBeenCalledTimes(2);
  expect(f.stopAds).toHaveBeenCalledTimes(2);
});
