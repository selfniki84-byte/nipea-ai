import test from 'node:test';
import assert from 'node:assert/strict';
import { held } from './held.mjs';

const apex = 'https://mapleentry.com';
const paths = ['/', '/about', '/calculator', '/draws', '/editorial-policy', '/methodology',
  '/terms', '/privacy', '/guides', '/updates', '/updates/express-entry-researcher-changes-2026',
  '/updates/home-care-worker-immigration-pilots',
  ...['clb-9-crs-score-improvement','clb-nclc-language-conversion-chart','compare-crs-with-cec-draws',
    'country-context','crs-score-breakdown','express-entry-vs-pnp-levels-plan',
    'lmia-job-offer-and-french-bonus','pr-document-checklist-gckey-eca'].map(s => '/guides/' + s)];
const approved = { protectedHold: true, fullTransform: true };

async function sample(change, flags = approved) {
  const calls = [];
  const evidence = await held(async (url, init) => {
    const { origin, pathname: path, search } = new URL(url);
    calls.push({ origin, path, search, init });
    const canonical = apex + path.replace(/(\/|\.html)$/, '') + (path === '/' ? '/' : '');
    const data = { status: 200, headers: {
      'x-frame-options': 'DENY', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer',
      'x-robots-tag': 'noindex', 'content-type': 'text/html', 'set-cookie': 'secret',
      'cf-cache-status': 'HIT',
    }, body: '<link rel="canonical" href="' + canonical + '"><meta property="og:url" content="' +
      canonical + '"><p>English levels of 4, 5, 5 and 5 leave you at 25 points.</p>' };
    if (search && origin === apex) data.headers['x-mapleentry-query'] = 'v1';
    if (origin.startsWith('http:') || origin.includes('www.') || canonical !== apex + path) {
      data.status = 308;
      data.headers.location = canonical + search;
    } else if (path.endsWith('.xml')) {
      data.headers['content-type'] = 'application/xml';
      data.body = '<urlset>' + paths.filter(p => p.startsWith('/updates') === path.startsWith('/updates'))
        .map(p => '<url><loc>' + apex + p + '</loc></url>').join('') + '</urlset>';
    } else if (path === '/robots.txt') {
      data.headers['content-type'] = 'text/plain';
      data.body = 'User-agent: *\nSitemap: ' + apex + '/sitemap.xml\nSitemap: ' + apex + '/updates/sitemap.xml';
    }
    change?.(data, calls.at(-1));
    return new Response(init.method === 'HEAD' ? null : data.body, data);
  }, flags);
  assert.doesNotMatch(JSON.stringify(evidence), /secret|https?:|\?|127\.0\.0\.1|<p>/);
  for (const { init } of calls) {
    assert.equal(init.redirect, 'manual');
    assert.equal(init.credentials, 'omit');
    assert.equal(init.referrerPolicy, 'no-referrer');
    assert.ok(init.signal instanceof AbortSignal);
  }
  return { ...evidence, calls };
}

test('confirmed hold and transform pass with isolated queried markers', async () => {
  const result = await sample();
  assert.equal(result.result, 'pass');
  assert.equal(result.version, 1);
  assert.equal(result.checks.length, 95);
  assert.match(result.toolRevision, /^[a-f0-9]{64}$/);
  assert.equal(result.checks.filter(c => c.reason.includes('mixed example')).length, 9);
  assert.deepEqual(result.checks.filter(c => c.target === 'apex' && c.marker && c.check.startsWith('/draws '))
    .map(c => [c.marker, c.cache]), [['absent','HIT'],['v1','HIT'],['absent','HIT']]);
});

test('transport denial stops each origin and redacts details', async () => {
  const result = await sample(() => { throw Error('secret'); });
  assert.equal(result.result, 'incomplete');
  assert.equal(result.calls.length, 6);
  assert.ok(result.checks.every(c => c.status === 'blocked'));
});

