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

function database(file, counts) {
  const db = new DatabaseSync(file);
  const store = sqlite({
    sql: { exec(sql, ...args) {
      const rows = db.prepare(sql).all(...args);
      if (counts) {
        counts.returned += rows.length;
        if (/^(INSERT|UPDATE|DELETE)/.test(sql))
          counts.changed += db.prepare('SELECT changes() AS n').get().n;
      }
      return rows;
    } },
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

test('shadow detects actual check gaps across consecutive slots and restarts', async () => {
  for (const delta of [89, 90, 119]) {
    const store = memory();
    const run = simulation('shadow', store);
    await run(0, async () => feed());
    const event = await run(60, async () => feed(), delta);
    assert.equal(event.missedSlots, 0);
    assert.equal(event.report.missed, delta >= 90 ? 1 : 0);
    const alerts = () => store.read().value.pending.map(p => p.action);
    assert.deepEqual(alerts(), delta >= 90 ? ['opened'] : []);
    if (delta === 119) {
      await run(120, async () => feed());
      assert.deepEqual(alerts(), ['opened']);
      await run(180, async () => feed());
      assert.deepEqual(alerts(), ['opened', 'resolved']);
      const [a, b] = store.read().value.pending;
      assert.equal(a.key, b.key);
    }
  }
});

const validFeed = async () => feed();

for (const interval of [29, 30]) {
  test('shadow heartbeat closure after ' + interval + ' minutes', async () => {
    const store = memory();
    const run = simulation('shadow', store);
    await run(0, validFeed);
    await run(60, validFeed, 91);
    await run(120, validFeed, 91 + interval);
    const { pending, issues } = store.read().value;
    assert.deepEqual(pending.map(p => p.action), interval === 29 ? ['opened'] : ['opened', 'resolved']);
    assert.equal(issues.heartbeat, interval === 29 ? pending[0].key : undefined);
  });
}

test('failed shadow retrieval keeps the heartbeat open through a timely interval', async () => {
  const store = memory();
  const run = simulation('shadow', store);
  await run(0, validFeed);
  await run(60, validFeed, 90);
  const key = store.read().value.issues.heartbeat;
  const failed = await run(120, async () => new Response(null, { status: 403 }), 150);
  assert.equal(failed.report.outcome, 'source unavailable');
  const { issues, pending } = store.read().value;
  assert.equal(issues.heartbeat, key);
  assert.ok(issues.retrieval);
  assert.deepEqual(pending.map(p => p.action), ['opened', 'opened']);
  await run(180, validFeed);
  const after = store.read().value;
  assert.deepEqual(after.issues, {});
  assert.deepEqual(after.pending.filter(p => p.key === key).map(p => p.action), ['opened', 'resolved']);
});

test('overlapping shadow attempts and duplicate deliveries cannot open or close twice', async () => {
  const store = memory();
  await simulation('shadow', store)(0, validFeed);
  let now = time(119);
  let calls = 0;
  const run = runner('shadow', store, { enabled: true, clock: () => now,
    request: async () => { calls++; return feed(); } });
  for (const [slot, start] of [[60,119], [120,120], [180,180]]) {
    now = time(start);
    const [first, second] = await Promise.all([run(tick(slot)), run({ ...tick(slot), attempt: 2 })]);
    assert.equal(first.attempt, 1);
    assert.equal(second.status, 'duplicate');
    assert.equal((await run(tick(slot))).status, 'duplicate');
    assert.deepEqual(store.read().value.pending.map(p => p.action),
      slot === 180 ? ['opened', 'resolved'] : ['opened']);
  }
  assert.equal(calls, 3);
});

test('consecutive elapsed gaps with skipped slots open one shadow heartbeat', async () => {
  const store = memory();
  const run = simulation('shadow', store);
  await run(0, validFeed);
  for (const slot of [120, 240]) {
    const event = await run(slot, validFeed);
    assert.equal(event.missedSlots, 1);
    assert.equal(event.report.missed, 1);
  }
  const { pending, issues } = store.read().value;
  assert.deepEqual(pending.map(p => p.action), ['opened']);
  assert.equal(issues.heartbeat, pending[0].key);
  assert.equal(pending[0].due, time(120));
});

test('SQLite keeps shadow heartbeat identity through restart, retry and acknowledgement', async () => {
  const file = mkdtempSync(tmpdir() + '/shadow-') + '/ledger';
  const first = database(file);
  first.store.initialize();
  const run = simulation('shadow', first.store);
  await run(0, validFeed);
  await run(60, validFeed, 119);
  const key = first.store.read().value.issues.heartbeat;
  assert.match(key, /\/shadow\/heartbeat\//);
  await flush(first.store, async () => ({ key, action: 'resolved' }), time(119));
  first.db.close();

  const { db, store } = database(file);
  try {
    const resumed = simulation('shadow', store);
    await resumed(120, validFeed);
    const delivered = [];
    const acknowledge = async item => {
      delivered.push([item.key, item.action, item.tries]);
      return item;
    };
    await flush(store, acknowledge, time(121));
    assert.equal(store.read().value.pending.length, 0);
    assert.equal(store.read().value.issues.heartbeat, key);
    await resumed(180, validFeed);
    await flush(store, acknowledge, time(180));
    assert.deepEqual(delivered, [[key, 'opened', 1], [key, 'resolved', 0]]);
    assert.deepEqual(store.read().value.issues, {});
    assert.equal(store.read().value.pending.length, 0);
  } finally {
    db.close();
  }
});

// Count returned and changed rows, not Cloudflare billing units.
test('observer capacity at one and ten pages, duplicate and throttle reset', async t => {
  const outbound = t.mock.method(globalThis, 'fetch', async () => { throw Error('Offline'); });
  for (const size of [25, 999, 1000]) {
    const counts = { returned: 0, changed: 0 };
    const { db, store } = database(':memory:', counts);
    store.initialize();
    const rows = Array.from({ length: size }, (_, i) => row(size === 25 ? i * 60 : i));
    let pages = 0;
    const run = simulation('observer', store);
    const request = async url => {
      const offset = (Number(new URL(url).searchParams.get('page')) - 1) * 100;
      pages++;
      return history(time(1440), rows.slice(offset, offset + 100), size);
    };
    const event = await run(1440, request);
    assert.equal(event.report.status, size === 25 ? 'healthy' : size === 999 ? 'overdue' : 'unavailable');
    assert.equal((await run(1440, request)).status, 'duplicate');
    assert.equal(pages, size === 999 ? 10 : 1);
    assert.deepEqual(counts, { returned: 4, changed: 3 }); // includes initialization
    if (size === 25) {
      counts.returned = counts.changed = 0;
      for (let i = 1; i <= 144; i++) {
        const n = 1440 + 10 * i;
        const start = Math.floor(n / 60) * 60 - 1440;
        const runs = Array.from({ length: 25 }, (_, j) => row(start + 60 * j));
        const result = await run(n, async () => history(time(n), runs));
        assert.equal(result.report.status, 'healthy');
      }
      assert.deepEqual(counts, { returned: 576, changed: 288 }); // no sink
    }
    const cursor = store.read().value.state;
    let calls = 0;
    const throttle = async () => {
      calls++;
      return new Response(null, { status: 429, headers: {
        'retry-after': '600', 'x-ratelimit-reset': String(time(2920) / 1000),
      } });
    };
    for (const n of [2890, 2900, 2910, 2920]) {
      assert.equal((await run(n, throttle)).report.status, 'unavailable');
      assert.equal(calls, n < 2920 ? 1 : 2);
      assert.deepEqual(store.read().value.state, cursor);
    }
    db.close();
  }
  assert.equal(outbound.mock.callCount(), 0);
});

test('observer SQLite retention during receiver outage and full FIFO refusal', async t => {
  const outbound = t.mock.method(globalThis, 'fetch', async () => { throw Error('Offline'); });
  const counts = { returned: 0, changed: 0 };
  const { db, store } = database(':memory:', counts);
  store.initialize();
  let now, sends = 0, failing = false;
  const run = runner('observer', store, {
    enabled: true, clock: () => now,
    request: async () => failing ? Response.error() : history(now),
    sink: async () => { sends++; throw Error('Offline'); },
  });
  const step = i => {
    now = time(i * 10);
    return run(tick(i * 10));
  };
  const audit = () => ({ ...db.prepare('SELECT count(*) AS n, min(slot) AS first FROM evidence').get() });
  await step(0);
  const key = store.read().value.pending[0].key;
  counts.returned = counts.changed = 0;
  for (let i = 1; i < 4320; i++) await step(i);
  assert.deepEqual(audit(), { n: 4320, first: time(0) });
  await step(4320);
  assert.deepEqual(audit(), { n: 4320, first: time(10) });
  const retries = sends - 1;
  assert.deepEqual(counts, { returned: 4320 * 8 + retries * 2, changed: 4320 * 2 + retries + 1 });
  t.diagnostic(JSON.stringify({ retries, ...counts, ...db.prepare(
    'SELECT sum(length(cast(body AS blob))) AS eventBytes FROM evidence').get() }));
  assert.equal(store.read().value.pending[0].key, key);
  for (let i = 1; i <= 255; i++) {
    failing = !failing;
    await step(4320 + i);
  }
  const pending = () => store.read().value.pending.map(({ key, action }) => [key, action]);
  const full = pending();
  assert.equal(new Set(full.map(JSON.stringify)).size, 256);
  assert.equal(full[0][0], key);
  const previous = store.read().value.previous;
  failing = false;
  await assert.rejects(step(4576), /Outbox full/);
  assert.deepEqual(store.read().value.previous, previous);
  assert.deepEqual(pending(), full);
  // A duplicate can still deliver the oldest item before slot rejection.
  const resume = runner('observer', store, {
    enabled: true, clock: () => now + 3600000, request: assert.fail, sink: async item => item,
  });
  assert.equal((await resume(tick(45750))).status, 'duplicate');
  assert.deepEqual(pending(), full.slice(1));
  assert.deepEqual(store.read().value.previous, previous);
  assert.equal(outbound.mock.callCount(), 0);
  db.close();
});
