import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { poll } from '../monitor/watchdog.mjs';
import { assess } from '../monitor/recovery.mjs';
import { check } from '../monitor/check.ts';
import { sources } from '../monitor/sources.ts';
import { draws } from '../src/lib/draws.ts';
import { history, feed } from './fixtures.mjs';
import { digest, memory, sqlite } from './storage.mjs';
import { runner, flush } from './engine.mjs';

const time = n => Date.UTC(2026, 11, 18, 0, n);
const iso = n => new Date(time(n)).toISOString();
const tick = n => ({ scheduledTime: time(n) });
const row = n => ({ id: n + 1, event: 'schedule', created_at: iso(n), run_started_at: iso(n),
  run_attempt: 1, conclusion: 'success', head_branch: 'master',
  repository: { full_name: 'selfniki84-byte/nipea-ai' }, path: '.github/workflows/official-sources.yml' });

function simulation(mode, store = memory()) {
  let now;
  const options = { enabled: true, clock: () => now };
  return async (n, request, start = n) => {
    now = time(start);
    return runner(mode, store, { ...options, request })(tick(n));
  };
}

test('independent switches fail closed', async () => {
  for (const mode of ['observer', 'shadow'])
    assert.equal((await runner(mode, memory())(tick(0))).status, 'disabled');
  await assert.rejects(runner('shadow', memory(), { enabled: true })(tick(0)), /Transport/);
});

test('same live responses as watchdog across completed gap, restart and lost cursor', async () => {
  const file = mkdtempSync(tmpdir() + '/observer-') + '/cursor';
  const run = simulation('observer');
  for (const [n, times, status] of [
    [60,[0,60],'healthy'], [150,[0,60,150],'overdue'], [160,[0,60,150],'pending'],
    [170,[0,60],'unavailable'], [210,[0,60,150,210],'healthy'], [1800,[],'unavailable'],
  ]) {
    const request = async () => history(time(n), times.map(row));
    const actual = (await run(n, request)).report;
    assert.deepEqual(actual, await poll({ now: time(n), request, file }));
    assert.equal(actual.status, status);
  }
});

test('counted pages, retry timestamp, manual event, stale Date, truncation and API backoff', async () => {
  const run = simulation('observer');
  const rows = Array.from({ length: 101 }, (_, i) => row(i));
  const pages = [];
  const event = await run(200, async (url, init) => {
    pages.push(url);
    assert.equal(init.headers.Authorization, undefined);
    return history(time(200), rows.splice(0,100),101);
  });
  assert.equal(pages.length, 2);
  assert.equal(event.report.status, 'overdue');
  const retry = { ...row(100), run_attempt: 2, run_started_at: iso(205) };
  assert.equal((await run(210, async () => history(time(210), [retry]))).report.status, 'overdue');
  for (const [i, response] of [
    history(time(220), [{ ...row(100), event: 'workflow_dispatch' }]),
    history(time(220)), history(time(240), [], 1),
    new Response(null, { status: 429, headers: { 'Retry-After': '1800' } }),
  ].entries()) assert.equal((await run(220+i*10, async () => response)).report.status, 'unavailable');
  let calls = 0;
  await run(260, async () => { calls++; });
  assert.equal(calls, 0);
});

test('outage opens once, shadow validates without publication or native credit', async () => {
  const before = digest(draws);
  const native = { from: iso(0), through: iso(160), runs: [], total: 0 };
  const store = memory();
  const watch = simulation('observer', store);
  for (const n of [150,160]) await watch(n, async () => history(time(n)));
  assert.deepEqual(store.read().value.pending.map(p => p.action), ['opened']);
  const result = await simulation('shadow')(120, async () => feed());
  assert.equal(result.report.outcome, 'unchanged');
  assert.equal(assess(native, iso(160), () => {}).streak, 0);
  assert.equal(digest(draws), before);
});

for (const clock of ['creation', 'validation']) for (const delta of [29,30,89,90]) {
  test(clock + ' interval ' + delta + ' with original checks and reconciliation', async () => {
    const created = [0,60,60 + (clock === 'creation' ? delta : 60)];
    const checked = [40,100,100 + (clock === 'validation' ? delta : 60)];
    const pairs = new Map();
    let state = {};
    const runs = [];
    for (const [i,n] of created.entries()) {
      const result = await check(state, iso(checked[i]), true, sources.feed.confirmedDates, async () => feed());
      const { state: next, ...report } = result;
      state = next;
      assert.equal(report.outcome, 'unchanged');
      pairs.set(n+1, { state, report: { ...report, sources, checked: state.checked, success: state.success } });
      runs.push(row(n));
    }
    const through = iso(checked[2]);
    const result = assess({ from: iso(0), through, total: 3, runs }, through, id => pairs.get(id));
    assert.equal(result.technical, delta >= 30 && delta < 90 ? 'met' : 'unmet', result.reason);
  });
}

