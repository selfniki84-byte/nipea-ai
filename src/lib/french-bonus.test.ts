import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import Methodology from '@/app/methodology/page';
import Breakdown from '@/app/guides/crs-score-breakdown/page';
import Offers from '@/app/guides/lmia-job-offer-and-french-bonus/page';
import { DEFAULT_INPUTS } from '@/components/calculator/InputForm';
import { computeCrs } from './calculator/crs-engine';

function levels(scores: string) {
  const [speaking, listening, reading, writing] = [...scores].map(Number);
  return { speaking, listening, reading, writing };
}

// Batch 25.2 defaults isolate the French bonus in additionalPoints.
// Omitted English uses the untouched second-language minimums.
it.each([
  ['french', null, 25, 198],
  ['french', '4444', 25, 198],
  ['french', '4555', 25, 201],
  ['french', '5455', 25, 201],
  ['french', '5545', 25, 201],
  ['french', '5554', 25, 201],
  ['french', '5555', 50, 227],
  ['english', '4444', 25, 166],
  ['english', '4555', 25, 166],
  ['english', '5455', 25, 166],
  ['english', '5545', 25, 166],
  ['english', '5554', 25, 166],
  ['english', '5555', 50, 191],
] as const)('%s first, English %s earns %i French points', (firstLanguageName, scores, bonus, total) => {
  const english = scores ? levels(scores) : DEFAULT_INPUTS.secondLanguage;
  const french = levels('7777');
  const { breakdown } = computeCrs({
    ...DEFAULT_INPUTS, firstLanguageName,
    firstLanguage: firstLanguageName === 'french' ? french : english,
    secondLanguage: firstLanguageName === 'french' ? english : french,
  });
  expect(breakdown.additionalPoints).toBe(bonus);
  expect(breakdown.total).toBe(total);
});

it('requires NCLC 7 in every French ability even with English at CLB 5', () => {
  const { breakdown } = computeCrs({
    ...DEFAULT_INPUTS, firstLanguageName: 'english',
    firstLanguage: levels('5555'), secondLanguage: levels('7776'),
  });
  expect(breakdown.additionalPoints).toBe(0);
});

it.each([Methodology, Breakdown, Offers])('%s explains mixed English scores', (Page) => {
  const html = renderToStaticMarkup(createElement(Page));
  expect(html).not.toMatch(/CLB 4 or lower throughout|check mixed results/i);
  expect(html).toContain('4, 5, 5 and 5');
  expect(html).toContain('another 25');
  expect(html).toContain('Ministerial Instructions, section 32');
});
