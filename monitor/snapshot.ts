import { draws } from '../src/lib/draws.ts';
import { Invalid } from './sources.ts';

function check(ok: unknown, reason: string): asserts ok {
  if (!ok) throw new Invalid(reason);
}

function integer(value: unknown, max: number) {
  check(typeof value === 'string' || typeof value === 'number', 'Missing number');
  check(/^(0|[1-9]\d*|[1-9]\d{0,2}(,\d{3})+)$/.test(String(value)), 'Number format');
  const n = Number(String(value).replaceAll(',', ''));
  check(n > 0 && n <= max, 'Number range');
  return n;
}

export function invitations(value: unknown) {
  return typeof value === 'string' && value.startsWith('<')
    ? '<' + integer(value.slice(1), 1000000) : integer(value, 1000000);
}

// Separate manual BC entry guard. Never enter a provincial range into the CRS diff.
export function bcScore(value: unknown) {
  if (value === null) return null;
  if (!Array.isArray(value)) return integer(value, 200);
  check(value.length === 2, 'BC range');
  const range = value.map(n => integer(n, 200));
  check(range[0] <= range[1], 'Reversed BC range');
  return range;
}

export function timestamp(value: unknown) {
  check(typeof value === 'string', 'Missing timestamp');
  let iso = value.trim();
  const english = /^(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}), (\d{4}) (?:at )?(\d{1,2}:\d\d:\d\d) UTC$/.exec(iso);
  if (english) {
    const [, month, day, year, time] = english;
    const m = new Date(month + ' 1, 2000 UTC').getUTCMonth() + 1;
    iso = year + '-' + String(m).padStart(2, '0') + '-' + day.padStart(2, '0') + 'T' + time.padStart(8, '0') + 'Z';
  }
  check(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(iso) && Number.isFinite(Date.parse(iso))
    && new Date(iso).toISOString() === iso.replace('Z', '.000Z'), 'Invalid timestamp');
  return iso;
}

// Ministerial Instructions, CRS total, section 8(2). Applies only to federal scores.
const federalMaximum = 1270;
export const trusted = draws.filter(d => d.programme === 'Express Entry').map(d => ({
  round: d.round, date: d.date, category: d.category, invitations: d.invitations,
  score: integer(d.score, federalMaximum), tie: timestamp(d.tie),
}));
export type Round = Omit<typeof trusted[number], 'invitations'> & { invitations: number | string };

export function parse(body: string, now: string): Round[] {
  let data;
  try { data = JSON.parse(body); } catch { throw new Invalid('Malformed JSON'); }
  check(Array.isArray(data?.rounds) && data.rounds.length, 'Missing rounds');
  const seen = new Set<number | string>();
  const records: Round[] = [];
  for (const row of data.rounds) {
    const raw: unknown = row?.drawNumber;
    const round = raw === '91a' || raw === '91b' ? raw : integer(raw, 99999);
    check(!seen.has(round), 'Duplicate round ' + round);
    seen.add(round);
    // Legacy rows participate in identity and duplicate checks only.
    if (typeof round === 'string' || round < 456) continue;
    const date = row.drawDate;
    check(typeof date === 'string' && /^\d{4}-\d\d-\d\d$/.test(date) && timestamp(date + 'T00:00:00Z') <= now && date >= '2015-01-01', 'Draw date');
    const category = row.drawName;
    check(typeof category === 'string' && /^[\p{L}][\p{L}\p{N}\p{M} &.,'’():/–-]{1,179}$/u.test(category), 'Category');
    const score = integer(row.drawCRS, federalMaximum);
    const count = invitations(row.drawSize);
    const tie = timestamp(row.drawCutOff);
    check(tie.slice(0, 10) <= date, 'Late tie');
    records.push({ round, date, category, invitations: count, score, tie });
  }
  return records.sort((a, b) => b.round - a.round);
}

export function compare(records: Round[], reference: Round[] = trusted) {
  const changes = [];
  for (const before of reference) {
    const after = records.find(r => r.round === before.round);
    if (!after) changes.push({ kind: 'missing record', before });
    else if (JSON.stringify(before) !== JSON.stringify(after))
      changes.push({ kind: 'corrected record', before, after });
  }
  for (const after of records)
    if (!reference.some(r => r.round === after.round)) changes.push({ kind: 'new record', after });
  return changes;
}
