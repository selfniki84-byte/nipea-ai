import { afterEach, describe, expect, it, vi } from 'vitest';

import { getSiteUrl } from '@/lib/site-url';

afterEach(() => vi.unstubAllEnvs());

describe('canonical origin', () => {
  it('normalizes hostname, default port and all trailing slashes', () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://SEO-fixture.ca:443///');
    expect(getSiteUrl()).toBe('https://seo-fixture.ca');
  });

  it.each([undefined, 'development', 'preview'])('allows a build without a domain (%s)', (env) => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL_ENV', env);
    vi.stubEnv('VERCEL_URL', 'some-preview.vercel.app');
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', undefined);
    expect(getSiteUrl()).toBe('http://localhost:3000');
  });

  it('allows a confirmed Vercel production alias only when configured', () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'stable.vercel.app');
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://stable.vercel.app');
    expect(getSiteUrl()).toBe('https://stable.vercel.app');
  });

  it('allows an explicit local origin outside production', () => {
    vi.stubEnv('VERCEL_ENV', undefined);
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'http://localhost:4000//');
    expect(getSiteUrl()).toBe('http://localhost:4000');
  });

  it.each([
    'not a URL', 'https:seo-fixture.ca', 'https:///seo-fixture.ca', 'ftp://seo-fixture.ca',
    'https://user:pass@seo-fixture.ca', 'https://@seo-fixture.ca', 'https://seo-fixture.ca/path',
    'https://seo-fixture.ca/path/..', 'https://seo-fixture.ca/?a=1', 'https://seo-fixture.ca?',
    'https://seo-fixture.ca/#fragment', 'https://seo-fixture.ca#', 'https://bad..ca',
  ])('rejects invalid origins even in a preview (%s)', (value) => {
    vi.stubEnv('VERCEL_ENV', 'preview');
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', value);
    expect(getSiteUrl).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });

  it.each([
    undefined, '', 'http://seo-fixture.ca', 'https://localhost:3000', 'https://sub.localhost.',
    'https://127.0.1.2', 'https://127.1', 'https://[::1]', 'https://[::ffff:127.0.0.1]',
    'https://0.0.0.0', 'https://canadapr-calculator.example.com', 'https://EXAMPLE.org.',
    'https://sub.example.net', 'https://site.example', 'https://site.invalid', 'https://site.test',
    'https://some-preview.vercel.app',
  ])('fails closed in production (%s)', (value) => {
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('VERCEL_URL', 'some-preview.vercel.app');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'stable.vercel.app');
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', value);
    expect(getSiteUrl).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });
});
