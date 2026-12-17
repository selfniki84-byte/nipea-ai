// @vitest-environment jsdom
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import UpdatesPage from '@/app/updates/page';
import ArticlePage from '@/app/updates/[slug]/page';
import CalculatorPage from '@/app/calculator/page';
import GuidesPage from '@/app/guides/page';
import Home from '@/app/page';
import Language from '@/app/guides/clb-nclc-language-conversion-chart/page';
import Country from '@/app/guides/country-context/page';
import Crs from '@/app/guides/crs-score-breakdown/page';
import Pathways from '@/app/guides/express-entry-vs-pnp-levels-plan/page';
import Offers from '@/app/guides/lmia-job-offer-and-french-bonus/page';
import Documents from '@/app/guides/pr-document-checklist-gckey-eca/page';
import * as advertising from './AdvertisingSlot';
import { inventory } from './inventory';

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

const homeIds = ['home-display-1', 'home-feed-1', 'home-display-2'] as const;

it('keeps homepage slots disabled and independent of public parameters', () => {
  const spy = vi.spyOn(advertising, 'AdvertisingSlot');
  const render = () => renderToStaticMarkup(createElement(Home));
  const disabled = render();
  expect(disabled).not.toMatch(/Advertisement|data-placement|pinefold/i);
  expect(spy.mock.calls.map(([props]) => props)).toEqual(
    homeIds.map(id => ({ id, template: 'home' })),
  );
  const url = window.location.href;
  try {
    window.history.replaceState(null, '', '/?preview=filled&enabled=true&AD_SLOT_DEMO=1');
    expect(render()).toBe(disabled);
  } finally {
    window.history.replaceState(null, '', url);
  }
});

it.each(['filled', 'delayed', 'empty', 'blocked', 'disabled'] as const)(
  'preserves complete homepage groups in the %s fixture', preview => {
    const render = () => new DOMParser().parseFromString(
      renderToStaticMarkup(createElement(Home)), 'text/html',
    );
    const baseline = render();
    const Slot = advertising.AdvertisingSlot;
    vi.spyOn(advertising, 'AdvertisingSlot').mockImplementation(props =>
      createElement(Slot, { ...props, enabled: true, preview }));
    const page = render();
    const slots = [...page.querySelectorAll<HTMLElement>('[data-placement]')];
    expect(slots.map(el => el.dataset.placement)).toEqual(preview === 'disabled' ? [] : homeIds);
    if (preview !== 'disabled') {
      expect(slots[0].previousElementSibling?.querySelector('#essential')).toBeTruthy();
      expect(slots[0].nextElementSibling?.matches('[aria-labelledby="tools"]')).toBe(true);
      expect(slots[1].previousElementSibling?.matches('[aria-labelledby="updates"]')).toBe(true);
      expect(slots[1].nextElementSibling?.querySelector('#continue')).toBeTruthy();
      expect(slots[2].previousElementSibling?.querySelector('#topics')).toBeTruthy();
      expect(slots[2].nextElementSibling?.querySelector('a[href="/calculator"]')).toBeTruthy();
    }
    if (preview === 'filled') {
      const link = slots[1].querySelector('a');
      expect(link?.href).toBe('https://pinefold.example/');
      expect(link?.rel).toBe('sponsored noreferrer');
      expect(link?.textContent).toContain('Sponsored link');
    }
    for (const slot of slots) {
      expect(slot.matches('main > aside')).toBe(true);
      expect(slot.className).toContain(slot === slots[0]
        ? 'min-h-[200px] md:min-h-[144px]' : 'min-h-[280px] md:min-h-[250px]');
      if (preview === 'filled') {
        expect(slot.getAttribute('aria-label')).toBe('Advertisement');
        expect(slot.querySelector('span')?.textContent).toBe('Advertisement');
      } else {
        expect(slot.getAttribute('aria-hidden')).toBe('true');
        expect(slot.innerHTML).toBe('');
      }
      slot.remove();
    }
    expect(page.body.innerHTML).toBe(baseline.body.innerHTML);
  },
);

