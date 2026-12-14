import { expect, it, vi } from 'vitest';
import config from '../../next.config';

it.each(['preview', 'production', undefined])('protects previews and shared links in %s', async env => {
  vi.stubEnv('VERCEL_ENV', env);
  try {
    const [rule] = await config.headers!();
    expect(rule.source).toBe('/:path*');
    const headers = Object.fromEntries(rule.headers.map(h => [h.key, h.value]));
    expect(headers['X-Robots-Tag']).toBe(env === 'preview' ? 'noindex' : undefined);
    expect(headers['Referrer-Policy']).toBe('no-referrer');
  } finally {
    vi.unstubAllEnvs();
  }
});
