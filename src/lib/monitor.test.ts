import { rounds } from './fixtures/ircc.json';
import { afterEach, expect, it, vi } from 'vitest';
import { check } from '../../monitor/check';
import { bcScore, compare, invitations, parse, trusted } from '../../monitor/snapshot';
import { retrieve, sources } from '../../monitor/sources';
import { draws } from './draws';

const now = '2026-12-18T00:00:00.000Z';
const later = '2026-12-18T01:00:00.000Z';
const rows = rounds;
const historic = trusted.filter(record => [456,457,458].includes(record.round));
const synthetic = { ...rows[0], drawNumber: '462', drawDate: '2026-12-17', drawName: 'Synthetic test' };
const feed = (rounds = rows) => JSON.stringify({ rounds });
const json = (body = feed()) => new Response(body, { headers: { 'content-type': 'application/json', etag: '"1"' } });
function mock(...responses: Response[]) {
  const f = vi.fn(async () => responses.shift());
  vi.stubGlobal('fetch', f);
  return f;
}
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

it('normalizes unordered feed, preserving verified history and provenance', () => {
  const records = parse(feed([...rows].reverse()), now);
  expect(compare(records)).toEqual([]);
  expect(records[3]).toEqual({ round: 458, score: 550, invitations: 6000, date: '2026-12-09',
    category: 'Canadian Experience Class', tie: '2026-11-30T07:58:29Z' });
  expect(draws.find(d => d.id === 'express-entry-458')).toMatchObject({ verified: '2026-12-13' });
});

it.each(['', '{', '<html>', '{}', feed([]), feed([...rows, rows[0]]),
  feed([...rows, { ...rows[0], drawCRS: '450' }])])('rejects incomplete, malformed or duplicate input %#', body => {
  expect(() => parse(body, now)).toThrow();
});
it.each([{drawDate:'2026-02-30'}, {drawDate:'2027-01-01'}, {drawCRS:'1271'}, {drawCRS:'0'}, {drawCRS:'1.5'}, {drawCRS:'12x'}, {drawCRS:undefined},
  {drawCRS:''}, {drawSize:'0'}, {drawSize:'5,0'}, {drawCutOff:'bad'}, {drawName:'<html>'},
  {drawNumber:undefined}])('rejects invalid fields %#', patch => {
  expect(() => parse(JSON.stringify({rounds:[{...rows[0], ...patch}]}), now)).toThrow();
});
it.each([1200,1201,1270])('accepts federal CRS %i', score => {
  expect(parse(feed([{...rows[0], drawCRS:String(score)}]), now)[0].score).toBe(score);
});
it('keeps BC ranges, missing scores and suppression distinct', () => {
  expect(invitations('<5')).toBe('<5');
  expect(bcScore([101, 120])).toEqual([101, 120]);
  expect(bcScore(null)).toBeNull();
  expect(() => bcScore([123, 101])).toThrow();
  expect(() => bcScore(550)).toThrow();
});

it('stages a new round and a correction without publishing or changing rule sources', async () => {
  const before = JSON.stringify(draws);
  const body = feed([synthetic, {...rows[0], drawCRS:'551'}, ...rows.slice(1)]);
  const fetch = mock(json(body), new Response(null, {status:304}));
  const first = await check({}, now, true);
  expect(first).toMatchObject({ outcome:'editorial review required',
    changes:[{kind:'corrected record'}, {kind:'new record'}] });
  if (!("changes" in first)) throw new Error("Expected change report");
  const repeat = await check(first.state, later, true);
  expect(repeat).toMatchObject({changes:first.changes, observed:[], state:{success:later}});
  expect(fetch).toHaveBeenLastCalledWith(sources.feed.url, expect.objectContaining({headers:{'If-None-Match':'"1"'}}));
  expect(JSON.stringify(draws)).toBe(before);
  expect(sources.criteria.strategy).toBe('manual');
  expect(sources.instructions.strategy).toBe('manual');
});

it('retains newer evidence on missing history or stale responses', async () => {
  const records = parse(feed([synthetic,...rows]), now);
  mock(json(feed(rows.slice(1))), json());
  for (const time of [now, later]) {
    expect(await check({records}, time, true)).toMatchObject({
      outcome:'validation failure', observed:expect.arrayContaining([expect.objectContaining({kind:'missing record'})]),
      state:{records},
    });
  }
  await expect(check({checked:later}, now, true)).rejects.toThrow();
});

