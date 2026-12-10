/**
 * @fileoverview Sitemap route for the Canada PR Points & Pathways Calculator.
 *
 * Generated at build time (static by default in Next.js 15+) so it works with
 * static export / prerendering. Lists the homepage, /calculator, the guide index and all six articles.
 *
 * Base URL: NEXT_PUBLIC_SITE_URL env var (via src/lib/site-url) with a safe
 * example.com placeholder fallback. No secrets, no personal data.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

import type { MetadataRoute } from 'next';

import { getSiteUrl } from '@/lib/site-url';

// Metadata routes (sitemap/robots) are static by default in Next.js 15+ when
// they don't read request APIs, so they prerender at build time without
// `export const dynamic = 'force-static'`. That config is incompatible with
// `nextConfig.cacheComponents: true` in this project.

const SITE_URL = getSiteUrl();

const ROUTES = [
  { path: '/calculator', priority: 1 },
  { path: '/guides/country-context', priority: 0.8 },
  { path: '/guides/crs-score-breakdown', priority: 0.8 },
  { path: '/guides/clb-nclc-language-conversion-chart', priority: 0.8 },
  { path: '/guides/express-entry-vs-pnp-levels-plan', priority: 0.8 },
  { path: '/guides/lmia-job-offer-and-french-bonus', priority: 0.8 },
  { path: '/guides/pr-document-checklist-gckey-eca', priority: 0.8 },
] as const;

/** Rule-set last-reviewed date, kept in sync with the guide pages. */
const LAST_REVIEWED = '2026-12-03';

export default function sitemap(): MetadataRoute.Sitemap {
  const contentRoutes = ROUTES.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(LAST_REVIEWED),
    changeFrequency: 'monthly' as const,
    priority,
  }));

  return [
    { url: SITE_URL + '/', changeFrequency: 'monthly', priority: 1 },
    { url: SITE_URL + '/guides', changeFrequency: 'monthly', priority: 0.8 },
    ...contentRoutes,
  ];
}
