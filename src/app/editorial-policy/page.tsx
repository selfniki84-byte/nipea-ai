import Link from 'next/link';
import { PublisherArticle } from '@/components/layout/PublisherArticle';
import { pageMetadata } from '@/lib/page-metadata';
import { CANADA_CA_URL } from '@/lib/site-constants';

export const metadata = pageMetadata(
  '/editorial-policy',
  'Editorial policy',
  'How MapleEntry chooses Canadian immigration sources, distinguishes announcements from effective rules and handles corrections, draw results and advertising.',
);

export default function EditorialPolicy() {
  return (
    <PublisherArticle
      updated={{ date: '2026-12-21', label: '21 December 2026' }}
      title="Editorial policy"
      intro="We write for people planning a move to Canada or looking at permanent residence from inside Canada. Our aim is to help you identify which information applies to your situation and what still needs checking."
      sections={[
        {
          id: 'sources',
          title: 'Sources and conflicts',
          body: <>
            <p>
              Our guides and updates link to primary sources. For federal procedures we start with
              the Government of Canada, especially <a href={CANADA_CA_URL}>Immigration, Refugees and
              Citizenship Canada (IRCC)</a>. For a provincial or territorial stream, we look to the
              government that runs it for intake notices, local criteria and results.
            </p>
            <p>
              Our standard for a disputed requirement is to read the applicable legislation and
              regulations on <a href="https://laws-lois.justice.gc.ca/eng/">Justice Laws</a> alongside
              ministerial instructions and any relevant public policy. We check the programme, cohort,
              dates and exceptions before drawing a conclusion. A later web edit alone cannot resolve a conflict.
            </p>
            <p>
              If the sources still disagree, we aim to flag the uncertainty and leave the disputed
              conclusion open. For example, the calculator leaves the skilled trades offer route{' '}
              <Link href="/methodology#screening">unassessed</Link>.
            </p>
          </>,
        },
        {
          id: 'timing',
          title: 'Dates and programme status',
          body: <>
            <p>
              Publication dates tell you when a story appeared. A review date describes when the
              indicated material was checked. Neither tells you when a rule took effect. Look for
              the event that determines coverage, such as an invitation date or the date an application was received.
            </p>
            <dl className="space-y-2">
              <div><dt className="inline font-bold">Proposed. </dt><dd className="inline">A change is under consideration. Its terms may change or never take effect.</dd></div>
              <div><dt className="inline font-bold">Announced. </dt><dd className="inline">An authority has described a change. Check the start date and final instructions.</dd></div>
              <div><dt className="inline font-bold">Effective. </dt><dd className="inline">The change applies within its stated scope. Earlier applications may have separate instructions.</dd></div>
              <div><dt className="inline font-bold">Closed. </dt><dd className="inline">The specified intake has ended. Look separately for guidance on pending files or future rounds.</dd></div>
            </dl>
          </>,
        },
        {
          id: 'history',
          title: 'News and draw history',
          body: <>
            <p>
              Our <Link href="/updates">news coverage</Link> is selective. A deadline can move or a stream
              can pause after publication. Reopen the linked notice before relying on a date.
            </p>
            <p>
              We manually check selected rounds for the <Link href="/draws">draw tracker</Link>.
              It can lag behind official releases. A cutoff reflects the group considered in one
              round. Selection criteria, scoring systems and tie-breaking times can differ, so a
              matching score alone cannot predict an invitation.
            </p>
          </>,
        },
        {
          id: 'corrections',
          title: 'Corrections and revisions',
          body: <>
            <p>
              To report an error, <Link href="/about#contact">contact MapleEntry</Link> with the
              page title, the wording you think is wrong and a link to the official source if available.
            </p>
            <p>
              Our standard is to recheck a suspected error against the source in force at the time.
              If a material fact was wrong, we aim to correct the affected text, explain what changed
              and date the correction. A wrong deadline also calls for checking related guides and tools.
            </p>
            <p>
              When the policy itself changes, our aim is to preserve the historical context and
              identify the new effective date. We reserve fresh review dates for substantive checks.
              Spelling and layout fixes do not count as a policy review.
            </p>
          </>,
        },
        {
          id: 'advertising',
          title: 'Editorial independence',
          body: <p>
            MapleEntry’s standard is to keep advertising separate from editorial decisions. Any ads
            should be clearly labelled and separated from instructions and calculator controls.
            Payment must never determine a score, a source choice or which pathway we cover.
            The <Link href="/about">About page</Link>, this policy and the methodology are ad-free.
          </p>,
        },
      ]}
    />
  );
}