test('conditional evidence, malformed feed, failure retention and changed record', async () => {
  const store = memory();
  const run = simulation('shadow', store);
  const unchanged = async () => new Response(null, { status: 304 });
  assert.equal((await run(0, unchanged)).report.outcome, 'source unavailable');
  const first = await run(60, async () => feed());
  let header;
  const second = await run(120, async (url, init) => {
    assert.equal(url, sources.feed.url);
    header = init.headers['If-None-Match'];
    return unchanged();
  });
  assert.equal(header, '"fixture"');
  assert.equal(second.prior, digest(first));
  assert.equal(second.feedDigest, first.feedDigest);
  assert.equal(second.report.outcome, 'unchanged');
  assert.equal((await run(180, async () => Response.json({}))).report.outcome, 'validation failure');
  let requests = 0;
  await run(240, async () => { requests++; throw Error('private'); });
  assert.equal(requests, 2);
  assert.equal(store.read().value.state.success, iso(120));
  assert.equal((await run(300, async () => feed(501))).report.changes[0].kind, 'corrected record');
});

test('overlap, duplicate, delayed delivery, missed slots, retention', async () => {
  const store = memory();
  let calls = 0;
  const run = runner('shadow', store, { enabled: true, clock: () => time(70),
    request: async () => { calls++; return feed(); } });
  const [one,two] = await Promise.all([run(tick(0)), run({ ...tick(0), attempt: 2 })]);
  assert.equal(calls, 1);
  assert.equal(one.late, true);
  assert.equal(two.status, 'duplicate');
  const delayed = await simulation('shadow', store)(43200, async () => feed());
  assert.equal(delayed.missedSlots, 719);
  assert.equal(store.events.size, 1);
});

function database(file) {
  const db = new DatabaseSync(file);
  const store = sqlite({
    sql: { exec: (sql, ...args) => db.prepare(sql).all(...args) },
    transactionSync(fn) {
      db.exec('BEGIN IMMEDIATE');
      try { fn(); db.exec('COMMIT'); }
      catch (e) { db.exec('ROLLBACK'); throw e; }
    },
  });
  return { db, store };
}

test('real SQLite rollback, restart, outbox redelivery, conflict and corruption', async () => {
  const file = mkdtempSync(tmpdir() + '/backup-') + '/ledger';
  const { db, store } = database(file);
  assert.throws(store.read);
  store.initialize();
  const original = store.read();
  db.exec("CREATE TRIGGER crash BEFORE UPDATE ON head BEGIN SELECT RAISE(ABORT,'interrupted'); END");
  const request = async () => history(time(120));
  await assert.rejects(simulation('observer', store)(120, request), /interrupted/);
  assert.deepEqual(store.read(), original);
  assert.equal(db.prepare('SELECT * FROM evidence').all().length, 0);
  db.exec('DROP TRIGGER crash');
  await simulation('observer', store)(120, request);
  assert.throws(() => store.commit(original.hash, original.value), /Concurrent/);
  const sent = [];
  await flush(store, async item => { sent.push(item.key); throw Error(); }, time(120));
  db.close();
  const restart = database(file);
  assert.throws(restart.store.initialize);
  await flush(restart.store, async item => { sent.push(item.key); return item; }, time(125));
  assert.equal(sent.length, 2);
  assert.equal(sent[0], sent[1]);
  assert.equal(restart.store.read().value.pending.length, 0);
  restart.db.exec("DELETE FROM evidence");
  assert.throws(restart.store.read, /Missing/);
  restart.db.exec("UPDATE head SET body='{}'");
  assert.throws(restart.store.read, /Corrupt/);
  restart.db.close();
});

test('unavailable history cannot clear an incident or erase its cursor', async () => {
  const store = memory();
  const run = simulation('observer', store);
  await run(120, async () => history(time(120), [row(0)]));
  const before = store.read().value;
  await run(130, async () => history(time(130), [row(70), row(120)]));
  const after = store.read().value;
  assert.equal(after.issues.cadence, before.issues.cadence);
  assert.deepEqual(after.state, before.state);
  assert.ok(after.issues.evidence);
  assert.ok(after.pending.every(item => item.action === 'opened'));
});

test('failure in one namespace does not block another or consume a slot', async () => {
  const observer = memory();
  const shadow = memory();
  const run = simulation('shadow', shadow);
  await run(0, async () => feed());
  await assert.rejects(simulation('observer', shadow)(60, async () => history(time(60))), /namespace/);
  assert.equal((await simulation('observer', observer)(60, async () => history(time(60)))).report.status, 'overdue');
  assert.equal((await run(60, async () => feed())).report.outcome, 'unchanged');
});
