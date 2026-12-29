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
 * Displays the non-legal disclaimer and calculator rule-review badge clearly.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

import Link from 'next/link';
import { Suspense } from 'react';

import { pageMetadata } from '@/lib/page-metadata';
import { AdvertisingSlot } from '@/components/advertising/AdvertisingSlot';
import { RULE_SET_LAST_REVIEWED } from '@/components/calculator/ScoreCard';
import { CalculatorBody } from './CalculatorBody';

// ---------------------------------------------------------------------------
// Page metadata (SEO)
// ---------------------------------------------------------------------------

export const metadata = pageMetadata(
  '/calculator',
  'Canada PR Points Calculator for Express Entry',
  'Calculate your Express Entry Comprehensive Ranking System (CRS) score for Canada PR. Estimate Core, Spouse, Transferability, and Additional points, check eligibility, and get prioritized next steps. Free, client-side calculator — verify official rules on Canada.ca. Not legal or immigration advice.',
);

// ---------------------------------------------------------------------------
// Page (server-rendered, static)
// ---------------------------------------------------------------------------

export default function CalculatorPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 focus:outline-none"
    >
      <div>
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
        <section
          id="understanding-crs"
          aria-labelledby="crs-help-heading"
          className="mt-8 space-y-4 border-t border-me-border pt-6 text-me-body text-me-fg-secondary print:hidden"
        >
          <h2 id="crs-help-heading" className="text-me-section-title text-me-fg">
            How to read your CRS estimate
          </h2>
          <p>
            Canada uses the Comprehensive Ranking System (CRS) to rank profiles in the Express Entry pool.
            Your estimate combines several factors, including education, work experience and language results.
            A score alone cannot tell you whether you qualify for a particular draw.
            {' '}<Link className="text-me-primary underline" href="/methodology">See how we calculate points</Link>.
          </p>
          <h3 className="text-me-card-title text-me-fg">How can I compare language results?</h3>
          <p>
            Use the{' '}
            <Link className="text-me-primary underline" href="/guides/clb-nclc-language-conversion-chart">
              language conversion chart
            </Link>{' '}
            to look up each skill separately. For example, if only your writing score improved,
            change that skill and calculate again. Compare the new breakdown with your earlier result.
          </p>
          <h3 className="text-me-card-title text-me-fg">Can I share the calculator without my answers?</h3>
          <p>
            Send the plain address mapleentry.com/calculator. Calculating puts profile details in the
            address bar. Anyone with that longer link can see those details.
            {' '}<Link className="text-me-primary underline" href="/privacy#links">Read about sharing and browser history</Link>.
          </p>
        </section>
      </div>
      <AdvertisingSlot id="calculator-end-1" template="calculator" />
    </main>
  );
}
