import {
  advisory,
  draws,
  scoreLabel,
  dateLabel,
  countLabel,
} from '@/lib/draws';
import { Controls } from './Controls';

export function DrawScroller() {
  if (!draws.length) return null;
  return (
    <section
      aria-labelledby="draw-heading"
      aria-describedby={advisory ? 'draw-notice' : undefined}
      className="border-b border-me-border bg-me-surface text-me-fg print:hidden"
    >
      <div className="mx-auto max-w-6xl px-me-gutter pb-3 text-sm">
        <div className="flex items-center gap-2 max-sm:text-xs">
          <h2 id="draw-heading" className="mr-auto font-bold">
            Selected draws
          </h2>
          <a
            className="flex min-h-[var(--me-target-min)] shrink-0 items-center font-semibold text-me-primary hover:underline"
            href="/draws"
          >
            View all draws
          </a>
          <Controls />
        </div>
        {advisory && (
          <p id="draw-notice" className="mb-2 text-me-caption text-me-fg-secondary">
            {advisory}
          </p>
        )}
        <div
          id="draw-rail"
          className="flex snap-x snap-mandatory divide-x divide-me-border overflow-x-auto motion-safe:scroll-smooth [scrollbar-width:thin]"
        >
          {draws.slice(0, 8).map((d) => (
            <a
              key={d.id}
              href={'/draws#' + d.id}
              className="w-[min(85%,18rem)] shrink-0 snap-start px-3 py-1 hover:bg-me-primary-soft focus-visible:-outline-offset-2 focus-visible:outline-me-focus"
            >
              <strong className="block">
                {d.programme} ·{' '}
                {d.short}
              </strong>
              <time
                className="block text-xs text-me-fg-secondary"
                dateTime={d.date}
              >
                {dateLabel(d.date)}
              </time>
              <span className="font-semibold text-me-primary">
                {scoreLabel(d)}
              </span>{' '}
              <span className="text-xs text-me-fg-secondary max-sm:hidden">
                · {countLabel(d.invitations)}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
