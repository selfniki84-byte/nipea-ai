import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { diagnose, utc } from './history.mjs';

const repo = 'selfniki84-byte/nipea-ai';
const workflow = 'official-sources.yml';
const key = repo + '/' + workflow + '@master';
const hour = 3600000;
const iso = ms => new Date(ms).toISOString();
function requireValid(ok) {
  if (!ok) throw new Error('Unavailable');
}

// The runs endpoint retains the original creation timestamp across retries.
async function live(now, request) {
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
        ...(process.env.GH_TOKEN ? { Authorization: 'Bearer ' + process.env.GH_TOKEN } : {}),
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

function readState(file, from, at) {
  try {
    const previous = JSON.parse(readFileSync(file, 'utf8'));
    const observed = utc(previous.at);
    const start = Math.floor(observed / hour) * hour - 24 * hour;
    requireValid(previous.key === key && typeof previous.open === 'boolean' &&
      observed >= utc(from) && observed <= utc(at) &&
      (previous.lastCreation === null ? previous.open :
        utc(previous.lastCreation) >= start && utc(previous.lastCreation) <= observed));
    return previous;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

function persist(file, report, previous) {
  const open = report.status === 'pending' ? previous.open : report.status === 'overdue';
  const temp = file + '.' + process.pid;
  const state = { key, open, at: report.at, lastCreation: report.lastCreation };
  writeFileSync(temp, JSON.stringify(state), { flag: 'wx', mode: 0o600 });
  renameSync(temp, file);
  return open === previous.open ? null : open ? 'opened' : 'resolved';
}

export async function poll({ now = Date.now(), history, request = fetch, file } = {}) {
  const base = { key, retrieval: 'unknown', incident: null };
  try {
    const data = history === undefined ? await live(now, request) : history;
    const at = iso(now);
    requireValid(utc(data.through) === now && data.runs.every(r =>
      ['schedule', 'workflow_dispatch'].includes(r.event) && r.id > 0 &&
      (r.run_started_at === null || utc(r.run_started_at) <= now)));
    const { events, gaps } = diagnose(data, at);
    requireValid(events.length === data.runs.length);
    const scheduled = [...new Map(events.filter(r => r.event === 'schedule')
      .map(r => [r.id, r])).values()];
    const latest = scheduled.at(-1);
    const previous = history === undefined && file ? readState(file, data.from, at) : null;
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
    if (history === undefined && file) report.incident = persist(file, report, previous ?? { open: false });
    return report;
  } catch {
    return { ...base, status: 'unavailable' };
  }
}

if (import.meta.main) {
  const [, , mode, path] = process.argv;
  let options = { history: null };
  if (mode === '--live' && path) options = { file: path };
  if (mode === '--dry-run') {
    try {
      const history = JSON.parse(readFileSync(path, 'utf8'));
      options = { history, now: utc(history.through) };
    } catch { /* Invalid input stays offline. */ }
  }
  const result = await poll(options);
  console.log(JSON.stringify(result));
  process.exitCode = ['healthy', 'overdue', 'pending', 'unavailable'].indexOf(result.status);
}
