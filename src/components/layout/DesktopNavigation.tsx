'use client';

/**
 * @fileoverview Desktop primary navigation.
 *
 * Client boundary is limited to `usePathname()` so the active link can expose
 * `aria-current="page"`. The markup itself is a plain semantic `<nav>`/`<ul>`.
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { isActivePath, PRIMARY_NAV_ITEMS } from './navigation';

export function DesktopNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="hidden border-t border-me-border xl:block"
    >
      <div className="mx-auto max-w-me-app px-me-gutter">
        <ul className="flex flex-wrap items-center gap-1 py-1.5">
          {PRIMARY_NAV_ITEMS.map(({ href, label }) => {
            const active = isActivePath(pathname, href);

            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={[
                    'inline-flex min-h-[var(--me-target-min)] items-center rounded-me px-3 text-me-caption font-semibold',
                    'transition-colors duration-[var(--me-duration-standard)] motion-reduce:transition-none',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-me-focus focus-visible:ring-offset-2 focus-visible:ring-offset-me-surface-elevated',
                    active
                      ? 'bg-me-primary-soft text-me-primary'
                      : 'text-me-fg-secondary hover:bg-me-surface hover:text-me-fg',
                  ].join(' ')}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
