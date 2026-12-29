// @vitest-environment jsdom
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import CalculatorPage from './calculator/page';
import LanguageGuide from './guides/clb-nclc-language-conversion-chart/page';
import { WhatIfBooster } from '@/components/calculator/WhatIfBooster';
import { DEFAULT_CONFIG } from '@/lib/calculator/crs-engine';
import { RULE_SET_LAST_REVIEWED as scoreReview } from '@/components/calculator/ScoreCard';
import { DEFAULT_INPUTS, RULE_SET_LAST_REVIEWED as formReview } from '@/components/calculator/InputForm';
import { DrawScroller } from '@/components/draws/DrawScroller';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { advisory } from '@/lib/draws';
import { RULE_SET_LAST_REVIEWED } from '@/lib/site-constants';

function render(element: React.ReactElement) {
  return new DOMParser().parseFromString(renderToStaticMarkup(element), 'text/html');
}

it('keeps help and safe links in the initial calculator document', () => {
  const page = render(createElement(CalculatorPage));
  const help = page.querySelector('main #understanding-crs');
  expect(help?.textContent).toContain('Comprehensive Ranking System');
  expect(help?.textContent).toContain('profile details');
  expect(help?.classList.contains('print:hidden')).toBe(true);
  expect(Array.from(help!.querySelectorAll('a'), a => a.getAttribute('href'))).toEqual([
    '/methodology', '/guides/clb-nclc-language-conversion-chart', '/privacy#links',
  ]);
  expect(page.querySelectorAll('h1')).toHaveLength(1);
});

it('uses the same French scenario name in the language chart and simulator', () => {
  const guide = render(createElement(LanguageGuide));
  const simulation = render(createElement(WhatIfBooster, { inputs: DEFAULT_INPUTS }));
  const label = 'French NCLC 7+';
  const action = Array.from(guide.querySelectorAll('a')).find(a => a.textContent?.includes(label));
  expect(action?.getAttribute('href')).toBe('/calculator');
  const button = Array.from(simulation.querySelectorAll('button')).find(b => b.textContent?.includes(label));
  expect(button?.textContent).toContain('all four French skills');
  expect(button?.textContent).not.toContain('Try: +50 (max)');
});

it('distinguishes general guidance from the calculator review', () => {
  expect(scoreReview).toBe(DEFAULT_CONFIG.lastReviewed);
  expect(formReview).toBe(DEFAULT_CONFIG.lastReviewed);
  expect(render(createElement(SiteFooter)).body.textContent)
    .toContain('General guidance · Rules last reviewed: ' + RULE_SET_LAST_REVIEWED);
});

it('identifies the draw sample and displays its actual coverage notice', () => {
  const rail = render(createElement(DrawScroller));
  expect(rail.querySelector('#draw-heading')?.textContent).toBe('Selected draws');
  expect(rail.querySelector('#draw-notice')?.textContent).toBe(advisory ?? undefined);
  expect(rail.querySelector('a[href="/draws"]')).toBeTruthy();
});

it('previews zero change when the French benchmark is already met', () => {
  const inputs = {
    ...DEFAULT_INPUTS,
    firstLanguageName: 'french' as const,
    firstLanguage: { speaking: 8, listening: 7, reading: 7, writing: 10 },
    frenchLanguageBonus: true,
  };
  const simulation = render(createElement(WhatIfBooster, { inputs }));
  const button = Array.from(simulation.querySelectorAll('button')).find(b => b.textContent?.includes('French NCLC 7+'));
  expect(button?.textContent).toContain('Try: ±0');
});
