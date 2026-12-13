/**
 * @fileoverview Global MapleEntry site header.
 *
 * Server component by default; only the pathname-aware navigation islands are
 * client components. The wordmark uses the approved typography and design
 * tokens (no new image asset is introduced by this milestone).
 */

import Link from 'next/link';

import { DesktopNavigation } from './DesktopNavigation';
import { MobileNavigation } from './MobileNavigation';

export function SiteHeader() {
  return (
    <header className="relative z-20 border-b border-me-border bg-me-surface-elevated text-me-fg">
      <div className="mx-auto flex max-w-me-app items-center justify-between gap-me-standard px-me-gutter py-2">
        <Link
          href="/"
          className="flex min-h-[var(--me-target-min)] flex-col justify-center rounded-me focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-me-focus focus-visible:ring-offset-2 focus-visible:ring-offset-me-surface-elevated"
        >
          <span className="text-heading-base font-bold tracking-tight text-me-fg">
            MapleEntry
          </span>
          <span className="text-me-caption font-medium text-me-fg-muted">
            Canada PR points and pathways
          </span>
        </Link>

        <DesktopNavigation />
        <MobileNavigation />
      </div>
    </header>
  );
}
