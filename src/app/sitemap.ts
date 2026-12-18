/**
 * @fileoverview Sitemap route for the Canada PR Points & Pathways Calculator.
 *
 * Generated at build time (static by default in Next.js 15+) so it works with
 * static export / prerendering. Updates have a separate sitemap.
 *
 * Base URL: NEXT_PUBLIC_SITE_URL env var (via src/lib/site-url) validated
 * at build time. No secrets, no personal data.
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
  { path: '/', priority: 1 },
  { path: '/about', priority: 0.5 },
  { path: '/privacy', priority: 0.5 },
  { path: '/terms', priority: 0.5 },
  { path: '/editorial-policy', priority: 0.5 },
  { path: '/methodology', priority: 0.7 },
  { path: '/guides', priority: 0.8 },
  { path: '/draws', priority: 0.8 },
  { path: '/calculator', priority: 1 },
  { path: '/guides/clb-9-crs-score-improvement', priority: 0.8 },
  { path: '/guides/compare-crs-with-cec-draws', priority: 0.8 },
  { path: '/guides/country-context', priority: 0.8 },
  { path: '/guides/crs-score-breakdown', priority: 0.8 },
  { path: '/guides/clb-nclc-language-conversion-chart', priority: 0.8 },
  { path: '/guides/express-entry-vs-pnp-levels-plan', priority: 0.8 },
  { path: '/guides/lmia-job-offer-and-french-bonus', priority: 0.8 },
  { path: '/guides/pr-document-checklist-gckey-eca', priority: 0.8 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  // Only the tracker has an explicit editorial revision date.
  return ROUTES.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    ...(path === '/draws' ? { lastModified: '2026-12-18' } : {}),
    changeFrequency: 'monthly',
    priority,
  }));
}