const indexIds = ['guides-feed-1', 'guides-display-1'] as const;
const indexCases = [
  ...indexIds.map(id => ({ slug: id, ids: [id] })),
  { slug: 'guides-all', ids: indexIds },
];
const renderIndex = () => new DOMParser().parseFromString(
  renderToStaticMarkup(createElement(GuidesPage)), 'text/html',
);

it('uses only the two disabled guides index candidates', () => {
  expect(inventory['guides-feed-1']).toMatchObject({
    template: 'guides', format: 'in-feed', size: 'large', enabled: false,
  });
  expect(inventory['guides-display-1']).toMatchObject({
    template: 'guides', format: 'display', size: 'small', enabled: false,
  });
  const spy = vi.spyOn(advertising, 'AdvertisingSlot');
  expect(renderIndex().body.innerHTML).not.toMatch(/Advertisement|data-placement|pinefold/i);
  expect(spy.mock.calls.map(([props]) => props)).toEqual(
    indexIds.map(id => ({ id, template: 'guides' })),
  );
});

describe.each(indexCases)('$slug', ({ ids }) => {
  it.each(['filled', 'delayed', 'empty', 'blocked', 'disabled'] as const)(
    'preserves the guides index in the %s fixture', preview => {
      const baseline = renderIndex();
      const Slot = advertising.AdvertisingSlot;
      vi.spyOn(advertising, 'AdvertisingSlot').mockImplementation(props =>
        ids.some(id => id === props.id) ? createElement(Slot, { ...props, enabled: true, preview }) : null);
      const page = renderIndex();
      const groups = [...page.querySelectorAll('main section')];
      expect(groups.map(group => [
        group.querySelector('h2')?.id,
        ...Array.from(group.querySelectorAll('a'), a => a.getAttribute('href')),
      ])).toEqual([
        ['pathways', '/guides/express-entry-vs-pnp-levels-plan', '/guides/compare-crs-with-cec-draws'],
        ['points', '/guides/crs-score-breakdown', '/guides/clb-nclc-language-conversion-chart',
          '/guides/lmia-job-offer-and-french-bonus', '/guides/clb-9-crs-score-improvement'],
        ['preparation', '/guides/pr-document-checklist-gckey-eca', '/guides/country-context'],
      ]);
      const slots = [...page.querySelectorAll<HTMLElement>('[data-placement]')];
      expect(slots.map(el => el.dataset.placement)).toEqual(preview === 'disabled' ? [] : ids);
      for (const slot of slots) {
        const feed = slot.dataset.placement === 'guides-feed-1';
        expect(slot.previousElementSibling).toBe(groups[feed ? 1 : 2]);
        expect(slot.nextElementSibling).toBe(feed ? groups[2] : null);
        expect(slot.classList.contains('print:hidden')).toBe(true);
        expect(slot.querySelector('script, iframe, [src], [srcset], link, object')).toBeNull();
        if (preview === 'filled') {
          expect(slot.getAttribute('aria-label')).toBe('Advertisement');
          expect(slot.textContent).toContain('Advertisement');
        } else {
          expect(slot.getAttribute('aria-hidden')).toBe('true');
          expect(slot.textContent).toBe('');
        }
        slot.remove();
      }
      expect(page.body.innerHTML).toBe(baseline.body.innerHTML);
    },
  );
});

vi.mock('next/navigation', () => ({
  usePathname: () => '/calculator',
  useSearchParams: () => new URLSearchParams(window.location.search),
  useRouter: () => ({ replace: vi.fn() }),
}));

const calculatorId = 'calculator-end-1';

