import type { Metadata } from 'next';

import { getSiteUrl } from '@/lib/site-url';

const BRAND = 'MapleEntry';

export const siteTitle = { default: BRAND, template: `%s | ${BRAND}` };

// Next replaces nested social metadata on child pages. Supply each complete
// object here, using only a static route path (never calculator search params).
export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = getSiteUrl() + path;
  const socialTitle = `${title} | ${BRAND}`;
  return {
    // The root layout template only applies to child segments.
    title: path === '/' ? { absolute: socialTitle } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      locale: 'en_CA',
      siteName: BRAND,
      url,
      title: socialTitle,
      description,
    },
    twitter: { card: 'summary', title: socialTitle, description },
  };
}
