import test from 'node:test';
import assert from 'node:assert/strict';
import { smoke } from './smoke.mjs';

const host = 'https://mapleentry.com';
const routes = ['/', '/calculator', '/draws', '/guides', '/privacy', '/guides/crs-score-breakdown',
  '/updates', '/updates/express-entry-researcher-changes-2026'];

async function fixture(change = () => {}, mode = 'production') {
  const seen = [];
  const issues = await smoke(async (url, options) => {
    const path = url.slice(host.length);
    seen.push(url);
    assert.equal(options.redirect, 'manual');
    assert.equal(options.credentials, 'omit');
    assert.ok(options.signal instanceof AbortSignal);
    const data = { headers: { 'content-type': 'text/html', 'referrer-policy': 'no-referrer',
      'x-frame-options': 'DENY', 'x-content-type-options': 'nosniff' },
      body: `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">` };
    if (path.endsWith('.xml')) {
      data.headers['content-type'] = 'application/xml';
      const entries = routes.filter(route => route.startsWith('/updates') === path.startsWith('/updates'));
      data.body = '<urlset>' + entries.map(route => `<url><loc>${host + route}</loc></url>`).join('') + '</urlset>';
    } else if (path === '/robots.txt') {
      data.headers['content-type'] = 'text/plain';
      data.body = `User-agent: *\nAllow: /\nSitemap: ${host}/sitemap.xml\nSitemap: ${host}/updates/sitemap.xml`;
    }
    change(path, data);
    return new Response(data.body, data);
  }, mode);
  assert.deepEqual(seen.sort(), ['/robots.txt', '/sitemap.xml', '/updates/sitemap.xml', ...routes]
    .map(route => host + route).sort());
  return issues;
}

test('healthy sample', async () => assert.deepEqual(await fixture(), []));
test('missing updates sitemap blocks release', async () => {
  assert.deepEqual(await fixture((path, data) => {
    if (path === '/robots.txt') data.body = data.body.split('\n').slice(0, 3).join('\n');
  }), ['/robots.txt: crawl rules or sitemap discovery']);
});

for (const [name, change, expected] of [
  ['offsite', d => { d.status = 302; d.headers.location = 'https://outside.invalid/?secret'; }, 'external redirect'],
  ['loop', d => { d.status = 308; d.headers.location = '/'; }, 'redirect loop'],
  ['stale', d => { d.body = d.body.replace(host, 'https://stale.invalid'); }, 'metadata or links'],
  ['noindex', d => { d.body += '<meta name="robots" content="noindex">'; }, 'metadata or links'],
  ['header', d => { d.headers['x-robots-tag'] = 'none'; }, 'robots header'],
  ['type', d => { d.headers['content-type'] = 'text/plain'; }, 'content type'],
  ['sanitized', () => { throw new Error('secret'); }, 'request'],
]) {
  test(name, async () => assert.deepEqual(await fixture((path, data) => {
    if (path === '/') change(data);
  }), ['/: ' + expected]));
}

for (const replacement of ['//bad', '/draws', '/other', '/bad?q=secret']) {
  test('reject sitemap substitution ' + replacement, async () => {
    const issues = await fixture((path, data) => {
      if (path === '/sitemap.xml') data.body = data.body.replace('/privacy', replacement);
    });
    assert.deepEqual(issues, [replacement === '/other' ? '/privacy: missing sitemap entry' : '/sitemap.xml: sitemap']);
  });
}

const crawlError = ['/robots.txt: crawl rules or sitemap discovery'];
for (const [name, change, expected] of [
  ['space before colon', body => body + '\nDisallow : /', crawlError],
  ['tab before colon', body => body + '\nDisallow\t: /', crawlError],
  ['blocked calculator', body => body + '\nDisallow : /calculator', crawlError],
  ['spaced wildcard', body => body.replace('User-agent:', 'User-agent :'), []],
  ['mixed case', body => body.replace('User-agent:', 'uSeR-AgEnT :').replace('Allow:', 'aLLoW :'), []],
  ['mixed case block despite allow', body => body + '\ndIsAlLoW :\t/', crawlError],
  ['empty rule', body => body + '\nDisallow : \t # /ignored', []],
  ['spaced HTTPS maps', body => body.replaceAll('Sitemap: ', 'sItEmAp \t:\t'), []],
  ['duplicate map', body => body + '\nSitemap : ' + host + '/sitemap.xml # duplicate', crawlError],
  ['stale map', body => body + '\nSitemap : https://stale.invalid/sitemap.xml', crawlError],
]) {
  test('robots ' + name, async () => {
    const issues = await fixture((path, data) => {
      if (path === '/robots.txt') data.body = change(data.body);
    });
    assert.deepEqual(issues, expected);
  });
}

test('require exactly one noindex on every hold resource', async () => {
  const hold = (_, data) => { data.headers['x-robots-tag'] = 'noindex'; };
  assert.deepEqual(await fixture(hold, 'hold'), []);
  assert.equal((await fixture(hold)).length, 11);
  assert.equal((await fixture(undefined, 'hold')).length, 11);
});
