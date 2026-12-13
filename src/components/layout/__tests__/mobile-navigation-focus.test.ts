// @vitest-environment jsdom

import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import { MobileNavigation } from '../MobileNavigation';

vi.mock('next/navigation', () => ({
  usePathname: () => '/calculator',
}));

it('closes the mobile disclosure before restoring focus on Escape', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);

  try {
    act(() => root.render(createElement(MobileNavigation)));
    const trigger = container.querySelector('button')!;
    const panel = container.querySelector<HTMLElement>('#mobile-primary-navigation')!;
    const link = panel.querySelector('a')!;

    act(() => trigger.click());
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(panel.hidden).toBe(false);
    link.focus();
    expect(document.activeElement).toBe(link);

    const stateOnFocus = vi.fn(() => ({
      expanded: trigger.getAttribute('aria-expanded'),
      panelHidden: panel.hidden,
    }));
    trigger.addEventListener('focus', stateOnFocus);

    act(() => {
      link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });

    expect(panel.hidden).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
    expect(stateOnFocus.mock.results.map(result => result.value)).toEqual([
      { expanded: 'false', panelHidden: true },
    ]);
  } finally {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  }
});

it('collapses on destination selection and desktop breakpoint crossing', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const media = new EventTarget();
  vi.stubGlobal('matchMedia', () => media);
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);

  try {
    act(() => root.render(createElement(MobileNavigation)));
    const trigger = container.querySelector('button')!;
    const guides = container.querySelector<HTMLAnchorElement>('a[href="/guides"]')!;
    container.addEventListener('click', event => event.preventDefault());
    act(() => trigger.click());
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    act(() => guides.click());
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    act(() => trigger.click());
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    act(() => {
      media.dispatchEvent(Object.assign(new Event('change'), { matches: true }));
    });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  } finally {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  }
});
