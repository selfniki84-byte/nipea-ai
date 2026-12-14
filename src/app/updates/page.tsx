import { AdvertisingSlot } from '@/components/advertising/AdvertisingSlot';
import { Disclaimer, Resources, resourceLink } from '@/components/updates/Resources';
import { UpdateList } from '@/components/updates/UpdateList';
import { pageMetadata } from '@/lib/page-metadata';

const title = 'Canada Immigration News and Updates';
const intro = 'Follow Canadian immigration policy changes, application windows and deadlines. Find out who is affected and what to check before you apply.';
export const metadata = pageMetadata('/updates', title, intro);

export default function UpdatesPage() {
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-me-gutter py-8 text-me-fg [&_a:focus-visible]:outline-me-focus">
      <header className="mb-6 border-b-2 border-me-fg pb-5">
        <h1 className="font-serif text-4xl font-bold tracking-tight text-balance sm:text-5xl">{title}</h1>
        <p className="mt-3 max-w-prose text-lg text-me-fg-secondary">{intro}</p>
      </header>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr] lg:gap-12">
        <UpdateList />
        <Resources articles={['pathways', 'documents']} />
      </div>
      <AdvertisingSlot id="updates-end-1" template="updates" />
      <Disclaimer />
      <a href="/updates/sitemap.xml" className={resourceLink}>Updates sitemap (XML)</a>
    </main>
  );
}
