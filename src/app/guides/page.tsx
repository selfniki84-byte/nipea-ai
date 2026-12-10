import type { Metadata } from 'next';
import Link from 'next/link';

import { GuideHeader, GuideMain, guideLinkClass } from '@/components/guides/GuideShell';
import { Card } from '@/components/ui/Card';
import { getSiteUrl } from '@/lib/site-url';

const TITLE = 'Canada Immigration Guides';
const DESCRIPTION =
  'Compare Canadian permanent residence pathways and find guides to CRS points, language tests, job offers and application documents.';
const GUIDES_URL = getSiteUrl() + '/guides';

export const metadata: Metadata = {
  title: { absolute: TITLE + ' | MapleEntry' },
  description: DESCRIPTION,
  alternates: { canonical: GUIDES_URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: GUIDES_URL },
  twitter: { card: 'summary', title: TITLE, description: DESCRIPTION },
};

const GUIDES = [
  {
    href: '/guides/express-entry-vs-pnp-levels-plan',
    title: 'Express Entry vs PNP: Choosing Your Canada PR Pathway',
    description: 'Compare federal Express Entry programs and see how provincial nomination fits into your plans.',
  },
  {
    href: '/guides/crs-score-breakdown',
    title: 'Canada CRS Score Breakdown: How Express Entry Points Are Calculated',
    description: 'See how education, work experience, language results and other factors contribute to your ranking.',
  },
  {
    href: '/guides/clb-nclc-language-conversion-chart',
    title: 'CLB / NCLC Language Conversion Chart',
    description: 'Look up how scores from approved English and French tests convert to Canadian benchmark levels.',
  },
  {
    href: '/guides/lmia-job-offer-and-french-bonus',
    title: 'LMIA / Job Offer and French-Language Bonus: CRS Points Explained',
    description: 'See how qualifying job offers and Canadian work experience compare, and how French can earn additional points.',
  },
  {
    href: '/guides/country-context',
    title: 'Country of Origin & Residence: Canada PR Context',
    description: 'Find out how your country of origin and residence affect credential assessments and police certificates.',
  },
  {
    href: '/guides/pr-document-checklist-gckey-eca',
    title: 'Canada PR Document Checklist: GCKey, IRCC Portal, ECA & Language Tests',
    description: 'Prepare your IRCC account and organize the records you need before and after an invitation to apply.',
  },
];

export default function GuidesPage() {
  return (
    <GuideMain>
      <GuideHeader title={TITLE} subtitle={DESCRIPTION} showAllGuides={false} />
      <ul className="grid gap-me-standard md:grid-cols-2">
        {GUIDES.map(({ href, title, description }) => (
          <li key={href}>
            <Card elevation="none" padding="standard" className="h-full">
              <h2 className="text-me-card-title">
                <Link href={href} className={`inline-flex min-h-[var(--me-target-min)] items-center ${guideLinkClass}`}>
                  {title}
                </Link>
              </h2>
              <p className="mt-2 text-me-secondary text-me-fg-secondary">{description}</p>
            </Card>
          </li>
        ))}
      </ul>
    </GuideMain>
  );
}
