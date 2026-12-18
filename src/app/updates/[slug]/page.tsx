import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { AdvertisingSlot } from '@/components/advertising/AdvertisingSlot';
import { Disclaimer, Resources, resourceLink } from '@/components/updates/Resources';
import { DateLabel, StoryInfo } from '@/components/updates/UpdateList';
import { pageMetadata } from '@/lib/page-metadata';
import { getSiteUrl } from '@/lib/site-url';
import { findUpdate, updatePath, updates, type PublishedUpdate } from '@/lib/updates/collection';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return updates.map(({ slug }) => ({ slug }));
}

async function getStory({ params }: Props) {
  return findUpdate((await params).slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const story = await getStory(props);
  const meta = pageMetadata(updatePath(story), story.headline, story.summary);
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: 'article',
      publishedTime: story.published,
      modifiedTime: story.modified,
      section: story.category,
    },
  };
}

function StructuredData({ story }: { story: PublishedUpdate }) {
  const origin = getSiteUrl();
  const url = origin + updatePath(story);
  const publisher = { '@type': 'Organization', name: 'MapleEntry', url: origin };
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: story.headline,
        description: story.summary,
        articleSection: story.category,
        mainEntityOfPage: url,
        datePublished: story.published,
        dateModified: story.modified,
        author: publisher,
        publisher,
        citation: story.sources.map(s => s.href),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' },
          { '@type': 'ListItem', position: 2, name: 'Updates', item: origin + '/updates' },
          { '@type': 'ListItem', position: 3, name: story.headline, item: url },
        ],
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export default async function ArticlePage(props: Props) {
  const story = await getStory(props);
  // Review each story's section breaks explicitly. New stories get no slots.
  const researcher = story.slug === 'express-entry-researcher-changes-2026';
  const bodyEligible = researcher || story.slug === 'home-care-worker-immigration-pilots';
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-me-gutter pt-3 pb-10 text-me-fg [&_a:focus-visible]:outline-me-focus">
      <StructuredData story={story} />
      <Link href="/updates" className={resourceLink}>← All updates</Link>
      <article>
        <header className="mt-3 mb-6 border-b-2 border-me-fg pb-5">
          <StoryInfo story={story} />
          <h1 className="mt-3 max-w-[34ch] font-serif text-3xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl">{story.headline}</h1>
          <p className="mt-4 text-sm font-semibold">By MapleEntry · {story.type}</p>
        </header>
        <div className="grid gap-8 lg:grid-cols-[2fr_1fr] lg:gap-12">
          <div className="max-w-prose space-y-4 text-base leading-relaxed sm:text-lg [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:tracking-tight">
            <p className="font-serif text-xl leading-snug sm:text-2xl">{story.answer}</p>
            <p className="flex flex-wrap gap-x-6 gap-y-1 border-l-4 border-me-primary bg-me-surface p-3 text-base">
              <span>Announced <DateLabel date={story.announced} /></span>
              {story.effective && <span>Effective <DateLabel date={story.effective} /></span>}
            </p>
            <h2>What changed</h2>
            {story.changes.map(text => <p key={text}>{text}</p>)}
            {bodyEligible && <AdvertisingSlot id="update-body-1" template="update" className="my-8!" />}
            <h2>Who is affected</h2>
            {story.audience.map(({ group, detail }) => <p key={group}><strong>{group}.</strong> {detail}</p>)}
            {story.example && (
              <>
                <h2>{story.example.title}</h2>
                {story.example.paragraphs.map(text => <p key={text}>{text}</p>)}
                {researcher && <p>See the <Link className={resourceLink} href="/draws#express-entry-461">historical result for round 461</Link>. Its cutoff does not establish category eligibility.</p>}
                {researcher && <AdvertisingSlot id="update-end-1" template="update" className="my-8!" />}
              </>
            )}
            <h2>What to do next</h2>
            <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-me-primary">
              {story.steps.map(step => <li key={step}>{step}</li>)}
            </ol>
            <h2>Exceptions and limitations</h2>
            <p>{story.limitations}</p>
            <h2>Official sources</h2>
            <ul className="divide-y divide-me-border text-base">
              {story.sources.map(({ label, href }) => (
                <li key={href}><a href={href} className={`${resourceLink} py-2`}>{label}</a></li>
              ))}
            </ul>
            {story.corrections.length > 0 && (
              <>
                <h2>Corrections</h2>
                {story.corrections.map(({ date, detail }) => <p key={detail}><DateLabel date={date} /> — {detail}</p>)}
              </>
            )}
            <Disclaimer />
          </div>
          <Resources articles={story.related} />
        </div>
      </article>
    </main>
  );
}
