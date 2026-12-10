import type { Metadata } from 'next';
import Link from 'next/link';
import React from 'react';

import { PRIMARY_CTA } from '@/components/layout/navigation';
import { Badge } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { GUIDE_DISCLAIMER } from '@/lib/site-constants';
import { getSiteUrl } from '@/lib/site-url';

const TITLE = 'MapleEntry | Canada Immigration Guides & CRS Calculator';
const DESCRIPTION =
  'Estimate your Express Entry CRS score with MapleEntry’s free calculator. Compare Canadian immigration pathways and find guides to language tests and PR documents.';
const HOME_URL = getSiteUrl() + '/';
const PATHWAYS_GUIDE = '/guides/express-entry-vs-pnp-levels-plan';
const CRS_GUIDE = '/guides/crs-score-breakdown';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: HOME_URL },
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    siteName: 'MapleEntry',
    url: HOME_URL,
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: { card: 'summary', title: TITLE, description: DESCRIPTION },
};

const PATHWAYS = [
  {
    title: 'Express Entry',
    description: 'Understand how Express Entry uses the Comprehensive Ranking System (CRS) to rank profiles.',
    href: PATHWAYS_GUIDE,
    label: 'Explore Express Entry',
  },
  {
    title: 'Provincial Nominee Programs',
    description: 'Learn how provincial nomination fits into permanent residence planning and how it relates to Express Entry.',
    href: PATHWAYS_GUIDE,
    label: 'Explore provincial nomination',
  },
  {
    title: 'Improve your CRS score',
    description: 'See how language, education and work experience contribute to your score before deciding what to focus on.',
    href: CRS_GUIDE,
    label: 'Understand CRS factors',
  },
];

const RESOURCES = [
  {
    title: 'CRS score breakdown',
    description: 'See what contributes to your Express Entry ranking.',
    href: CRS_GUIDE,
  },
  {
    title: 'Language conversion chart',
    description: 'Convert English and French test results to CLB or NCLC levels.',
    href: '/guides/clb-nclc-language-conversion-chart',
  },
  {
    title: 'Country context',
    description: 'Find country-specific guidance on credentials and documents.',
    href: '/guides/country-context',
  },
  {
    title: 'PR document checklist',
    description: 'Plan for education assessments, police certificates and other records.',
    href: '/guides/pr-document-checklist-gckey-eca',
  },
];

const textLink =
  'inline-flex min-h-[var(--me-target-min)] items-center rounded-me-sm font-semibold text-me-primary underline decoration-me-primary/40 underline-offset-4 hover:decoration-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-me-focus focus-visible:ring-offset-2 focus-visible:ring-offset-me-bg';

export default function HomePage() {
  return (
    <main id="main-content" tabIndex={-1} className="flex-1 bg-me-bg text-me-fg">
      <section aria-labelledby="home-title" className="border-b border-me-border bg-me-surface">
        <div className="mx-auto grid max-w-me-marketing items-center gap-me-section px-me-gutter py-me-section md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div>
            <Badge>Free calculator and guides</Badge>
            <h1 id="home-title" className="mt-me-standard max-w-[17ch] text-me-display">
              Plan your Canadian immigration journey
            </h1>
            <p className="mt-me-standard max-w-[52ch] text-me-body text-me-fg-secondary">
              MapleEntry helps you estimate your Express Entry score, compare permanent
              residence pathways and prepare for your next step.
            </p>
            <div className="mt-me-card flex flex-wrap gap-me-compact">
              <Link href={PRIMARY_CTA.href} className={buttonClasses()}>
                {PRIMARY_CTA.label}
              </Link>
              <Link href={PATHWAYS_GUIDE} className={buttonClasses('secondary')}>
                Compare pathways
              </Link>
            </div>
          </div>
          <Card elevation="none" className="border-t-4 border-t-me-primary">
            <h2 className="text-me-section-title">Using MapleEntry</h2>
            <dl className="mt-me-standard divide-y divide-me-border">
              <div className="pb-me-standard">
                <dt className="text-me-card-title">Independent guidance</dt>
                <dd className="mt-1 text-me-secondary text-me-fg-secondary">
                  Free, independent information to help you explore your options.
                  Verify requirements with the Canadian government.
                </dd>
              </div>
              <div className="pt-me-standard">
                <dt className="text-me-card-title">Calculated in your browser</dt>
                <dd className="mt-1 text-me-secondary text-me-fg-secondary">
                  The calculator puts scoring inputs in a shareable URL. Anyone
                  with that link can see those inputs.
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </section>

      <section aria-labelledby="pathways-title" className="mx-auto max-w-me-marketing px-me-gutter py-me-section">
        <h2 id="pathways-title" className="text-me-section-title">Explore immigration pathways</h2>
        <div className="mt-me-card grid gap-me-standard md:grid-cols-3">
          {PATHWAYS.map(({ title, description, href, label }) => (
            <Card key={title} elevation="none" className="flex flex-col items-start">
              <h3 className="text-me-card-title">{title}</h3>
              <p className="mt-2 grow text-me-body text-me-fg-secondary">{description}</p>
              <Link href={href} className={`mt-me-compact text-me-secondary ${textLink}`}>
                {label}
              </Link>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="resources-title" className="border-y border-me-border bg-me-surface">
        <div className="mx-auto grid max-w-me-marketing gap-me-card px-me-gutter py-me-section md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div>
            <h2 id="resources-title" className="text-me-section-title">Featured guides</h2>
            <Link href="/guides" className={`mt-me-compact ${textLink}`}>View all guides</Link>
          </div>
          <ul className="grid grid-cols-1 gap-x-me-card gap-y-me-standard sm:grid-cols-2">
            {RESOURCES.map(({ title, description, href }) => (
              <li key={href} className="border-t border-me-border pt-2">
                <h3 className="text-me-card-title">
                  <Link href={href} className={textLink}>{title}</Link>
                </h3>
                <p className="text-me-secondary text-me-fg-secondary">{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="calculator-title" className="mx-auto max-w-me-marketing px-me-gutter py-me-section">
        <Card elevation="none" className="grid items-center gap-me-standard bg-me-primary-soft md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h2 id="calculator-title" className="text-me-section-title">What could your CRS score be?</h2>
            <p className="mt-2 text-me-body text-me-fg-secondary">
              Enter your profile to see an estimate and a breakdown of your points.
            </p>
          </div>
          <Link href={PRIMARY_CTA.href} className={buttonClasses('primary', 'md', 'justify-self-start whitespace-normal')}>
            Open the CRS calculator
          </Link>
        </Card>
        <p className="mt-me-standard text-me-secondary text-me-fg-secondary">{GUIDE_DISCLAIMER}</p>
      </section>
    </main>
  );
}
