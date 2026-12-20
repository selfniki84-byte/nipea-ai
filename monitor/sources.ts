import { Buffer } from 'node:buffer';
import { ircc, welcomeBC } from '../src/lib/draws.ts';

const federal = { publisher: 'IRCC', programme: 'Express Entry' };
const manual = { strategy: 'manual', mime: 'text/html', cadence: 'weekly', validation: 'independent review' };
const rounds = { ...federal, destinations: ['/draws', '/guides/compare-crs-with-cec-draws'], verified: '2026-12-17' };
const scoring = { ...federal, ...manual, destinations: ['/calculator', '/methodology', '/guides/clb-9-crs-score-improvement'], verified: '2026-12-17' };

export const sources = {
  feed: { ...rounds, strategy: 'conditional GET', mime: 'application/json', cadence: 'hourly', validation: 'rounds',
    confirmedDates: ['2026-12-14', '2026-12-16', '2026-12-17'],
    url: 'https://www.canada.ca/content/dam/ircc/documents/json/ee_rounds_123_en.json' },
  rounds: { ...rounds, ...manual, verified: '2026-12-13', url: ircc },
  bc: { ...manual, publisher: 'WelcomeBC', programme: 'BC PNP', destinations: ['/draws'], verified: '2026-12-13', url: welcomeBC },
  criteria: { ...scoring, url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html' },
  instructions: { ...scoring, url: 'https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-application-management-system/current.html' },
} as const;

export class Backoff extends Error {
  until: string;
  constructor(status: number, header: string) {
    super('HTTP ' + status);
    const deadline = /^\d+$/.test(header) ? Date.now() + Number(header) * 1000 : Date.parse(header);
    this.until = new Date(Number.isFinite(deadline) && deadline < 8e15 ? deadline : Date.now() + 3600000).toISOString();
  }
}
export class Invalid extends Error {}
const limit = 5_000_000;

async function read(response: Response) {
  if (response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== sources.feed.mime)
    throw new Invalid('Unexpected media type');
  if (!response.body || Number(response.headers.get('content-length')) > limit)
    throw new Invalid('Missing or excessive body');
  const reader = response.body.getReader();
  const chunks: Buffer[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) throw new Invalid('Size limit');
      chunks.push(Buffer.from(value));
    }
    return Buffer.concat(chunks).toString('utf8');
  } finally {
    await reader.cancel();
  }
}

// Only the exact feed is approved. Even same-host redirects need review.
export async function retrieve(etag?: string, request: typeof fetch = fetch) {
  for (let attempt = 0; ; attempt++) {
    const signal = AbortSignal.timeout(15000);
    const response = await request(sources.feed.url, {
      redirect: 'manual', signal, headers: etag ? { 'If-None-Match': etag } : {},
    }).catch(() => undefined);
    if (response?.status === 304 && etag) return null;
    if (response?.status === 200) {
      try {
        return { body: await read(response), modified: response.headers.get('last-modified'), etag: response.headers.get('etag') ?? undefined };
      } finally {
        if (!response.bodyUsed) await response.body?.cancel();
      }
    }
    await response?.body?.cancel();
    const delay = response?.headers.get('retry-after');
    if (response && delay) throw new Backoff(response.status, delay);
    if (attempt || (response && (response.status < 500 || response.headers.has('retry-after'))))
      throw new Error(response ? 'HTTP ' + response.status : signal.aborted ? 'Timeout' : 'Network failure');
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}
