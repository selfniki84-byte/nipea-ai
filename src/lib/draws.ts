export const ircc =
  'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations.html';
export const welcomeBC =
  'https://www.welcomebc.ca/immigrate-to-b-c/about-the-bc-provincial-nominee-program/invitations-to-apply';
const instructions =
  'https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-rounds/invitations.html?q=';

type Draw = {
  date: string;
  score: number | readonly [number, number] | null;
  invitations: number | `<${number}`;
  category: string;
  short: string;
  criteria?: string;
} & (
  | {
      programme: 'Express Entry';
      round: number;
      time?: string;
      tie?: string;
    }
  | { programme: 'BC PNP'; stream: string; group: string; slug: string }
) &
  (
    | { status: 'verified'; verified: string }
    | { status: 'corrected'; verified: string; correction: string }
    | { status: 'withdrawn' | 'pending' }
  );

const review = { status: 'verified', verified: '2026-12-13' } as const;
const bc = {
  ...review,
  programme: 'BC PNP',
  stream: 'Skills Immigration',
  category: 'Innovate: High Economic Impact',
  date: '2026-12-10',
} as const;
const ee = { ...review, programme: 'Express Entry' } as const;
const reviewed = { status: 'verified', verified: '2026-12-18' } as const;
const skills = {
  ...reviewed, programme: 'BC PNP', stream: 'Skills Immigration', date: '2026-12-17',
} as const;
const records: Draw[] = [
  {
    ...reviewed, programme: 'Express Entry', round: 461,
    category: 'Researchers with Canadian Work Experience, 2026-Version 2', short: 'Researchers',
    date: '2026-12-17', time: '11:58:56', tie: '2026-10-06T16:31:49Z',
    score: 518, invitations: 500,
  },
  {
    ...reviewed, programme: 'Express Entry', round: 460,
    category: 'French-Language proficiency 2026-Version 2', short: 'French',
    date: '2026-12-16', time: '11:26:29', tie: '2026-11-30T16:33:44Z',
    score: 424, invitations: 3000,
  },
  {
    ...reviewed, programme: 'Express Entry', round: 459,
    category: 'Skilled Military Recruits, 2026-Version 1', short: 'Military recruits',
    date: '2026-12-14', time: '11:28:13', tie: '2026-08-08T17:04:31Z',
    score: 367, invitations: 2,
  },
  {
    ...skills, category: 'Care', group: 'Childcare', slug: 'childcare',
    short: 'Care · Childcare', score: 87, invitations: 106,
    criteria: 'Early childhood educators only.',
  },
  {
    ...skills, category: 'Care', group: 'Health', slug: 'health',
    short: 'Care · Health', score: 72, invitations: 41,
    criteria: 'Priority health care occupations.',
  },
  {
    ...skills, category: 'Care', group: 'Veterinary Care', slug: 'veterinary',
    short: 'Care · Veterinary Care', score: 85, invitations: '<5',
    criteria: 'Priority veterinary occupations. NOC 32104 requires a valid professional designation.',
  },
  {
    ...skills, category: 'Build', group: 'Construction Trades', slug: 'construction',
    short: 'Build · Construction Trades', score: 87, invitations: 126,
    criteria: 'Priority construction occupations.',
  },
  {
    ...reviewed, programme: 'BC PNP', stream: 'Entrepreneur Immigration',
    category: 'Entrepreneur', group: 'Base', slug: 'entrepreneur-base',
    short: 'Entrepreneur Immigration · Base', date: '2026-12-15', score: 124, invitations: 6,
  },
  {
    ...ee,
    round: 458,
    category: 'Canadian Experience Class',
    short: 'CEC',
    date: '2026-12-09',
    time: '11:28:27',
    score: 550,
    invitations: 6000,
    tie: '2026-11-30T07:58:29Z',
  },
  {
    ...ee,
    round: 457,
    category: 'Provincial Nominee Program',
    short: 'PNP',
    date: '2026-12-07',
    time: '11:14:56',
    score: 688,
    invitations: 717,
    tie: '2026-10-09T17:41:43Z',
  },
  {
    ...ee,
    round: 456,
    category: 'STEM occupations, 2026-Version 3',
    short: 'STEM',
    date: '2026-11-26',
    time: '12:52:00',
    score: 547,
    invitations: 600,
    tie: '2025-12-02T16:52:51Z',
  },
  {
    ...bc,
    group: 'Points',
    short: 'High impact · Points',
    slug: 'high-impact-points',
    score: 123,
    invitations: 395,
  },
  {
    ...bc,
    group: 'Wage and occupation criteria',
    short: 'High impact · Wage',
    slug: 'high-impact-wage',
    score: null,
    invitations: 332,
    criteria:
      'Minimum wage of $47/hour and $92,000/year, and NOC 0, 1, 2, or 3.',
  },
];

export function publish(input: readonly Draw[]) {
  const ids = new Set<string>(),
    keys = new Set<string>();
  return input
    .filter((d) => d.status === 'verified' || d.status === 'corrected')
    .map((d) => {
      const federal = d.programme === 'Express Entry';
      const source = federal ? instructions + d.round : welcomeBC;
      const id = federal
        ? 'express-entry-' + d.round
        : 'bc-pnp-' + d.date + '-' + d.slug;
      const key = JSON.stringify(
        federal
          ? [instructions, d.round, d.category]
          : [source, d.date, d.programme, d.stream, d.category, d.group],
      );
      if (ids.has(id) || keys.has(key))
        throw new Error('Duplicate draw: ' + id);
      ids.add(id);
      keys.add(key);
      return { ...d, source, id };
    })
    .sort((a, b) => b.date.localeCompare(a.date) ||
      Number(b.programme === 'Express Entry') - Number(a.programme === 'Express Entry') ||
      a.id.localeCompare(b.id));
}
export const draws = publish(records);

export function scoreLabel(d: Pick<Draw, 'programme' | 'score'>) {
  if (d.score === null) return 'No published score';
  const value = typeof d.score === 'number' ? d.score : d.score.join('–');
  return d.programme === 'Express Entry'
    ? 'CRS ' + value
    : value + ' BC PNP points';
}
export function countLabel(n: Draw['invitations']) {
  return (
    (typeof n === 'number' ? n.toLocaleString('en-US') : n) +
    (n === 1 ? ' invitation' : ' invitations')
  );
}
export function dateLabel(date: string, long = false) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: long ? 'long' : 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
export function notice(state: 'reviewed' | 'delayed' | 'unavailable') {
  if (state === 'delayed')
    return 'Verification is delayed. More recent rounds may be missing.';
  if (state === 'unavailable')
    return 'An official source is temporarily unavailable. Earlier results remain listed with their verification dates.';
}
export const advisory = notice('reviewed');
