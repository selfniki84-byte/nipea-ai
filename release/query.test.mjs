import test from 'node:test';
import assert from 'node:assert/strict';
import { queryProbe } from './query.mjs';

const clean = 'https://mapleentry.com/calculator';

// Model a shared cached object, then set response headers per request.
function edge(hold, transform, mutate = () => {}) {
  const cached = new Headers({
    'content-type': 'text/html', 'referrer-policy': 'no-referrer',
    'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY',
  });
  if (hold) cached.set('x-robots-tag', 'noindex');
  return async (url, options) => {
    assert.equal(options.redirect, 'manual');
    const { origin, pathname, search } = new URL(url);
    if (origin + pathname !== clean) {
      return new Response(null, { status: 308, headers: { location: clean + search } });
    }
    const headers = new Headers(cached);
    if (transform && search) {
      headers.set('x-robots-tag', 'noindex');
      headers.set('x-mapleentry-query', 'v1');
    }
    mutate(headers, search, options.method);
    return new Response(options.method === 'HEAD' ? null :
      `<link rel="canonical" href="${clean}"><meta property="og:url" content="${clean}">`, { headers });
  };
}

test('hold alone cannot prove transform or release', async () => {
  const held = edge(true, false);
  assert.deepEqual(await queryProbe(held, 'hold'), []);
  assert.ok((await queryProbe(held, 'protected-hold')).length);
  assert.ok((await queryProbe(held, 'production')).length);
  assert.ok((await queryProbe(edge(false, false), 'production')).length);
});

test('query policy survives alternating requests against one shared object', async () => {
  assert.deepEqual(await queryProbe(edge(true, true), 'protected-hold'), []);
  assert.deepEqual(await queryProbe(edge(false, true), 'production'), []);
});

test('detect polluted clean responses, HEAD gaps, duplicates and missing security', async () => {
  for (const change of [
    (h, q) => { if (!q) h.set('x-robots-tag', 'noindex'); },
    (h, q, method) => { if (q && method === 'HEAD') h.delete('x-robots-tag'); },
    h => h.append('x-robots-tag', 'index'),
    h => h.delete('referrer-policy'),
  ]) assert.ok((await queryProbe(edge(false, true, change), 'production')).length);
});

test('transport, site failure and query loss are distinct and redacted', async () => {
  for (const [request, reason] of [
    [async () => { throw new Error('private'); }, 'transport'],
    [async () => new Response(null, { status: 503 }), 'HTTP 503'],
    [async () => Response.redirect(clean, 301), 'redirect'],
  ]) {
    const issues = await queryProbe(request, 'production');
    assert.ok(issues.some(issue => issue.endsWith(reason)));
    assert.doesNotMatch(issues.join(), /private|\?|https/);
  }
});
