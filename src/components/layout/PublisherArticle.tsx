import type { ReactNode } from 'react';
import { GuideMain } from '@/components/guides/GuideShell';

type Section = { id: string; title: string; body: ReactNode };

export function PublisherArticle({ title, intro, sections, reviewed, updated }: {
  reviewed?: boolean;
  updated?: { date: string; label: string };
  title: string;
  intro: ReactNode;
  sections: Section[];
}) {
  return (
    <GuideMain>
      <article className="mx-auto max-w-[46.5rem] leading-7 [&_a]:font-medium [&_a]:text-me-primary [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:decoration-2">
        <header className="border-b-2 border-me-fg pb-5">
          <p className="text-me-secondary text-me-fg-secondary">
            MapleEntry · {updated ? 'Updated' : reviewed ? 'Reviewed' : 'Published'}{' '}
            <time dateTime={updated?.date ?? '2026-12-14'}>{updated?.label ?? '14 December 2026'}</time>
          </p>
          <h1 className="my-4 font-serif text-4xl font-bold tracking-tight text-balance sm:text-5xl">{title}</h1>
          <p className="text-lg leading-7 text-me-fg-secondary">{intro}</p>
        </header>
        {sections.length > 3 && (
          <nav aria-label="On this page" className="mt-4">
            <p className="font-bold">On this page</p>
            <ul className="flex flex-wrap gap-x-5 text-me-secondary">
              {sections.map(({ id, title }) => (
                <li key={id}><a className="inline-flex min-h-11 items-center" href={`#${id}`}>{title}</a></li>
              ))}
            </ul>
          </nav>
        )}
        {sections.map(({ id, title, body }) => (
          <section key={id} className="mt-8 space-y-4 [&_h3]:mt-6 [&_h3]:mb-1 [&_h3]:text-lg [&_h3]:font-bold">
            <h2 id={id} tabIndex={-1} className="scroll-mt-8 font-serif text-2xl leading-tight font-bold text-balance sm:text-3xl">
              {title}
            </h2>
            {body}
          </section>
        ))}
      </article>
    </GuideMain>
  );
}
