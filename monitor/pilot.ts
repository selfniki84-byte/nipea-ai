// Read-only shadow comparison. Keep the GitHub evidence schema unchanged.
import { createHash } from 'node:crypto';
import { draws } from '../src/lib/draws.ts';
import { Invalid } from './sources.ts';
import { parse, timestamp, trusted, type Round } from './snapshot.ts';

type Observation = Round & { issued: string; programmes: string; rank: number; text: string };
type Change = { round: number; field: string; before?: unknown; after: unknown };
type Row = Record<string, unknown>;
const all = 'Federal Skilled Worker Program, Canadian Experience Class and Federal Skilled Trades Program';
// Required rank comes from numbered instructions, never from drawSize.
// Normalized text fingerprints are provisional pending full-file review.
const instructions = new Map<number, [string, number, string]>([
  [456, [all, 600, 'a68b828352979d88e8e850e889e6042edc46e757af4a815aada1910f849cc390']],
  [457, ['Provincial Nominee Program', 717, '02c0787187960dae3400a9e4adb1a2f4445de88d2be9aa9b0a70eca2361982e4']],
  [458, ['Canadian Experience Class', 6000, '20fa12791a34ce9750b7d63c1e5b593221b2a8d071565ea718c8d9913d0a5a8a']],
  [459, [all, 2, '57da9eeed043e3af8afacc2ede8164b6cb14e122f9413ad283408204213a7a89']],
  [460, [all, 3000, '85d09ca11b9ea7716eb98bd0b61e5b5b40c613e33c2a98fe0c59ace8bd05238e']],
  [461, [all, 500, '848eba314a76bec0728b24db8cc8d0a1480eea44f4c8b687427f27b7bf6955e8']],
]);

function check(ok: unknown, reason: string): asserts ok {
  if (!ok) throw new Invalid(reason);
}

export const reference: Record<number, Observation> = Object.fromEntries(trusted.map(record => {
  const draw = draws.find(d => d.programme === 'Express Entry' && d.round === record.round);
  const details = instructions.get(record.round);
  check(draw?.programme === 'Express Entry' && draw.time && details, 'Incomplete pilot baseline');
  const [programmes, rank, text] = details;
  return [record.round, { ...record, issued: timestamp(record.date + 'T' + draw.time + 'Z'), programmes, rank, text }];
}));

function clean(value: unknown) {
  check(typeof value === 'string' && value.trim(), 'Missing text');
  return value.replace(/\s+/gu, ' ').trim();
}

export function fingerprint(row: Row) {
  return createHash('sha256').update(clean(row.pageContent) + '\n' + clean(row.fullText)).digest('hex');
}

function only(row: Row, keys: string[]) {
  check(row && typeof row === 'object' && !Array.isArray(row) &&
    Object.keys(row).every(key => keys.includes(key)), 'Unexpected source schema');
}

function extract(text: string, expression: RegExp) {
  const matches = [...text.matchAll(expression)];
  check(matches.length === 1 && /^(?:[1-9]\d*|[1-9]\d{0,2}(?:,\d{3})+)$/.test(matches[0][1]), 'Ambiguous instruction number');
  const value = Number(matches[0][1].replaceAll(',', ''));
  check(Number.isSafeInteger(value) && value <= 1000000, 'Instruction number out of range');
  return value;
}

// JSON.parse silently overwrites repeated keys. Scan valid JSON, skipping
// strings including escaped quotes and decoding aliases of property names.
function decode(body: string) {
  const value = JSON.parse(body);
  const scopes: Set<string>[] = [];
  for (const token of body.matchAll(/"(?:[^"\\]|\\.)*"\s*:?|[{}]/g)) {
    const part = token[0];
    if (part === '{') scopes.push(new Set());
    else if (part === '}') scopes.pop();
    else if (part.endsWith(':')) {
      const name = JSON.parse(part.slice(0, -1));
      const scope = scopes.at(-1);
      check(scope && !scope.has(name), 'Duplicate source key');
      scope.add(name);
    }
  }
  return value;
}

