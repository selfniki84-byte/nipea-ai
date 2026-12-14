import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AdvertisingSlot, type AdvertisingSlotProps } from './AdvertisingSlot';
import { inventory, type PlacementId } from './inventory';

const ids = Object.keys(inventory) as PlacementId[];
const states = ['filled', 'delayed', 'empty', 'blocked', 'disabled'] as const;

function render(id: PlacementId, overrides: Partial<AdvertisingSlotProps> = {}) {
  return renderToStaticMarkup(createElement(AdvertisingSlot, {
    id, template: inventory[id].template, preview: 'filled', ...overrides,
  }));
}

afterEach(() => vi.unstubAllEnvs());

describe('preview inventory', () => {
  it('keeps the internal positions stable and opt-in', () => {
    expect([...ids].sort()).toEqual([
      'home-display-1', 'home-feed-1', 'home-display-2', 'guides-feed-1',
      'guides-display-1', 'guide-body-1', 'guide-body-2', 'guide-end-1',
      'guide-rail-1', 'calculator-end-1', 'update-body-1', 'update-end-1',
      'updates-feed-1', 'updates-end-1',
    ].sort());
    for (const id of ids) {
      expect(inventory[id].enabled).toBe(false);
      expect(render(id)).toBe('');
      expect(render(id, { enabled: true, preview: undefined })).toBe('');
      expect(render(id, { enabled: true, preview: 'disabled' })).toBe('');
    }
  });

  it('respects template and viewport eligibility', () => {
    expect(render('guide-rail-1', { enabled: true, template: 'home' })).toBe('');
    expect(render('guide-rail-1', { enabled: true })).toContain('hidden lg:flex');
  });

  it('fails closed even with explicit preview overrides in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    for (const id of ids) {
      for (const preview of states) expect(render(id, { enabled: true, preview })).toBe('');
    }
  });

  it.each([
    ['home-display-1', 'display'],
    ['guides-feed-1', 'in-feed'],
    ['guide-body-1', 'in-article'],
    ['guide-end-1', 'text-sponsor'],
  ] as const)('renders labelled, print-hidden %s with no provider resources', (id, format) => {
    const html = render(id, { enabled: true });
    expect(html).toContain(`data-placement="${id}"`);
    expect(html).toContain(`data-format="${format}"`);
    expect(html).toContain('aria-label="Advertisement"');
    expect(html).toContain('>Advertisement</span>');
    expect(html).toContain('print:hidden');
    expect(html).toContain('mt-8 mb-8');
    expect(html).toContain(format === 'display'
      ? 'min-h-[200px] md:min-h-[144px]' : 'min-h-[280px] md:min-h-[250px]');
    expect(html).toContain('(fictional)');
    expect(html).not.toMatch(/<(script|iframe|img|ins)|src=|adsbygoogle|ca-pub-/i);
  });

  it.each(['delayed', 'empty', 'blocked'] as const)('keeps an inert %s reservation', preview => {
    for (const id of ids) {
      const html = render(id, { enabled: true, preview });
      expect(html).toContain('aria-hidden="true"');
      expect(html).toMatch(/><\/aside>$/);
      expect(html).not.toMatch(/tabindex|aria-live|href/i);
      expect(html.match(/class="[^"]+"/)?.[0]).toBe(
        render(id, { enabled: true }).match(/class="[^"]+"/)?.[0],
      );
    }
  });

  it('identifies the sponsored destination and suppresses the referrer', () => {
    const html = render('guide-end-1', { enabled: true, label: 'Advertisement by Pinefold' });
    expect(html).toContain('aria-label="Advertisement by Pinefold"');
    expect(html).toContain('href="https://pinefold.example/"');
    expect(html).toContain('rel="sponsored noreferrer"');
    expect(html).toContain('Sponsored link');
    expect(html).toContain('focus-visible:outline-2');
  });
});
