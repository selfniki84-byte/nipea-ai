/**
 * @fileoverview Shared MapleEntry text/number input.
 *
 * Presentational only: no formatting, validation or calculator logic. All
 * native input attributes (value, onChange, name, type, required, disabled,
 * min/max/step, inputMode, aria-*) pass through unchanged.
 *
 * Optional `label`, `hint` and `error` props render a field wrapper and are
 * associated automatically (`htmlFor`, `aria-describedby`); the input is marked
 * `aria-invalid` when needed. Caller ids are preserved. When no id (or an empty
 * id) is supplied, a stable id from `useId()` is used so associations still work
 * without hydration mismatches.
 */

import { useId } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface InputProps extends ComponentPropsWithRef<'input'> {
  /** Visible field label. Associated automatically, with or without `id`. */
  label?: ReactNode;
  /** Guidance text rendered below the input and referenced by `aria-describedby`. */
  hint?: string;
  /** Error message rendered below the input and referenced by `aria-describedby`. */
  error?: string;
  /** Marks the input invalid without rendering a message. */
  invalid?: boolean;
  /** Extra classes for the field wrapper (ignored when no wrapper is rendered). */
  containerClassName?: string;
}

const INPUT_CLASSES =
  'block w-full min-h-[var(--me-target-min)] rounded-me border border-me-border-interactive bg-me-surface-elevated px-me-compact py-2 text-me-body text-me-fg placeholder:text-me-fg-muted transition-colors duration-[var(--me-duration-standard)] ease-[var(--me-easing-standard)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-me-focus focus-visible:ring-offset-2 focus-visible:ring-offset-me-bg disabled:cursor-not-allowed disabled:bg-me-surface disabled:text-me-fg-muted';

const INVALID_CLASSES =
  'border-me-error-fg focus-visible:ring-me-error-fg';

export function Input({
  label,
  hint,
  error,
  invalid,
  id,
  className,
  containerClassName,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalidProp,
  ...props
}: InputProps) {
  const generatedId = useId();

  const isInvalid =
    invalid === true ||
    Boolean(error) ||
    ariaInvalidProp === true ||
    ariaInvalidProp === 'true';

  // Preserve caller ids; fall back to a stable, SSR-safe generated id when the
  // caller omits one (or passes an empty string).
  const controlId = id || generatedId;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;

  const describedBy = Array.from(
    new Set(
      [ariaDescribedBy ?? '', hintId ?? '', errorId ?? '']
        .join(' ')
        .split(/\s+/)
        .filter(Boolean),
    ),
  ).join(' ') || undefined;

  const input = (
    <input
      {...props}
      id={controlId}
      aria-invalid={isInvalid ? true : ariaInvalidProp}
      aria-describedby={describedBy}
      className={[INPUT_CLASSES, isInvalid ? INVALID_CLASSES : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
    />
  );

  if (!label && !hint && !error) {
    return input;
  }

  return (
    <div className={['space-y-me-compact', containerClassName ?? ''].filter(Boolean).join(' ')}>
      {label ? (
        <label htmlFor={controlId} className="block text-me-secondary font-medium text-me-fg">
          {label}
        </label>
      ) : null}
      {input}
      {hint ? (
        <p id={hintId} className="text-me-caption text-me-fg-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-me-caption font-medium text-me-error-fg"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