test('unapproved checks stay pending even with global hold', async () => {
  const result = await sample(d => { delete d.headers['x-mapleentry-query']; }, {});
  assert.equal(result.result, 'incomplete');
  assert.deepEqual(result.checks.filter(c => c.status !== 'pass').map(c => c.status), Array(4).fill('pending'));
  assert.equal(result.checks.filter(c => c.status === 'pass').length, 91);
  assert.ok(!result.calls.some(c => c.path === '/draws' && c.init.method === 'HEAD'));
  assert.equal(result.calls.filter(c => c.search === '?unknown').length, 2);
});

test('reject wrong destination without following, stale visible text and missing policy independently', async () => {
  const result = await sample((d, { origin, path }) => {
    if (origin.startsWith('http:')) d.headers.location = 'https://127.0.0.1/?secret';
    if (origin.includes('9151ff9c') && path === '/methodology') d.body = d.body.replace('<p>', '<script>').replace('</p>', '</script>');
    if (origin === apex && path === '/draws') delete d.headers['referrer-policy'];
  });
  assert.equal(result.result, 'incomplete');
  assert.ok(!result.calls.some(c => c.origin.includes('127.0.0.1')));
  const failures = result.checks.filter(c => c.status === 'fail');
  for (const reason of ['unexpected redirect','content','hold headers'])
    assert.ok(failures.some(c => c.reason === reason));
});

test('second clean leak and missing protected marker fail even with noindex', async () => {
  let queried = false;
  const result = await sample((d, { origin, path, search }) => {
    if (origin !== apex || path !== '/draws') return;
    if (search) {
      queried = true;
      delete d.headers['x-mapleentry-query'];
    } else if (queried) d.headers['x-mapleentry-query'] = 'v1';
  });
  assert.equal(result.result, 'incomplete');
  assert.ok(result.checks.some(c => c.check === '/draws clean-again' && c.status === 'fail'));
  assert.ok(result.checks.some(c => c.reason === 'query marker'));
  assert.ok(result.checks.some(c => c.check === 'full transform' && c.status === 'fail'));
});

test('observed marker cannot bypass either opt-in', async () => {
  const result = await sample(undefined, {});
  assert.equal(result.result, 'incomplete');
  assert.deepEqual(result.checks.filter(c => c.status === 'pending').map(c => c.check),
    ['protected hold','full transform']);
});

function interruptedBody(error) {
  return new ReadableStream({
    start(controller) { controller.enqueue(new TextEncoder().encode('secret fragment')); },
    pull(controller) { controller.error(error); },
  });
}

test('calculator timeout after valid headers blocks transport and stops apex requests', async () => {
  const result = await sample((data, { origin, search }) => {
    if (origin === apex && search === '?unknown') {
      data.body = interruptedBody(new DOMException('secret https://127.0.0.1', 'TimeoutError'));
    }
  });
  assert.equal(result.result, 'incomplete');
  assert.deepEqual(result.checks.filter(c => c.check === 'calculator hold').map(c => c.status), ['blocked']);
  assert.equal(result.calls.filter(c => c.origin === apex).at(-1).search, '?unknown');
  assert.ok(result.checks.some(c => c.check === 'full transform' && c.status === 'blocked'));
});

for (const [path, search, check] of [
  ['/robots.txt', '', '/robots.txt'], ['/calculator', '?probe=1', '/calculator queried'],
]) {
  test('interrupted ' + check + ' body suppresses only the affected origin', async () => {
    const result = await sample((data, call) => {
      if (call.origin === apex && call.path === path && call.search === search)
        data.body = interruptedBody(Error('secret connection reset'));
    });
    assert.ok(result.checks.some(c => c.target === 'apex' && c.check === check && c.status === 'blocked'));
    const last = result.calls.filter(c => c.origin === apex).at(-1);
    assert.equal(last.path + last.search, path + search);
    for (const target of ['project', 'deployment63'])
      assert.ok(result.checks.some(c => c.target === target && c.check === '/draws clean-again' && c.status === 'pass'));
  });
}

test('invalid calculator metadata fails without suppressing subsequent checks', async () => {
  const result = await sample((data, { origin, search }) => {
    if (origin === apex && search === '?unknown') data.body = '<p>secret</p>';
  });
  assert.deepEqual(result.checks.filter(c => c.check === 'calculator hold').map(c => c.status), ['fail']);
  assert.ok(result.checks.some(c => c.check === 'full transform' && c.status === 'pass'));
});
