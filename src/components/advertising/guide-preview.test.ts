// @vitest-environment jsdom
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';

import Language from '@/app/guides/clb-nclc-language-conversion-chart/page';
import Country from '@/app/guides/country-context/page';
import Crs from '@/app/guides/crs-score-breakdown/page';
import Pathways from '@/app/guides/express-entry-vs-pnp-levels-plan/page';
import Offers from '@/app/guides/lmia-job-offer-and-french-bonus/page';
import Documents from '@/app/guides/pr-document-checklist-gckey-eca/page';
import * as advertising from './AdvertisingSlot';

const guides = [
  { slug: 'clb-nclc-language-conversion-chart', Page: Language, count: 1 },
  { slug: 'country-context', Page: Country, count: 2 },
  { slug: 'crs-score-breakdown', Page: Crs, count: 1 },
  { slug: 'express-entry-vs-pnp-levels-plan', Page: Pathways, count: 2 },
  { slug: 'lmia-job-offer-and-french-bonus', Page: Offers, count: 1 },
  { slug: 'pr-document-checklist-gckey-eca', Page: Documents, count: 2 },
];

afterEach(() => vi.restoreAllMocks());

it.each(guides)('$slug omits disabled slots and reserves only full section breaks', ({ Page, count }) => {
  const render = () => renderToStaticMarkup(createElement(Page));
  const disabled = render();
  expect(disabled).not.toMatch(/Advertisement|data-placement/);

  const Slot = advertising.AdvertisingSlot;
  vi.spyOn(advertising, 'AdvertisingSlot').mockImplementation(props =>
    createElement(Slot, { ...props, enabled: true, preview: 'filled' }));
  const page = new DOMParser().parseFromString(render(), 'text/html');
  const slots = [...page.querySelectorAll('[data-placement]')];
  expect(slots.map(el => el.getAttribute('data-placement')))
    .toEqual(['guide-body-1', 'guide-body-2'].slice(0, count));
  for (const slot of slots) {
    expect(slot.matches('main > section + aside[aria-label="Advertisement"]')).toBe(true);
    expect(slot.nextElementSibling?.tagName).toBe('SECTION');
    slot.remove();
  }
  expect(page.body.innerHTML).toBe(new DOMParser().parseFromString(disabled, 'text/html').body.innerHTML);
});
