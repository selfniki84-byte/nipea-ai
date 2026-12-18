// @vitest-environment jsdom
import Cec from '@/app/guides/compare-crs-with-cec-draws/page';
import Clb from '@/app/guides/clb-9-crs-score-improvement/page';
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import Home from '@/app/page';
import Hub from '@/app/guides/page';
import Language from '@/app/guides/clb-nclc-language-conversion-chart/page';
import Country from '@/app/guides/country-context/page';
import Crs from '@/app/guides/crs-score-breakdown/page';
import Pathways from '@/app/guides/express-entry-vs-pnp-levels-plan/page';
import Offers from '@/app/guides/lmia-job-offer-and-french-bonus/page';
import Documents from '@/app/guides/pr-document-checklist-gckey-eca/page';

const articles = {
  '/guides/clb-nclc-language-conversion-chart': Language,
  '/guides/clb-9-crs-score-improvement': Clb,
  '/guides/compare-crs-with-cec-draws': Cec,
  '/guides/country-context': Country,
  '/guides/crs-score-breakdown': Crs,
  '/guides/express-entry-vs-pnp-levels-plan': Pathways,
  '/guides/lmia-job-offer-and-french-bonus': Offers,
  '/guides/pr-document-checklist-gckey-eca': Documents,
};

function render(Page: ComponentType) {
  return new DOMParser().parseFromString(renderToStaticMarkup(createElement(Page)), 'text/html');
}

it('exposes all articles on both pages and links to populated hub topics', () => {
  const home = render(Home);
  const hub = render(Hub);
  for (const path of Object.keys(articles)) {
    expect(home.querySelector(`main a[href="${path}"]`)).toBeTruthy();
    expect(hub.querySelectorAll(`main a[href="${path}"]`)).toHaveLength(1);
  }
  const topics = home.querySelectorAll<HTMLAnchorElement>('a[href^="/guides#"]');
  expect(topics.length).toBeGreaterThan(1);
  for (const topic of topics) {
    const heading = hub.querySelector(`h2${topic.hash}`);
    expect(heading?.closest('section')?.querySelector('a[href^="/guides/"]')).toBeTruthy();
  }
});

it.each(Object.entries(articles))('offers distinct onward reading from %s', (path, Page) => {
  const page = render(Page);
  expect(page.querySelector('main a[href="/guides"]')?.textContent).toBe('All guides');
  const related = page.querySelector('section[aria-labelledby="related-guides"]');
  const paths = Array.from(related?.querySelectorAll('a[href^="/guides/"]') ?? [],
    link => link.getAttribute('href'));
  expect([2, 3]).toContain(paths.length);
  expect(new Set(paths).size).toBe(paths.length);
  expect(paths).not.toContain(path);
  for (const destination of paths) expect(Object.keys(articles)).toContain(destination);
});

it.each([
  ['pathways', Pathways, ['+600 CRS points in Express Entry', 'conversion chart for how']],
  ['CRS', Crs, ['40 points in this', '100 points. Verify', '600 (the nomination', 'language. Reaching']],
  ['offers', Offers, ['categories — Verify', '(TEF/TCF) — Verify']],
  ['documents', Documents, ['60 days to submit', 'Canada.ca before you submit', 'GCKey (or', '2 years from']],
  ['country', Country, ['Canada.ca before relying', 'ECA-verified credential level,']],
] as const)('separates inline text in %s', (_, Page, phrases) => {
  const main = render(Page).querySelector('main');
  for (const phrase of phrases) expect(main?.textContent).toContain(phrase);
});

it('describes static country cards and separates language test entries', () => {
  const main = render(Country).querySelector('main');
  expect(main?.textContent).not.toMatch(/Select your country|Choose Other Country|\.;/);
});

it('publishes both verified comparisons and article navigation', () => {
  const page = render(Clb);
  for (const value of ['387 → 469', '367 → 398', '+82', '+31', '370'])
    expect(page.body.textContent).toContain(value);
  const graph = JSON.parse(page.querySelector('script[type="application/ld+json"]')!.textContent!)['@graph'];
  expect(graph.map((item: Record<string, string>) => item['@type'])).toEqual(['Article', 'BreadcrumbList']);
  for (const link of page.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]'))
    expect(page.querySelector(link.hash)).toBeTruthy();
});

it('renders one sourced CEC snapshot with a clean onward journey and no ad space', () => {
  const page = render(Cec);
  const table = page.querySelector('table')!;
  expect(table.querySelector('caption')?.textContent).toContain('458 · verified 13 December 2026');
  expect(Array.from(table.querySelectorAll('td'), cell => cell.textContent)).toEqual([
    'Canadian Experience Class', '9 December 2026', '6,000 invitations', '550',
    '30 Nov 2026 at 07:58:29 UTC', 'Round 458 instructions',
  ]);
  expect(table.querySelector('a')?.href).toMatch(/^https:\/\/www\.canada\.ca\/.*invitations\.html\?q=458$/);
  expect(table.querySelectorAll('th[scope=row]')).toHaveLength(6);
  for (const score of ['555 (+5)', '550 (even)', '545 (−5)']) expect(page.body.textContent).toContain(score);
  for (const href of ['/calculator', '/draws#express']) expect(page.querySelector(`a[href="${href}"]`)).toBeTruthy();
  expect(page.querySelector('a[href^="/calculator?"], [data-ad-slot], [data-placement], iframe, script[src]')).toBeNull();
  expect(page.body.textContent).not.toContain('Advertisement');
  const scripts = page.querySelectorAll('script[type="application/ld+json"]');
  expect(scripts).toHaveLength(1);
  const [article, crumbs] = JSON.parse(scripts[0].textContent!)['@graph'];
  expect(article['@type']).toBe('Article');
  expect(article.headline).toBe(page.querySelector('h1')?.textContent);
  expect(crumbs['@type']).toBe('BreadcrumbList');
  expect(crumbs.itemListElement[1].item).toBe(article.url);
  expect(article.url).toMatch(/\/guides\/compare-crs-with-cec-draws$/);
});

it('connects the historical result to a reproducible CRS comparison', () => {
  const journey = render(Cec).querySelector<HTMLAnchorElement>('a[href="/guides/crs-score-breakdown#improve"]')!;
  const section = render(Crs).querySelector(journey.hash)!;
  for (const href of ['/calculator', '/guides/clb-nclc-language-conversion-chart', '/guides/clb-9-crs-score-improvement'])
    expect(section.querySelector(`a[href="${href}"]`)).toBeTruthy();
  expect(section.textContent).toContain('367');
  expect(section.textContent).toContain('370');
  expect(section.textContent).toContain('398');
  expect(section.textContent).toContain('28 points');
});
