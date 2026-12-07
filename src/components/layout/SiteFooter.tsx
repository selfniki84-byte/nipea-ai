/**
 * @fileoverview Global MapleEntry site footer.
 *
 * Server component. Reuses the approved route inventory and the existing
 * non-legal disclaimer, Canada.ca verification link, and rule-review date.
 * No ads, tracking, or personal data.
 */

import Link from 'next/link';

import {
  CANADA_CA_URL,
  GUIDE_DISCLAIMER,
  RULE_SET_LAST_REVIEWED,
} from '@/lib/site-constants';
import { PRIMARY_CTA, PRIMARY_NAV_ITEMS } from './navigation';

const CURRENT_YEAR = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="border-t border-me-border bg-me-surface text-me-fg">
      <div className="mx-auto max-w-me-app px-me-gutter py-8">
        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div>
            <Link
              href={PRIMARY_CTA.href}
              className="inline-flex rounded-me text-heading-base font-bold tracking-tight text-me-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-me-focus focus-visible:ring-offset-2 focus-visible:ring-offset-me-surface"
            >
              MapleEntry
            </Link>
            <p className="mt-2 max-w-sm text-me-secondary text-me-fg-secondary">
              Free client-side CRS estimates and original Canada PR guidance for
              skilled workers, international students, and provincial nominees.
            </p>
            <p className="mt-3 text-me-caption text-me-fg-muted">
              Country of origin or residence never changes CRS points.
            </p>
          </div>

          <div>
            <h2 className="text-me-caption font-semibold uppercase tracking-wider text-me-fg-muted">
              Explore the site
            </h2>
            <nav aria-label="Footer" className="mt-3">
              <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
                {PRIMARY_NAV_ITEMS.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-flex min-h-[var(--me-target-min)] items-center rounded-me text-me-secondary text-me-fg-secondary transition-colors duration-[var(--me-duration-standard)] hover:text-me-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-me-focus focus-visible:ring-offset-2 focus-visible:ring-offset-me-surface motion-reduce:transition-none"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-8 rounded-me-lg border border-me-warning-border bg-me-warning-bg p-4">
          <p className="text-me-secondary leading-relaxed text-me-warning-fg">
            {GUIDE_DISCLAIMER}
          </p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-me-caption font-semibold text-me-warning-fg">
              Rules last reviewed: {RULE_SET_LAST_REVIEWED}
            </p>
            <Link
              href={CANADA_CA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[var(--me-target-min)] items-center rounded-me text-me-caption font-semibold text-me-warning-fg underline decoration-current underline-offset-2 hover:decoration-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-me-focus focus-visible:ring-offset-2 focus-visible:ring-offset-me-warning-bg"
            >
              Verify official rules on Canada.ca
              <span className="sr-only"> (opens in a new tab)</span>
            </Link>
          </div>
        </div>

        <p className="mt-6 text-me-caption text-me-fg-muted">
          &copy; {CURRENT_YEAR} MapleEntry. Not legal or immigration advice.
        </p>
      </div>
    </footer>
  );
}
