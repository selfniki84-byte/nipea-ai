// @vitest-environment jsdom
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { pgwpGraduate as inputs } from '@/lib/calculator/pgwp-graduate';
import { ScoreCard } from './ScoreCard';
import { WhatIfBooster } from './WhatIfBooster';

it('keeps checklist categories and inactive estimates readable in both themes', () => {
  const container = document.createElement('div');
  container.innerHTML = renderToStaticMarkup(createElement(ScoreCard, { inputs }))
    + renderToStaticMarkup(createElement(WhatIfBooster, { inputs }));
  const categories = container.querySelectorAll('span.uppercase.tracking-wider.block');
  const estimates = [...container.querySelectorAll('span')].filter(node => node.textContent.startsWith('Try:'));
  expect(categories.length).toBeGreaterThan(0);
  expect(estimates.length).toBeGreaterThan(0);
  for (const label of [...categories, ...estimates]) {
    expect(label.classList).toContain('text-zinc-600');
    expect(label.classList).toContain('dark:text-zinc-300');
  }
});
