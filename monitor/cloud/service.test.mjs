import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { reference } from '../pilot.ts';
import { run, ping, loadJournal, saveJournal } from './service.mjs';

const start = Date.parse('2026-12-30T00:23:00Z');
const hour = 3600000;
const job = 'shadow-test';
const iso = t => new Date(t).toISOString();
function sample() {
  const { rounds } = JSON.parse(readFileSync(new URL('../../src/lib/fixtures/ircc.json', import.meta.url)));
  const rules = {};
  for (const row of rounds) {
    const before = reference[row.drawNumber];
    row.drawText2 = before.programmes;
    row.drawDateTime = before.issued;
    const { drawDate, ...fields } = row;
    rules['r' + row.drawNumber] = {
      ...fields, drawDateFull: new Date(drawDate).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' }),
      fullText: 'Synthetic change',
      pageContent: 'The number of invitations that may be issued in this round is ' + row.drawSize +
        '. Applicants who rank among the first ' + before.rank + ' eligible foreign nationals qualify.',
    };
  }
  return [{ rounds }, { rounds: rules }];
}
function scenario() {
  const s = { now: start + 3000, calls: 0, pings: 0, generation: 1, time: start - 1000,
    data: { version: 1, job, start, rows: [] }, pair: sample() };
  const io = {
    now: () => s.now,
    sleep: async ms => { s.now += ms; },
    load: async () => ({ data: structuredClone(s.data), generation: s.generation, time: s.time }),
    save: async (data, generation) => {
      assert.equal(generation, s.generation);
      s.data = structuredClone(data);
      s.time = ++s.now;
      return { generation: ++s.generation, time: s.time };
    },
    request: async (url, options) => {
      s.calls++;
      assert.equal(options.redirect, 'manual');
      assert.match(url, /^https:\/\/www\.canada\.ca\/.+ee_rounds_(123|4)_en\.json$/);
      return Response.json(s.pair[url.includes('_123_') ? 0 : 1], { headers: {
        date: new Date(s.now).toUTCString(), 'last-modified': new Date(start - hour).toUTCString(),
      } });
    },
    signal: async () => {
      assert.ok(s.data.rows.at(-1).saved >= start);
      s.pings++;
    },
  };
  const execute = (slot = start, name = job) => run({ job, start }, name, iso(slot), io);
  return { s, io, execute };
}

test('one durable comparison, review and signal for duplicate delivery', async () => {
  const { s, execute } = scenario();
  await execute();
  await execute();
  assert.deepEqual([s.calls, s.pings, s.data.rows.length], [2, 1, 1]);
  const [row] = s.data.rows;
  assert.equal(row.outcome, 'review');
  assert.equal(row.changes.length, 6);
  assert.ok(row.editorialItem);
  assert.equal(row.sources.length, 2);
  assert.ok(row.sources.every(x => /^[a-f0-9]{64}$/.test(x.sha256)));
  assert.ok(row.heartbeat >= row.saved && row.saved >= row.validated);
  s.now += hour;
  await execute(start + hour);
  assert.equal(s.data.rows[1].outcome, 'review');
});

test('manual, wrong job, future, late, unaligned and expired trial never read sources', async () => {
  const { s, execute, io } = scenario();
  for (const time of ['', 'invalid', iso(start + 1000), iso(start + hour), iso(start - hour)])
    await assert.rejects(run({ job, start }, job, time, io));
  await assert.rejects(execute(start, 'another-job'));
  s.now += 31 * 60000;
  await assert.rejects(execute());
  s.now = start + 170 * hour;
  await assert.rejects(execute(s.now));
  assert.equal(s.calls, 0);
});

test('generation conflict and failed saves never send a signal', async () => {
  const { s, io, execute } = scenario();
  const save = io.save;
  io.save = async (data, gen) => {
    if (data.rows.length) throw Error('store');
    return save(data, gen);
  };
  await assert.rejects(execute());
  assert.equal(s.pings, 0);
  assert.equal(s.data.rows.length, 0);
});

test('restart after failed delivery resumes without new source calls', async () => {
  const { s, io, execute } = scenario();
  const send = io.signal;
  io.signal = async () => { throw Error('offline'); };
  await assert.rejects(execute());
  assert.ok(s.data.rows[0].saved);
  assert.equal(s.data.rows[0].heartbeat, undefined);
  io.signal = send;
  s.now += 90000;
  await execute();
  assert.deepEqual([s.calls, s.pings], [2, 1]);
});

