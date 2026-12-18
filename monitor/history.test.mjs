import test from 'node:test';
import assert from 'node:assert/strict';
import { diagnose } from './history.mjs';

const at = time => '2026-12-18T' + time + 'Z';
const run = (id, time, extra = {}) => ({
  id, created_at: at(time), run_started_at: at(time), event: 'schedule',
  run_attempt: 1, conclusion: 'success', ...extra,
});
const check = (runs, time, total = new Set(runs.map(r => r.id)).size) =>
  diagnose({ from: at('00:00:00'), through: at('15:00:00'), total, runs }, at(time));
const first = run(1, '00:23:00', { run_started_at: at('00:24:00') });

test('hourly, queue and late creation', () => {
  const report = check([first, run(2, '01:53:08')], '02:23:00');
  assert.equal(report.events[0].queueSeconds, 60);
  assert.deepEqual(report.gaps.map(g => g.estimated), [0, 1, 0]);
  assert.deepEqual(report.slots.map(s => s.coverage), ['observed', 'observed', 'partial']);
  assert.deepEqual(check([first, run(2, '01:23:00')], '01:24:00').gaps.map(g => g.estimated), [0, 0, 0]);
});

test('trailing tolerance and empty complete history', () => {
  for (const [time, count] of [['01:52:59', 0], ['01:53:00', 1], ['02:53:00', 2]]) {
    const gap = check([first], time).gaps.at(-1);
    assert.equal(gap.estimated, count);
    assert.equal(gap.delayed, count >= 2);
  }
  assert.equal(check([], '01:53:00').gaps[0].estimated, 2);
});

test('red runs are creations, dispatch and retries cannot close gaps', () => {
  const retry = { ...first, run_attempt: 2, run_started_at: at('05:00:00') };
  const report = check([first, retry, retry, run(2, '01:23:00', { conclusion: 'failure' }),
    run(3, '02:23:00', { conclusion: 'cancelled', run_started_at: null }),
    run(4, '04:23:00', { event: 'workflow_dispatch' })], '05:01:00');
  assert.equal(report.events.length, 5);
  assert.equal(report.events[1].queueSeconds, null);
  assert.equal(report.slots[3].coverage, 'absent');
  assert.deepEqual(report.gaps.map(g => g.estimated), [0, 0, 0, 2]);
});

test('incomplete is unavailable', () => {
  assert.throws(() => check([first], '03:00:00', 2));
  assert.throws(() => check([], '16:00:00'));
  assert.throws(() => check([{}], '01:00:00'));
});
