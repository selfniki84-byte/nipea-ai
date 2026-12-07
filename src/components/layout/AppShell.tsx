/**
 * @fileoverview MapleEntry application shell.
 *
 * Provides the skip-to-content link, global header, page content slot, and
 * global footer. Server component only — client interactivity lives inside the
 * navigation islands.
 */

import type { ReactNode } from 'react';

import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:inline-flex focus:min-h-[var(--me-target-min)] focus:items-center focus:rounded-me focus:border focus:border-me-border-interactive focus:bg-me-surface-elevated focus:px-4 focus:py-2 focus:text-me-secondary focus:font-semibold focus:text-me-fg focus:shadow-me-raised focus:outline-none focus:ring-2 focus:ring-me-focus focus:ring-offset-2 focus:ring-offset-me-bg"
    >
      Skip to main content
    </a>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SkipLink />
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}