test('failure between comparison commit and signal claim uses original save time', async () => {
  const { s, io, execute } = scenario();
  const save = io.save;
  io.save = async (data, gen) => {
    if (data.rows[0]?.saved) throw Error('interrupted');
    return save(data, gen);
  };
  await assert.rejects(execute());
  const original = s.time;
  s.now += 120000;
  io.save = save;
  await execute();
  assert.equal(s.data.rows[0].saved, original);
  assert.deepEqual([s.calls, s.pings], [2, 1]);
});

test('429 backoff survives a new slot and leaves successful evidence intact', async () => {
  const { s, io, execute } = scenario();
  await execute();
  const before = structuredClone(s.data.rows[0]);
  s.now += hour;
  io.request = async () => { s.calls++; return new Response('', { status: 429, headers: { 'retry-after': '7200' } }); };
  await assert.rejects(execute(start + hour));
  s.now += hour;
  await assert.rejects(execute(start + 2 * hour));
  assert.equal(s.calls, 3);
  assert.equal(s.pings, 1);
  assert.deepEqual(s.data.rows[0], before);
  assert.equal(s.data.rows[2].outcome, 'failed');
});

for (const fault of ['malformed', 'missing', 'redirect', 'stale', 'large', 'wrong type', 'invalid UTF-8']) {
  test('hold without heartbeat for ' + fault, async () => {
    const { s, io, execute } = scenario();
    const request = io.request;
    io.request = async (...args) => {
      const response = await request(...args);
      if (fault === 'missing') return Response.json({ rounds: [] }, { headers: response.headers });
      if (fault === 'redirect') return Response.redirect('https://example.invalid');
      if (fault === 'malformed') return new Response('{', { headers: response.headers });
      if (fault === 'invalid UTF-8') return new Response(new Uint8Array([255]), { headers: response.headers });
      if (fault === 'large') response.headers.set('content-length','999999999');
      if (fault === 'wrong type') response.headers.set('content-type','text/html');
      if (fault === 'stale') response.headers.set('age','7200');
      return response;
    };
    await assert.rejects(execute());
    assert.equal(s.data.rows[0].outcome, 'failed');
    assert.equal(s.pings, 0);
  });
}

test('a candidate disappearing from both official files still holds', async () => {
  const { s, execute } = scenario();
  const [feed, instructions] = s.pair;
  feed.rounds.unshift({ ...feed.rounds[0], drawNumber: '462' });
  instructions.rounds.r462 = { ...instructions.rounds.r461, drawNumber: '462' };
  await execute();
  s.pair = sample();
  s.now += hour;
  await assert.rejects(execute(start + hour));
  assert.equal(s.pings, 1);
});

test('a slow save cannot signal in the next window', async () => {
  const { io, s, execute } = scenario();
  const save = io.save;
  io.save = (data, gen) => { if (data.rows.length) s.now += 1800000; return save(data, gen); };
  await assert.rejects(execute());
  assert.equal(s.pings, 0);
});

test('healthchecks must acknowledge the ping, including under HTTP 200', async () => {
  const url = 'https://hc-ping.com/00000000-0000-0000-0000-000000000000';
  for (const text of ['OK (not found)', 'OK (rate limited)', ''])
    await assert.rejects(ping(url, async () => new Response(text)));
  await assert.rejects(ping('https://example.invalid', async () => new Response('OK')));
  await ping(url, async () => new Response('OK'));
});

test('storage uses generation-pinned reads and conditional writes, fails on 412', async () => {
  const generation = '12345678901234567';
  const meta = { generation, timeCreated: iso(start) };
  const get = async url => {
    if (url.includes('alt=media')) {
      assert.ok(url.includes('generation=' + generation));
      return Response.json({ version: 1 });
    }
    return Response.json(meta);
  };
  const state = await loadJournal('test-bucket', get);
  assert.equal(state.data.version, 1);
  await assert.rejects(saveJournal('test-bucket', state.data, generation, async url => {
    assert.ok(url.includes('ifGenerationMatch=' + generation));
    return new Response('', { status: 412 });
  }));
  await assert.rejects(loadJournal('test-bucket', async () => new Response('', { status: 404 })));
});

