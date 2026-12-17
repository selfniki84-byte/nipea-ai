import { afterEach, expect, it, vi } from 'vitest';
import { check } from '../../monitor/check';
import { bcScore, compare, invitations, parse, trusted } from '../../monitor/snapshot';
import { retrieve, sources } from '../../monitor/sources';
import { draws } from './draws';

const now = '2026-12-18T00:00:00.000Z';
const later = '2026-12-18T01:00:00.000Z';
const rows = trusted.map(r => ({
  drawNumber: String(r.round), drawDate: r.date, drawName: r.category,
  drawCRS: String(r.score), drawSize: r.invitations.toLocaleString('en-US'), drawTieBreak: r.tie,
}));
const synthetic = { ...rows[0], drawNumber: '459', drawDate: '2026-12-14', drawName: 'Synthetic test' };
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
  expect(records[0]).toEqual({ round: 458, score: 550, invitations: 6000, date: '2026-12-09',
    category: 'Canadian Experience Class', tie: '2026-11-30T07:58:29Z' });
  expect(draws.find(d => d.id === 'express-entry-458')).toMatchObject({ verified: '2026-12-13' });
});

it.each(['', '{', '<html>', '{}', feed([]), feed([...rows, rows[0]]),
  feed([...rows, { ...rows[0], drawCRS: '450' }])])('rejects incomplete, malformed or duplicate input %#', body => {
  expect(() => parse(body, now)).toThrow();
});
it.each([{drawDate:'2026-02-30'}, {drawDate:'2027-01-01'}, {drawCRS:'1201'}, {drawCRS:undefined},
  {drawCRS:''}, {drawSize:'0'}, {drawSize:'5,0'}, {drawTieBreak:'bad'}, {drawName:'<html>'},
  {drawNumber:undefined}])('rejects invalid fields %#', patch => {
  expect(() => parse(JSON.stringify({rounds:[{...rows[0], ...patch}]}), now)).toThrow();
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
  mock(new Response(null,{status:403}), json('{}'), json(), json());
  const first = await check({records:trusted}, now, true);
  const second = await check(first.state, later, true);
  expect(second).toMatchObject({advisory:expect.stringContaining('delayed'), state:{records:trusted,failures:2}});
  const good = await check(second.state, '2026-12-18T02:00:00.000Z', true);
  expect(good).toMatchObject({outcome:'unchanged',state:{failures:0,success:good.state.checked}});
  expect(await check(good.state, '2026-12-18T05:00:00.000Z', true)).toMatchObject({missed:2,delayedBeforeCheck:true});
});

it('holds an otherwise valid feed missing independently observed dates', async () => {
  mock(json());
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
