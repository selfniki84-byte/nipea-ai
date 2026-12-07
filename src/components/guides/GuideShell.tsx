/**
 * @fileoverview Shared shell components for Canada PR SEO guide pages.
 *
 * Provides a consistent guide header (title + non-legal disclaimer +
 * rule-review badge), CLS-safe AdSense slot containers (fixed min-h-[90px]),
 * Canada.ca verification reminders, and a calculator CTA.
 *
 * Server components only — no client state, no event handlers, no server data
 * storage. Safe for static prerendering and SEO.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

import Link from 'next/link';

import {
  CANADA_CA_URL,
  GUIDE_DISCLAIMER,
  RULE_SET_LAST_REVIEWED,
} from '@/lib/site-constants';

// Re-exported for backwards compatibility with existing guide-page imports.
// The neutral shared module is the single source of truth.
export { CANADA_CA_URL, GUIDE_DISCLAIMER, RULE_SET_LAST_REVIEWED };

/**
 * CLS-safe ad slot placeholder, re-exported from the shared component system.
 * Fixed min-height (90px by default) so the slot never collapses or shifts
 * surrounding content. Spaced away from links/buttons by the parent page to
 * avoid accidental clicks.
 */
export { AdSlot } from '@/components/ui/AdSlot';

/** Visible "Rules last reviewed: YYYY-MM-DD" badge. */
export function GuideBadge() {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300"
    >
      Rules last reviewed: {RULE_SET_LAST_REVIEWED}
    </span>
  );
}

/** Non-legal disclaimer paragraph. Kept away from inputs, buttons, and ad slots. */
export function GuideDisclaimer() {
  return (
    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
      {GUIDE_DISCLAIMER}
    </p>
  );
}

/** Header shared by guide pages: title, optional subtitle, badge + disclaimer. */
interface GuideHeaderProps {
  /** Page heading (rendered as an h1). */
  title: string;
  /** Optional short subtitle. */
  subtitle?: string;
  /** Extra Tailwind classes for the header wrapper. */
  className?: string;
}

export function GuideHeader({ title, subtitle, className }: GuideHeaderProps) {
  return (
    <header className={`bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 ${className ?? ''}`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {subtitle ? (
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div className="flex-1">
              <h1 className="text-heading-xl font-bold text-foreground tracking-tight sm:text-heading-base">
                {title}
              </h1>
              <p className="mt-1.5 text-body-sm text-muted-foreground leading-relaxed">
                {subtitle}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-2 sm:mt-0">
              <GuideBadge />
              <GuideDisclaimer />
            </div>
          </div>
        ) : (
          <>
            <h1 className="text-heading-xl font-bold text-foreground tracking-tight sm:text-heading-base">
              {title}
            </h1>
            <div className="mt-2 flex flex-col sm:flex-row gap-2">
              <GuideBadge />
              <GuideDisclaimer />
            </div>
          </>
        )}
      </div>
    </header>
  );
}

/** Canada.ca verification link. */
export function CanadaCaLink({ children }: { children: React.ReactNode }) {
  return (
    <Link
      href={CANADA_CA_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-blue-600 dark:text-blue-400 underline decoration-blue-400/30 hover:decoration-blue-600/60 hover:text-blue-700 dark:hover:text-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 rounded"
    >
      {children}
      <span className="sr-only">(opens in a new tab)</span>
    </Link>
  );
}

/** One-sentence reminder to verify a topic on Canada.ca. */
interface CanadaCaReminderProps {
  /** Topic being verified (e.g. "the current CRS grid"). */
  topic: string;
}

export function CanadaCaReminder({ topic }: CanadaCaReminderProps) {
  // Inline by design: callers embed this inside <p>, <li>, and table notes, so
  // a block-level <p> here would create invalid nested paragraphs.
  return (
    <span className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
      Verify <span className="font-semibold text-zinc-700 dark:text-zinc-200">{topic}</span>{' '}
      on <CanadaCaLink>Canada.ca</CanadaCaLink> before relying on these figures.
    </span>
  );
}

/** Calculator CTA card linking to /calculator. Kept away from ad slots. */
export function CalculatorCta() {
  return (
    <div className="rounded-xl border border-blue-200 dark:border-blue-800/50 bg-blue-50 dark:bg-blue-900/10 p-4 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-blue-600 dark:bg-blue-500 flex items-center justify-center text-[10px] font-bold text-white">
          &#8594;
        </span>
        <div className="flex-1">
          <h3 className="text-sm font-bold text-blue-900 dark:text-blue-100 mb-1 tracking-tight">
            Estimate your CRS score
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3 leading-relaxed">
            Plug your details into the calculator for an instant Core / Spouse /
            Transferability / Additional breakdown and prioritized next steps.
          </p>
          <Link
            href="/calculator"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 dark:bg-blue-500 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 dark:hover:bg-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
          >
            Open calculator <span aria-hidden="true">&#8594;</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
