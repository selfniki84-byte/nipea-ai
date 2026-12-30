// Offline evaluation of reconciled evidence from one authenticated job.
// Times are UTC epoch milliseconds. One row per original scheduled slot.
const minute = 60_000;
const hour = 60 * minute;
export const slots = 168;

type Row = {
  scheduled: number;
  outcome: 'unchanged' | 'review' | 'failed' | 'absent';
  saved?: number;
  heartbeat?: number;
  alert?: number;
  editorialItem?: string;
};

function aligned(time: number) {
  return Number.isSafeInteger(time) && time > 0 && time % hour === 23 * minute;
}

// Include valid observations on either side of the trial so missing first
// and last checks cannot silently shorten the maximum measured gap.
export function evaluateTrial(start: number, previous: number, following: number, rows: Row[]) {
  const end = start + slots * hour;
  if (!aligned(start) || !Number.isSafeInteger(previous) || previous <= 0 || previous >= start ||
      !Number.isSafeInteger(following) || following < end) throw new Error('Invalid trial bounds');
  const windows = new Map<number, Row>();
  for (const row of rows) {
    if (!aligned(row.scheduled) || row.scheduled < start || row.scheduled >= end ||
        windows.has(row.scheduled)) throw new Error('Invalid or duplicate slot');
    windows.set(row.scheduled, row);
  }

  const unexplained: number[] = [];
  const invalid: number[] = [];
  const falseSignals: number[] = [];
  const missingAlerts: number[] = [];
  const missingReviews: number[] = [];
  const valid = [previous];
  let timely = 0;
  for (let slot = start; slot < end; slot += hour) {
    const row = windows.get(slot);
    if (!row) {
      unexplained.push(slot);
      continue;
    }
    const { saved, heartbeat, alert, outcome } = row;
    const deadline = slot + 30 * minute;
    const success = outcome === 'unchanged' || outcome === 'review';
    const recorded = success && saved !== undefined && Number.isSafeInteger(saved) && saved >= slot && saved < slot + hour;
    if (recorded) {
      valid.push(saved);
      if (saved <= deadline) timely++;
    } else if (success || saved !== undefined || !['failed','absent'].includes(outcome)) invalid.push(slot);
    if (outcome === 'review' && !row.editorialItem?.trim()) missingReviews.push(slot);
    const signal = recorded && heartbeat !== undefined && Number.isSafeInteger(heartbeat) &&
      heartbeat >= saved && heartbeat <= deadline;
    if (!signal && heartbeat !== undefined) falseSignals.push(slot);
    if (!signal && (alert === undefined || !Number.isSafeInteger(alert) || alert < slot || alert >= slot + hour))
      missingAlerts.push(slot);
  }
  valid.push(following);
  const maxGap = Math.max(...valid.slice(1).map((time, i) => time - valid[i]));
  const timingPass = timely >= slots - 1 && maxGap < 90 * minute &&
    [invalid, unexplained, falseSignals, missingAlerts, missingReviews].every(list => !list.length);
  return { timingPass, timely, maxGapMinutes: maxGap / minute, unexplained, invalid, falseSignals, missingAlerts, missingReviews };
}
