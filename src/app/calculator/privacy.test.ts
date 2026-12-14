import { expect, it } from 'vitest';
import config from '../../../next.config';
import { metadata } from './page';

it('protects the initial document even when the calculator opens via client navigation', async () => {
  const rules = await config.headers!();
  const policies = rules.flatMap(rule => rule.headers
    .filter(header => header.key.toLowerCase() === 'referrer-policy')
    .map(header => [rule.source, header.value]));
  expect(policies).toEqual([['/:path*', 'no-referrer']]);
});

it('publishes only the bare calculator address in canonical and social metadata', () => {
  for (const address of [metadata.alternates?.canonical, metadata.openGraph?.url]) {
    const url = new URL(String(address));
    expect(url.href).toBe(url.origin + '/calculator');
  }
});
