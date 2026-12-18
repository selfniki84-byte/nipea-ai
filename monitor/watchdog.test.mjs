import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { poll } from './watchdog.mjs';

const now = Date.parse('2026-12-18T12:00:00Z');
const iso = minutes => new Date(now - minutes * 60000).toISOString();
const row = age => ({ id: age + 1, created_at: iso(age), run_started_at: iso(age),
  run_attempt: 1, conclusion: 'failure', event: 'schedule', head_branch: 'master',
  repository: { full_name: 'selfniki84-byte/nipea-ai' }, path: '.github/workflows/official-sources.yml' });
const response = (runs, total = runs.length, date = iso(0)) =>
  Response.json({ total_count: total, workflow_runs: runs }, { headers: { date } });
const check = (runs, file) => poll({ now, file, request: async () => response(runs) });

test('empty and silent, including before any job starts', async () => {
  assert.equal((await check([])).status, 'overdue');
  assert.equal((await check([row(90)])).missed, 1);
  assert.equal((await check([row(89)])).status, 'pending');
  assert.equal((await check([row(61), { ...row(1), conclusion: null }])).status, 'pending');
});

test('manual and retry starts cannot hide silence', async () => {
  const history = { from: iso(180), through: iso(0), total: 2, runs: [
    row(121), { ...row(121), run_attempt: 2, run_started_at: iso(3) },
    { ...row(2), event: 'workflow_dispatch' }] };
  assert.equal((await poll({ now, history })).status, 'overdue');
  assert.equal((await poll({ now: now + 1, history })).status, 'unavailable');
});

test('restart retains incident through outage and pending, resolves once', async () => {
  const file = mkdtempSync(tmpdir() + '/watch-') + '/state';
  assert.equal((await check([], file)).incident, 'opened');
  assert.equal((await check([], file)).incident, null);
  assert.equal((await check([row(31)], file)).incident, null);
  assert.equal((await check([row(31), row(30)], file)).status, 'pending');
  assert.equal((await check([{}], file)).status, 'unavailable');
  const runs = [row(31), row(30), row(0)];
  assert.equal((await check(runs, file)).incident, 'resolved');
  const next = await check(runs, file);
  assert.equal(next.status, 'healthy');
  assert.equal(next.incident, null);
  assert.equal(next.retrieval, 'unknown');
});

test('bounded pagination on exact workflow', async () => {
  const runs = Array.from({ length: 101 }, (_, i) => row(i * 10));
  runs[0] = { ...row(0), id: 999 };
  const pages = [];
  const result = await poll({ now, request(url) {
    pages.push(url);
    return response(runs.splice(0, 100), 101);
  } });
  assert.equal(result.status, 'pending');
  assert.equal(pages.length, 2);
  assert.match(pages[1], /nipea-ai\/actions\/workflows\/official-sources.yml\/runs\?branch=master&event=schedule&.*page=2$/);
});

test('fail closed on stale, incomplete, duplicate, capped, wrong branch or API errors', async () => {
  for (const value of [response([], 0, iso(5)), response([], 1), response([row(1), row(1)]),
    response([], 1000), response([{ ...row(1), head_branch: 'work' }]),
    new Response('', { status: 429 }), new Response('', { status: 403 }), null]) {
    const result = await poll({ now, request() {
      if (!value) throw Error('secret');
      return value;
    } });
    assert.equal(result.status, 'unavailable');
    assert.ok(!JSON.stringify(result).includes('secret'));
  }
});

const stateFile = () => mkdtempSync(tmpdir() + '/watch-') + '/state';
const minute = n => new Date(Date.UTC(2026, 11, 18) + n * 60000).toISOString();
const creation = n => ({ ...row(n), created_at: minute(n), run_started_at: minute(n) });
function observe(file, time, times) {
  const runs = times.map(n => typeof n === 'number' ? creation(n) : n);
  return poll({ file, now: Date.parse(minute(time)), request: async () =>
    response(runs, runs.length, minute(time)) });
}

test('hourly polls catch the missing 02:23 even after 03:23 arrives', async () => {
  const file = stateFile();
  const results = [];
  for (const time of [90, 150, 210, 270]) {
    const runs = [23, 83, 203, 263].filter(n => n <= time);
    const r = await observe(file, time, runs);
    results.push([r.status, r.incident, r.missed]);
  }
  assert.deepEqual(results, [
    ['healthy', null, 0], ['healthy', null, 0],
    ['overdue', 'opened', 1], ['healthy', 'resolved', 0],
  ]);
});

test('multiple gaps and trailing silence coalesce into one durable incident', async () => {
  const file = stateFile();
  await observe(file, 90, [23, 83]);
  const runs = [23, 83, 263, 383];
  const r = await observe(file, 473, runs);
  assert.deepEqual([r.completedMissed, r.trailingMissed, r.missed, r.incident],
    [3, 1, 4, 'opened']);
  const restart = await observe(file, 480, runs);
  assert.equal(restart.completedMissed, 0);
  assert.equal(restart.incident, null);
  assert.equal(restart.status, 'overdue');
});

