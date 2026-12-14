import type { AdSlotSize } from '../ui/AdSlot';

export type AdFormat = 'display' | 'in-feed' | 'in-article' | 'text-sponsor';
export type AdTemplate = 'home' | 'guides' | 'guide' | 'calculator' | 'updates' | 'update';

interface Placement {
  template: AdTemplate;
  format: AdFormat;
  size: AdSlotSize;
  viewport: 'all' | 'desktop';
  enabled: boolean;
}

// Internal positions only. Small units expand on narrow screens for wrapped copy.
function placement(
  template: AdTemplate,
  format: AdFormat,
  size: AdSlotSize,
  viewport: Placement['viewport'] = 'all',
): Placement {
  return { template, format, size, viewport, enabled: false };
}

export const inventory = {
  'home-display-1': placement('home', 'display', 'small'),
  'home-feed-1': placement('home', 'in-feed', 'large'),
  'home-display-2': placement('home', 'display', 'large'),
  'guides-feed-1': placement('guides', 'in-feed', 'large'),
  'guides-display-1': placement('guides', 'display', 'small'),
  'guide-body-1': placement('guide', 'in-article', 'large'),
  'guide-body-2': placement('guide', 'in-article', 'large'),
  'guide-end-1': placement('guide', 'text-sponsor', 'large'),
  'guide-rail-1': placement('guide', 'display', 'large', 'desktop'),
  'calculator-end-1': placement('calculator', 'display', 'large'),
  'updates-feed-1': placement('updates', 'in-feed', 'large'),
  'updates-end-1': placement('updates', 'display', 'large'),
  'update-body-1': placement('update', 'in-article', 'large'),
  'update-end-1': placement('update', 'text-sponsor', 'large'),
};

export type PlacementId = keyof typeof inventory;
