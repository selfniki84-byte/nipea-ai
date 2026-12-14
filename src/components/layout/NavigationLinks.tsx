import Link from 'next/link';
import type { MouseEvent } from 'react';

import { isActivePath, isCurrentPath, PUBLISHER_NAV_ITEMS } from './navigation';

interface NavigationLinksProps {
  pathname: string | null;
  onSelect?: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
}

export function NavigationLinks({ pathname, onSelect }: NavigationLinksProps) {
  return PUBLISHER_NAV_ITEMS.map(({ href, label }) => {
    const current = isCurrentPath(pathname, href);
    const active = isActivePath(pathname, href);

    return (
      <li key={href}>
        <Link
          href={href}
          aria-current={current ? 'page' : undefined}
          onClick={onSelect && ((event) => onSelect(event, href))}
          className={[
            'flex min-h-[var(--me-target-min)] items-center rounded-me px-4 py-2 text-me-secondary font-semibold',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-me-focus focus-visible:ring-offset-2 focus-visible:ring-offset-me-surface-elevated',
            current && 'underline underline-offset-4',
            href === '/calculator'
              ? 'justify-center bg-me-primary text-me-primary-fg hover:bg-me-primary-hover'
              : active
                ? 'bg-me-primary-soft text-me-primary'
                : 'text-me-fg-secondary hover:bg-me-surface hover:text-me-fg',
          ].filter(Boolean).join(' ')}
        >
          {label}
        </Link>
      </li>
    );
  });
}
