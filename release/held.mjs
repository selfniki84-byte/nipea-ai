// Read-only, fixed Batch 25.4 targets. JSON on stdout, summary on stderr.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { smoke } from './smoke.mjs';
import { queryProbe, secure } from './query.mjs';
import { transform } from './transform.mjs';
import { checkPage } from './check.mjs';

const apex = 'https://mapleentry.com';
const www = 'https://www.mapleentry.com';
const targets = {
  apex,
  project: 'https://mapleentry-preview.pages.dev',
  deployment63: 'https://9151ff9c.mapleentry-preview.pages.dev',
};
const examples = ['/guides/crs-score-breakdown', '/guides/lmia-job-offer-and-french-bonus', '/methodology'];
// Complete the smoke sample to the 20 routes of #63. Never request a discovered URL.
const extra = [
  '/about', '/terms', '/editorial-policy', '/methodology', '/updates/home-care-worker-immigration-pilots',
  ...['clb-9-crs-score-improvement', 'compare-crs-with-cec-draws', 'country-context',
    'clb-nclc-language-conversion-chart', 'express-entry-vs-pnp-levels-plan',
    'lmia-job-offer-and-french-bonus', 'pr-document-checklist-gckey-eca'].map(slug => '/guides/' + slug),
];
function inspect(path, document) {
  if (!examples.includes(path)) return;
  document.querySelectorAll('script,style,template,noscript,[hidden]').forEach(node => node.remove());
  if (!document.body.textContent.replace(/\s+/g, ' ').includes(
    'English levels of 4, 5, 5 and 5 leave you at 25 points.')) throw Error();
}

const revision = createHash('sha256');
for (const file of ['held','smoke','query','transform','check'])
  revision.update(readFileSync(new URL(file + '.mjs', import.meta.url)));
const toolRevision = revision.digest('hex');

function category(value, allowed) {
  return value === null ? 'absent' : allowed.includes(value) ? value : 'other';
}