const common = ['drawNumber','drawName','drawDateFull','drawText2','drawSize','drawDateTime','drawCRS','drawCutOff'];
const feedKeys = [...common,'drawNumberURL','drawDate','mitext','DrawText1','drawDistributionAsOn',
  ...Array.from({ length: 18 }, (_, i) => 'dd' + (i + 1))];
const ruleKeys = [...common,'drawMinister','drawNextDate','drawText3','drawText4','pageContent','fullText'];

export function compareSources(feed: string, numbered: string, now: string, baseline = reference) {
  const records = parse(feed, now);
  const data = decode(feed);
  const rules = decode(numbered);
  only(data, ['classes', 'rounds']);
  only(rules, ['rounds']);
  check(rules.rounds && typeof rules.rounds === 'object' && !Array.isArray(rules.rounds), 'Missing instructions');
  const rows = new Map<number, Row>(data.rounds.map((row: Row) => [Number(row.drawNumber), row]));
  check(records.every(r => rows.get(r.round)?.drawNumber === String(r.round)), 'Noncanonical round number');
  check(records.length && records.at(-1)?.round === 456 &&
    records.every((r, i) => r.round === records[0].round - i) &&
    Object.keys(baseline).every(n => records.some(r => r.round === Number(n))), 'Incomplete feed');
  for (const id of Object.keys(rules.rounds)) {
    if (/^r[1-9]\d*$/.test(id) && Number(id.slice(1)) < 456 || /^r91[ab]$/.test(id)) continue;
    check(records.some(r => id === 'r' + r.round), 'Unmatched instruction identity');
  }
  const changes: Change[] = [];
  const observations = records.map(record => {
    const { round, date } = record;
    const row = rows.get(round);
    const rule: Row = rules.rounds['r' + round];
    check(row && rule, 'Missing paired record');
    only(row, feedKeys);
    only(rule, ruleKeys);
    const issued = timestamp(row.drawDateTime);
    const programmes = clean(row.drawText2);
    check(issued.startsWith(date + 'T') && Date.parse(issued) <= Date.parse(now) &&
      programmes.length <= 400 && !/[<>]/.test(programmes), 'Invalid time or programmes');
    const ruleDay = timestamp(clean(rule.drawDateFull) + ' at 00:00:00 UTC').slice(0, 10);
    const [other] = parse(JSON.stringify({ rounds: [{ ...rule, drawDate: ruleDay }] }), now);
    check(JSON.stringify(other) === JSON.stringify(record) && timestamp(rule.drawDateTime) === issued &&
      clean(rule.drawText2) === programmes, 'Conflicting official records');
    if (row.drawDateFull !== undefined)
      check(timestamp(clean(row.drawDateFull) + ' at 00:00:00 UTC').startsWith(date), 'Conflicting feed date');
    const content = clean(rule.pageContent);
    const limit = extract(content, /The number of invitations that may be issued [^<>.]{1,300}? is ([\d,]+)\./g);
    const rank = extract(content, /rank among the first ([\d,]+) eligible foreign nationals/g);
    check(limit === record.invitations, 'Conflicting invitation limit');
    for (const [key, value] of [['drawText3', limit], ['drawText4', rank]] as const) {
      if (rule[key] !== undefined && rule[key] !== 'undefined')
        check(clean(rule[key]).replaceAll(',', '') === String(value), 'Conflicting instruction summary');
    }
    const observation = { ...record, issued, programmes, rank, text: fingerprint(rule) };
    const before = baseline[round];
    if (!before) changes.push({ round, field: 'new', after: observation });
    else for (const field of Object.keys(observation) as (keyof Observation)[]) {
      if (before[field] !== observation[field])
        changes.push({ round, field, before: before[field], after: observation[field] });
    }
    return observation;
  });
  return { observations, changes };
}
