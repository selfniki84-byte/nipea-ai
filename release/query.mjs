import { checkPage } from './check.mjs';

const origin = 'https://mapleentry.com';
const clean = origin + '/calculator';
const sample = '?age=25';
const marker = 'x-mapleentry-query';

export function secure(headers) {
  return headers.get('referrer-policy') === 'no-referrer' &&
    headers.get('x-frame-options')?.toLowerCase() === 'deny' &&
    headers.get('x-content-type-options') === 'nosniff';
}

// Repeat the identical resources across transitions. Never follow a remote Location.
export async function queryProbe(request, mode) {
  if (!['hold', 'protected-hold', 'production'].includes(mode)) throw new Error('Unknown mode');
  const issues = [];
  const cases = [
    clean, clean + sample, clean, clean + '?unknown', clean + '?%61ge=25&Age=%ZZ&age=26',
    clean + '/' + sample, clean + '.html' + sample,
    'https://www.mapleentry.com/calculator' + sample, clean + sample, clean,
  ];
  for (const method of ['GET', 'HEAD']) {
    for (const [index, url] of cases.entries()) {
      let stage = 'transport';
      try {
        const options = { method, credentials: 'omit', redirect: 'manual', referrerPolicy: 'no-referrer',
          signal: AbortSignal.timeout(10000) };
        let response = await request(url, options);
        if (!url.startsWith(clean + '?') && url !== clean) {
          stage = 'redirect';
          await response.body?.cancel();
          const location = response.headers.get('location');
          if (![301, 308].includes(response.status) || !location ||
              new URL(location, url).href !== clean + sample) throw new Error();
          stage = 'transport';
          response = await request(clean + sample, options);
        }
        const { headers, status } = response;
        stage = 'HTTP ' + status;
        if (status !== 200) throw new Error();
        stage = 'security or type';
        if (!secure(headers) || !/^text\/html(?:;|$)/i.test(headers.get('content-type'))) throw new Error();
        const queried = url !== clean;
        stage = 'robots';
        const expected = queried || mode !== 'production' ? 'noindex' : null;
        if (headers.get('x-robots-tag') !== expected) throw new Error();
        stage = 'transform evidence';
        const tag = headers.get(marker);
        if (queried ? (mode !== 'hold' && tag !== 'v1') : tag !== null) throw new Error();
        if (method === 'GET') {
          stage = 'transport';
          const body = await response.text();
          stage = 'metadata or links';
          checkPage(body, origin, '/calculator');
        }
      } catch {
        issues.push(method + ' calculator case ' + index + ': ' + stage);
      }
    }
  }
  return issues;
}
