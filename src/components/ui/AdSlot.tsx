/**
 * @fileoverview Shared MapleEntry advertisement placeholder.
 *
 * Presentational only: no live ads, scripts, tracking, publisher IDs, consent
 * integrations or network calls. Reserves layout space with a fixed minimum
 * height so inserting an ad cannot shift surrounding content (CLS-safe).
 *
 * Default minimum height is 90px (small leaderboard). `size="large"` reserves
 * 250px for a rectangle slot. The visible label defaults to "Advertisement".
 */

import type { ComponentPropsWithRef } from 'react';

export type AdSlotSize = 'small' | 'large';

export interface AdSlotProps extends ComponentPropsWithRef<'div'> {
  /** Visible and accessible slot label. Defaults to "Advertisement". */
  label?: string;
  /** Reserved height role. Defaults to `small` (90px). */
  size?: AdSlotSize;
}

const SIZE_CLASSES: Record<AdSlotSize, string> = {
  small: 'min-h-[90px]',
  large: 'min-h-[250px]',
};

export function AdSlot({
  label = 'Advertisement',
  size = 'small',
  className,
  ...props
}: AdSlotProps) {
  return (
    <div
      {...props}
      role="region"
      aria-label={label}
      className={[
        'flex w-full items-center justify-center rounded-me-lg border border-me-border bg-me-surface text-me-caption font-semibold uppercase tracking-wider text-me-fg-muted',
        SIZE_CLASSES[size],
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {label}
    </div>
  );
}