it.each(['', '?age=32&canExp=1&preview=filled&enabled=true'])(
  'passes only the static disabled placement on /calculator%s', query => {
    const url = window.location.href;
    const spy = vi.spyOn(advertising, 'AdvertisingSlot');
    try {
      window.history.replaceState(null, '', '/calculator' + query);
      const html = renderToStaticMarkup(createElement(CalculatorPage));
      expect(html).toContain('Reset score');
      expect(html).not.toMatch(/Advertisement|data-placement|pinefold/i);
      expect(spy.mock.calls.map(([props]) => props)).toStrictEqual([
        { id: calculatorId, template: 'calculator' },
      ]);
    } finally {
      window.history.replaceState(null, '', url);
    }
  },
);

it.each(['filled', 'delayed', 'empty', 'blocked', 'disabled'] as const)(
  'keeps the %s calculator fixture outside the complete calculator', preview => {
    const render = () => new DOMParser().parseFromString(
      renderToStaticMarkup(createElement(CalculatorPage)), 'text/html',
    );
    const baseline = render();
    const Slot = advertising.AdvertisingSlot;
    vi.spyOn(advertising, 'AdvertisingSlot').mockImplementation(props =>
      createElement(Slot, { ...props, enabled: true, preview }));
    const page = render();
    const slots = page.querySelectorAll('[data-placement]');
    expect(slots).toHaveLength(preview === 'disabled' ? 0 : 1);
    for (const slot of slots) {
      expect(slot.matches('main > aside:last-child')).toBe(true);
      expect(slot.getAttribute('data-placement')).toBe(calculatorId);
      expect(slot.getAttribute('data-format')).toBe('display');
      expect(slot.previousElementSibling?.querySelector('#whatif-heading')).toBeTruthy();
      expect(slot.className).toContain('min-h-[280px] md:min-h-[250px]');
      expect(slot.classList.contains('print:hidden')).toBe(true);
      if (preview === 'filled') {
        expect(slot.getAttribute('aria-label')).toBe('Advertisement');
        expect(slot.textContent).toContain('Advertisement');
      } else {
        expect(slot.getAttribute('aria-hidden')).toBe('true');
        expect(slot.innerHTML).toBe('');
      }
      slot.remove();
    }
    expect(page.body.innerHTML).toBe(baseline.body.innerHTML);
  },
);

const updateCases = [
  { slug: 'updates', ids: ['updates-end-1'], following: ['P'] },
  { slug: 'express-entry-researcher-changes-2026', ids: ['update-body-1', 'update-end-1'],
    following: ['Who is affected', 'What to do next'] },
  { slug: 'home-care-worker-immigration-pilots', ids: ['update-body-1'], following: ['Who is affected'] },
];

async function updateFixture(slug: string) {
  if (slug === 'updates') return { Page: UpdatesPage, path: slug };
  const article = await ArticlePage({ params: Promise.resolve({ slug }) });
  return { Page: () => article, path: 'updates/' + slug };
}

describe.each(updateCases)('$slug', ({ slug, ids, following }) => {
  it.each(['filled', 'delayed', 'empty', 'blocked', 'disabled'] as const)(
    'preserves editorial breaks in the %s preview', async preview => {
      const Slot = advertising.AdvertisingSlot;
      // The async article resolves slot references when the page function runs.
      const spy = vi.spyOn(advertising, 'AdvertisingSlot');
      const { Page } = await updateFixture(slug);
      const render = () => new DOMParser().parseFromString(
        renderToStaticMarkup(createElement(Page)), 'text/html',
      );
      const baseline = render();
      expect(baseline.querySelector('[data-placement]')).toBeNull();
      spy.mockImplementation(props =>
        createElement(Slot, { ...props, enabled: true, preview }));
      const page = render();
      const slots = [...page.querySelectorAll<HTMLElement>('[data-placement]')];
      expect(slots.map(el => el.dataset.placement)).toEqual(preview === 'disabled' ? [] : ids);
      slots.forEach((slot, index) => {
        if (slug === 'updates') {
          expect(slot.previousElementSibling?.querySelector('ol')).toBeTruthy();
          expect(slot.nextElementSibling?.tagName).toBe('P');
        } else {
          expect(slot.previousElementSibling?.tagName).toBe('P');
          expect(slot.nextElementSibling?.textContent).toBe(following[index]);
        }
        expect(slot.classList.contains('print:hidden')).toBe(true);
        expect(slot.getAttribute('aria-label')).toBe(preview === 'filled' ? 'Advertisement' : null);
        slot.remove();
      });
      expect(page.body.innerHTML).toBe(baseline.body.innerHTML);
    },
  );
});

