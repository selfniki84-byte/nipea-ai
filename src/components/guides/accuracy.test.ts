// @vitest-environment jsdom
import { educationLabels } from '@/lib/calculator/types';
import { computeCrs } from '@/lib/calculator/crs-engine';
import { DEFAULT_INPUTS } from '@/components/calculator/InputForm';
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

it('keeps the police certificate reminder free of the stray fragment', () => {
  expect(article(Documents).textContent).not.toMatch(/ordering\.\s*required\./);
});

it('compares work and both funds conditions on the pathways guide', () => {
  const table = article(Pathways).querySelector('table')!;
  for (const row of table.querySelectorAll('tbody tr')) {
    expect(row.querySelector('th[scope="row"]')).toBeTruthy();
    expect(row.querySelectorAll('td')).toHaveLength(2);
  }
  for (const phrase of ['1,560 paid hours','30 hours per week','67 out of 100','TEER 2–3 requires 5','NOC 41200','No minimum.'])
    expect(article(Pathways).textContent).toContain(phrase);
  expect(table.querySelectorAll('th[scope="col"]')).toHaveLength(3);
  expect(table.textContent).toContain('one continuous year');
  expect(table.textContent).toContain('both authorized to work in Canada and have a valid job offer');
  expect(table.textContent).toContain('Exempt under CEC');
  expect(article(Pathways).querySelector('a[href$="/documents/proof-funds.html"]')).toBeTruthy();
});

it('isolates the foreign work subtotal before and after the language change', () => {
  const subtotal = (writing: number, canadianWorkExperienceYears: number) => computeCrs({
    ...DEFAULT_INPUTS, educationLevel: 'none', foreignWorkExperienceYears: 3, canadianWorkExperienceYears,
    firstLanguage: { speaking: 9, listening: 9, reading: 9, writing },
  }).breakdown.skillTransferability;
  expect([subtotal(8, 0), subtotal(9, 0), subtotal(8, 2), subtotal(9, 2)]).toEqual([25, 50, 50, 50]);
  expect(article(Crs).textContent).toContain('Both 25 + 50 and 50 + 50 stop at 50');
});

it('keeps the printable review private and the timeline free of credit totals', () => {
  const review = article(Crs).querySelector('#after-estimate')!;
  expect(review.querySelectorAll('h3')).toHaveLength(5);
  for (const label of ['Before', 'After', 'Evidence available', 'Unresolved question']) {
    expect(review.textContent).toContain(label);
  }
  expect(review.querySelector('form,input,textarea')).toBeNull();
  const work = article(Pathways).querySelector('#canadian-work-periods')!;
  const checks = [...work.querySelectorAll('li strong')].map(node => node.textContent);
  expect(checks).toEqual(Array(4).fill(['CEC', 'FSW', 'CRS']).flat());
  expect(work.textContent).toContain('application receipt');
  expect(work.textContent).not.toMatch(/120|140|qualifying total/);
});

it('maps completed ECA results and checks validity at both dates', () => {
  const section = article(Documents).querySelector('#read-eca')!;
  expect(article(Documents).textContent?.match(/1 May 2022/g)).toHaveLength(1);
  for (const text of [educationLabels.bachelors, educationLabels.multiple, 'ask the assessing body',
    'Completion order does not matter', 'under five years old both when you complete your profile and when you apply',
    'too old for submission', 'Canadian credentials need no ECA']) {
    expect(section.textContent).toContain(text);
  }
  expect(section.querySelector('a[href="/calculator"]')).toBeTruthy();
});

it('separates program windows, overlap and unresolved authorization', () => {
  const work = article(Pathways).querySelector('#canadian-work-periods')!;
  for (const text of ['preceding three years', '1,560 hours', '20 + 15 = 35', 'At most 30 per week',
    'paid student work may count if continuous', 'primary occupation', 'ten years',
    'Exclude unauthorized work and periods of full-time study', 'Authorization remains unresolved']) {
    expect(work.textContent).toContain(text);
  }
});
