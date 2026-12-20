import { createHash } from 'node:crypto';
import { notice } from '../src/lib/draws.ts';
import { Backoff, Invalid, retrieve } from './sources.ts';
import { compare, parse, trusted, type Round } from './snapshot.ts';

export type State = {
  checked?: string;
  success?: string;
  scheduled?: string;
  failures?: number;
  modified?: number;
  sha256?: string;
  records?: Round[];
  etag?: string;
  retryAfter?: string;
};

export async function check(previous: State, now: string, scheduled: boolean, confirmedDates: readonly string[] = [], request: typeof fetch = fetch) {
  if (previous.checked && now <= previous.checked) throw new Invalid('Older execution');
  const state = { ...previous, checked: now };
  const elapsed = previous.scheduled ? Date.parse(now) - Date.parse(previous.scheduled) : 0;
  // Give Actions 30 minutes of scheduling jitter.
  const missed = Math.max(0, Math.floor((elapsed - 1800000) / 3600000));
  const gap = (previous.failures ?? 0) + missed;
  if (scheduled) state.scheduled = now;
  try {
    if (previous.retryAfter && previous.retryAfter > now) throw new Error('Rate limited');
    const result = await retrieve(previous.records ? previous.etag : undefined, request);
    const records = result ? parse(result.body, now) : previous.records!;
    const modified = result?.modified ? Date.parse(result.modified) : undefined;
    if (modified !== undefined && (!Number.isFinite(modified) || modified < (previous.modified ?? 0)))
      throw new Invalid('Stale or invalid Last-Modified');
    const absentDates = confirmedDates.filter(date => !records.some(r => r.date === date));
    const changes = compare(records);
    const observed = compare(records, previous.records ?? trusted);
    const missing = [...changes, ...observed].some(c => c.kind === 'missing record');
    const truncated = records.some((r, i) => i && records[i-1].round !== r.round + 1);
    if (missing || truncated || !records.length || absentDates.length) {
      return { ...failure('validation failure', 'Incomplete or stale feed'), absentDates, changes, observed };
    }
    state.records = records;
    state.success = now;
    state.retryAfter = undefined;
    if (result) {
      state.etag = result.etag;
      state.modified = modified ?? previous.modified;
      state.sha256 = createHash('sha256').update(result.body).digest('hex');
    }
    if (scheduled) state.failures = 0;
    const review = changes.length || observed.length;
    return { state, changes, observed, missed, delayedBeforeCheck: gap >= 2,
      ...(!scheduled && gap >= 2 ? { advisory: 'Manual retrieval valid. Await scheduled recovery.' } : {}),
      outcome: review ? 'editorial review required' : 'unchanged' };
  } catch (error) {
    if (error instanceof Backoff) state.retryAfter = error.until;
    return failure(error instanceof Invalid ? 'validation failure' : 'source unavailable',
      error instanceof Error ? error.message : 'Request failed');
  }

  function failure(outcome: string, reason: string) {
    if (scheduled) state.failures = gap + 1;
    return { state, outcome, reason, missed,
      advisory: notice((state.failures ?? 0) >= 2 ? 'delayed' : 'unavailable') };
  }
}
