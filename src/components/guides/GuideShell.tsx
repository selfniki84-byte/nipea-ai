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

/** Non-legal disclaimer shown on every guide page. */
export const GUIDE_DISCLAIMER =
  'Not legal or immigration advice — verify official rules on Canada.ca before any immigration decision.';

/** Rule-set last-reviewed date, kept in sync with the calculator lib modules. */
export const RULE_SET_LAST_REVIEWED = '2026-12-03';

/** Official IRCC hub used for all verification reminders. */
export const CANADA_CA_URL =
  'https://www.canada.ca/en/immigration-refugees-citizenship.html';

/**
 * CLS-safe ad slot placeholder. Fixed min-height ([90px]) so the slot never
 * collapses or shifts surrounding content. Spaced away from links/buttons by
 * the parent page to avoid accidental clicks.
 */
interface AdSlotProps {
  /** Accessible label for the slot. */
  label?: string;
  /** Extra Tailwind classes. */
  className?: string;
}

export function AdSlot({ label = 'Advertisement', className }: AdSlotProps) {
  return (
    <div
      className={`min-h-[90px] w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/50 flex items-center justify-center text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 ${className ?? ''}`}
      role="region"
      aria-label={label}
    >
      {label}
    </div>
  );
}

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
  return (
    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
      Verify <span className="font-semibold text-zinc-700 dark:text-zinc-200">{topic}</span>{' '}
      on <CanadaCaLink>Canada.ca</CanadaCaLink> before relying on these figures.
    </p>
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

// ---------------------------------------------------------------------------
// Site-wide navigation: unobtrusive cross-links between the calculator and
// all four SEO guide pages. Kept away from ad slots (min-h-[90px]) and form
// controls. Pure server component — no hooks, no client state.
// ---------------------------------------------------------------------------

interface SiteNavItemProps {
  /** Link destination. */
  href: string;
  /** Visible link text. */
  label: string;
  /** When true, visually marks this link as the current page. */
  active?: boolean;
}

function SiteNavItem({ href, label, active = false }: SiteNavItemProps) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`
        text-xs font-medium rounded-lg px-3 py-1.5 transition-colors
        ${active
          ? 'bg-blue-600 dark:bg-blue-500 text-white shadow-sm'
          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
        }
      `}
    >
      {label}
    </Link>
  );
}

/** Registered site routes exposed through SiteNav. */
const SITE_LINKS = [
  { href: '/calculator', label: 'CRS Calculator' },
  {
    href: '/guides/country-context',
    label: 'Country Context',
  },
  {
    href: '/guides/crs-score-breakdown',
    label: 'CRS Score Breakdown',
  },
  {
    href: '/guides/clb-nclc-language-conversion-chart',
    label: 'CLB / NCLC Chart',
  },
  {
    href: '/guides/express-entry-vs-pnp-levels-plan',
    label: 'Express Entry vs PNP',
  },
  {
    href: '/guides/lmia-job-offer-and-french-bonus',
    label: 'LMIA / Job Offer & French Bonus',
  },
  {
    href: '/guides/pr-document-checklist-gckey-eca',
    label: 'PR Document Checklist',
  },
] as const;

interface SiteNavProps {
  /** href of the current page, used to highlight the active link. */
  activeHref?: string;
  /** Extra Tailwind classes for the wrapper. */
  className?: string;
}

/**
 * Secondary site navigation rendered on guide pages (and the calculator).
 * CLS-safe: fixed-height container is not used here, and the link list is
 * placed away from AdSlot placeholders so it never competes with ads.
 */
export function SiteNav({ activeHref, className }: SiteNavProps) {
  return (
    <nav
      aria-label="Site navigation"
      className={`bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 ${className ?? ''}`}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 px-3 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 shrink-0">
            Explore the site
          </p>
          <div className="flex flex-wrap gap-1 flex-1 min-w-0">
            {SITE_LINKS.map(({ href, label }) => (
              <SiteNavItem
                key={href}
                href={href}
                label={label}
                active={activeHref === href}
              />
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
