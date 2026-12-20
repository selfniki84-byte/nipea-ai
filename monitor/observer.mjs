import { diagnose, utc } from './diagnosis.mjs';

const repo = 'selfniki84-byte/nipea-ai';
const workflow = 'official-sources.yml';
const key = repo + '/' + workflow + '@master';
const hour = 3600000;
const iso = ms => new Date(ms).toISOString();
function requireValid(ok) {
  if (!ok) throw new Error('Unavailable');
}

// The runs endpoint retains the original creation timestamp across retries.
export async function live(now, request, token) {
  const from = iso(Math.floor(now / hour) * hour - 24 * hour);
  const through = iso(now);
  const runs = [];
  let total;
  for (let page = 1; ; page++) {
    const query = new URLSearchParams({ branch: 'master', event: 'schedule',
      created: from + '..' + through, per_page: '100', page: String(page) });
    const response = await request(
      'https://api.github.com/repos/' + repo + '/actions/workflows/' + workflow + '/runs?' + query,
      { redirect: 'error', signal: AbortSignal.timeout(10000), headers: {
        'Cache-Control': 'no-cache',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      } });
    requireValid(response.ok && Math.abs(Date.parse(response.headers.get('date')) - now) < 120000);
    const data = await response.json();
    if (page === 1) total = data.total_count;
    requireValid(Number.isInteger(total) && total >= 0 && total < 1000 &&
      data.total_count === total && Array.isArray(data.workflow_runs) &&
      data.workflow_runs.length === Math.min(100, total - runs.length));
    for (const row of data.workflow_runs) {
      requireValid(row.repository?.full_name === repo && row.head_branch === 'master' &&
        row.path === '.github/workflows/' + workflow && row.event === 'schedule');
      runs.push(row);
    }
    if (runs.length === total) return { from, through, total, runs };
  }
}

function validate(previous, from, at) {
  const observed = utc(previous.at);
  const start = Math.floor(observed / hour) * hour - 24 * hour;
  requireValid(previous.key === key && typeof previous.open === 'boolean' &&
    observed >= utc(from) && observed <= utc(at) &&
    (previous.lastCreation === null ? previous.open :
      utc(previous.lastCreation) >= start && utc(previous.lastCreation) <= observed));
}

export async function observe({ now, history, request, load, save, token } = {}) {
  const base = { key, retrieval: 'unknown', incident: null };
  try {
    const data = history === undefined ? await live(now, request, token) : history;
    const at = iso(now);
    requireValid(utc(data.through) === now && data.runs.every(r =>
      ['schedule', 'workflow_dispatch'].includes(r.event) && r.id > 0 &&
      (r.run_started_at === null || utc(r.run_started_at) <= now)));
    const { events, gaps } = diagnose(data, at);
    requireValid(events.length === data.runs.length);
    const scheduled = [...new Map(events.filter(r => r.event === 'schedule')
      .map(r => [r.id, r])).values()];
    const latest = scheduled.at(-1);
    const previous = history === undefined && load ? load() : null;
    if (previous !== null) validate(previous, data.from, at);
    // Require overlap while the previous creation is still in the API window.
    // A missing anchor could turn an incomplete response into a false gap.
    if (previous?.lastCreation) {
      const expired = utc(previous.lastCreation) < utc(data.from);
      // Only an already-open incident can safely outlive the creation window.
      requireValid(expired ? previous.open : scheduled.some(r => r.created_at === previous.lastCreation));
    }
    // Seed on first observation. Exclude the synthetic leading window and
    // count only real intervals whose right endpoint advances the cursor.
    const cursor = previous && utc(previous.lastCreation ?? previous.at);
    const completedMissed = previous ? gaps.slice(1, -1).reduce((sum, gap) =>
      sum + (utc(gap.to) > cursor ? gap.estimated : 0), 0) : 0;
    const trailingMissed = gaps.at(-1).estimated;
    const missed = completedMissed + trailingMissed;
    const interval = latest && scheduled.length > 1 ?
      utc(latest.created_at) - utc(scheduled.at(-2).created_at) : 0;
    const timely = interval >= hour / 2 && interval < 1.5 * hour;
    const status = missed ? 'overdue' : !timely ||
      (latest.run_attempt === 1 && latest.conclusion === null) ? 'pending' : 'healthy';
    const report = { ...base, at, status, missed, completedMissed, trailingMissed,
      lastCreation: latest?.created_at ?? null };
    if (history === undefined && save) {
      const wasOpen = previous?.open ?? false;
      const open = status === 'pending' ? wasOpen : status === 'overdue';
      save({ key, open, at, lastCreation: report.lastCreation });
      report.incident = open === wasOpen ? null : open ? 'opened' : 'resolved';
    }
    return report;
  } catch {
    return { ...base, status: 'unavailable' };
  }
}
