import Link from 'next/link';

import { GuideList } from '@/components/guides/GuideDiscovery';
import { PRIMARY_CTA } from '@/components/layout/navigation';
import type { GuideId } from '@/lib/guides';
import { GUIDE_DISCLAIMER } from '@/lib/site-constants';

export const resourceLink = 'inline-flex min-h-[var(--me-target-min)] items-center font-semibold text-me-primary underline underline-offset-4';

export function Resources({ articles }: { articles: GuideId[] }) {
  return (
    <aside className="border-me-border max-lg:border-t max-lg:pt-6 lg:border-l lg:pl-8">
      <h2 className="mb-2 text-xl font-bold">Free tools</h2>
      <ul>
        <li><Link className={resourceLink} href="/draws">Immigration draw tracker</Link></li>
        <li><Link className={resourceLink} href={PRIMARY_CTA.href}>{PRIMARY_CTA.label}</Link></li>
      </ul>
      <p className="text-sm text-me-fg-secondary">These tools cover invitation history and CRS points. Check programme eligibility separately.</p>
      <h2 className="mt-7 mb-2 border-t border-me-border pt-5 text-xl font-bold">Related reading</h2>
      <GuideList articles={articles} />
    </aside>
  );
}

export function Disclaimer() {
  return (
    <p className="mt-6 border-t border-me-border pt-4 text-sm leading-relaxed text-me-fg-secondary">
      MapleEntry is an independent publication. {GUIDE_DISCLAIMER}
    </p>
  );
}
