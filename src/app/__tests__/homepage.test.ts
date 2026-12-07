// @vitest-environment jsdom

import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';

import HomePage from '@/app/page';
import sitemap from '@/app/sitemap';
import { GUIDE_DISCLAIMER } from '@/lib/site-constants';
import { getSiteUrl } from '@/lib/site-url';

describe('MapleEntry homepage', () => {
  let page: Document;

  beforeEach(() => {
    const markup = renderToStaticMarkup(React.createElement(HomePage));
    page = new DOMParser().parseFromString(markup, 'text/html');
  });

  it('renders a homepage rather than redirecting', () => {
    expect(page.querySelector('h1')?.textContent).toContain('immigration');
  });

  it('links both calculator calls to action to the calculator', () => {
    const links = [...page.querySelectorAll('main a[href="/calculator"]')];
    expect(links.map((link) => link.textContent?.trim())).toEqual([
      'Estimate your CRS score',
      'Open the CRS calculator',
    ]);
  });

  it('links to the comparison guide and all four featured resources', () => {
    const destinations = [...page.querySelectorAll('main a')].map((link) =>
      link.getAttribute('href'),
    );
    expect(destinations).toEqual(expect.arrayContaining([
      '/guides/express-entry-vs-pnp-levels-plan',
      '/guides/crs-score-breakdown',
      '/guides/clb-nclc-language-conversion-chart',
      '/guides/country-context',
      '/guides/pr-document-checklist-gckey-eca',
    ]));
  });

  it('renders a single main landmark with the shell skip target and ordered headings', () => {
    expect(page.querySelectorAll('main')).toHaveLength(1);
    expect(page.querySelectorAll('h1')).toHaveLength(1);
    const main = page.querySelector('main#main-content');
    const headings = [...(main?.querySelectorAll('h1, h2, h3') ?? [])];
    expect(headings.map((heading) => heading.tagName).join(' ')).toMatch(/^H1( H2( H3)*)+$/);
    for (const section of main?.querySelectorAll('section') ?? []) {
      const label = section.getAttribute('aria-labelledby');
      expect(section.querySelector('h1, h2')?.id).toBe(label);
    }
  });

  it('includes the informational disclaimer in the page content', () => {
    expect(page.querySelector('main')?.textContent).toContain(GUIDE_DISCLAIMER);
  });

  it('lists the homepage in the sitemap without a rules review date', () => {
    const root = sitemap().find(({ url }) => url === getSiteUrl() + '/');
    expect(root).toBeDefined();
    expect(root?.lastModified).toBeUndefined();
  });
});