// Use the built shell and fonts without hydration, a server or a runtime switch.
if (process.env.AD_SLOT_DEMO === '1') {
  it('exports local page previews', async () => {
    const out = mkdtempSync(join(tmpdir(), 'mapleentry-pages-'));
    cpSync('.next/static/media', join(out, 'media'), { recursive: true });
    const Slot = advertising.AdvertisingSlot;
    const spy = vi.spyOn(advertising, 'AdvertisingSlot');

    const pages = [
      ...await Promise.all(updateCases.map(async ({ slug, ids }) => ({
        slug, ids, ...await updateFixture(slug),
      }))),
      { slug: calculatorId, Page: CalculatorPage, path: 'calculator', ids: [calculatorId] },
      ...guides.map(({ slug, Page }) => ({ slug, Page, path: `guides/${slug}`, ids: null })),
      ...indexCases.map(entry => ({ ...entry, Page: GuidesPage, path: 'guides' })),
      ...homeIds.map(id => ({ slug: id, Page: Home, path: 'index', ids: [id] })),
      { slug: 'home-pair', Page: Home, path: 'index', ids: homeIds.slice(0, 2) },
      { slug: 'home-all', Page: Home, path: 'index', ids: homeIds },
    ];
    for (const { slug, Page, path, ids } of pages) {
      const html = readFileSync(`.next/server/app/${path}.html`, 'utf8');
      const page = new DOMParser().parseFromString(html, 'text/html');
      page.querySelectorAll('script, link:not([rel="stylesheet"])').forEach(el => el.remove());
      page.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex,nofollow');
      for (const link of page.querySelectorAll('link[rel="stylesheet"]')) {
        const css = link.getAttribute('href')!.replace('/_next/static/', '');
        cpSync(join('.next/static', css), join(out, css));
        link.setAttribute('href', css);
      }

      const response = page.createElement('script');
      response.textContent = `setTimeout(() => {
        for (const template of document.querySelectorAll('main template')) {
          template.previousElementSibling.replaceWith(template.content);
          template.remove();
        }
      }, 1200);`;
      page.body.append(response);

      for (const state of ['filled', 'delayed', 'empty', 'blocked', 'disabled'] as const) {
        spy.mockImplementation(props => {
          if (ids && !ids.some(id => id === props.id)) return null;
          const slot = (preview: advertising.PreviewState) =>
            createElement(Slot, { ...props, enabled: true, preview });
          if (state === 'filled' || state === 'disabled') return slot(state);
          return createElement(Fragment, null, slot('delayed'),
            createElement('template', null, slot(state === 'delayed' ? 'filled' : state)));
        });
        const markup = renderToStaticMarkup(createElement(Page));
        const article = new DOMParser().parseFromString(markup, 'text/html').querySelector('main')!;
        // Updates mockups have no clickable sponsored destinations, including delayed content.
        if (path.startsWith('updates')) {
          for (const root of [article, ...Array.from(article.querySelectorAll('template'), t => t.content)]) {
            root.querySelectorAll('[data-placement] a').forEach(link => link.remove());
          }
        }
        page.querySelector('main')!.replaceWith(article);
        writeFileSync(join(out, `${slug}-${state}.html`), '<!doctype html>' + page.documentElement.outerHTML);
      }
    }
    console.info('Page preview directory', out);
  }, 30_000);
}
