import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  AppShell,
  DESKTOP_NAV_BREAKPOINT_PX,
  DESKTOP_NAV_MEDIA_QUERY,
  DesktopNavigation,
  isActivePath,
  mobileMenuReducer,
  MobileNavigation,
  PRIMARY_CTA,
  PRIMARY_NAV_ITEMS,
  SiteFooter,
  SiteHeader,
  SkipLink,
} from '../index';
import CountryContextPage from '@/app/guides/country-context/page';
import CrsScoreBreakdownPage from '@/app/guides/crs-score-breakdown/page';
import ClbNclcConversionChartPage from '@/app/guides/clb-nclc-language-conversion-chart/page';
import ExpressEntryVsPnpPage from '@/app/guides/express-entry-vs-pnp-levels-plan/page';
import LmiaJobOfferFrenchBonusPage from '@/app/guides/lmia-job-offer-and-french-bonus/page';
import PrDocumentChecklistPage from '@/app/guides/pr-document-checklist-gckey-eca/page';
import {
  CANADA_CA_URL,
  GUIDE_DISCLAIMER,
  RULE_SET_LAST_REVIEWED,
} from '@/components/guides/GuideShell';

const navState = vi.hoisted(() => ({ pathname: '/calculator' }));

vi.mock('next/navigation', () => ({
  usePathname: () => navState.pathname,
}));

vi.mock('next/link', async () => {
  const ReactModule = await import('react');

  function MockLink({
    href,
    children,
    ...props
  }: {
    href: string | { pathname?: string };
    children?: React.ReactNode;
  } & Record<string, unknown>) {
    const target = typeof href === 'string' ? href : href.pathname;

    return ReactModule.createElement('a', { href: target, ...props }, children);
  }

  return { __esModule: true, default: MockLink };
});

const EXPECTED_ROUTES = [
  '/',
  '/guides',
  '/draws',
  '/guides/clb-nclc-language-conversion-chart',
  '/calculator',
];

beforeEach(() => {
  navState.pathname = '/calculator';
});

describe('navigation route inventory', () => {
  it('matches the publisher destinations exactly', () => {
    expect(PRIMARY_NAV_ITEMS.map(({ href }) => href)).toEqual(EXPECTED_ROUTES);
  });

  it('uses unique, non-empty labels for every destination', () => {
    const labels = PRIMARY_NAV_ITEMS.map(({ label }) => label);

    expect(labels.every((label) => label.trim().length > 0)).toBe(true);
    expect(new Set(labels).size).toBe(labels.length);
    expect(new Set(PRIMARY_NAV_ITEMS.map(({ href }) => href)).size).toBe(
      PRIMARY_NAV_ITEMS.length,
    );
  });

  it('points the primary CTA at the calculator with an approved label', () => {
    expect(PRIMARY_CTA).toEqual({
      href: '/calculator',
      label: 'Estimate your CRS score',
    });
  });
});

describe('isActivePath', () => {
  it('matches exact routes and ignores query strings and trailing slashes', () => {
    expect(isActivePath('/calculator', '/calculator')).toBe(true);
    expect(isActivePath('/calculator?age=30#score', '/calculator')).toBe(true);
    expect(
      isActivePath('/guides/country-context/', '/guides/country-context'),
    ).toBe(true);
  });

  it('keeps section links active for nested routes', () => {
    expect(
      isActivePath('/guides/country-context/india', '/guides/country-context'),
    ).toBe(true);
  });

  it('does not match sibling, prefix-only, or missing pathnames', () => {
    expect(
      isActivePath('/guides/country-context-extra', '/guides/country-context'),
    ).toBe(false);
    expect(isActivePath('/guides', '/guides/country-context')).toBe(false);
    expect(isActivePath(null, '/calculator')).toBe(false);
    expect(isActivePath(undefined, '/calculator')).toBe(false);
    expect(isActivePath('', '/calculator')).toBe(false);
  });
});

describe('mobile menu state machine', () => {
  it('opens and closes on toggle', () => {
    expect(mobileMenuReducer('closed', 'toggle')).toBe('open');
    expect(mobileMenuReducer('open', 'toggle')).toBe('closed');
  });

  it('closes on Escape and route navigation', () => {
    expect(mobileMenuReducer('open', 'escape')).toBe('closed');
    expect(mobileMenuReducer('open', 'navigate')).toBe('closed');
    expect(mobileMenuReducer('open', 'close')).toBe('closed');
  });

  it('is idempotent when already closed and explicit open stays open', () => {
    expect(mobileMenuReducer('closed', 'escape')).toBe('closed');
    expect(mobileMenuReducer('closed', 'navigate')).toBe('closed');
    expect(mobileMenuReducer('closed', 'close')).toBe('closed');
    expect(mobileMenuReducer('open', 'open')).toBe('open');
  });
});

