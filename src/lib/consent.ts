// Deliberately detached from the app. Only synchronous, disposable adapters
// are eligible here. A script with access to the document cannot be revoked
// by this boundary. See CONSENT-AND-ANALYTICS.md before adding a consumer.
const categories = ['analytics', 'advertising'] as const;
type Category = typeof categories[number];
type Permissions = Record<Category, boolean>;
export type Consent =
  | { state: 'unknown' | 'rejected' | 'revoked' }
  | ({ state: 'accepted' | 'updated' } & Permissions);

const pages = {
  '/': 'home',
  '/guides': 'guides',
  '/guides/country-context': 'country',
  '/guides/crs-score-breakdown': 'crsGuide',
  '/guides/clb-nclc-language-conversion-chart': 'language',
  '/guides/express-entry-vs-pnp-levels-plan': 'pathways',
  '/guides/lmia-job-offer-and-french-bonus': 'offers',
  '/guides/pr-document-checklist-gckey-eca': 'documents',
  '/draws': 'draws',
  '/updates': 'updates',
  '/updates/express-entry-researcher-changes-2026': 'researchers',
  '/updates/home-care-worker-immigration-pilots': 'homeCare',
} as const;

type Page = typeof pages[keyof typeof pages];
type Stop = () => void;
type Adapter = { enabled: boolean; start: (page: Page) => Stop };

export function createConsentBoundary(config?: Partial<Record<Category, Adapter>>) {
  const active = new Map<Category, { page: Page; stop: Stop }>();

  // Supply the current pathname and a fresh consent snapshot on every
  // transition. Passing a raw URL, query or fragment fails closed.
  return function sync(pathname: string, consent?: Consent) {
    const page = Object.hasOwn(pages, pathname) ? pages[pathname as keyof typeof pages] : undefined;
    const permissions = (consent?.state === 'accepted' || consent?.state === 'updated')
      && typeof consent.analytics === 'boolean' && typeof consent.advertising === 'boolean'
      ? consent : undefined;

    for (const category of categories) {
      const adapter = config?.[category];
      const allowed = permissions?.[category] && adapter?.enabled === true
        && typeof adapter.start === 'function';
      const previous = active.get(category);
      if (previous) {
        if (allowed && previous.page === page) continue;
        active.delete(category);
        previous.stop();
      }
      if (allowed && page) active.set(category, { page, stop: adapter.start(page) });
    }
  };
}
