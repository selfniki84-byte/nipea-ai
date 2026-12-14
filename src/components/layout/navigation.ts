/**
 * @fileoverview Shared navigation model for the MapleEntry application shell.
 *
 * The route labels and destinations are derived from the approved repository
 * route inventory (`src/app/sitemap.ts` and the existing GuideShell SiteNav).
 * Pure data and pure helpers only — safe to import from server or client
 * components and straightforward to unit test without a DOM.
 */

export interface NavItem {
  href: string;
  label: string;
}

/**
 * Single source of truth for the desktop primary-navigation breakpoint.
 *
 * Resolves to Tailwind's `xl` breakpoint (80rem = 1280px). Tailwind classes and
 * JavaScript `matchMedia` checks must use the same effective threshold so there
 * is no width range where both navigation variants are hidden.
 */
export const DESKTOP_NAV_BREAKPOINT_PX = 1280;

/** Media query string for {@link DESKTOP_NAV_BREAKPOINT_PX}. */
export const DESKTOP_NAV_MEDIA_QUERY = `(min-width: ${DESKTOP_NAV_BREAKPOINT_PX}px)`;

/** Primary destinations shared by desktop, mobile, and footer navigation. */
export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { href: '/', label: 'Home' },
  { href: '/guides', label: 'Guides' },
  { href: '/draws', label: 'Draws' },
  { href: '/guides/clb-nclc-language-conversion-chart', label: 'CLB / NCLC Chart' },
  { href: '/calculator', label: 'CRS Calculator' },
] as const;

export const PUBLISHER_NAV_ITEMS: readonly NavItem[] = [
  ...PRIMARY_NAV_ITEMS.slice(0, 1),
  { href: '/updates', label: 'Updates' },
  ...PRIMARY_NAV_ITEMS.slice(1),
];

/** Homepage calculator call to action. */
export const PRIMARY_CTA = {
  href: '/calculator',
  label: 'Estimate your CRS score',
} as const;

export type MobileMenuState = 'closed' | 'open';

export type MobileMenuAction =
  | 'toggle'
  | 'open'
  | 'close'
  | 'escape'
  | 'navigate'
  | 'desktop';

/**
 * Mobile disclosure state machine.
 *
 * Navigation, Escape, explicit close, desktop-breakpoint crossing, and
 * navigation always collapse the menu; toggle is the only action that can open
 * it from the closed state.
 */
export function mobileMenuReducer(
  state: MobileMenuState,
  action: MobileMenuAction,
): MobileMenuState {
  switch (action) {
    case 'toggle':
      return state === 'open' ? 'closed' : 'open';
    case 'open':
      return 'open';
    case 'close':
    case 'escape':
    case 'navigate':
    case 'desktop':
      return 'closed';
    default:
      return state;
  }
}

/**
 * Returns true when `href` is the current route. Query strings and hashes are
 * ignored, trailing slashes are normalised, and nested routes keep their
 * section link active.
 */
export function isActivePath(
  pathname: string | null | undefined,
  href: string,
): boolean {
  const path = routePath(pathname);
  return path === href || (href !== '/' && path.startsWith(`${href}/`));
}

function routePath(pathname: string | null | undefined): string {
  if (!pathname) return '';
  return pathname.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
}

export function isCurrentPath(pathname: string | null, href: string): boolean {
  return routePath(pathname) === href;
}