test('a gap followed by timely creations between polls survives until the next check', async () => {
  const file = stateFile();
  await observe(file, 90, [23, 83]);
  const runs = [23, 83, 173, 233];
  assert.equal((await observe(file, 240, runs)).incident, 'opened');
  assert.equal((await observe(file, 245, runs)).incident, 'resolved');
  const restart = await observe(file, 250, runs);
  assert.equal(restart.status, 'healthy');
  assert.equal(restart.incident, null);
  assert.equal((await observe(file, 360, [...runs, 353])).incident, 'opened');
});

test('first poll seeds old gaps without alerting, uninterrupted hours stay healthy', async () => {
  const file = stateFile();
  const runs = [23, 203];
  assert.equal((await observe(file, 210, runs)).status, 'pending');
  for (const n of [263, 323, 383]) {
    runs.push(n);
    const r = await observe(file, n + 7, runs);
    assert.deepEqual([r.status, r.incident, r.retrieval], ['healthy', null, 'unknown']);
  }
});

test('a manual dispatch in the schedule-only API fails closed without advancing state', async () => {
  const file = stateFile();
  await observe(file, 90, [23, 83]);
  const manual = { ...creation(143), event: 'workflow_dispatch' };
  assert.equal((await observe(file, 150, [23, 83, manual])).status, 'unavailable');
  assert.equal((await observe(file, 210, [23, 83, 203])).incident, 'opened');
});

test('retry start cannot bridge a completed gap', async () => {
  const file = stateFile();
  await observe(file, 90, [23, 83]);
  const retry = { ...creation(83), run_attempt: 2, run_started_at: minute(143) };
  const r = await observe(file, 210, [23, retry, 203]);
  assert.deepEqual([r.completedMissed, r.incident], [1, 'opened']);
});

test('trailing overdue survives API outage, late creation and pending original', async () => {
  const file = stateFile();
  await observe(file, 90, [23, 83]);
  assert.equal((await observe(file, 173, [23, 83])).incident, 'opened');
  const before = readFileSync(file);
  const outage = await poll({ now: Date.parse(minute(180)), file,
    request: async () => new Response('', { status: 503 }) });
  assert.equal(outage.status, 'unavailable');
  assert.deepEqual(readFileSync(file), before);
  assert.equal((await observe(file, 210, [23, 83, 203])).incident, null);
  const pending = await observe(file, 270, [23, 83, 203, { ...creation(263), conclusion: null }]);
  assert.deepEqual([pending.status, pending.incident], ['pending', null]);
  assert.equal((await observe(file, 271, [23, 83, 203, 263])).incident, 'resolved');
});

test('invalid, future, stale and incomplete observations leave state untouched', async () => {
  const file = stateFile();
  await observe(file, 90, [23, 83]);
  const valid = JSON.parse(readFileSync(file));
  for (const [state, time, runs] of [
    ['{', 100, [23, 83]],
    [JSON.stringify({ ...valid, lastCreation: minute(91) }), 100, [23, 83]],
    [JSON.stringify(valid), 89, [23, 83]],
    [JSON.stringify(valid), 1700, []],
    [JSON.stringify(valid), 210, [23, 203]],
  ]) {
    writeFileSync(file, state);
    assert.equal((await observe(file, time, runs)).status, 'unavailable');
    assert.equal(readFileSync(file, 'utf8'), state);
  }
});

test('offline replay never reads or writes incident state', async () => {
  const file = stateFile();
  writeFileSync(file, 'untouched');
  const history = { from: iso(180), through: iso(0), total: 2, runs: [row(121), row(1)] };
  const r = await poll({ now, history, file });
  assert.deepEqual([r.status, r.incident], ['pending', null]);
  assert.equal(readFileSync(file, 'utf8'), 'untouched');
});

test('a closed incident cannot silently skip a creation outside rolling coverage', async () => {
  const file = stateFile();
  await observe(file, 150, [23, 83]);
  const before = readFileSync(file);
  // Next day 02:00 starts coverage at 02:00 today, after the 01:23 anchor.
  assert.equal((await observe(file, 1560, [1463, 1523])).status, 'unavailable');
  assert.deepEqual(readFileSync(file), before);
});

test('ongoing silence stays deduplicated as the last creation ages out', async () => {
  const file = stateFile();
  assert.equal((await observe(file, 180, [23, 83])).incident, 'opened');
  const r = await observe(file, 1560, []);
  assert.deepEqual([r.status, r.incident], ['overdue', null]);
  assert.equal((await observe(file, 1690, [1583, 1643])).incident, 'resolved');
});
