/**
 * @fileoverview Robots route for the Canada PR Points & Pathways Calculator.
 *
 * Generated at build time (static by default in Next.js 15+) so it works with
 * static export / prerendering. Allows crawling of /calculator and all guide
 * routes and points crawlers at the sitemap.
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

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
