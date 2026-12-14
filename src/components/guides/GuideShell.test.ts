// @vitest-environment jsdom

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import LanguageGuide from '@/app/guides/clb-nclc-language-conversion-chart/page';
import CrsGuide from '@/app/guides/crs-score-breakdown/page';
import { GUIDE_DISCLAIMER, RULE_SET_LAST_REVIEWED } from '@/lib/site-constants';

it('puts the review notice beside the title and uses a native calculator link', () => {
  const page = new DOMParser().parseFromString(renderToStaticMarkup(createElement(LanguageGuide)), 'text/html');
  const main = page.querySelector('main#main-content');
  const header = main?.querySelector('header');

  expect(page.querySelectorAll('main, [role="main"]')).toHaveLength(1);
  expect(page.querySelectorAll('h1')).toHaveLength(1);
  expect(main?.getAttribute('tabindex')).toBe('-1');
  expect(header?.querySelector('h1')?.textContent).toBe('CLB / NCLC Language Conversion Chart');
  expect(header?.textContent).toContain(`Rules last reviewed: ${RULE_SET_LAST_REVIEWED}`);
  expect(header?.textContent).toContain(GUIDE_DISCLAIMER);
  const cta = [...(main?.querySelectorAll('a[href="/calculator"]') ?? [])]
    .find((link) => link.textContent?.startsWith('Open calculator'));
  expect(cta).toBeDefined();
  expect(cta?.getAttribute('role')).toBeNull();
});

it.each([
  { Guide: LanguageGuide, label: 'IELTS General Training', column: 'Speaking', row: '4', value: 'Check IRCC' },
  { Guide: CrsGuide, label: 'Core / Human Capital', column: 'Maximum without spouse*', row: 'Age', value: '110' },
])('exposes the $label table and its header associations', ({ Guide, label, column, row, value }) => {
  const page = new DOMParser().parseFromString(renderToStaticMarkup(createElement(Guide)), 'text/html');
  const region = page.querySelector(`[role="region"][aria-label="${label}"]`);

  expect(region?.getAttribute('tabindex')).toBe('0');
  expect(region?.querySelector('table thead th:last-child[scope="col"]')?.textContent?.trim()).toBe(column);
  expect(region?.querySelector('table tbody th[scope="row"]')?.textContent?.trim()).toBe(row);
  expect(region?.querySelector('table tbody tr td:last-child')?.textContent).toContain(value);
});
