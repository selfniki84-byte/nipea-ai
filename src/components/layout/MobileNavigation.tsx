'use client';

/**
 * @fileoverview Mobile primary navigation disclosure.
 *
 * Non-modal disclosure pattern: the trigger exposes `aria-expanded` and
 * `aria-controls`, Escape closes the menu and restores focus to the trigger,
 * and the menu closes after route navigation. Focus is not trapped because the
 * panel deliberately behaves as an inline disclosure rather than a modal.
 *
 * Focus management (M01.3 remediation F-02): selecting a destination closes the
 * disclosure and, once the destination is committed, moves focus to the page's
 * `#main-content` landmark. Same-route selections move focus immediately.
 * Modified clicks (new tab/window) are left untouched.
 *
 * Breakpoint behaviour (F-06): crossing into the desktop navigation breakpoint
 * closes the disclosure and moves focus to the visible desktop navigation if
 * focus was inside the now-hidden mobile controls.
 *
 * Panel height (F-07): the available height is derived from the measured header
 * height and the dynamic viewport unit, so the panel never overflows the
 * viewport and remains independently scrollable.
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useReducer, useRef } from 'react';
import { flushSync } from 'react-dom';

import {
  DESKTOP_NAV_MEDIA_QUERY,
  isActivePath,
  mobileMenuReducer,
  PRIMARY_CTA,
  PRIMARY_NAV_ITEMS,
} from './navigation';

const PANEL_ID = 'mobile-primary-navigation';

/** Focus the page's primary landmark (always present on content routes). */
function focusMainContent() {
  const target =
    document.getElementById('main-content') ??
    document.querySelector<HTMLElement>('main');

  target?.focus();
}

/** True when the click should be left to the browser (new tab/window). */
function isModifiedClick(event: React.MouseEvent<HTMLAnchorElement>): boolean {
  return (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  );
}

