'use client';

/**
 * @fileoverview Desktop primary navigation.
 *
 * Client boundary is limited to `usePathname()` so the active link can expose
 * `aria-current="page"`. The markup itself is a plain semantic `<nav>`/`<ul>`.
 */

import { usePathname } from 'next/navigation';

import { NavigationLinks } from './NavigationLinks';

export function DesktopNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="hidden xl:block print:hidden"
    >
      <ul className="flex flex-wrap items-center gap-2">
        <NavigationLinks pathname={pathname} />
      </ul>
    </nav>
  );
}
