// @vitest-environment jsdom
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import Language from '@/app/guides/clb-nclc-language-conversion-chart/page';
import Country from '@/app/guides/country-context/page';
import Crs from '@/app/guides/crs-score-breakdown/page';
import Pathways from '@/app/guides/express-entry-vs-pnp-levels-plan/page';
import Offers from '@/app/guides/lmia-job-offer-and-french-bonus/page';
import Documents from '@/app/guides/pr-document-checklist-gckey-eca/page';
import { GUIDE_DISCLAIMER } from '@/lib/site-constants';

function article(Page: ComponentType) {
  return new DOMParser().parseFromString(renderToStaticMarkup(createElement(Page)), 'text/html')
    .querySelector('main')!;
}

it.each([Language, Country, Crs, Pathways, Offers, Documents])('%s keeps advice conditional and links to IRCC', Page => {
  const main = article(Page);
  expect(main.textContent).not.toMatch(/French (?:speaker, )?CLB|guaranteeing an ITA|ITA highly likely|LMIA is no longer required|LMIA automatically (?:adds|awards)/i);
  expect(main.querySelector('header')?.textContent).toContain(GUIDE_DISCLAIMER);
  expect(main.querySelector('a[href="https://www.canada.ca/en/immigration-refugees-citizenship.html"]')?.textContent).toContain('Canada.ca');
});

it('distinguishes selection points and the unassessed trade offer route from CRS', () => {
  const text = article(Offers).textContent;
  expect(text).toContain('10 FSW selection points');
  expect(text).toContain('Offer route unassessed');
  expect(text).toContain('work authorization');
});

it('labels each score table by language', () => {
  const tables = article(Language).querySelectorAll('[role="region"][tabindex="0"]');
  expect(tables).toHaveLength(5);
  for (const region of tables) {
    const french = /^T[EC]F/.test(region.getAttribute('aria-label') ?? '');
    expect(region.querySelector('thead th')?.textContent?.trim()).toBe(french ? 'NCLC' : 'CLB');
  }
});

it('separates study and citizenship without a blanket US exception', () => {
  const text = article(Country).textContent;
  expect(text).not.toMatch(/origin \(where you studied\)|US-earned credentials may not need|US-educated applicants usually/i);
  expect(text).toContain('country of birth');
  expect(text).toContain('awarding institution');
});

// Independent review supplied these inclusive IRCC endpoints in L/R/W/S order.
// An absent fixture means we have no independent evidence for a numerical row.
const reviewed: Record<string, number[][]> = {
  'pte-core': [[60, 70], [60, 68], [69, 78], [68, 75]],
  'tef-canada': [[249, 279], [207, 232], [310, 348], [310, 348]],
  'tcf-canada': [[458, 502], [453, 498], [10, 11], [10, 11]],
};

it.each(['ielts-general-training', 'celpip-general', 'pte-core', 'tef-canada', 'tcf-canada'])(
  '%s publishes only independently confirmed ability ranges',
  id => {
    const main = article(Language);
    expect(main.querySelector(`a[href="#${id}"]`)).toBeTruthy();
    const table = main.querySelector(`#${id}`)!.parentElement!.parentElement!.querySelector('table')!;
    const headings = Array.from(table.querySelectorAll('thead th'), th => th.textContent.trim());
    expect(headings.slice(1)).toEqual(['Listening', 'Reading', 'Writing', 'Speaking']);
    const rows = Array.from(table.querySelectorAll<HTMLTableRowElement>('tbody tr'));
    expect(rows.map(row => row.cells[0].textContent.trim())).toEqual(['4', '5', '6', '7', '8', '9', '10+']);
    for (const row of rows) {
      const expected = row.cells[0].textContent.trim() === '7' && reviewed[id];
      const cells = Array.from(row.cells).slice(1);
      if (!expected) {
        expect(cells).toHaveLength(1);
        expect(cells[0].colSpan).toBe(4);
        expect(cells[0].textContent.trim()).toBe('Check IRCC for all four skills');
        continue;
      }
      expect(cells).toHaveLength(4);
      expected.forEach(([low, high], i) => {
        expect(cells[i].textContent.trim(), headings[i + 1]).toBe(`${low}–${high}`);
      });
    }
  },
);

it('distinguishes TEF reporting fields and removes the stray checklist fragment', () => {
  const text = article(Language).textContent;
  expect(text).toContain('Équivalence ancien score');
  expect(text).toContain('Do not enter “Score / 699”');
  expect(article(Documents).textContent).not.toMatch(/ordering\.\s*required\./);
});
