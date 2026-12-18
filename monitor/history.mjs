import { readFileSync } from 'node:fs';

const hour = 3600000;
const iso = ms => new Date(ms).toISOString();
export function utc(value) {
  if (typeof value !== 'string' || !value.endsWith('Z') ||
      !Number.isFinite(Date.parse(value)) || ![iso(Date.parse(value)), iso(Date.parse(value)).replace('.000Z', 'Z')].includes(value)) {
    throw new Error('Expected UTC ISO timestamp');
  }
  return Date.parse(value);
}

export function diagnose({ from, through, total, runs }, asOf) {
  const start = utc(from);
  const end = utc(asOf);
  if (start % hour || end < start || end > utc(through) || !Array.isArray(runs)) {
    throw new Error('Unavailable coverage');
  }
  const attempts = new Map();
  const created = new Map();
  for (const row of runs) {
    const { id, event, created_at, run_started_at, run_attempt, conclusion } = row;
    const time = utc(created_at);
    const began = run_started_at === null ? null : utc(run_started_at);
    if (!Number.isSafeInteger(id) || !Number.isInteger(run_attempt) || run_attempt < 1 ||
        !event || !(conclusion === null || typeof conclusion === 'string') ||
        time < start || time > utc(through) || (began !== null && began < time)) {
      throw new Error('Invalid run');
    }
    if (created.has(id) && (created.get(id).created_at !== created_at || created.get(id).event !== event)) {
      throw new Error('Inconsistent run');
    }
    created.set(id, row);
    attempts.set([id, run_attempt].join('/'), { id, event, created_at, run_started_at,
      run_attempt, conclusion, queueSeconds: began === null || run_attempt !== 1 ? null : (began - time) / 1000 });
  }
  if (created.size !== total || total >= 1000) throw new Error('Incomplete export or API limit');
  const events = [...attempts.values()].filter(r => utc(r.created_at) <= end)
    .sort((a, b) => utc(a.created_at) - utc(b.created_at) || a.run_attempt - b.run_attempt);
  const scheduled = [...created.values()].filter(r => r.event === 'schedule' && utc(r.created_at) <= end)
    .map(r => utc(r.created_at)).sort((a, b) => a - b);
  const slots = [];
  for (let slot = start + 23 * 60000; slot <= end; slot += hour) {
    const ids = events.filter(r => r.event === 'schedule' &&
      utc(r.created_at) >= slot && utc(r.created_at) < slot + hour).map(r => r.id);
    slots.push({ slot: iso(slot), createdInWindow: [...new Set(ids)],
      coverage: ids.length ? 'observed' : end < slot + hour ? 'partial' : 'absent' });
  }
  // Half-open observation windows above are not trigger assignments.
  // Use elapsed time only, once per distinct schedule creation.
  const gaps = [...scheduled, end].map((to, i) => {
    const since = i ? scheduled[i - 1] : start + 23 * 60000 - hour;
    const estimated = Math.max(0, Math.floor((to - since - hour / 2) / hour));
    return { from: i ? iso(since) : from, to: iso(to), trailing: i === scheduled.length,
      estimated, delayed: estimated >= 2 };
  });
  return { events, slots, gaps };
}

if (import.meta.main) {
  try {
    console.log(JSON.stringify(diagnose(JSON.parse(readFileSync(process.argv[2], 'utf8')), process.argv[3]), null, 2));
  } catch (error) {
    console.error('History unavailable:', error.message);
    process.exitCode = 1;
  }
}
