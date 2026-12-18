import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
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
  assert.equal((await check([row(5)], file)).incident, null);
  assert.equal((await check([row(1)], file)).status, 'pending');
  assert.equal((await check([{}], file)).status, 'unavailable');
  const runs = [row(30), row(0)];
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