it.each([403,429,302])('never follows or retries restricted HTTP %i', async status => {
  const fetch = mock(new Response(null, { status, headers:{location:'https://example.org'} }));
  await expect(retrieve()).rejects.toThrow('HTTP ' + status);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0]).toContainEqual(expect.objectContaining({ redirect:'manual' }));
});
it('defers the next poll for Retry-After', async () => {
  const fetch = mock(new Response(null, {status:429, headers:{'retry-after':'Fri, 18 Dec 2026 04:00:00 GMT'}}));
  const first = await check({}, now, true);
  expect((await check(first.state, later, true)).outcome).toBe('source unavailable');
  expect(fetch).toHaveBeenCalledTimes(1);
});
it.each([500, 0])('bounds retry on server error or timeout %i', async status => {
  const fetch = vi.fn(async (_url:string, options: RequestInit) => {
    if (status) return new Response(null, {status});
    expect(options.signal).toBeInstanceOf(AbortSignal);
    throw new DOMException('Timeout','TimeoutError');
  });
  vi.stubGlobal('fetch', fetch);
  expect((await check({}, now, true)).outcome).toBe('source unavailable');
  expect(fetch).toHaveBeenCalledTimes(2);
});
it('rejects HTML and oversized responses', async () => {
  mock(new Response('<html>'), json('x'.repeat(5000001)));
  for (const time of [now, later]) expect((await check({},time,true)).outcome).toBe('validation failure');
});
it('distinguishes failures, missed runs and successful unchanged recovery', async () => {
  mock(new Response(null,{status:403}), json('{}'), json(), json(), json());
  const first = await check({records:trusted}, now, true);
  const second = await check(first.state, later, true);
  expect(second).toMatchObject({advisory:expect.stringContaining('delayed'), state:{records:trusted,failures:2}});
  const manual = await check(second.state, '2026-12-18T01:30:00.000Z', false);
  expect(manual.state).toMatchObject({failures:2, scheduled:later});
  const good = await check(manual.state, '2026-12-18T02:00:00.000Z', true);
  expect(good).toMatchObject({outcome:'unchanged',state:{failures:0,success:good.state.checked}});
  expect(await check(good.state, '2026-12-18T05:00:00.000Z', true)).toMatchObject({missed:2,delayedBeforeCheck:true});
});

it('holds an otherwise valid feed missing independently observed dates', async () => {
  mock(json(feed(rows.slice(3))));
  expect(await check({}, now, true, sources.feed.confirmedDates)).toMatchObject({
    outcome: 'validation failure', absentDates: sources.feed.confirmedDates,
  });
});

it('rejects older revisions even if round IDs match', async () => {
  const response = json();
  response.headers.set('last-modified', 'Mon, 14 Dec 2026 10:00:00 GMT');
  mock(response);
  const state = { modified: Date.parse(now), records: trusted };
  expect(await check(state, later, true)).toMatchObject({ outcome:'validation failure', state });
});

// Independent IRCC evidence supplied on 17 December 2026. Keep cutoff spaces intact.
it('reconciles the three historic additions across identical responses and conditional reuse', async () => {
  const body = feed(rounds);
  const fetch = mock(json(body), json(body), new Response(null, {status:304}));
  const first = await check({}, now, true, sources.feed.confirmedDates);
  const changes = [461, 460, 459].map(round => ({kind:'new record', after:{round}}));
  expect(historic).toHaveLength(3);
  expect(compare(parse(body, now), historic)).toMatchObject(changes);
  expect(first).toMatchObject({outcome:'unchanged', changes:[], observed:[]});
  expect(first.state.records).toHaveLength(6);
  expect(first.state.records?.slice(0,3)).toMatchObject([
    {tie:'2026-10-06T16:31:49Z', invitations:500},
    {tie:'2026-11-30T16:33:44Z', invitations:3000},
    {tie:'2026-08-08T17:04:31Z', invitations:2},
  ]);
  const second = await check(first.state, later, true, sources.feed.confirmedDates);
  const third = await check(second.state, '2026-12-18T02:00:00.000Z', true, sources.feed.confirmedDates);
  for (const result of [second, third])
    expect(result).toMatchObject({outcome:'unchanged', changes:[], observed:[], state:{records:first.state.records}});
  expect(fetch).toHaveBeenLastCalledWith(sources.feed.url, expect.objectContaining({headers:{'If-None-Match':'"1"'}}));
});

