import test from 'node:test';
import assert from 'node:assert/strict';
import { transform } from './transform.mjs';

for (const kind of ['correct', 'global hold only', 'cache leak', 'missing robots']) {
  test('all-path probe · ' + kind, async () => {
    const issues = await transform(async (url, init) => {
      assert.equal(init.redirect, 'manual');
      const queried = url.includes('?');
      const headers = new Headers({ 'referrer-policy': 'no-referrer' });
      if (!queried || kind !== 'missing robots') headers.set('x-robots-tag', 'noindex');
      if ((queried && kind !== 'global hold only') || kind === 'cache leak')
        headers.set('x-mapleentry-query', 'v1');
      return new Response(null, { headers });
    });
    assert.equal(issues.length, kind === 'correct' ? 0 : kind === 'cache leak' ? 12 : 6);
  });
}