test('corrupt successful journal rows cannot be replayed as evidence', async () => {
  const { s, execute } = scenario();
  s.data.rows.push({ scheduled: start, saved: start, outcome: 'unchanged' });
  await assert.rejects(execute());
  assert.equal(s.pings, 0);
});

test('concurrent deliveries cannot both reserve the same comparison', async () => {
  const { s, execute } = scenario();
  const attempts = await Promise.allSettled([execute(), execute()]);
  assert.equal(attempts.filter(a => a.status === 'fulfilled').length, 1);
  assert.deepEqual([s.calls, s.pings], [2, 1]);
});

test('a retry with a stale Last-Modified cannot replace the prior observation', async () => {
  const { s, execute, io } = scenario();
  await execute();
  const request = io.request;
  io.request = async (...args) => {
    const res = await request(...args);
    res.headers.set('last-modified', new Date(start - 2 * hour).toUTCString());
    return res;
  };
  s.now += hour;
  await assert.rejects(execute(start + hour));
  assert.equal(s.pings, 1);
});

test('one write per second even after a recent seed and a fast comparison', async () => {
  const { s, io, execute } = scenario();
  s.time = s.now - 10;
  const writes = [s.time];
  const save = io.save;
  io.save = async (data, generation) => {
    assert.ok(s.now - writes.at(-1) >= 1000, 'writes too close together');
    const result = await save(data, generation);
    writes.push(result.time);
    return result;
  };
  await execute();
  await execute();
  assert.equal(writes.length, 5);
  assert.equal(s.pings, 1);
  assert.ok(s.data.rows[0].heartbeat);
});

test('a delayed journal claim rechecks the delivery deadline', async () => {
  const { s, io, execute } = scenario();
  io.sleep = async ms => { s.now += ms + (s.data.rows.length ? 1800000 : 0); };
  await assert.rejects(execute());
  assert.equal(s.pings, 0);
});

test('one brief receipt throttle retries the same generation without another ping', async () => {
  const { s, io, execute } = scenario();
  const save = io.save;
  const attempts = [];
  io.save = async (data, gen) => {
    if (data.rows[0]?.heartbeat) {
      attempts.push([gen, s.now]);
      if (attempts.length === 1) {
        return saveJournal('test-bucket', data, String(gen), async () =>
          new Response('', { status: 429, headers: { 'retry-after': '2' } }));
      }
    }
    return save(data, gen);
  };
  await execute();
  await execute();
  assert.equal(attempts.length, 2);
  assert.equal(attempts[0][0], attempts[1][0]);
  assert.ok(attempts[1][1] - attempts[0][1] >= 2000);
  assert.equal(s.pings, 1);
  assert.ok(s.data.rows[0].heartbeat);
});

test('long storage backoff and generation conflicts do not trigger local retries', async () => {
  for (const status of [429, 412]) {
    const { s, io, execute } = scenario();
    let attempts = 0;
    io.save = (data, gen) => saveJournal('test-bucket', data, String(gen), async () => {
      attempts++;
      return new Response('', { status, headers: { 'retry-after': '120' } });
    });
    await assert.rejects(execute());
    assert.deepEqual([attempts, s.calls, s.pings], [1, 0, 0]);
  }
});

test('only disabled mode can return the staging marker, even if trial invocation fails', async () => {
  const { shadowServer } = await import('./service.mjs');
  for (const mode of ['disabled', 'trial', 'invalid']) {
    let calls = 0;
    const server = shadowServer(mode, async () => { calls++; throw Error('missing job'); });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    try {
      const url = 'http://127.0.0.1:' + server.address().port;
      assert.equal((await fetch(url + '/health')).status, 204);
      assert.equal((await fetch(url + '/healthz')).status, 404);
      const res = await fetch(url + '/poll', { method: 'POST' });
      assert.equal(res.status, mode === 'disabled' ? 409 : 503);
      assert.equal(await res.text(), mode === 'disabled' ? 'polling-disabled' : '');
      assert.equal(calls, mode === 'trial' ? 1 : 0);
    } finally {
      await new Promise(resolve => server.close(resolve));
    }
  }
});
