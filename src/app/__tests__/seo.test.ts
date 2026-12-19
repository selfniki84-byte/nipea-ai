import { metadata as cec } from '@/app/guides/compare-crs-with-cec-draws/page';
import { metadata as clb } from '@/app/guides/clb-9-crs-score-improvement/page';
import { metadata as privacy } from '@/app/privacy/page';
import { metadata as terms } from '@/app/terms/page';
import { metadata as about } from '@/app/about/page';
import { metadata as editorial } from '@/app/editorial-policy/page';
import { metadata as methodology } from '@/app/methodology/page';
import { metadata as draws } from '@/app/draws/page';
import { afterAll, expect, it, vi } from 'vitest';

import sitemap from '@/app/sitemap';
import { metadata as layout } from '@/app/layout';
import { metadata as home } from '@/app/page';
import { metadata as calculator } from '@/app/calculator/page';
import { metadata as guides } from '@/app/guides/page';
import { metadata as language } from '@/app/guides/clb-nclc-language-conversion-chart/page';
import { metadata as country } from '@/app/guides/country-context/page';
import { metadata as crs } from '@/app/guides/crs-score-breakdown/page';
import { metadata as pathways } from '@/app/guides/express-entry-vs-pnp-levels-plan/page';
import { metadata as offers } from '@/app/guides/lmia-job-offer-and-french-bonus/page';
import { metadata as documents } from '@/app/guides/pr-document-checklist-gckey-eca/page';

vi.mock('next/font/google', () => ({
  Geist: () => ({ variable: '' }),
  Geist_Mono: () => ({ variable: '' }),
}));

// Static page exports resolve the origin at import time.
const origin = vi.hoisted(() => {
  vi.stubEnv('VERCEL_ENV', 'production');
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://seo-fixture.ca///');
  return 'https://seo-fixture.ca';
});
afterAll(() => vi.unstubAllEnvs());

const pages = {
  '/about': about,
  '/privacy': privacy,
  '/terms': terms,
  '/editorial-policy': editorial,
  '/methodology': methodology,
  '/': home,
  '/calculator': calculator,
  '/guides': guides,
  '/draws': draws,
  '/guides/clb-nclc-language-conversion-chart': language,
  '/guides/clb-9-crs-score-improvement': clb,
  '/guides/compare-crs-with-cec-draws': cec,
  '/guides/country-context': country,
  '/guides/crs-score-breakdown': crs,
  '/guides/express-entry-vs-pnp-levels-plan': pathways,
  '/guides/lmia-job-offer-and-french-bonus': offers,
  '/guides/pr-document-checklist-gckey-eca': documents,
};

it('sets the child title template and keeps public crawling enabled', () => {
  expect(layout.title).toEqual({ default: 'MapleEntry', template: '%s | MapleEntry' });
  expect(layout.robots).toMatchObject({
    index: true, follow: true, googleBot: { index: true, follow: true },
  });
});

it.each(Object.entries(pages))('publishes clean, complete metadata for %s', (path, page) => {
  const url = origin + path;
  const { title, description } = page;
  const socialTitle = page.openGraph?.title;
  expect(socialTitle).toEqual(expect.stringMatching(/^.+ \| MapleEntry$/));
  expect(String(socialTitle).match(/MapleEntry/g)).toHaveLength(1);
  if (path === '/') {
    expect(title).toEqual({ absolute: socialTitle });
  } else {
    expect(title).toEqual(expect.stringMatching(/\S/));
    expect(socialTitle).toBe(`${title} | MapleEntry`);
  }
  expect(description).toEqual(expect.stringMatching(/\S/));
  expect(page.robots).toBeUndefined();
  expect(page.alternates?.canonical).toBe(url);
  expect(page.openGraph).toEqual({
    type: 'website', siteName: 'MapleEntry', locale: 'en_CA', url, title: socialTitle, description,
  });
  expect(page.twitter).toEqual({ card: 'summary', title: socialTitle, description });
});

it('has distinct page titles and descriptions', () => {
  const entries = Object.values(pages);
  expect(new Set(entries.map(page => page.openGraph?.title)).size).toBe(entries.length);
  expect(new Set(entries.map(page => page.description)).size).toBe(entries.length);
});

it('lists each clean canonical exactly once without inferred modification dates', () => {
  const entries = sitemap();
  expect(entries.map(({ url }) => url).sort()).toEqual(
    Object.keys(pages).map(path => origin + path).sort(),
  );
  for (const entry of entries) {
    expect(entry.lastModified).toBe(entry.url === origin + '/draws' ? '2026-12-18' : undefined);
  }
});

it.each(['https://nipea-ai.vercel.app', 'https://mapleentry.com'])(
  'allows public crawling and advertises both maps exactly once on %s',
  async site => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', site + '/');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'nipea-ai.vercel.app');
    const { default: robots } = await import('@/app/robots');
    expect(robots()).toEqual({
      rules: [{ userAgent: '*', allow: '/' }],
      sitemap: [site + '/sitemap.xml', site + '/updates/sitemap.xml'],
    });
  },
);
