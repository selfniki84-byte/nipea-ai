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

const apex = 'https://mapleentry.com';
const calculator = apex + '/calculator';
const clean = `<link rel="canonical" href="${calculator}"><meta property="og:url" content="${calculator}">`;
const verify = extra => checkPage(clean + extra, apex, '/calculator');

for (const [name, html, reason] of [
  ['alternate discovery', '<link rel="alternate" hreflang="en" href="https://nipea-ai.vercel.app/calculator?canExp=synthetic">', /alternate/],
  ['secure image', '<meta property="og:image:secure_url" content="https://nipea-ai.vercel.app/social.png">', /social image/],
  ['mixed-case robots', '<meta name="Robots" content="noindex">', /noindex/],
  ['JSON-LD array', '<script type="application/ld+json">[{"url":"https://nipea-ai.vercel.app/calculator"}]</script>', /JSON-LD url/],
  ['leading whitespace', '<a href=" https://nipea-ai.vercel.app/calculator">Calculator</a>', /first-party link/],
]) {
  test('rejects ' + name, () => {
    assert.throws(() => verify(html), error =>
      reason.test(error.message) && !error.message.includes('synthetic'));
  });
}

test('rejects same-origin alternate query state without disclosing values', () => {
  assert.throws(() => verify('<link rel="ALTERNATE" href="/calculator?canExp=synthetic">'),
    error => /alternate/.test(error.message) && !error.message.includes('synthetic'));
});
test('rejects stale alternate origin even without a query', () => {
  assert.throws(() => verify('<link rel="alternate" href="https://nipea-ai.vercel.app/calculator">'), /alternate/);
});
test('checks nested graphs inside arrays', () => {
  assert.throws(() => verify(`<script type="application/ld+json">
    [{"@graph":[{"url":"${calculator}"},{"url":"https://nipea-ai.vercel.app/calculator"}]}]
  </script>`), /JSON-LD url/);
});
test('detects escaped calculator state in JSON-LD', () => {
  assert.throws(() => verify(String.raw`<script type="application/ld+json">
    {"description":"/calculator\u003fcanExp=synthetic"}
  </script>`), error => /calculator state/.test(error.message) && !error.message.includes('synthetic'));
});
test('accepts matching alternate and mixed-case social and indexing metadata', () => {
  checkPage(clean.replace('og:url', 'OG:URL') + `
    <link rel="alternate" hreflang="en" href="${calculator}">
    <meta property="OG:IMAGE:SECURE_URL" content="${apex}/social.png">
    <meta name="Robots" content="index,follow">`, apex, '/calculator');
});
test('accepts matching graph arrays and external citations', () => {
  verify(`<script type="application/ld+json">
    [{"@graph":[{"url":"${calculator}","citation":"https://www.canada.ca/rounds?q=456"}]}]
  </script>`);
});
test('accepts normalized navigation and external source links', () => {
  verify(`<a href=" ${calculator} ">Calculator</a>
    <a href="/guides">Guides</a>
    <a href=" https://www.canada.ca/rounds?q=456">Source</a>`);
});
