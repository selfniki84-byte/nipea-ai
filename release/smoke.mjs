// Node 24. The only network entry point is the explicit CLI invocation below.
import { queryProbe, secure } from './query.mjs';
import { JSDOM } from 'jsdom';
import { checkMap, checkPage } from './check.mjs';

const origin = 'https://mapleentry.com';
const sample = ['/', '/calculator', '/draws', '/privacy', '/guides',
  '/guides/crs-score-breakdown', '/updates', '/updates/express-entry-researcher-changes-2026'];
const maps = ['/sitemap.xml', '/updates/sitemap.xml'];
const blocked = /\b(noindex|none)\b/i;

export async function smoke(request, mode = 'production', { extra = [], inspect } = {}) {
  const pages = [...sample, ...extra];
  const issues = [];
  // Exactly one attempt per fixed path. Even same-site redirects fail a canonical probe.
  for (const path of ['/robots.txt', ...maps, ...pages]) {
    let stage = 'request';
    try {
      const url = origin + path;
      const response = await request(url, {
        credentials: 'omit', redirect: 'manual', referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(10000),
      });
      const { headers, status } = response;
      stage = 'HTTP ' + status;
      if (status >= 300 && status < 400) {
        const location = headers.get('location');
        stage = 'invalid redirect';
        if (location) {
          const target = new URL(location, url);
          stage = target.origin !== origin ? 'external redirect'
            : target.href === url ? 'redirect loop' : 'unexpected redirect';
        }
      }
      if (status !== 200) {
        await response.body?.cancel();
        throw new Error();
      }
      stage = 'robots header';
      const robots = headers.get('x-robots-tag');
      if (mode === 'production' ? robots !== null : robots !== 'noindex') throw new Error();
      stage = 'security headers';
      if (!secure(headers)) throw new Error();
      stage = 'content type';
      const type = headers.get('content-type')?.split(';')[0].trim().toLowerCase();
      const valid = pages.includes(path) ? type === 'text/html'
        : maps.includes(path) ? ['application/xml', 'text/xml'].includes(type) : type === 'text/plain';
      if (!valid) throw new Error();
      stage = 'body';
      const body = await response.text();
      if (path === '/robots.txt') {
        stage = 'crawl rules or sitemap discovery';
        const directives = [];
        for (const line of body.split(/\r?\n/)) {
          const rule = line.split('#', 1)[0];
          const colon = rule.indexOf(':');
          if (colon < 0) continue;
          directives.push({
            name: rule.slice(0, colon).trim().toLowerCase(),
            value: rule.slice(colon + 1).trim(),
          });
        }
        const listed = directives.filter(d => d.name === 'sitemap').map(d => d.value);
        // Allow never overrides a nonempty Disallow in this launch check.
        if (!directives.some(d => d.name === 'user-agent' && d.value === '*') ||
            directives.some(d => d.name === 'disallow' && d.value !== '') ||
            !listed.includes(origin + maps[0]) || listed.length !== new Set(listed).size ||
            listed.some(link => !maps.some(map => link === origin + map))) throw new Error();
        if (!listed.includes(origin + maps[1])) throw new Error();
      } else if (maps.includes(path)) {
        stage = 'sitemap';
        const paths = new Set();
        const xml = new JSDOM(body, { contentType: 'application/xml' }).window.document;
        const root = xml.documentElement;
        if (root.tagName !== 'urlset' || [...root.children].some(entry =>
          entry.tagName !== 'url' || entry.querySelectorAll(':scope > loc').length !== 1 ||
          entry.querySelector('loc').childElementCount)) throw new Error();
        checkMap(body, origin, paths, path === maps[1]);
        for (const route of paths) {
          if (!/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(route)) throw new Error();
        }
        if (extra.length && [...paths].some(route => !pages.includes(route))) throw new Error();
        for (const page of pages) {
          if (page.startsWith('/updates') === (path === maps[1]) && !paths.has(page)) {
            issues.push(page + ': missing sitemap entry');
          }
        }
      } else {
        stage = 'metadata or links';
        const document = checkPage(body, origin, path);
        stage = 'content';
        inspect?.(path, document);
        stage = 'metadata or links';
        for (const meta of document.querySelectorAll('meta[name]')) {
          if (/bot/i.test(meta.name) && blocked.test(meta.content)) throw new Error();
        }
      }
    } catch {
      // Never print transport errors, redirect targets or remote content.
      issues.push(path + ': ' + stage);
    }
  }
  return issues;
}

if (import.meta.main) {
  if (process.argv.length !== 3 || !['--production', '--hold', '--protected-hold'].includes(process.argv[2])) {
    console.error('Usage: node release/smoke.mjs --production|--hold|--protected-hold');
    process.exitCode = 2;
  } else {
    const mode = process.argv[2].slice(2);
    const issues = await smoke(fetch, mode);
    issues.push(...await queryProbe(fetch, mode));
    for (const issue of issues) console.error(issue);
    if (issues.length) process.exitCode = 1;
    else console.log(mode, 'passed sampled pages, robots, both maps and calculator probes.');
  }
}
