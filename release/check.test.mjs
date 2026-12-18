import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkPage, checkMap } from './check.mjs';

const origin = 'https://example.org';
const url = origin + '/calculator';
const link = '<link rel="canonical" href="' + url + '">';
const social = '<meta property="og:url" content="' + url + '">';
const page = html => checkPage(html, origin, '/calculator');

test('external citations are allowed', () => {
  page(link + social + '<a href="https://www.canada.ca/">source</a>');
});
test('wrong host', () => assert.throws(() => page(link.replace('example', 'old') + social), /canonical/));
test('duplicate canonical', () => assert.throws(() => page(link + link + social), /canonical/));
test('calculator leak is redacted', () => {
  assert.throws(() => page(link + social.replace(url, url + '?canExp=private')),
    error => /og:url/.test(error.message) && !error.message.includes('private'));
});
test('stale sitemap', () => {
  assert.throws(() => checkMap('<urlset><url><loc>https://old.org/</loc></url></urlset>',
    origin, new Set(), false), /location/);
});
