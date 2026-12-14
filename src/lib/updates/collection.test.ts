import { expect, it } from 'vitest';

import { findUpdate, published, records, updates, type Update } from './collection';

it('uses unique, URL-safe slugs and official HTTPS references', () => {
  expect(new Set(records.map(r => r.slug)).size).toBe(records.length);
  for (const record of records) {
    expect(record.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(record.sources.length).toBeGreaterThan(0);
    for (const { href } of record.sources) {
      const url = new URL(href);
      expect(url.origin).toBe('https://www.canada.ca');
      expect(url.pathname).toMatch(/^\/en\/immigration-refugees-citizenship\//);
    }
  }
});

it('validates calendar dates without assuming announcement precedes effect', () => {
  for (const r of updates) {
    for (const date of [r.published, r.modified, r.verified, r.review, r.announced, r.effective,
      ...r.corrections.map(c => c.date)]) {
      if (date !== undefined) expect(new Date(date).toISOString().slice(0, 10)).toBe(date);
    }
    expect(r.modified >= r.published).toBe(true);
    expect(r.review > r.verified).toBe(true);
    expect(r.announced <= r.verified).toBe(true);
    for (const { date } of r.corrections) expect(date >= r.published && date <= r.modified).toBe(true);
  }
});

it('publishes closed programmes, excludes drafts and archives, and orders by substantive change', () => {
  const base = updates[0];
  const sample: Update[] = [
    { ...base, slug: 'old', modified: '2026-12-14' },
    { ...base, slug: 'hidden', state: 'Draft', status: 'Open' },
    { ...base, slug: 'withdrawn', state: 'Archived' },
    { ...base, slug: 'new', modified: '2026-12-15', status: 'Closed' },
  ];
  expect(published(sample).map(r => r.slug)).toEqual(['new', 'old']);
  expect(findUpdate('unknown')).toBeUndefined();
  expect(findUpdate('hidden', sample)).toBeUndefined();
  expect(findUpdate('withdrawn', sample)).toBeUndefined();
  for (const r of updates) expect(findUpdate(r.slug)).toBe(r);
});

it('lists the hub and each published canonical with editorial dates', async () => {
  const { default: sitemap } = await import('@/app/updates/sitemap');
  const { getSiteUrl } = await import('@/lib/site-url');
  const { generateMetadata, generateStaticParams } = await import('@/app/updates/[slug]/page');
  const hub = getSiteUrl() + '/updates';
  expect(sitemap()).toEqual([
    { url: hub, lastModified: updates[0].modified },
    ...updates.map(r => ({ url: hub + '/' + r.slug, lastModified: r.modified })),
  ]);
  expect(generateStaticParams()).toEqual(updates.map(({ slug }) => ({ slug })));
  for (const { slug } of updates) {
    const meta = await generateMetadata({ params: Promise.resolve({ slug }) });
    expect(meta.alternates?.canonical).toBe(hub + '/' + slug);
    expect(meta.openGraph?.url).toBe(meta.alternates?.canonical);
  }
  await expect(generateMetadata({ params: Promise.resolve({ slug: 'missing' }) })).rejects.toThrow(/404/);
});

it('rejects unknown slugs before streaming and passes public articles and the sitemap', async () => {
  const { NextRequest } = await import('next/server');
  const { proxy } = await import('@/proxy');
  const check = (slug: string) => proxy(new NextRequest('https://example.org/updates/' + slug)).status;
  expect(check('unknown')).toBe(404);
  expect(check('sitemap.xml')).toBe(200);
  for (const record of records) {
    expect(check(record.slug)).toBe(record.state === 'Published' ? 200 : 404);
  }
});
