import Link from 'next/link';
import { PublisherArticle } from '@/components/layout/PublisherArticle';
import { pageMetadata } from '@/lib/page-metadata';
import { CANADA_CA_URL } from '@/lib/site-constants';

export const metadata = pageMetadata(
  '/terms',
  'Terms of use & disclaimer',
  'Understand how you may use MapleEntry guides and estimates, what the programme checks leave open and where to verify current Canadian immigration requirements.',
);

export default function Terms() {
  return (
    <PublisherArticle
      updated={{ date: '2026-12-21', label: '21 December 2026' }}
      title="Terms of use"
      intro="MapleEntry provides general information about Canadian immigration. You can use our guides and calculator to compare pathways and explore sample profiles."
      sections={[
        {
          id: 'use',
          title: 'Using MapleEntry',
          body: <p>
            You may read our guides, share links and save or print estimates for personal
            planning. Respect other people’s privacy when entering partner details or sharing
            results. Read <Link href="/privacy">Privacy &amp; cookies</Link> before sharing a calculator
            link. Never present a MapleEntry result as an official assessment.
          </p>,
        },
        {
          id: 'disclaimer',
          title: 'Disclaimer',
          body: <>
            <p>
              <Link href="/about">MapleEntry</Link> is an independent publication with no affiliation
              with Immigration, Refugees and Citizenship Canada (IRCC) or the Government of Canada.
              Our content is for education and general information. We do not provide legal or
              immigration advice, represent applicants or submit applications.
            </p>
            <p>
              A Comprehensive Ranking System (CRS) estimate describes how a profile might rank.
              Neither a score nor a programme match guarantees eligibility, an invitation to apply
              or approval. Even a score above a previous cutoff cannot predict the next round.
            </p>
          </>,
        },
        {
          id: 'limits',
          title: 'What the calculator cannot verify',
          body: <>
            <p>
              Default values and sample answers can affect your estimate. Replace them with
              your own information and check your supporting records. The calculator cannot
              authenticate a test result, credential or job offer.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>For Canadian Experience Class, work dates, hours, duties, authorization and the occupation’s language threshold need separate checks.</li>
              <li>The Federal Skilled Worker screen models only some adaptability factors. A shortfall may change when other qualifying factors are considered.</li>
              <li>For Federal Skilled Trades, a certificate match is conditional. The job offer route remains unassessed even if you entered an offer.</li>
            </ul>
            <p>See the <Link href="/methodology#screening">programme screening methodology</Link> for the assumptions behind each result.</p>
          </>,
        },
        {
          id: 'verification',
          title: 'Changing rules and external links',
          body: <p>
            Rules, deadlines and intake windows can change after publication. Before paying a fee
            or applying, verify the rules in force for your dates on{' '}
            <a href={CANADA_CA_URL}>Canada.ca</a> and with the relevant province or territory.
            Outside sites control their own content, availability and terms.
          </p>,
        },
        {
          id: 'corrections',
          title: 'Corrections and updates',
          body: <p>
            We may revise articles and tools to correct errors or reflect a change in policy.
            Our <Link href="/editorial-policy#corrections">editorial policy</Link> explains how we
            distinguish the two. Check the current page before relying on a saved copy.
          </p>,
        },
        {
          id: 'reuse',
          title: 'Reusing content',
          body: <p>
            When quoting our original writing, credit MapleEntry and link to the source page
            so readers can check for updates. For republication beyond what the law or a licence
            permits, obtain permission from the rights holder. Linked government material and
            other third-party works have their own reuse terms.
          </p>,
        },
        {
          id: 'publisher',
          title: 'Publisher',
          body: <p>
            MapleEntry is published by JHD Enterprise Limited, registered in England and Wales
            under company number 15091925.<br />
            Registered office: 41 Gilliver Road, Shirley, Solihull, England, B90 2DD.<br />
            <Link href="/about#contact">Contact MapleEntry by email</Link>.
          </p>,
        },
      ]}
    />
  );
}
