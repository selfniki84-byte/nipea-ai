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
import { PUBLISHER_NAV_ITEMS } from './navigation';

const CURRENT_YEAR = new Date().getFullYear();

const groups = [
  {
    title: 'Explore',
    items: PUBLISHER_NAV_ITEMS.filter(({ href }) => ['/', '/guides', '/draws', '/updates'].includes(href)),
  },
  {
    title: 'Tools',
    items: [
      ...PUBLISHER_NAV_ITEMS.filter(({ href }) => href === '/calculator' || href.startsWith('/guides/')),
      { href: '/guides/crs-score-breakdown', label: 'CRS score breakdown' },
      { href: '/guides/pr-document-checklist-gckey-eca', label: 'Document checklist' },
    ],
  },
  {
    title: 'MapleEntry',
    items: [
      { href: '/about', label: 'About' },
      { href: '/about#contact', label: 'Contact' },
      { href: '/editorial-policy', label: 'Editorial policy' },
      { href: '/methodology', label: 'Calculator methodology' },
    ],
  },
  {
    title: 'Site policies',
    items: [
      { href: '/privacy', label: 'Privacy & cookies' },
      { href: '/terms', label: 'Terms of use' },
      { href: '/terms#disclaimer', label: 'Disclaimer' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-me-border bg-me-surface text-me-fg">
      <div className="mx-auto max-w-me-app px-me-gutter py-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
          <div>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center text-heading-xl font-bold tracking-tight focus-visible:outline-me-focus"
            >
              MapleEntry
            </Link>
            <p className="max-w-sm text-me-secondary leading-relaxed text-me-fg-secondary">
              Canadian immigration guides, news and tools. Independent of the Government of Canada and IRCC.
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {groups.map(({ title, items }) => (
              <div key={title}>
                <h2 className="mb-1 font-bold">{title}</h2>
                <ul>
                  {items.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="inline-flex min-h-11 items-center py-1 text-me-secondary text-me-fg-secondary underline-offset-4 hover:text-me-fg hover:underline focus-visible:outline-me-focus"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-5 rounded-me-lg border border-me-warning-border bg-me-warning-bg p-4">
          <p className="text-me-secondary leading-relaxed text-me-warning-fg">
            {GUIDE_DISCLAIMER}
          </p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-me-caption font-semibold text-me-warning-fg">
              General guidance · Rules last reviewed: {RULE_SET_LAST_REVIEWED}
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
          &copy; {CURRENT_YEAR} MapleEntry.
        </p>
      </div>
    </footer>
  );
}
