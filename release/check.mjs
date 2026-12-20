// Inspect Next's prerendered files only. Never resolve a discovered URL to a file or request.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';

function requireCheck(ok, detail) {
  if (!ok) throw new Error(detail);
}

export function checkPage(html, origin, path) {
  const { document } = new JSDOM(html, { virtualConsole: new VirtualConsole() }).window;
  const expected = origin + path;
  const check = (ok, detail) => requireCheck(ok, path + ': ' + detail);
  for (const [selector, attr] of [
    ['link[rel~="canonical" i]', 'href'],
    ['meta[property="og:url" i]', 'content'],
  ]) {
    const tags = document.querySelectorAll(selector);
    check(tags.length === 1 && tags[0].getAttribute(attr) === expected,
      selector + ' must occur once with the clean page URL');
  }
  for (const alternate of document.querySelectorAll('link[rel~="alternate" i]')) {
    const href = alternate.getAttribute('href');
    check(href?.trim() && URL.canParse(href, expected), 'invalid alternate URL');
    const url = new URL(href, expected);
    check(url.origin === origin && !url.username && !url.password && !/[?#]/.test(url.href),
      'alternate must use a clean same-origin URL');
  }
  for (const meta of document.querySelectorAll('meta[content]')) {
    const key = (meta.name || meta.getAttribute('property') || '').trim().toLowerCase();
    check(key !== 'robots' || !/\b(noindex|none)\b/i.test(meta.content), 'noindex in sitemap');
    check(!/(?:calculator\?|[?&]\w+=)/i.test(meta.content), key === 'og:url' ? 'query in og:url' : 'query in metadata');
    if (/^(og|twitter):image(:(secure_)?url)?$/.test(key)) {
      check(meta.content.startsWith(origin + '/') && !/[?#]/.test(meta.content), 'social image origin or query');
    }
    if (key === 'twitter:url') check(meta.content === expected, 'twitter:url mismatch');
  }
  function checkNodes(data) {
    for (const node of Array.isArray(data) ? data : [data]) {
      check(node && typeof node === 'object' && !Array.isArray(node), 'invalid JSON-LD node');
      if ('@graph' in node) checkNodes(node['@graph']);
      for (const field of ['url', 'mainEntityOfPage']) {
        if (field in node) check(node[field] === expected, 'JSON-LD ' + field);
      }
      for (const party of [node.publisher, node.author]) {
        if (party?.url !== undefined) check(party.url === origin || party.url === origin + '/', 'publisher/author origin');
      }
      const entries = node.itemListElement ?? [];
      check(Array.isArray(entries), 'invalid JSON-LD breadcrumb list');
      for (const entry of entries) {
        const item = entry?.item;
        check(typeof item === 'string' && item.startsWith(origin + '/') && !/[?#]/.test(item), 'breadcrumb URL');
      }
    }
  }
  for (const script of document.querySelectorAll('script[type="application/ld+json" i]')) {
    let data;
    try { data = JSON.parse(script.textContent); }
    catch { check(false, 'invalid JSON-LD'); }
    // Inspect decoded strings too, including escaped question marks.
    check(!/calculator\?/i.test(JSON.stringify(data)), 'calculator state in JSON-LD');
    checkNodes(data);
  }
  for (const link of document.links) {
    const href = link.getAttribute('href');
    check(URL.canParse(href, expected), 'invalid link');
    const url = new URL(href, expected);
    if (/(^|\.)(mapleentry\.com|vercel\.app|localhost)$|^127\.0\.0\.1$/i.test(url.hostname)) {
      check(url.origin === origin, 'stale first-party link');
    }
  }
  return document;
}

export function checkMap(xml, origin, paths, updates) {
  const name = updates ? '/updates/sitemap.xml' : '/sitemap.xml';
  let doc;
  try { doc = new JSDOM(xml, { contentType: 'application/xml' }).window.document; }
  catch { throw new Error(name + ': invalid XML'); }
  const entries = doc.querySelectorAll('urlset > url');
  requireCheck(entries.length, name + ': empty');
  for (const [index, entry] of entries.entries()) {
    const loc = entry.querySelectorAll('loc');
    const raw = loc[0]?.textContent;
    const path = raw?.slice(origin.length);
    requireCheck(loc.length === 1 && raw.startsWith(origin + '/') && !/[?#]/.test(path)
      && /^\/updates(\/|$)/.test(path) === updates && !paths.has(path),
    name + ': invalid or duplicate location at entry ' + (index + 1));
    paths.add(path);
  }
}

function run(origin, dir) {
  requireCheck(dir && URL.canParse(origin) && new URL(origin).origin === origin && origin.startsWith('https://'),
    'Usage: node release/check.mjs https://host .next/server/app');
  const read = file => readFileSync(join(dir, file), 'utf8');
  const maps = [...read('robots.txt.body').matchAll(/^sitemap:\s*(\S+)\s*$/gim)].map(m => m[1]);
  requireCheck(maps.includes(origin + '/sitemap.xml') && new Set(maps).size === maps.length &&
    maps.every(url => [origin + '/sitemap.xml', origin + '/updates/sitemap.xml'].includes(url)),
  'robots.txt: missing main, stale or duplicate sitemap');
  const paths = new Set();
  checkMap(read('sitemap.xml.body'), origin, paths, false);
  checkMap(read('updates/sitemap.xml.body'), origin, paths, true);
  const count = paths.size;
  for (const path of ['/', '/calculator', '/draws', '/privacy', '/guides', '/updates']) {
    requireCheck(paths.has(path), path + ': missing sitemap entry');
  }
  for (const file of readdirSync(dir, { recursive: true })) {
    if (!file.endsWith('.html') || file.startsWith('_') || file.includes('[')) continue;
    const path = file === 'index.html' ? '/' : '/' + file.slice(0, -5);
    requireCheck(paths.delete(path), path + ': missing sitemap entry');
    checkPage(read(file), origin, path);
  }
  requireCheck(!paths.size, 'Sitemap entries without rendered pages: ' + paths.size);
  console.log(origin, count, 'pages, both sitemaps OK. Robots advertises', maps.length, 'sitemap(s).');
}

if (import.meta.main) {
  try { run(process.argv[2], process.argv[3]); }
  catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
