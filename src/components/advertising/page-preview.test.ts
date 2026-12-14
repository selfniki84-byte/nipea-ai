// @vitest-environment jsdom
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';

import Home from '@/app/page';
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

// Use the built shell and fonts without hydration, a server or a runtime switch.
if (process.env.AD_SLOT_DEMO === '1') {
  it('exports local guide and homepage previews', () => {
    const out = mkdtempSync(join(tmpdir(), 'mapleentry-pages-'));
    cpSync('.next/static/media', join(out, 'media'), { recursive: true });
    const Slot = advertising.AdvertisingSlot;
    const spy = vi.spyOn(advertising, 'AdvertisingSlot');

    const pages = [
      ...guides.map(({ slug, Page }) => ({ slug, Page, path: `guides/${slug}`, ids: null })),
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
        page.querySelector('main')!.replaceWith(article);
        writeFileSync(join(out, `${slug}-${state}.html`), '<!doctype html>' + page.documentElement.outerHTML);
      }
    }
    console.info('Page preview directory', out);
  }, 30_000);
}
