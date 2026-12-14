import { Fragment } from 'react';

import { AdvertisingSlot } from '@/components/advertising/AdvertisingSlot';
import { DrawScroller } from '@/components/draws/DrawScroller';
import { GuideList } from '@/components/guides/GuideDiscovery';
import { GuideHeader, GuideMain } from '@/components/guides/GuideShell';
import { topics } from '@/lib/guides';
import { pageMetadata } from '@/lib/page-metadata';

const TITLE = 'Canada Immigration Guides';
const DESCRIPTION =
  'Compare Canadian permanent residence pathways and find guides to CRS points, language tests, job offers and application documents.';

export const metadata = pageMetadata('/guides', TITLE, DESCRIPTION);

export default function GuidesPage() {
  return (
    <>
    <DrawScroller />
    <GuideMain>
      <GuideHeader title={TITLE} subtitle={DESCRIPTION} showAllGuides={false} />
      {topics.map(({ id, title, articles }) => (
        <Fragment key={id}>
          <section aria-labelledby={id} className="grid gap-x-10 border-t-2 border-me-fg pt-5 pb-8 md:grid-cols-[1fr_2fr]">
            <h2 id={id} tabIndex={-1} className="scroll-mt-8 self-start font-serif text-2xl leading-tight font-bold text-balance md:pt-1 md:text-3xl">
              {title}
            </h2>
            <GuideList articles={articles} />
          </section>
          {id === 'points' && <AdvertisingSlot template="guides" id="guides-feed-1" />}
        </Fragment>
      ))}
      <AdvertisingSlot template="guides" id="guides-display-1" />
    </GuideMain>
    </>
  );
}
