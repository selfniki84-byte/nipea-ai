import { observe } from '../monitor/observer.mjs';
import { check } from '../monitor/check.ts';
import { sources } from '../monitor/sources.ts';
import { digest } from './storage.mjs';

const minute = 60000;
const iso = ms => new Date(ms).toISOString();
const provider = 'cloudflare-local';

function transition(value, mode, kind, active, time) {
  if (active == null || Boolean(value.issues[kind]) === active) return;
  const key = value.issues[kind] ?? [provider, mode, kind, iso(time)].join('/');
  if (active) value.issues[kind] = key;
  else delete value.issues[kind];
  if (value.pending.length >= 256) throw Error('Outbox full');
  value.pending.push({ key, action: active ? 'opened' : 'resolved', tries: 0, due: time });
}

// Deliver FIFO, at least once. Receiver deduplicates (key, action).
export async function flush(store, sink, now) {
  if (!sink) return;
  const { hash, value } = store.read();
  const item = value.pending[0];
  if (!item || item.due > now) return;
  try {
    const ack = await sink({ ...item });
    if (ack?.key !== item.key || ack.action !== item.action) throw Error('No acknowledgement');
    value.pending.shift();
  } catch {
    item.due = now + minute * Math.min(60, 2 ** ++item.tries);
  }
  store.commit(hash, value);
}

function publicHistory(value, now, request) {
  return async (url, options) => {
    if (value.retryAt > now) throw Error('Backoff');
    const response = await request(url, options);
    if ([403, 429].includes(response.status) || response.headers.has('retry-after')) {
      const retry = response.headers.get('retry-after');
      const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000;
      const until = /^\d+$/.test(retry) ? now + Number(retry) * 1000 : Date.parse(retry);
      value.retryAt = Math.max(reset || 0, until || now + 60 * minute);
      throw Error('Backoff');
    }
    return response;
  };
}

// Construct once per object. Never hold a SQLite transaction across network I/O.
export function runner(mode, store, { enabled = false, request, sink, clock = Date.now } = {}) {
  if (!['observer', 'shadow'].includes(mode)) throw Error('Unknown mode');
  let tail = Promise.resolve();
  return tick => {
    const work = tail.then(() => run(tick));
    tail = work.catch(() => {});
    return work;
  };

  async function run({ scheduledTime, invocation = crypto.randomUUID(), attempt = 1 }) {
    if (!enabled) return { status: 'disabled' };
    if (typeof request !== 'function') throw Error('Transport required');
    const period = (mode === 'observer' ? 10 : 60) * minute;
    const slot = Math.floor(scheduledTime / period) * period;
    const start = clock();
    if (!Number.isSafeInteger(scheduledTime) || scheduledTime > start ||
        !Number.isSafeInteger(attempt) || attempt < 1 || !invocation) throw Error('Invalid tick');
    await flush(store, sink, start);
    const { value, hash } = store.read();
    const prior = value.previous;
    if (prior && prior.mode !== mode) throw Error('Wrong namespace');
    if (prior && slot <= prior.slot) return { status: 'duplicate' };
    const now = clock();
    if (now < start || (prior && now <= prior.checked)) throw Error('Clock regression');
    const event = { provider, mode, slot, expected: iso(slot), invocation, attempt,
      start: iso(start), checked: iso(now), prior: prior?.digest ?? null,
      missedSlots: prior ? (slot - prior.slot) / period - 1 : 0, late: now >= slot + period };
    if (mode === 'observer') {
      transition(value, mode, 'heartbeat', event.late || event.missedSlots > 0, now);
      const report = await observe({ now, request: publicHistory(value, now, request),
        load: () => value.state, save: state => { value.state = state; } });
      event.report = report;
      transition(value, mode, 'evidence', report.status === 'unavailable', now);
      if (report.incident) transition(value, mode, 'cadence', report.incident === 'opened', now);
    } else {
      const old = value.state ?? {};
      if (old.records && (!old.sha256 || !old.success)) throw Error('Missing retained evidence');
      const { state, ...report } = await check(old, event.checked, true, sources.feed.confirmedDates, request);
      // A valid feed can arrive after a missed interval even in adjacent slots.
      const elapsed = prior ? now - prior.checked : 0;
      const timely = prior && elapsed >= 30 * minute && elapsed < 90 * minute;
      const gap = report.missed > 0 || event.missedSlots > 0 || event.late;
      transition(value, mode, 'heartbeat', gap ? true :
        timely && state.success === event.checked ? false : null, now);
      delete report.reason; // Never persist transport error text.
      value.state = state;
      event.report = report;
      event.feedDigest = state.sha256 ?? null;
      transition(value, mode, 'retrieval', state.success !== event.checked, now);
      if (state.success === event.checked)
        transition(value, mode, 'review', report.outcome === 'editorial review required', now);
    }
    if (mode === 'shadow') event.retained = value.state;
    event.stateDigest = digest(value.state);
    value.previous = { mode, slot, checked: now, digest: digest(event) };
    store.commit(hash, value, event);
    await flush(store, sink, now);
    return event;
  }
}
