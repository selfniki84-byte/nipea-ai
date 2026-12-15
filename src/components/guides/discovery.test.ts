// @vitest-environment jsdom
import Cec from '@/app/guides/compare-crs-with-cec-draws/page';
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
