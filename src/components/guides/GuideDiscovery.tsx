import Link from 'next/link';
import type { ReactNode } from 'react';

import { guides, related, type GuideId } from '@/lib/guides';

export function GuideList({ articles }: { articles: readonly GuideId[] }) {
  return (
    <ul className="divide-y divide-me-border">
      {articles.map(id => {
        const { href, title, description } = guides[id];
        return (
          <li key={id} className="py-3 md:first:pt-0 last:pb-0">
            <h3 className="text-lg leading-tight font-semibold tracking-tight">
              <Link href={href} className="flex min-h-[var(--me-target-min)] items-center text-balance text-me-primary underline-offset-4 hover:underline">
                {title}
              </Link>
            </h3>
            <p className="max-w-prose text-[0.9375rem] leading-relaxed text-pretty text-me-fg-secondary">
              {description}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export function RelatedGuides({ current, children }: { current: GuideId; children: ReactNode }) {
  return (
    <section aria-labelledby="related-guides" className="mb-8 border-t-2 border-me-fg pt-4">
      <h2 id="related-guides" className="text-me-section-title">Related guides</h2>
      <GuideList articles={related[current]} />
      {children}
    </section>
  );
}
