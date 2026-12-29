import Link from 'next/link';
import { PublisherEmail } from '@/components/layout/PublisherEmail';
import { PublisherArticle } from '@/components/layout/PublisherArticle';
import { pageMetadata } from '@/lib/page-metadata';
import { CANADA_CA_URL } from '@/lib/site-constants';

export const metadata = pageMetadata(
  '/about',
  'About our publication',
  'Learn who MapleEntry serves, how we research Canadian immigration pathways and where to check the limits of our CRS estimates and draw history.',
);

export default function About() {
  return (
    <PublisherArticle
      updated={{ date: '2026-12-21', label: '21 December 2026' }}
      title="About MapleEntry"
      intro="MapleEntry publishes independent information about Canadian immigration. We help international students, graduates and skilled workers in Canada and abroad compare routes to permanent residence."
      sections={[
        {
          id: 'publisher',
          title: 'What we provide',
          body: <p>
            We provide general information only. We do not give legal or immigration advice.
            Calculator results are estimates and cannot guarantee eligibility, an invitation or approval.
            Our <Link href="/editorial-policy">editorial policy</Link> explains how we check sources
            and handle corrections. See <Link href="/privacy">Privacy and cookies</Link> before
            sharing a calculator link.
          </p>,
        },
        {
          id: 'contact',
          title: 'Contact MapleEntry',
          body: <>
            <p>
              Email <PublisherEmail /> to report an error, suggest a topic or tell us about an accessibility issue.
              For a correction, include the page title and the wording you want us to check.
            </p>
            <p>
              Do not send calculator links, application numbers, passports or immigration documents.
              We cannot review individual cases or check application status. See{' '}
              <Link href="/privacy#enquiries">how to make a privacy request</Link>.
            </p>
          </>,
        },
        {
          id: 'coverage',
          title: 'Where to start',
          body: <>
            <p>
              If you are weighing Express Entry against a provincial nomination, start with the{' '}
              <Link href="/guides">immigration guides</Link>. They explain the differences between pathways
              and the records you may need, from language results to education assessments.
            </p>
            <p>
              Once you have a profile in mind, use the <Link href="/calculator">CRS calculator</Link> to
              estimate a Comprehensive Ranking System score. It also checks parts of the Canadian
              Experience Class, Federal Skilled Worker and Federal Skilled Trades programmes.
            </p>
            <p>
              For example, a graduate can compare a profile today with one that includes another year
              of Canadian work. The score difference shows what that year could be worth. Whether the
              work counts depends on details the form cannot verify. Our{' '}
              <Link href="/methodology">calculator methodology</Link> walks through a graduate profile.
            </p>
          </>,
        },
        {
          id: 'research',
          title: 'Following a changing system',
          body: <>
            <p>
              The <Link href="/draws">draw tracker</Link> records selected Express Entry and British Columbia
              invitation rounds. Compare the date and group invited before comparing scores. A past
              cutoff tells you about that round alone.
            </p>
            <p>
              Our <Link href="/updates">immigration updates</Link> connect announcements to the people,
              dates and application windows they affect. We use government programme pages,
              official notices and published instructions so you can follow a claim back to its source.
              Our <Link href="/editorial-policy">editorial policy</Link> explains how we handle gaps and corrections.
            </p>
          </>,
        },
        {
          id: 'independence',
          title: 'Who makes the decision?',
          body: <>
            <p>
              MapleEntry is independent of the Government of Canada and Immigration, Refugees and
              Citizenship Canada (IRCC). We do not represent applicants, issue invitations or decide applications.
            </p>
            <p>
              Use this educational information to identify questions to check. Before paying a fee or
              submitting documents, confirm the current requirements on{' '}
              <a href={CANADA_CA_URL}>Canada.ca</a> and with the province or territory responsible for your stream.
            </p>
          </>,
        },
      ]}
    />
  );
}
