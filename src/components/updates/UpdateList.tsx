import Link from 'next/link';

import { updatePath, updates, type PublishedUpdate } from '@/lib/updates/collection';

const formatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

export function DateLabel({ date }: { date: string }) {
  return <time dateTime={date}>{formatter.format(new Date(date))}</time>;
}

export function StoryInfo({ story, compact }: { story: PublishedUpdate; compact?: boolean }) {
  return (
    <>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
        <span className="text-xs font-bold tracking-widest text-me-primary uppercase">{story.category}</span>
        {story.status && (
          <span className="border-l border-me-border-strong pl-3">
            <span className="sr-only">Status: </span>{story.status}
          </span>
        )}
      </p>
      <p className="mt-1 flex flex-wrap gap-x-4 text-sm leading-relaxed text-me-fg-secondary">
        <span>Published <DateLabel date={story.published} /></span>
        {story.modified !== story.published && <span>Updated <DateLabel date={story.modified} /></span>}
        {!compact && <span>Rules last reviewed: <DateLabel date={story.verified} /></span>}
      </p>
    </>
  );
}

export function UpdateList({ compact = false }: { compact?: boolean }) {
  const Heading = compact ? 'h3' : 'h2';
  return (
    <ol className={compact ? 'grid gap-6 md:grid-cols-2 md:gap-10' : 'divide-y divide-me-border'}>
      {(compact ? updates.slice(0, 2) : updates).map((story, index) => (
        <li key={story.slug} className={compact ? '' : 'py-6 first:pt-0'}>
          <StoryInfo story={story} compact={compact} />
          <Heading className={`mt-2 font-serif leading-tight font-bold tracking-tight text-pretty ${compact ? 'text-xl' : index === 0 ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'}`}>
            <Link href={updatePath(story)} className="block min-h-[var(--me-target-min)] underline-offset-4 hover:underline">
              {story.headline}
            </Link>
          </Heading>
          <p className="mt-2 max-w-prose leading-relaxed text-me-fg-secondary">{story.summary}</p>
        </li>
      ))}
    </ol>
  );
}
