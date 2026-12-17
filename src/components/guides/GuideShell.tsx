import type { ReactNode } from 'react';
import Link from 'next/link';

import { AdvertisingSlot } from '@/components/advertising/AdvertisingSlot';
import { Badge } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/Button';
import {
  CANADA_CA_URL,
  GUIDE_DISCLAIMER,
  RULE_SET_LAST_REVIEWED,
} from '@/lib/site-constants';

export function GuideAdSlot({ id }: { id: 'guide-body-1' | 'guide-body-2' }) {
  return <AdvertisingSlot id={id} template="guide" />;
}

export { CANADA_CA_URL, GUIDE_DISCLAIMER, RULE_SET_LAST_REVIEWED };

export const guideLinkClass =
  'rounded-me-sm font-medium text-me-primary underline decoration-me-primary/40 underline-offset-4 hover:decoration-current';

export function GuideMain({ children }: { children: ReactNode }) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full min-w-0 max-w-me-guide flex-1 px-me-gutter py-me-section [overflow-wrap:anywhere] text-me-fg [&_a:focus-visible]:outline-me-focus"
    >
      {children}
    </main>
  );
}

function GuideReviewNotice({ reviewed = RULE_SET_LAST_REVIEWED }: { reviewed?: string }) {
  return (
    <div className="flex flex-col items-start gap-me-compact">
      <Badge className="[&_.sr-only]:whitespace-pre">
        Rules last reviewed: {reviewed}
      </Badge>
      <p className="text-me-secondary text-me-fg-secondary">{GUIDE_DISCLAIMER}</p>
    </div>
  );
}

export function GuideHeader({
  title,
  subtitle,
  showAllGuides = true,
  reviewed,
}: {
  title: string;
  subtitle?: string;
  showAllGuides?: boolean;
  reviewed?: string;
}) {
  return (
    <header className={showAllGuides ? 'mb-me-section border-b border-me-border pb-me-card' : 'pb-me-card'}>
      {showAllGuides && (
        <Link
          href="/guides"
          className={`mb-me-compact inline-flex min-h-[var(--me-target-min)] items-center ${guideLinkClass}`}
        >
          All guides
        </Link>
      )}
      <h1 className="text-me-page-title">{title}</h1>
      {subtitle && (
        <p className="mt-me-standard max-w-prose text-me-body text-me-fg-secondary">
          {subtitle}
        </p>
      )}
      <div className="mt-me-card">
        <GuideReviewNotice reviewed={reviewed} />
      </div>
    </header>
  );
}

export function GuideFooterNotice() {
  return (
    <div className="mt-8 rounded-me-lg border border-me-border bg-me-surface p-me-standard">
      <GuideReviewNotice />
    </div>
  );
}

/** Give wide native tables their own keyboard and touch scroll area. */
export function GuideTableScroll({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <p className="mb-me-compact text-me-caption text-me-fg-secondary md:hidden">
        Scroll horizontally to see all columns.
      </p>
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        className="max-w-full overflow-x-auto overscroll-x-contain rounded-me-sm focus-visible:outline-me-focus"
      >
        {children}
      </div>
    </>
  );
}

export function CanadaCaLink({ children }: { children: ReactNode }) {
  return (
    <Link
      href={CANADA_CA_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={guideLinkClass}
    >
      {children}
      <span className="sr-only whitespace-pre"> (opens in a new tab)</span>
    </Link>
  );
}

export function CanadaCaReminder({ topic }: { topic: string }) {
  return (
    <span className="text-me-fg-secondary">
      Verify <span className="font-semibold text-me-fg">{topic}</span>{' '}
      on <CanadaCaLink>Canada.ca</CanadaCaLink> before relying on these figures.
    </span>
  );
}

export function CalculatorCta({ nested = false }: { nested?: boolean }) {
  const Heading = nested ? 'h3' : 'h2';

  return (
    <div className="rounded-me-lg border border-me-border bg-me-surface p-me-standard sm:p-me-card">
      <Heading className={nested ? 'text-me-card-title' : 'text-me-section-title'}>
        Estimate your CRS score
      </Heading>
      <p className="mt-me-compact mb-me-standard text-me-secondary text-me-fg-secondary">
        Plug your details into the calculator for an instant Core / Spouse /
        Transferability / Additional breakdown and prioritized next steps.
      </p>
      <Link href="/calculator" className={buttonClasses('primary', 'md', 'whitespace-normal')}>
        Open calculator <span aria-hidden="true">&#8594;</span>
      </Link>
    </div>
  );
}
