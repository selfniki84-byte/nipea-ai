// Private by default for search. Keep the normal Next server, proxy and Vercel build untouched.
import { pagesHeaders } from '../release/pages-headers.mjs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const origin = 'https://mapleentry.com';
assert.equal(process.env.NEXT_PUBLIC_SITE_URL, origin, 'Set the rehearsal origin to https://mapleentry.com');
assert(!existsSync('out'), 'Run in a clean checkout without an existing out directory');
const headers = pagesHeaders(process.env);
const stage = mkdtempSync('pages-stage-');
const output = join(stage, 'out');
const read = file => readFileSync(join(output, file), 'utf8');

try {
  for (const item of ['src', 'public', 'package.json', 'tsconfig.json']) {
    if (item === 'public' && !existsSync(item)) continue;
    cpSync(item, join(stage, item), {
      recursive: true,
      // Tests run against the full checkout in CI. Some import the server
      // proxy and monitoring tools that are intentionally absent here.
      filter: path => path !== join('src', 'proxy.ts') &&
        !/\.test\.tsx?$/.test(path) && !path.split('/').includes('__tests__'),
    });
  }
  // Next requires explicit static metadata in export mode only.
  for (const file of ['robots.ts', 'sitemap.ts', 'updates/sitemap.ts']) {
    writeFileSync(join(stage, 'src/app', file), "\nexport const dynamic = 'force-static';\n", { flag: 'a' });
  }
  // The static host supplies 404 handling and response headers.
  cpSync('next.config.ts', join(stage, 'server-config.ts'));
  writeFileSync(join(stage, 'next.config.ts'), `
import config from './server-config';
const pages = { ...config };
delete pages.headers;
delete pages.cacheComponents;
delete pages.partialPrefetching;
export default {
  ...pages,
  output: 'export',
  images: { ...pages.images, unoptimized: true },
  turbopack: { ...pages.turbopack, root: process.cwd() },
};
`);
  execFileSync('pnpm', ['exec', 'next', 'build', stage], {
    stdio: 'inherit',
    env: { ...process.env, VERCEL_ENV: 'production' },
  });

  assert(read('404.html').length > 0);
  const robots = read('robots.txt');
  const paths = new Set();
  for (const map of ['sitemap.xml', 'updates/sitemap.xml']) {
    assert(robots.includes('Sitemap: ' + origin + '/' + map), map);
    const entries = [...read(map).matchAll(/<loc>([^<]+)<\/loc>/g)];
    assert(entries.length > 0, map);
    for (const [, href] of entries) {
      const url = new URL(href);
      assert.equal(url.origin, origin);
      const path = url.pathname;
      assert(!paths.has(path), 'Duplicate ' + path);
      paths.add(path);
      const html = read(path === '/' ? 'index.html' : path.slice(1) + '.html');
      assert(html.includes('<html'), path);
    }
  }
  for (const path of ['/', '/calculator', '/guides', '/draws', '/updates']) assert(paths.has(path), path);
  assert([...paths].some(path => path.startsWith('/updates/')));
  writeFileSync(join(output, '_headers'), headers, { flag: 'wx' });
  renameSync(output, 'out');
  console.log('Verified both sitemaps and', paths.size, 'exported pages.');
} finally {
  rmSync(stage, { recursive: true, force: true });
}