describe('DesktopNavigation', () => {
  it('renders a labelled primary navigation landmark with every route', () => {
    const markup = renderToStaticMarkup(
      React.createElement(DesktopNavigation),
    );

    const text = markup.replaceAll('&amp;', '&');
    expect(markup).toContain('<nav aria-label="Primary"');
    for (const { href, label } of PRIMARY_NAV_ITEMS) {
      expect(markup).toContain(`href="${href}"`);
      expect(text).toContain(label);
    }
  });
});

describe.each([DesktopNavigation, MobileNavigation])('%s route state', (Menu) => {
  it.each([
    ['/?source=test#intro', '/'],
    ['/guides/#articles', '/guides'],
    ['/calculator/?age=30', '/calculator'],
    ['/guides/clb-nclc-language-conversion-chart/#table', '/guides/clb-nclc-language-conversion-chart'],
    ['/guides/country-context/', null],
  ])('reserves page state for an exact match on %s', (path, current) => {
    navState.pathname = path!;
    const markup = renderToStaticMarkup(React.createElement(Menu));
    const links = markup.match(/<a [^>]+>/g) ?? [];
    const pages = links.filter(link => link.includes('aria-current="page"'));
    expect(pages).toHaveLength(current ? 1 : 0);
    if (current) expect(pages[0]).toContain(`href="${current}"`);
    if (path?.startsWith('/guides/')) {
      expect(links.find(link => link.includes('href="/guides"'))).toContain('bg-me-primary-soft');
    }
    expect(markup.match(/href="\/calculator"/g)).toHaveLength(1);
  });
});

describe('MobileNavigation', () => {
  it('renders a collapsed disclosure with accessible labels and control wiring', () => {
    const markup = renderToStaticMarkup(
      React.createElement(MobileNavigation),
    );

    expect(markup).toContain('type="button"');
    expect(markup).toContain('aria-expanded="false"');
    expect(markup).toContain('aria-controls="mobile-primary-navigation"');
    expect(markup).toContain('aria-label="Open navigation menu"');
    expect(markup).toContain('id="mobile-primary-navigation"');
    expect(markup).toContain('hidden=""');
    expect(markup).toContain('<nav aria-label="Primary mobile"');
  });

  it('contains every destination without a separate CTA', () => {
    navState.pathname = '/guides/lmia-job-offer-and-french-bonus';

    const markup = renderToStaticMarkup(
      React.createElement(MobileNavigation),
    );

    const text = markup.replaceAll('&amp;', '&');
    for (const { href, label } of PRIMARY_NAV_ITEMS) {
      expect(markup).toContain(`href="${href}"`);
      expect(text).toContain(label);
    }

    expect(markup).not.toContain(PRIMARY_CTA.label);
  });
});

describe('SiteHeader', () => {
  it('links the wordmark home and limits calculator links to one per menu', () => {
    const markup = renderToStaticMarkup(React.createElement(SiteHeader));
    expect(markup).toMatch(/<a href="\/"[^>]*><span[^>]*>MapleEntry/);
    expect(markup.match(/href="\/calculator"/g)).toHaveLength(2);
    expect(markup).not.toContain(PRIMARY_CTA.label);
    expect(markup).toContain('aria-label="Primary"');
    expect(markup).toContain('aria-label="Open navigation menu"');
  });
});

describe('SiteFooter', () => {
  it('renders all route links, the disclaimer, rule date, and Canada.ca link', () => {
    const markup = renderToStaticMarkup(React.createElement(SiteFooter));

    const text = markup.replaceAll('&amp;', '&');
    expect(markup).toMatch(/<a href="\/"[^>]*>MapleEntry/);
    expect(markup).toContain('<nav aria-label="Footer"');
    for (const { href, label } of PRIMARY_NAV_ITEMS) {
      expect(markup).toContain(`href="${href}"`);
      expect(text).toContain(label);
    }

    expect(markup).toContain(GUIDE_DISCLAIMER);
    expect(markup).toContain(`Rules last reviewed: ${RULE_SET_LAST_REVIEWED}`);
    expect(markup).toContain(`href="${CANADA_CA_URL}"`);
    expect(markup).toContain('target="_blank"');
    expect(markup).toContain('rel="noopener noreferrer"');
  });
});