export async function held(request, { protectedHold = false, fullTransform = false } = {}) {
  const checks = [];
  const unavailable = new Map();
  function record(target, check, status, reason, observed = {}) {
    checks.push({ target, check, status, reason, ...observed });
  }
  // Stop hitting an origin after transport denial. Never serialize exception details.
  async function transport(origin, operation) {
    if (unavailable.has(origin)) throw Error();
    try {
      return await operation();
    } catch (error) {
      unavailable.set(origin, error?.name === 'TimeoutError' ? 'timeout' : 'transport unavailable');
      throw Error();
    }
  }

  async function get(url, init = {}) {
    const { origin } = new URL(url);
    const response = await transport(origin, () => request(url, {
      method: init.method ?? 'GET', credentials: 'omit', redirect: 'manual',
      referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(10000),
    }));
    // Fetch resolves at headers. Guard the later body read, leaving assertions outside.
    return {
      status: response.status, headers: response.headers, body: response.body,
      text: () => transport(origin, () => response.text()),
    };
  }

  // Require exactly one permanent hop. The destination is independently sampled below.
  for (const origin of ['http://mapleentry.com', 'http://www.mapleentry.com', www]) {
    const target = origin === www ? 'www' : origin.includes('www') ? 'http-www' : 'http-apex';
    const path = '/calculator?probe=1';
    let response;
    try {
      response = await get(origin + path);
      const location = response.headers.get('location');
      const ok = [301,308].includes(response.status) && location &&
        new URL(location, origin + path).href === apex + path;
      record(target, 'redirect', ok ? 'pass' : 'fail', ok ? 'permanent to apex' : 'unexpected redirect',
        { http: response.status });
    } catch {
      record(target, 'redirect', response ? 'fail' : 'blocked', unavailable.get(origin) ?? 'invalid location');
    } finally {
      await response?.body?.cancel().catch(() => {});
    }
  }

  for (const [target, origin] of Object.entries(targets)) {
    const responses = new Map();
    const issues = await smoke(async (url, init) => {
      const path = new URL(url).pathname;
      const response = await get(origin + path, init);
      responses.set(path, response.status);
      return response;
    }, 'hold', { extra, inspect });
    // smoke emits only fixed path and stage names. Missing map entries name the missing page.
    for (const issue of issues) {
      const [path, stage] = issue.split(': ');
      const blocked = ['request', 'body'].includes(stage);
      record(target, path, blocked ? 'blocked' : 'fail', blocked ? unavailable.get(origin) ?? stage : stage,
        { http: responses.get(path) });
      responses.delete(path);
    }
    for (const [path, http] of responses) {
      const content = examples.includes(path) ? 'canonical and mixed example' :
        path.endsWith('.xml') ? 'sitemap' : path === '/robots.txt' ? 'discovery' : 'canonical';
      record(target, path, 'pass', content + ', noindex and security headers', { http });
    }

    for (const path of ['/calculator','/draws']) {
      const samples = [];
      for (const step of ['clean','queried','clean-again']) {
        const check = path + ' ' + step;
        const queried = step === 'queried';
        let response;
        try {
          response = await get(origin + path + (queried ? '?probe=1' : ''));
          const body = await response.text();
          const { headers, status } = response;
          const observed = {
            http: status,
            marker: category(headers.get('x-mapleentry-query'), ['v1']),
            robots: category(headers.get('x-robots-tag'), ['noindex']),
            referrer: category(headers.get('referrer-policy'), ['no-referrer']),
            cache: category(headers.get('cf-cache-status'), ['HIT','MISS','DYNAMIC','BYPASS','EXPIRED','REVALIDATED','STALE','UPDATING']),
          };
          let reason;
          if (status !== 200 || !/^text\/html(?:;|$)/i.test(headers.get('content-type'))) reason = 'HTTP or type';
          else if (!secure(headers) || observed.robots !== 'noindex') reason = 'hold headers';
          else if (!queried || target !== 'apex') {
            if (observed.marker !== 'absent') reason = 'unexpected marker';
          } else if (observed.marker === 'other' || (protectedHold && observed.marker !== 'v1')) {
            reason = 'query marker';
          }
          try { checkPage(body, apex, path); } catch { reason ??= 'metadata or links'; }
          record(target, check, reason ? 'fail' : 'pass', reason ?? 'held sample', observed);
          if (!reason) samples.push(observed.marker);
        } catch {
          record(target, check, 'blocked', unavailable.get(origin) ?? 'body unavailable');
        }
      }
      if (target === 'apex' && samples.length === 3) {
        const isolated = samples[1] === 'v1';
        record(target, path + ' marker separation', isolated ? 'pass' : 'pending',
          isolated ? 'absent, v1, absent' : 'no marker to distinguish queried response');
      }
    }
  }

  async function probe(name, enabled, run) {
    if (!enabled) return record('apex', name, 'pending', 'requires explicit prerequisite confirmation');
    const issues = await run(get);
    // transform issues include URLs. Reduce to counts only.
    const blocked = issues.filter(issue => /transport$| unavailable$/.test(issue)).length;
    if (blocked) record('apex', name, 'blocked', blocked + ' unavailable');
    if (issues.length > blocked) record('apex', name, 'fail', (issues.length - blocked) + ' assertions');
    if (!issues.length) record('apex', name, 'pass', 'all samples passed');
  }
  await probe('calculator hold', true, get => queryProbe(get, 'hold'));
  await probe('protected hold', protectedHold, get => queryProbe(get, 'protected-hold'));
  await probe('full transform', fullTransform, transform);
  return { version: 1, utc: new Date().toISOString(), toolRevision,
    result: checks.every(c => c.status === 'pass') ? 'pass' : 'incomplete', checks };
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  if (process.env.NODE_TLS_REJECT_UNAUTHORIZED === '0' ||
      args.some(arg => !['--protected-hold-confirmed','--transform-confirmed'].includes(arg))) {
    console.error('Require verified TLS and documented held flags only.');
    process.exitCode = 2;
  } else {
    const evidence = await held(fetch, {
      protectedHold: args.includes('--protected-hold-confirmed'),
      fullTransform: args.includes('--transform-confirmed'),
    });
    console.log(JSON.stringify(evidence, null, 2));
    const counts = ['pass','fail','blocked','pending'].map(status =>
      evidence.checks.filter(c => c.status === status).length + ' ' + status);
    console.error('Held samples ' + evidence.result + ' · ' + counts.join(', '));
    for (const target of new Set(evidence.checks.map(c => c.target))) {
      const reasons = evidence.checks.filter(c => c.target === target && c.status !== 'pass')
        .map(c => c.status + ' ' + c.reason);
      if (reasons.length) console.error(target, [...new Set(reasons)].join(', '));
    }
    process.exitCode = Number(evidence.result !== 'pass');
  }
}
