import { AdvertisingSlot } from '@/components/advertising/AdvertisingSlot';
import { DrawScroller } from '@/components/draws/DrawScroller';
import Link from 'next/link';

import { UpdateList } from '@/components/updates/UpdateList';
import { updates } from '@/lib/updates/collection';
import { GuideList } from '@/components/guides/GuideDiscovery';
import { PRIMARY_CTA } from '@/components/layout/navigation';
import { guides, topics } from '@/lib/guides';
import { pageMetadata } from '@/lib/page-metadata';
import { GUIDE_DISCLAIMER } from '@/lib/site-constants';

export const metadata = pageMetadata(
  '/',
  'Canada Immigration Guides & CRS Calculator',
  'Compare Express Entry and provincial pathways, understand language benchmarks, prepare PR documents and estimate your CRS score with MapleEntry.',
);

const link = 'inline-flex min-h-[var(--me-target-min)] items-center font-semibold text-me-primary underline-offset-4 hover:underline';
const heading = 'text-xl font-bold tracking-tight';
const columns = 'grid gap-7 md:grid-cols-[1.3fr_1fr] lg:gap-12';
const sidebar = 'border-me-border max-md:border-t max-md:pt-5 md:border-l md:pl-7 lg:pl-12';

export default function HomePage() {
  return (
    <>
    <DrawScroller />
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-me-gutter py-6 text-me-fg sm:py-9 [&_a:focus-visible]:outline-me-focus">
      <header className="border-b-2 border-me-fg pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
          Canada immigration guides and PR tools
        </h1>
        <p className="mt-2 text-pretty text-me-fg-secondary">
          Independent guides to Canadian permanent residence, from comparing programs to preparing an application.
        </p>
      </header>

      <div className={`${columns} py-6 md:py-8`}>
        <article className="self-center">
          <p className="text-xs font-bold tracking-[0.14em] text-me-primary uppercase">Pathways explained</p>
          <Link href={guides.pathways.href} aria-labelledby="lead-title lead-link" className="group mt-3 block">
            <h2 id="lead-title" className="font-serif text-[clamp(2rem,4vw,3.5rem)] leading-[1.06] font-bold tracking-tight text-balance">
              Express Entry vs&nbsp;PNP: How do the pathways overlap?
            </h2>
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-pretty text-me-fg-secondary">
              Some Provincial Nominee Program (PNP) streams work through Express Entry.
              Compare the three federal programs and see how a nomination can change your CRS score.
            </p>
            <span id="lead-link" className={`mt-3 gap-2 group-hover:underline ${link}`}>
              Read the comparison <span aria-hidden="true">→</span>
            </span>
          </Link>
        </article>
        <section aria-labelledby="essential" className={sidebar}>
          <h2 id="essential" className={heading}>Essential guides</h2>
          <GuideList articles={['crs', 'language', 'documents']} />
        </section>
      </div>

      <AdvertisingSlot template="home" id="home-display-1" />

      <section aria-labelledby="tools" className="grid gap-3 border-y border-me-border bg-me-surface p-5 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-[auto_1fr_1fr] lg:gap-12 lg:p-6">
        <h2 id="tools" className={`${heading} sm:col-span-2 lg:col-span-1 lg:pt-2`}>Tools and resources</h2>
        <div>
          <h3><Link href={PRIMARY_CTA.href} className={link}>{PRIMARY_CTA.label}</Link></h3>
          <p className="text-me-secondary text-me-fg-secondary">
            Use the CRS Calculator to see your estimated points by factor.
          </p>
        </div>
        <div>
          <h3><Link href={guides.language.href} className={link}>CLB / NCLC Language Conversion Chart</Link></h3>
          <p className="text-me-secondary text-me-fg-secondary">
            Look up scores for IELTS, CELPIP, PTE Core, TEF Canada or TCF Canada.
          </p>
        </div>
      </section>

      {updates.length > 0 && (
        <>
          <section aria-labelledby="updates" className="border-b border-me-border py-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
              <h2 id="updates" className={heading}>Latest Immigration Updates</h2>
              <Link href="/updates" className={link}>View all updates <span aria-hidden="true" className="ml-2">→</span></Link>
            </div>
            <UpdateList compact />
          </section>
          <AdvertisingSlot template="home" id="home-feed-1" />
        </>
      )}

      <div className={`${columns} py-8`}>
        <section aria-labelledby="continue">
          <h2 id="continue" className={heading}>Continue reading</h2>
          <GuideList articles={['offers', 'country', 'cec', 'clb']} />
        </section>
        <section aria-labelledby="topics" className={sidebar}>
          <h2 id="topics" className={heading}>Explore by topic</h2>
          <ul className="mt-3 divide-y divide-me-border">
            {topics.map(({ id, title }) => (
              <li key={id}><Link href={`/guides#${id}`} className={`${link} py-2`}>{title}</Link></li>
            ))}
          </ul>
          <Link href="/guides" className={`mt-2 gap-2 ${link}`}>View all guides <span aria-hidden="true">→</span></Link>
        </section>
      </div>

      <AdvertisingSlot template="home" id="home-display-2" />

      <div className="border-t border-me-border pt-4 text-me-secondary text-me-fg-secondary">
        <p>
          <Link href={PRIMARY_CTA.href} className={`${link} underline`}>Open the CRS calculator</Link>{' '}
          to estimate points in your browser. Anyone with your shared URL can see the scoring inputs.
        </p>
        <p>{GUIDE_DISCLAIMER}</p>
      </div>
    </main>
    </>
  );
}
