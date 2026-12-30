// @vitest-environment jsdom
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { SiteFooter } from '@/components/layout/SiteFooter';
import { computeCrs } from '@/lib/calculator/crs-engine';
import { pgwpGraduate } from '@/lib/calculator/pgwp-graduate';
import About from './about/page';
import Editorial from './editorial-policy/page';
import Methodology from './methodology/page';
import Privacy from './privacy/page';
import Terms from './terms/page';
import sitemap from './sitemap';
import updates from './updates/sitemap';

function render(Page: ComponentType) {
  return new DOMParser().parseFromString(renderToStaticMarkup(createElement(Page)), 'text/html');
}

const pages = {
  '/about': About,
  '/editorial-policy': Editorial,
  '/methodology': Methodology,
  '/privacy': Privacy,
  '/terms': Terms,
};
const routes = [...sitemap(), ...updates()].map(({ url }) => new URL(url).pathname);

it.each(Object.entries(pages))('%s has a readable outline and working section links', (path, Page) => {
  const doc = render(Page);
  expect(doc.querySelectorAll('h1')).toHaveLength(1);
  expect(doc.querySelector('main#main-content article h1')?.textContent).toBeTruthy();
  expect(doc.querySelectorAll('h2').length).toBeGreaterThan(1);
  for (const link of doc.querySelectorAll<HTMLAnchorElement>('nav a')) {
    expect(doc.querySelector(link.hash)?.tagName).toBe('H2');
  }
  if (path !== '/about') expect(doc.querySelector('nav a')).toBeTruthy();
});

it.each(Object.entries({ ...pages, footer: SiteFooter }))('%s links to published destinations only', (_, Page) => {
  const doc = render(Page);
  const email = 'connect@mapleentry.com';
  const expected = Page === About || Page === Privacy ? [email] : [];
  expect(Array.from(doc.querySelectorAll('a[href^="mailto:"]'), a => a.textContent)).toEqual(expected);
  expect(doc.body.textContent.replace(expected[0] ?? '', '')).not.toContain('@');
  expect(doc.querySelector('form, iframe, script, img, a[href^="tel:"], a[href^="/contact"]')).toBeNull();
  for (const link of doc.links) {
    const href = link.getAttribute('href')!;
    if (href.startsWith('/')) expect(routes).toContain(link.pathname);
    else if (href.startsWith('mailto:')) expect(href).toBe('mailto:' + email);
    else expect(href).toMatch(/^(https:\/\/|#.)/);
  }
});

it('identifies an independent publisher and keeps the footer complete', () => {
  const footer = render(SiteFooter);
  for (const doc of [footer, render(About)]) {
    expect(doc.body.textContent).toMatch(/independent of the Government of Canada/i);
    expect(doc.body.textContent).toContain('IRCC');
  }
  for (const href of [...Object.keys(pages), '/', '/calculator', '/updates', '/guides', '/draws',
    '/guides/clb-nclc-language-conversion-chart', '/guides/crs-score-breakdown', '/guides/pr-document-checklist-gckey-eca']) {
    expect(footer.querySelectorAll(`nav a[href="${href}"]`)).toHaveLength(1);
  }
});

it('keeps ranking separate from screening and leaves trade offers unassessed', () => {
  const text = render(Methodology).body.textContent;
  expect(text).toMatch(/ranking.*eligibility/i);
  expect(text).toContain('Offer route unassessed');
  expect(text).toContain('Conditional match');
});

it('shows the engine breakdown for the calculator’s PGWP preset', () => {
  const { breakdown } = computeCrs(pgwpGraduate);
  expect(breakdown).toEqual({
    coreHumanCapital: 316, spouseCommonLaw: 0, skillTransferability: 26, additionalPoints: 15, total: 357,
  });
  const cells = render(Methodology).querySelectorAll('table td');
  expect(Array.from(cells, cell => Number(cell.textContent))).toEqual([316, 0, 26, 15, 357]);
});

it('links directly to the focusable terms disclaimer without advertising a contact route', () => {
  expect(routes).not.toContain('/contact');
  const link = render(SiteFooter).querySelector('nav a[href="/terms#disclaimer"]');
  expect(link?.textContent).toBe('Disclaimer');
  expect(render(Terms).querySelector('h2#disclaimer[tabindex="-1"]')?.textContent).toBe('Disclaimer');
});

it('explains profile sharing and the limits of resetting the URL', () => {
  const notice = render(Privacy).body.textContent;
  expect(notice).toContain('Anyone with the link');
  expect(notice).toContain('Copy profile link');
  expect(notice).toContain('Refreshing can lose');
  expect(notice).not.toContain('replaces the current browser history entry');
  expect(notice).toContain('Reset score');
  expect(notice).toContain('access logs');
  expect(notice).toContain('send profile details to Cloudflare');
});

it('keeps the Terms measure independent of the loaded zero glyph', () => {
  expect(render(Terms).querySelector('article')?.classList.contains('max-w-[46.5rem]')).toBe(true);
});

it('identifies the operator on publisher pages and explains the live host', () => {
  for (const Page of [Terms, Privacy]) {
    const doc = render(Page);
    expect(doc.body.textContent.match(/JHD Enterprise (?:Ltd|Limited)/g)).toHaveLength(1);
    expect(doc.querySelector('article header')?.textContent).not.toContain('JHD Enterprise');
  }
  expect(render(Privacy).body.textContent).toMatch(/JHD Enterprise Ltd.*United Kingdom/);
  const publisher = render(Terms).querySelector('h2#publisher')?.parentElement?.textContent;
  expect(publisher).toContain('JHD Enterprise Limited, registered in England and Wales');
  expect(publisher).toContain('company number 15091925');
  expect(publisher).toMatch(/Registered office: .+B90 2DD/);
  for (const Page of [SiteFooter, About, Privacy, Editorial, Methodology]) {
    expect(render(Page).body.textContent).not.toMatch(/Registered office|15091925|B90 2DD/);
  }
  const about = render(About).body.textContent;
  expect(about).not.toContain('JHD Enterprise');
  expect(about).toContain('We do not give legal or immigration advice');
  expect(about).toContain('cannot guarantee eligibility');
  const privacy = render(Privacy);
  expect(privacy.body.textContent).toContain('Cloudflare Pages');
  expect(privacy.querySelector('time')?.dateTime).toBe('2026-12-30');
  expect(render(About).querySelector('time')?.dateTime).toBe('2026-12-21');
  expect(render(SiteFooter).body.textContent).not.toContain('JHD Enterprise');
});

it.each([About, Privacy, Terms])('dates the publisher revision separately from rule reviews', Page => {
  const doc = render(Page);
  const day = Page === Privacy ? '30' : '21';
  expect(doc.querySelector('article header p')?.textContent).toBe('MapleEntry · Updated ' + day + ' December 2026');
  expect(doc.querySelector('article time')?.getAttribute('datetime')).toBe('2026-12-' + day);
});

it('directs corrections and privacy requests to the publisher without attaching profiles', () => {
  for (const Page of [SiteFooter, Editorial, Terms]) {
    expect(render(Page).querySelector('a[href="/about#contact"]')).toBeTruthy();
  }
  expect(render(About).querySelector('h2#contact[tabindex="-1"]')).toBeTruthy();
  const notice = render(Privacy).body.textContent;
  expect(notice).not.toContain('no public channel');
  expect(notice).toContain('Information Commissioner');
  for (const Page of [About, Privacy]) {
    expect(render(Page).body.textContent).toContain('Do not send');
  }
});
