/**
 * @fileoverview Shared MapleEntry button.
 *
 * Presentational only: no business logic, no client state. Consumes the M01.1
 * design tokens (`me-*` Tailwind utilities). Renders a native `<button>` so
 * keyboard, form and screen-reader semantics are preserved.
 *
 * Loading state sets `aria-busy`, disables the button, and removes the click
 * handler so activation is impossible while loading.
 */

import type { ComponentPropsWithRef } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  /** Visual emphasis. Defaults to `primary`. */
  variant?: ButtonVariant;
  /** Control height and padding. Defaults to `md` (44px target). */
  size?: ButtonSize;
  /** Renders a busy indicator, disables the button, and blocks activation. */
  loading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'border-me-primary bg-me-primary text-me-primary-fg shadow-me-subtle hover:bg-me-primary-hover disabled:border-me-primary-soft disabled:bg-me-primary-soft disabled:text-me-primary disabled:shadow-none',
  secondary:
    'border-me-border-interactive bg-me-surface-elevated text-me-fg shadow-me-subtle hover:bg-me-surface hover:text-me-fg disabled:border-me-border disabled:bg-me-surface disabled:text-me-fg-muted disabled:shadow-none',
  ghost:
    'border-transparent bg-transparent text-me-fg-secondary hover:bg-me-surface hover:text-me-fg disabled:bg-transparent disabled:text-me-fg-muted',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-10 px-3 py-1.5 text-me-secondary',
  md: 'min-h-[var(--me-target-min)] px-me-standard py-2 text-me-secondary',
  lg: 'min-h-12 px-6 py-2.5 text-me-body',
};

/** Shared visual treatment for buttons and links that act as calls to action. */
export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
) {
  return [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-me border text-center font-semibold',
    'transition-colors duration-[var(--me-duration-standard)] ease-[var(--me-easing-standard)] motion-reduce:transition-none',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-me-focus focus-visible:ring-offset-2 focus-visible:ring-offset-me-bg',
    'disabled:cursor-not-allowed aria-busy:cursor-wait',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  type = 'button',
  className,
  children,
  onClick,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onClick={loading ? undefined : onClick}
      className={buttonClasses(variant, size, className)}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
        />
      ) : null}
      <span>{children}</span>
      {loading ? <span className="sr-only"> (loading)</span> : null}
    </button>
  );
}
