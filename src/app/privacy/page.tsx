import Link from 'next/link';
import { PublisherEmail } from '@/components/layout/PublisherEmail';
import { PublisherArticle } from '@/components/layout/PublisherArticle';
import { pageMetadata } from '@/lib/page-metadata';

export const metadata = pageMetadata(
  '/privacy',
  'Privacy & cookies',
  'See which calculator details appear in a MapleEntry link, what the host may receive and how to manage your browser history, clipboard and saved reports.',
);

export default function Privacy() {
  return (
    <PublisherArticle
      updated={{ date: '2026-12-30', label: '30 December 2026' }}
      title="Privacy & cookies"
      intro="Your browser calculates your score. Calculating and trying samples keep your answers in this tab. A profile link contains personal details."
      sections={[
        {
          id: 'calculator',
          title: 'Calculator inputs',
          body: <>
            <p>
              The <Link href="/calculator">CRS calculator</Link> holds your edits in the open page.
              It uses your answers to estimate points, check parts of programme eligibility and
              suggest next steps. The calculator has no scoring API or database of saved profiles.
            </p>
            <p>
              Optional country of origin and residence selections tailor the guidance you see.
              They stay out of the score and the calculator link, but can appear in your report.
            </p>
          </>,
        },
        {
          id: 'links',
          title: 'Sharing a profile',
          body: <>
            <p>
              Choose <strong>Copy profile link</strong> to put a link to your calculated answers on the
              clipboard. This leaves the address bar unchanged. Refreshing can lose unsaved answers.
              The text after the question mark in the address can include age, education, language
              levels, work experience, job offers, nomination status, family ties and partner details.
              <strong> Anyone with the link can reopen those answers.</strong>
            </p>
            <p>
              To share just the tool, send the <Link href="/calculator">calculator without a profile</Link>.
              Check the address before posting a screenshot or sending a link. A messaging service
              may also open a link to generate a preview.
            </p>
            <p>
              <strong>Reset score</strong> clears the current answers. Editing a shared profile or resetting removes the query from the current address. It cannot
              erase earlier copies in browser history, synced devices, bookmarks, messages or logs.
              On a shared device, close the tab and clear relevant history and downloads.
            </p>
          </>,
        },
        {
          id: 'cookies',
          title: 'Browser storage and cookies',
          body: <p>
            MapleEntry’s application code does not set cookies or save answers in local storage
            or session storage. Reopening a profile works through the address itself.
            Your browser may cache pages or remember form entries. You can manage site data,
            cookies and autofill in your browser settings. Clearing cookies alone leaves saved links intact.
          </p>,
        },
        {
          id: 'hosting',
          title: 'Hosting and access logs',
          body: <>
            <p>
              Cloudflare Pages hosts mapleentry.com. Opening, previewing or reloading a shared link can
              send profile details to Cloudflare as part of the requested address. This includes older links.
              Editing the address afterwards cannot undo that request.
              A redirect from www.mapleentry.com can preserve those details. Keeping a page out
              of search does not restrict access or erase logs. MapleEntry asks browsers to omit the referring
              address when requesting other pages or files, including on this site.
            </p>
            <p>
              We rely on our legitimate interests in delivering the pages you request and
              protecting the service against abuse. The host may process your IP address, browser
              information, request time, requested address and referrer. These details may appear
              in access logs. We have not verified which fields the host keeps, how long it keeps
              them or whether it sets additional cookies. Read{' '}
              <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare’s privacy policy</a>
              {' '}for more information.
            </p>
          </>,
        },
        {
          id: 'services',
          title: 'Fonts and outside sites',
          body: <>
            <p>
              MapleEntry serves its own copies of the Geist fonts from Google Fonts.
              Our pages include no advertising or analytics scripts.
              Before introducing either service, we will update this notice and ask for
              separate permission for analytics and advertising. You will be able to
              withdraw permission and keep using the calculator.
            </p>
            <p>
              If you follow a link to Canada.ca or another outside site, that site receives
              your request and applies its own privacy and cookie practices. Our referrer policy
              also asks browsers to omit the referring address on outside links. It cannot
              protect a full profile link you paste yourself.
            </p>
          </>,
        },
        {
          id: 'reports',
          title: 'Copies, printouts and PDFs',
          body: <p>
            Copy score &amp; checklist puts your score, screening results, country guidance and
            next steps on the clipboard. Printing opens the browser’s print dialogue, where you
            may be able to save a PDF. Check the preview for personal details, including any page
            address added by the browser. Clipboard history, print queues and saved files can
            outlast your visit. Review or delete copies on the devices and services you use.
          </p>,
        },
        {
          id: 'enquiries',
          title: 'Privacy requests and complaints',
          body: <>
            <p>
              JHD Enterprise Ltd operates MapleEntry in the United Kingdom.
              Email <PublisherEmail /> to ask about your personal information
              or raise a complaint. Describe the issue and when it happened. Do not send a calculator
              link, identity documents or immigration records.
            </p>
            <p>
              We use your email address and message to answer enquiries, in our legitimate interest
              in responding to readers. Our email routing and mailbox providers process these messages.
              We keep correspondence for as long as needed to resolve the enquiry and follow up on
              disputes or meet legal obligations. We handle statutory data rights requests to comply
              with our legal obligations. Depending
              on your circumstances, you can ask to access, correct, erase or restrict the use of
              your information, object to its use or request a portable copy.
            </p>
            <p>
              If you are unhappy with our response, you can raise your concern with the UK{' '}
              <a href="https://ico.org.uk/for-the-public/how-to-make-a-data-protection-complaint/">
                Information Commissioner’s Office
              </a>. You can also contact your local data protection authority where applicable.
            </p>
            <p>
              If our data practices change, we will update this notice and its review date. See our{' '}
              <Link href="/terms">terms of use</Link> for the limits of the calculator.
            </p>
          </>,
        },
      ]}
    />
  );
}
