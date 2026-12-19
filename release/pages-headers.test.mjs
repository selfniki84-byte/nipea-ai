import test from 'node:test';
import assert from 'node:assert/strict';
import { pagesHeaders } from './pages-headers.mjs';

const production = {
  CF_PAGES: '1', CF_PAGES_BRANCH: 'master',
  NEXT_PUBLIC_SITE_URL: 'https://mapleentry.com',
};

test('noindex remains global unless explicitly enabled', () => {
  for (const env of [{}, production, { ...production, MAPLEENTRY_INDEXING: 'false' }, { ...production, MAPLEENTRY_INDEXING: 'true' }]) {
    const output = pagesHeaders(env);
    assert.ok(output.startsWith('/*\n  X-Robots-Tag: noindex\n'));
    assert.ok(!output.includes('! X-Robots-Tag'));
  }
});

test('the only override follows the defaults and matches exactly the canonical host', () => {
  const defaults = pagesHeaders(production);
  const output = pagesHeaders({ ...production, MAPLEENTRY_INDEXING: 'enabled' });
  assert.equal(output, defaults + '\nhttps://mapleentry.com/*\n  ! X-Robots-Tag\n');
  for (const directive of ['nosniff', 'no-referrer', 'DENY']) assert.ok(output.includes(directive));
});

test('reject release outside Cloudflare master or with a different origin', () => {
  for (const override of [{ CF_PAGES: undefined }, { CF_PAGES: '0' }, { CF_PAGES_BRANCH: 'preview' },
    { NEXT_PUBLIC_SITE_URL: 'https://mapleentry-preview.pages.dev' }]) {
    assert.throws(() => pagesHeaders({ ...production, MAPLEENTRY_INDEXING: 'enabled', ...override }));
  }
});
