/**
 * @fileoverview Shared MapleEntry content card.
 *
 * Lightweight, non-interactive surface container. Consumes the M01.1 surface,
 * border, radius, spacing and elevation tokens. Renders a single native `<div>`.
 */

import type { ComponentPropsWithRef } from 'react';

export type CardPadding = 'none' | 'compact' | 'standard' | 'card';
export type CardElevation = 'none' | 'subtle' | 'raised';

export interface CardProps extends ComponentPropsWithRef<'div'> {
  /** Interior padding role. Defaults to `card` (24px). */
  padding?: CardPadding;
  /** Elevation role. Defaults to `subtle`. */
  elevation?: CardElevation;
}

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  compact: 'p-me-compact',
  standard: 'p-me-standard',
  card: 'p-me-card',
};

const ELEVATION_CLASSES: Record<CardElevation, string> = {
  none: '',
  subtle: 'shadow-me-subtle',
  raised: 'shadow-me-raised',
};

export function Card({
  padding = 'card',
  elevation = 'subtle',
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      className={[
        'rounded-me-lg border border-me-border bg-me-surface-elevated text-me-fg',
        PADDING_CLASSES[padding],
        ELEVATION_CLASSES[elevation],
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}