describe('application shell integration', () => {
  it('places the skip link first, then banner, content, and contentinfo', () => {
    const markup = renderToStaticMarkup(
      React.createElement(
        AppShell,
        null,
        React.createElement('main', { id: 'main-content' }, 'Page content'),
      ),
    );

    expect(markup).toContain('href="#main-content"');
    expect(markup).toContain('Skip to main content');

    const skipLinkIndex = markup.indexOf('href="#main-content"');
    const headerIndex = markup.indexOf('<header');
    const mainIndex = markup.indexOf('<main');
    const footerIndex = markup.indexOf('<footer');

    expect(skipLinkIndex).toBeGreaterThanOrEqual(0);
    expect(skipLinkIndex).toBeLessThan(headerIndex);
    expect(headerIndex).toBeLessThan(mainIndex);
    expect(mainIndex).toBeLessThan(footerIndex);
    expect(markup).toContain('Page content');
  });

  it('renders the skip link as the first focusable shell control', () => {
    const markup = renderToStaticMarkup(React.createElement(SkipLink));

    expect(markup.startsWith('<a')).toBe(true);
    expect(markup).toContain('href="#main-content"');
    expect(markup).toContain('Skip to main content');
    expect(markup).toContain('focus:not-sr-only');
    expect(markup).toContain('focus:ring-2');
  });
});

describe('desktop/mobile breakpoint consistency (F-01)', () => {
  it('uses a single 1280px (xl) breakpoint for both navigation variants', () => {
    expect(DESKTOP_NAV_BREAKPOINT_PX).toBe(1280);
    expect(DESKTOP_NAV_MEDIA_QUERY).toBe('(min-width: 1280px)');
  });

  it('renders desktop navigation at the xl breakpoint only', () => {
    const markup = renderToStaticMarkup(
      React.createElement(DesktopNavigation),
    );

    expect(markup).toContain('xl:block');
    expect(markup).not.toContain('lg:block');
  });

  it('hides mobile navigation at the xl breakpoint only', () => {
    const markup = renderToStaticMarkup(
      React.createElement(MobileNavigation),
    );

    expect(markup).toContain('xl:hidden');
    expect(markup).not.toContain('lg:hidden');
  });
});

describe('mobile menu breakpoint-crossing state reset (F-06)', () => {
  it('closes the menu on the desktop action, open or closed', () => {
    expect(mobileMenuReducer('open', 'desktop')).toBe('closed');
    expect(mobileMenuReducer('closed', 'desktop')).toBe('closed');
  });
});

describe('application shell landmark uniqueness (F-04 / F-05)', () => {
  it('renders one banner, one main-content skip target, and one contentinfo', () => {
    const markup = renderToStaticMarkup(
      React.createElement(
        AppShell,
        null,
        React.createElement('main', { id: 'main-content' }, 'Page content'),
      ),
    );

    expect(markup.match(/<header/g)).toHaveLength(1);
    expect(markup.match(/id="main-content"/g)).toHaveLength(1);
    expect(markup.match(/<footer/g)).toHaveLength(1);

    const mainIndex = markup.indexOf('<main');
    expect(mainIndex).toBeGreaterThanOrEqual(0);
  });
});

describe('primary H1 placement inside main (F-04)', () => {
  const GUIDE_PAGES = [
    CountryContextPage,
    CrsScoreBreakdownPage,
    ClbNclcConversionChartPage,
    ExpressEntryVsPnpPage,
    LmiaJobOfferFrenchBonusPage,
    PrDocumentChecklistPage,
  ] as const;

  it.each(GUIDE_PAGES)('renders the primary H1 inside main on %s', (Page) => {
    const markup = renderToStaticMarkup(React.createElement(Page));

    const mainOpen = markup.indexOf('<main');
    const mainClose = markup.indexOf('</main>');
    const h1Open = markup.indexOf('<h1');
    const h1Close = markup.indexOf('</h1>');

    // Exactly one main-content skip target per route.
    expect(markup.match(/id="main-content"/g)).toHaveLength(1);
    // A primary heading exists.
    expect(h1Open).toBeGreaterThanOrEqual(0);
    expect(h1Close).toBeGreaterThan(h1Open);
    // The heading is nested inside the main landmark.
    expect(mainOpen).toBeGreaterThanOrEqual(0);
    expect(mainClose).toBeGreaterThan(h1Close);
    expect(h1Open).toBeGreaterThan(mainOpen);
  });
});
