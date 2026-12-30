import { expect, it } from 'vitest';
import { evaluateTrial, slots } from '../../monitor/trial';

const start = Date.parse('2026-12-20T00:23:00Z');
const hour = 3600000;
function fixture() {
  const rows: Parameters<typeof evaluateTrial>[3] = Array.from({ length: slots }, (_, i) => {
    const scheduled = start + i * hour;
    return { scheduled, outcome: 'unchanged', saved: scheduled + 60000, heartbeat: scheduled + 62000 };
  });
  const run = () => evaluateTrial(start, start - hour + 60000, start + slots * hour + 60000, rows);
  return { run, rows };
}

it('counts all 168 windows and checks that an editorial item exists', () => {
  const { rows, run } = fixture();
  expect(run()).toMatchObject({ timingPass: true, timely: 168, maxGapMinutes: 60 });
  rows[10].outcome = 'review';
  expect(run().timingPass).toBe(false);
  rows[10].editorialItem = 'synthetic';
  expect(run().timingPass).toBe(true);
});

it.each([0, 14, 167])('counts gaps including either boundary %i', index => {
  const { rows, run } = fixture();
  const scheduled = rows[index].scheduled;
  rows[index] = { outcome: 'absent', scheduled, alert: scheduled + hour / 2 };
  expect(run()).toMatchObject({ timingPass: false, timely: 167, maxGapMinutes: 120, missingAlerts: [] });
  rows.splice(index, 1);
  expect(run().unexplained).toEqual([scheduled]);
});

it('separates missing notification from false success and rejects duplicate or manual timestamps', () => {
  const { rows, run } = fixture();
  delete rows[1].heartbeat;
  expect(run().missingAlerts).toEqual([rows[1].scheduled]);
  rows[1].alert = rows[1].scheduled + hour / 2;
  expect(run().timingPass).toBe(true);
  rows[2].heartbeat = rows[2].scheduled;
  delete rows[3].saved;
  rows[4].heartbeat = rows[4].scheduled + hour / 2 + 1;
  expect(run().falseSignals).toEqual(rows.slice(2,5).map(row => row.scheduled));
  rows.push(rows[2]);
  expect(run).toThrow(/duplicate/);
  rows.pop();
  rows[2].scheduled++;
  expect(run).toThrow(/slot/);
});

it('holds at exactly 90 minutes even if 167 checks were timely', () => {
  const { rows, run } = fixture();
  const row = rows[12];
  row.saved = row.scheduled + 31 * 60000;
  row.alert = row.scheduled + 30 * 60000;
  delete row.heartbeat;
  expect(run()).toMatchObject({ timingPass: false, timely: 167, maxGapMinutes: 90 });
  row.saved--;
  expect(run().timingPass).toBe(true);
});
