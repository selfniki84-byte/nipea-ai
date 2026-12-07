/**
 * @fileoverview Calculator page for the Canada PR / Express Entry CRS calculator.
 *
 * Server page: exports route metadata and renders the client calculator body
 * under a Suspense boundary so `useSearchParams` can hydrate on the client.
 *
 * A stable `<main id="main-content">` wraps the Suspense boundary so the skip
 * link target exists in the initial streamed HTML (loading state) and in the
 * hydrated DOM, with exactly one `main-content` ID at all times (F-05).
 *
 * Stateless URL query parameter synchronization. Safe parsing/clamping ensures
 * malformed or missing query params never crash or cause hydration mismatch.
 *
 * Displays the non-legal disclaimer and rule-review badge (2026-12-03) clearly.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

import type { Metadata } from 'next';
import { Suspense } from 'react';

import { getSiteUrl } from '@/lib/site-url';
import { RULE_SET_LAST_REVIEWED } from '@/components/calculator/ScoreCard';
import { CalculatorBody } from './CalculatorBody';

const SITE_URL = getSiteUrl();

// ---------------------------------------------------------------------------
// Page metadata (SEO)
// ---------------------------------------------------------------------------

export const metadata: Metadata = {
  title: 'Canada PR Points Calculator — Express Entry CRS Score Estimator',
  description:
    'Calculate your Express Entry Comprehensive Ranking System (CRS) score for Canada PR. Estimate Core, Spouse, Transferability, and Additional points, check eligibility, and get prioritized next steps. Free, client-side calculator — verify official rules on Canada.ca. Not legal or immigration advice.',
  alternates: {
    canonical: `${SITE_URL}/calculator`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/calculator`,
    title: 'Canada PR Points Calculator — Express Entry CRS Score Estimator',
    description:
      'Calculate your Express Entry Comprehensive Ranking System (CRS) score for Canada PR. Estimate Core, Spouse, Transferability, and Additional points, check eligibility, and get prioritized next steps. Free, client-side calculator — verify official rules on Canada.ca. Not legal or immigration advice.',
  },
};

// ---------------------------------------------------------------------------
// Page (server-rendered, static)
// ---------------------------------------------------------------------------

export default function CalculatorPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 focus:outline-none"
    >
      <Suspense fallback={
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900 font-sans">
          <div className="bg-white dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-700 sticky top-0 z-10">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <h1 className="text-heading-lg font-bold text-foreground tracking-tight">
                Canada PR Points Calculator
              </h1>
              <span className="mt-2 inline-flex items-center gap-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
                Rules last reviewed: {RULE_SET_LAST_REVIEWED}
              </span>
            </div>
          </div>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="animate-pulse text-zinc-500 dark:text-zinc-400">
              Loading calculator…
            </div>
          </div>
        </div>
      }>
        <CalculatorBody />
      </Suspense>
    </main>
  );
}
