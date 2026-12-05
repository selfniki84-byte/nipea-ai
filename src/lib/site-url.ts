/**
 * @fileoverview Single source of truth for the public site URL used by
 * discovery/SEO metadata routes (robots.ts, sitemap.ts) and page metadata
 * (canonical URL + Open Graph og:url).
 *
 * Reads NEXT_PUBLIC_SITE_URL from the environment. When the env var is unset
 * (development, or a deployment that hasn't configured it yet), it falls back
 * to a clearly-marked example.com placeholder so the app builds and prerenders
 * without a real domain. example.com is a reserved documentation domain and is
 * never a real publisher, production site, or AdSense publisher ID.
 *
 * Guardrails (AGENTS.md):
 * - Never read or write .env* files here.
 * - Never invent a fake AdSense publisher ID or production domain.
 * - Country codes never enter URL query params or award CRS points.
 *
 * Before launch, set NEXT_PUBLIC_SITE_URL on your deployment platform (e.g.
 * Vercel project settings) to your real canonical domain, e.g.
 * https://canadapr-calculator.example.com (replace with your real domain).
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

export function getSiteUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl) {
    return envUrl.replace(/\/$/, '');
  }
  return 'https://canadapr-calculator.example.com';
}