export function MobileNavigation() {
  const pathname = usePathname();
  const [menuState, dispatch] = useReducer(mobileMenuReducer, 'closed');
  const toggleRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(false);
  const pendingHrefRef = useRef<string | null>(null);
  const open = menuState === 'open';

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Layouts persist across client navigation, so close the disclosure whenever
  // the active route changes (link click, browser back/forward, etc.). Focus is
  // only moved when this component initiated a destination navigation, so
  // unrelated route changes and initial loading never steal focus.
  useEffect(() => {
    const pendingHref = pendingHrefRef.current;
    pendingHrefRef.current = null;
    dispatch('navigate');

    if (pendingHref && isActivePath(pathname, pendingHref)) {
      focusMainContent();
    }
  }, [pathname]);

  // Escape closes the disclosure and restores focus to the trigger.
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      // Commit the collapsed accessibility state before announcing the trigger through focus.
      flushSync(() => dispatch('escape'));
      toggleRef.current?.focus();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  // F-06: close when crossing into the desktop breakpoint. Using a media-query
  // listener (rather than a global resize handler) avoids work while resizing
  // within the same viewport range and leaves the menu closed on return.
  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_NAV_MEDIA_QUERY);

    function handleBreakpointChange(event: MediaQueryListEvent | MediaQueryList) {
      if (!event.matches) return;

      const wasOpen = openRef.current;
      const container = containerRef.current;
      const activeElement = document.activeElement;
      const focusWasInside =
        !!activeElement && !!container && container.contains(activeElement);

      dispatch('desktop');

      // The mobile controls become `display: none` at this breakpoint, so move
      // focus to the equivalent visible desktop navigation instead of leaving
      // it on (or losing it from) a hidden element.
      if (wasOpen && (focusWasInside || activeElement === document.body)) {
        const desktopLink = document.querySelector<HTMLAnchorElement>(
          'nav[aria-label="Primary"] a',
        );
        desktopLink?.focus();
      }
    }

    handleBreakpointChange(mediaQuery);
    mediaQuery.addEventListener('change', handleBreakpointChange);
    return () =>
      mediaQuery.removeEventListener('change', handleBreakpointChange);
  }, []);

  // F-07: derive the panel's available height from the real header height. The
  // header can wrap differently across widths (e.g. 320px), so a fixed offset is
  // unreliable. A ResizeObserver keeps the value current without global resize
  // listeners, and the panel consumes it via a `100dvh` calculation.
  useEffect(() => {
    const container = containerRef.current;
    const header = container?.closest('header');
    if (!container || !header) return;

    const updateOffset = () => {
      container.style.setProperty(
        '--me-mobile-header-offset',
        `${header.getBoundingClientRect().height}px`,
      );
    };

    updateOffset();
    const observer = new ResizeObserver(updateOffset);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  function handleDestinationClick(
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) {
    // Preserve normal modified-click behaviour (open in new tab/window).
    if (isModifiedClick(event)) return;

    dispatch('close');

    if (isActivePath(pathname, href)) {
      // Same route: no pathname change will occur, so move focus now.
      focusMainContent();
      return;
    }

    // Defer focus until the destination route commits.
    pendingHrefRef.current = href;
  }

  return (
    <div ref={containerRef} className="xl:hidden print:hidden">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={PANEL_ID}
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        onClick={() => dispatch('toggle')}
        className="inline-flex min-h-[var(--me-target-min)] min-w-[var(--me-target-min)] items-center justify-center gap-2 rounded-me border border-me-border-interactive bg-me-surface-elevated px-3 text-me-secondary font-semibold text-me-fg shadow-me-subtle transition-colors duration-[var(--me-duration-standard)] hover:bg-me-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-me-focus focus-visible:ring-offset-2 focus-visible:ring-offset-me-surface-elevated motion-reduce:transition-none"
      >
        <span aria-hidden="true" className="relative block h-4 w-4">
          <span
            className={[
              'absolute left-0 block h-0.5 w-4 rounded-me-pill bg-current transition-transform duration-[var(--me-duration-standard)] motion-reduce:transition-none',
              open ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-0.5',
            ].join(' ')}
          />
          <span
            className={[
              'absolute left-0 top-1/2 block h-0.5 w-4 -translate-y-1/2 rounded-me-pill bg-current transition-opacity duration-[var(--me-duration-standard)] motion-reduce:transition-none',
              open ? 'opacity-0' : 'opacity-100',
            ].join(' ')}
          />
          <span
            className={[
              'absolute left-0 block h-0.5 w-4 rounded-me-pill bg-current transition-transform duration-[var(--me-duration-standard)] motion-reduce:transition-none',
              open ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-0.5',
            ].join(' ')}
          />
        </span>
        <span>{open ? 'Close' : 'Menu'}</span>
      </button>

      <div
        id={PANEL_ID}
        hidden={!open}
        className="absolute inset-x-0 top-full z-30 max-h-[calc(100dvh_-_var(--me-mobile-header-offset,6rem))] overflow-y-auto overflow-x-hidden overscroll-contain border-b border-me-border bg-me-surface-elevated shadow-me-raised"
      >
        <nav
          aria-label="Primary mobile"
          className="mx-auto max-w-me-app px-me-gutter py-3"
        >
          <ul className="flex flex-col gap-1">
            {PRIMARY_NAV_ITEMS.map(({ href, label }) => {
              const active = isActivePath(pathname, href);

              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    onClick={(event) => handleDestinationClick(event, href)}
                    className={[
                      'flex min-h-[var(--me-target-min)] items-center rounded-me px-3 py-2 text-me-secondary font-medium',
                      'transition-colors duration-[var(--me-duration-standard)] motion-reduce:transition-none',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-me-focus focus-visible:ring-offset-2 focus-visible:ring-offset-me-surface-elevated',
                      active
                        ? 'bg-me-primary-soft text-me-primary font-semibold'
                        : 'text-me-fg-secondary hover:bg-me-surface hover:text-me-fg',
                    ].join(' ')}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <Link
            href={PRIMARY_CTA.href}
            onClick={(event) => handleDestinationClick(event, PRIMARY_CTA.href)}
            className="mt-3 inline-flex min-h-[var(--me-target-min)] w-full items-center justify-center rounded-me border border-me-primary bg-me-primary px-me-standard py-2 text-me-secondary font-semibold text-me-primary-fg shadow-me-subtle transition-colors duration-[var(--me-duration-standard)] hover:bg-me-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-me-focus focus-visible:ring-offset-2 focus-visible:ring-offset-me-surface-elevated motion-reduce:transition-none"
          >
            {PRIMARY_CTA.label}
          </Link>
        </nav>
      </div>
    </div>
  );
}