it.each(['  November 30, 2026 at 7:58:29 UTC ', 'November 30, 2026 07:58:29 UTC', '2026-11-30T07:58:29Z'])
('canonicalizes cutoff %s', drawCutOff => {
  expect(parse(feed([{...rows[0], drawCutOff}]), now)[0].tie).toBe('2026-11-30T07:58:29Z');
});

it.each([undefined, ' ', 'February 29, 2026 at 12:00:00 UTC', 'October 1, 2026 at 24:00:00 UTC',
  'October 1, 2026 at 12:00:00 EST', '2026-11-30T07:60:29Z', '2026-11-30T07:58:29+00:00'])
('retains the last good snapshot on invalid cutoff %# despite other timestamps', async drawCutOff => {
  const bad = {...rounds[0], drawCutOff, drawDateTime:'2026-12-17T17:00:00Z', drawTieBreak:rows[0].drawCutOff};
  mock(json(feed(rounds)), json(JSON.stringify({rounds:[bad,...rounds.slice(1)]})));
  const {state} = await check({}, now, true);
  expect(state.records).toHaveLength(6);
  expect(await check(state, later, true)).toMatchObject({outcome:'validation failure',
    state:{records:state.records, success:now, sha256:state.sha256}});
});

it('checks legacy identities without applying monitored field formats', () => {
  const legacy = [{drawNumber:'1', drawDate:'January 31, 2015', drawName:'No Program Specified'},
    {drawNumber:'455', drawCRS:'N/A', drawSize:'—', drawCutOff:null}];
  const body = (...extra: unknown[]) => JSON.stringify({rounds:[...rows,...legacy,...extra]});
  expect(parse(body(), now)).toEqual(trusted);
  expect(() => parse(body(legacy[0]), now)).toThrow('Duplicate');
  expect(() => parse(body({drawNumber:'bad'}), now)).toThrow();
});

const split91 = [
  {drawNumber:'91a', drawDate:'2018-05-30', drawName:'Federal Skilled Trades'},
  {drawNumber:'91b', drawDate:'2018-05-30', drawName:'Provincial Nominee Program'},
];
const withHistory = (...history: unknown[]) => JSON.stringify({rounds:[...rounds,...history]});

it.each(split91)('accepts historical $drawNumber alongside the official six', row => {
  expect(parse(withHistory(row), now)).toEqual(parse(feed(rounds), now));
  expect(() => parse(withHistory(row, row), now)).toThrow('Duplicate round ' + row.drawNumber);
});

it('keeps both historical identities distinct alongside the official six', () => {
  expect(parse(withHistory(...split91), now)).toEqual(parse(feed(rounds), now));
});

it.each([
  ['91c', 'Number format'], ['459a', 'Number format'], ['91a ', 'Number format'],
  [undefined, 'Missing number'], [459, 'Duplicate round 459'],
] as const)('rejects invalid or duplicate identity %s', (drawNumber, reason) => {
  expect(() => parse(withHistory({drawNumber}), now)).toThrow(reason);
});

it('simulates 462 records with synthetic historical identities and the official six', () => {
  const history = Array.from({length:455}, (_, i) => ({drawNumber:String(i + 1)}));
  history.splice(90, 1, ...split91);
  expect(history.length + rounds.length).toBe(462);
  const records = parse(withHistory(...history), now);
  expect(records).toHaveLength(6);
  expect(compare(records)).toEqual([]);
  expect(compare(records, historic)).toMatchObject([461, 460, 459].map(round => ({
    kind:'new record', after:{round},
  })));
});

it('rejects a missing trusted round even without a prior snapshot', async () => {
  mock(json(feed(rows.slice(1))));
  expect(await check({}, now, true)).toMatchObject({
    outcome: 'validation failure',
    changes: [{ kind: 'missing record', before: { round: 461 } }],
  });
});

it('keeps scheduled delay open on a manual unchanged check', async () => {
  mock(json());
  const result = await check({ records: trusted, scheduled: now, failures: 0 },
    '2026-12-18T03:10:00.000Z', false);
  expect(result).toMatchObject({
    outcome: 'unchanged', missed: 2, delayedBeforeCheck: true,
    advisory: expect.stringContaining('scheduled'),
    state: { scheduled: now, failures: 0 },
  });
});
