/**
 * @fileoverview Optional lightweight country-context callout rendered on the
 * calculator page.
 *
 * Shows a compact summary of the selected origin/residence country guidance
 * (without CRS points) and links to /guides/country-context and related guides.
 * Client-side only; country selection is never written to URL query params or
 * stored server-side.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

'use client';

import Link from 'next/link';

import { getCountryContext } from '@/data/country-context';

interface CountryContextBannerProps {
  originCode: string;
  residenceCode: string;
}

export function CountryContextBanner({
  originCode,
  residenceCode,
}: CountryContextBannerProps) {
  const origin = getCountryContext(originCode).origin;
  const residence = getCountryContext(residenceCode).residence;

  return (
    <section
      className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/50 rounded-lg p-3 sm:p-4 mb-8"
      aria-labelledby="country-context-banner-heading"
    >
      <h2 id="country-context-banner-heading" className="text-xs font-bold text-amber-900 dark:text-amber-100 mb-2 tracking-tight flex items-center gap-1.5">
        <span className="text-[10px]" aria-hidden="true">&#127757;</span>
        Country context: {origin.label} &rarr; {residence.label}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[10px] text-amber-700 dark:text-amber-300 leading-relaxed">
        <div>
          <p className="font-semibold mb-1">Origin (credential/ECA):</p>
          <p>{origin.credentialContext}</p>
        </div>
        <div>
          <p className="font-semibold mb-1">Residence (language/police/inland-outland):</p>
          <p>{residence.inlandOutland}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/guides/country-context"
          className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 underline hover:text-amber-700 dark:hover:text-amber-300"
        >
          Full country context guide →
        </Link>
        <Link
          href="/guides/pr-document-checklist-gckey-eca"
          className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 underline hover:text-amber-700 dark:hover:text-amber-300"
        >
          ECA & document checklist →
        </Link>
        <p className="text-[10px] text-amber-500 dark:text-amber-400 mt-1 sm:mt-0">
          Country context never awards CRS points — guidance only.
        </p>
      </div>
    </section>
  );
}


