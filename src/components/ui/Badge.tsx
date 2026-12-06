/**
 * @fileoverview Shared MapleEntry status badge.
 *
 * Non-interactive status label. Colour is supported by a screen-reader-only
 * status word, so meaning never depends on colour alone.
 *
 * Callers must supply meaningful visible content whenever the badge communicates
 * an essential status (for example "Not eligible" rather than "Error"). The
 * colour variant and the screen-reader-only status word are supplementary cues
 * and are not substitutes for visible status information.
 */

import type { ComponentPropsWithRef } from 'react';

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'error';

export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  /** Semantic status role. Defaults to `neutral`. */
  variant?: BadgeVariant;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'border-me-border bg-me-surface text-me-fg-secondary',
  success: 'border-me-success-border bg-me-success-bg text-me-success-fg',
  warning: 'border-me-warning-border bg-me-warning-bg text-me-warning-fg',
  error: 'border-me-error-border bg-me-error-bg text-me-error-fg',
};

const STATUS_LABELS: Record<BadgeVariant, string> = {
  neutral: 'Note',
  success: 'Success',
  warning: 'Warning',
  error: 'Error',
};

export function Badge({
  variant = 'neutral',
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      className={[
        'inline-flex items-center gap-1 rounded-me-pill border px-2.5 py-0.5 text-me-caption font-semibold',
        VARIANT_CLASSES[variant],
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="sr-only">{STATUS_LABELS[variant]}: </span>
      {children}
    </span>
  );
}
