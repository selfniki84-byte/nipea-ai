import type { GuideId } from '@/lib/guides';

type Category = 'Express Entry' | 'Provincial Nominee Programs' | 'Work Permits'
  | 'Study Permits' | 'Permanent Residence' | 'Immigration Policy' | 'New Programmes';

type Story = {
  slug: string;
  headline: string;
  summary: string;
  category: Category;
  type: 'Policy change' | 'Programme status' | 'Deadline' | 'Explainer' | 'Launch';
  status?: 'Proposed' | 'Announced' | 'Open' | 'In effect' | 'Paused' | 'Closed' | 'Superseded';
  announced: string;
  effective?: string;
  verified: string;
  review: string;
  sources: { label: string; href: string }[];
  answer: string;
  changes: string[];
  audience: { group: string; detail: string }[];
  example?: { title: string; paragraphs: string[] };
  steps: string[];
  limitations: string;
  related: GuideId[];
  corrections: { date: string; detail: string }[];
};

type Publication = { published: string; modified: string };
export type PublishedUpdate = Story & Publication & { state: 'Published' };
export type Update = PublishedUpdate | (Story & Partial<Publication> & { state: 'Draft' | 'Archived' });

export const records: Update[] = [
  {
    slug: 'express-entry-researcher-changes-2026',
    headline: 'Express Entry changes in 2026 for university professors and research assistants',
    summary: 'Some non-wage compensation can now count for professors and lecturers. Experience under NOC 41201 no longer counts towards the researchers category.',
    category: 'Express Entry',
    type: 'Policy change',
    state: 'Published',
    status: 'In effect',
    announced: '2026-11-18',
    effective: '2026-11-17',
    published: '2026-12-14',
    modified: '2026-12-14',
    verified: '2026-12-14',
    review: '2027-01-14',
    answer: 'University professors and lecturers can now count certain non-wage compensation from Canadian entities. Research assistants whose work falls under NOC 41201 can no longer use that experience for the researchers category, even if they earned a salary.',
    changes: [
      'Occupation comes first. The National Occupational Classification (NOC) groups university professors and lecturers under 41200. Immigration, Refugees and Citizenship Canada (IRCC) removed experience under NOC 41201 from the Researchers with Canadian work experience category.',
      'Compensation is a separate question. For NOC 41200, certain forms of non-wage compensation from Canadian entities can qualify under the revised rules. Check the payment arrangement and who provided it before counting the time.',
      'For category selection, IRCC specifies at least 12 months of qualifying Canadian work experience in the preceding three years. Equivalent part-time experience can count. The periods can be separated by gaps.',
    ],
    audience: [
      { group: 'Professors and lecturers', detail: 'If you previously set aside a period because you received no conventional wage, revisit the terms of that appointment.' },
      { group: 'Research assistants', detail: 'If your work falls under 41201, leave that period out of your total for this category. If you later became a lecturer, assess the two appointments separately.' },
    ],
    example: {
      title: 'Two researchers at the same university',
      paragraphs: [
        'Imagine Mira taught full time in Canada under NOC 41200 for two six-month terms within the past three years. A Canadian entity provided non-wage compensation. The gap between terms is fine. If both arrangements qualify, the terms together could meet the 12-month requirement.',
        'Alex worked full time for the same year on salary, entirely under NOC 41201. Even with regular pay and no break, Alex cannot count that year towards this category. The occupation determines which periods Alex can include.',
      ],
    },
    steps: [
      'List each appointment with its dates, hours, duties and source of payment. Compare your duties with the occupation listed in the current IRCC category guidance.',
      'Check the compensation terms against the IRCC change notice. Mark any period you still need to verify before adding up the qualifying time.',
      'Read the instructions for the specific invitation round and confirm that you meet the requirements of an underlying Express Entry program.',
    ],
    limitations: 'The removal of 41201 is specific to this category. It does not rule out every Express Entry pathway. Meeting the experience threshold alone does not establish eligibility or guarantee an invitation.',
    sources: [
      { label: 'IRCC · Express Entry changes and effective dates', href: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/changes.html' },
      { label: 'IRCC · Category-based selection and eligible occupations', href: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations/category-based-selection.html' },
      { label: 'IRCC · Announcement on researcher compensation', href: 'https://www.canada.ca/en/immigration-refugees-citizenship/news/notices/express-entry-updates-top-researchers-continue-contributing-canada-innovation-ecosystem.html' },
    ],
    related: ['pathways', 'crs'],
    corrections: [],
  },
  {
    slug: 'home-care-worker-immigration-pilots',
    headline: 'Are Canada’s Home Care Worker Immigration Pilots open?',
    summary: 'Both streams are closed to new applications for Child Care and Home Support. IRCC continues to process existing applications.',
    category: 'Permanent Residence',
    type: 'Programme status',
    state: 'Published',
    status: 'Closed',
    announced: '2025-12-19',
    effective: '2026-03-31',
    published: '2026-12-14',
    modified: '2026-12-14',
    verified: '2026-12-14',
    review: '2026-12-21',
    answer: 'No. Neither the Child Care pilot nor the Home Support pilot is accepting new applications in either stream. If you already applied, Immigration, Refugees and Citizenship Canada (IRCC) continues to process existing applications.',
    changes: [
      'IRCC announced a pause in intake on 19 December 2025. New processing instructions took effect on 31 March 2026. Those dates describe different events. The March instructions did not open a new application window.',
      'The current instructions run until 30 March 2030 unless repealed earlier. That date limits how long these instructions apply. It gives applicants no confirmed date to submit a new application.',
    ],
    audience: [
      { group: 'Prospective applicants', detail: 'If you have prepared documents but have yet to submit, you are still looking for a new intake. Check for an explicit opening before making plans around a submission date.' },
      { group: 'Existing applicants', detail: 'Keep your submission confirmation and check correspondence from IRCC about your file. A notice about new intake alone does not tell you the outcome of your application.' },
      { group: 'Workers already in Canada', detail: 'The closure also covers workers in Canada. Check your own work authorization and expiry dates separately from any pilot news.' },
      { group: 'Applicants outside Canada', detail: 'The stream for applicants outside Canada is closed too. When checking an announcement, look for a reference to your stream and the pilot you intend to use.' },
    ],
    steps: [
      'Open the IRCC pilot page below. Find Child Care or Home Support and read the intake status for your stream.',
      'Compare the date on any announcement you have seen with the pause notice. An older application guide may still describe how to prepare a file.',
      'Check the ministerial instructions for amendments or repeal. Before submitting, look for explicit IRCC confirmation that your stream is accepting applications.',
    ],
    limitations: 'The intake status cannot tell you how long a pending file will take, whether it will be approved or whether you may work in Canada. Check any instructions addressed to you directly.',
    sources: [
      { label: 'IRCC · Child Care and Home Support intake status', href: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/caregivers/home-care-worker-immigration-pilots/child-care-home-support.html' },
      { label: 'IRCC · Notice pausing new applications', href: 'https://www.canada.ca/en/immigration-refugees-citizenship/news/notices/pausing-home-care-worker-immigration-pilots-application-intake.html' },
      { label: 'IRCC · Ministerial instructions on processing and duration', href: 'https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/other-goals/mi86-87-88.html' },
    ],
    related: ['documents', 'country'],
    corrections: [],
  },
];

export function published(collection: Update[]) {
  return collection
    .filter((r): r is PublishedUpdate => r.state === 'Published')
    .sort((a, b) => b.modified.localeCompare(a.modified) || b.published.localeCompare(a.published));
}

export const updates = published(records);

export function findUpdate(slug: string, collection = records) {
  return published(collection).find(r => r.slug === slug);
}

export function updatePath(article: PublishedUpdate) {
  return '/updates/' + article.slug;
}
