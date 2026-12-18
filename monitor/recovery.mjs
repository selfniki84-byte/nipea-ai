import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { diagnose, utc } from './history.mjs';
import { parse, compare } from './snapshot.ts';
import { sources } from './sources.ts';

const hour = 3600000;
const misses = elapsed => Math.max(0, Math.floor(elapsed / hour - 0.5));
function requireEvidence(ok, message) {
  if (!ok) throw new Error(message);
}

function canonicalRecords(state) {
  const rounds = state.records.map(r => ({
    drawNumber: r.round, drawDate: r.date, drawName: r.category,
    drawSize: r.invitations, drawCRS: r.score, drawCutOff: r.tie,
  }));
  const records = parse(JSON.stringify({ rounds }), state.checked);
  requireEvidence(isDeepStrictEqual(records, state.records), 'Invalid record');
  return records;
}

// The published reference can change between runs. Validate each reported
// difference against the retrieved snapshot without substituting today's Git data.
function validateDifferences(list, state, valid) {
  requireEvidence(Array.isArray(list), 'Missing differences');
  const seen = new Set();
  function record(value) {
    requireEvidence(value && typeof value === 'object' && !Array.isArray(value), 'Invalid difference record');
    return canonicalRecords({ records:[value], checked:state.checked })[0];
  }
  for (const diff of list) {
    const { kind, before, after } = diff ?? {};
    requireEvidence(['new record','corrected record','missing record'].includes(kind) &&
      (!valid || kind !== 'missing record'), 'Unexpected difference kind');
    const previous = kind === 'new record' ? [] : [record(before)];
    const current = kind === 'missing record' ? [] : [record(after)];
    const round = (current[0] ?? previous[0]).round;
    requireEvidence(!seen.has(round) && isDeepStrictEqual(compare(current,previous),[diff]) &&
      (!valid || (current.length && isDeepStrictEqual(state.records.find(r => r.round === round),after))),
      'Invalid difference');
    seen.add(round);
  }
}

function validateRecords(state, report, prior) {
  const records = canonicalRecords(state);
  requireEvidence(
    records.at(-1)?.round === 456 && records[0].round >= 461 &&
    records.every((r,i) => r.round === records[0].round - i) &&
    typeof state.sha256 === 'string' && /^[a-f0-9]{64}$/.test(state.sha256), 'Invalid snapshot');
  validateDifferences(report.changes,state,true);
  validateDifferences(report.observed,state,true);
  requireEvidence(
    Boolean(report.changes.length || report.observed.length) === (report.outcome === 'editorial review required') &&
    isDeepStrictEqual(prior.records ? compare(records, prior.records) : report.changes, report.observed),
    'Inconsistent differences');
}

export function assess(history, cutoff, load) {
  const result = { cutoff, technical: 'insufficient', streak: 0, attempts: [] };
  try {
    const end = utc(cutoff);
    const creation = diagnose(history, cutoff);
    result.creation = creation;

    const seen = new Set();
    let prior = {};
    let clock;
    let baseline = false;
    let streak = 0;
    let lastCreation;
    // Check the full export before excluding later starts. A retry shares
    // its original creation timestamp and must still have its predecessor.
    const exported = new Set(history.runs.map(r => r.id + '/' + r.run_attempt));
    requireEvidence(history.runs.length === exported.size, 'Duplicate attempt');
    for (const row of creation.events) {
      requireEvidence(row.run_attempt === 1 || exported.has(row.id + '/' + (row.run_attempt-1)),
        'Incomplete attempt history');
    }
    const rows = creation.events.filter(row => utc(row.run_started_at) <= end)
      .sort((a,b) => utc(a.run_started_at) - utc(b.run_started_at));
    for (const row of rows) {
      const { id, run_attempt: n, event, conclusion } = row;
      const key = id + '/' + n;
      const entry = { ...row, priorScheduled: prior.scheduled ?? null };
      result.attempts.push(entry);
      requireEvidence(id > 0 && !seen.has(key) && (n === 1 || seen.has(id + '/' + (n-1))) &&
        ['schedule','workflow_dispatch'].includes(event), 'Ambiguous attempt ' + key);
      seen.add(key);
      const pair = load(id,n);
      requireEvidence(pair?.state && pair?.report, 'Missing evidence ' + key);
      const { state: s, report: r } = pair;
      const t = utc(s.checked);
      const scheduled = event === 'schedule';
      const valid = ['unchanged','editorial review required'].includes(r.outcome);
      const missed = prior.scheduled ? misses(t - utc(prior.scheduled)) : 0;
      const gap = missed + (prior.failures ?? 0);
      const failures = scheduled ? (valid ? 0 : gap + 1) : prior.failures;
      requireEvidence(t >= utc(row.run_started_at) && t <= end && (!prior.checked || t > utc(prior.checked)) &&
        s.checked === r.checked && s.success === r.success && s.success === (valid ? s.checked : prior.success) &&
        s.scheduled === (scheduled ? s.checked : prior.scheduled), 'Timestamp or continuity mismatch');
      requireEvidence(r.sources.feed.url === sources.feed.url && r.missed === missed && s.failures === failures &&
        ['success','failure'].includes(conclusion), 'Counter, source or conclusion mismatch');
      if (valid) {
        validateRecords(s,r,prior);
        requireEvidence(r.delayedBeforeCheck === (gap >= 2), 'Delay mismatch');
      } else {
        requireEvidence(['validation failure','source unavailable'].includes(r.outcome) && typeof r.reason === 'string' && r.reason &&
          isDeepStrictEqual(s.records,prior.records) && s.sha256 === prior.sha256, 'Invalid failure evidence');
        if ('changes' in r || 'observed' in r) {
          requireEvidence(r.outcome === 'validation failure', 'Unexpected failure differences');
          validateDifferences(r.changes,s,false);
          validateDifferences(r.observed,s,false);
        }
      }
      const expectedRed = !valid || gap >= 2 || r.outcome !== 'unchanged';
      requireEvidence(conclusion === (expectedRed ? "failure" : "success"), 'Unexpected conclusion');
      Object.assign(entry, { checked:s.checked, validated:valid ? s.success : null,
        outcome:r.outcome, missed, failures:failures ?? 0, delayed:r.delayedBeforeCheck,
        reason:r.reason ?? (gap ? 'elapsed misses or prior failures' : null) });
      // Artifact writers record scheduled retries. Keep an independent first-attempt clock.
      if (!valid) {
        baseline = false;
        streak = 0;
      }
      if (scheduled && n === 1) {
        const created = utc(row.created_at);
        const timely = baseline && valid && gap === 0 && created > lastCreation &&
          created - lastCreation >= hour/2 && !misses(created-lastCreation) &&
          t-clock >= hour/2 && !misses(t-clock);
        streak = timely ? streak + 1 : 0;
        baseline = valid;
        clock = t;
        lastCreation = created;
      }
      prior = s;
    }
    result.trailing = clock === undefined ? null : misses(end-clock);
    if (result.trailing || creation.gaps.at(-1).estimated) streak = 0;
    result.streak = streak;
    result.technical = streak >= 2 ? 'met' : 'unmet';
    result.reason = streak >= 2 ? 'Continuous scheduled validations' :
      result.trailing || creation.gaps.at(-1).estimated ? 'Overdue scheduled interval' :
      !baseline ? 'Need successful scheduled baseline' : 'Need two timely validations after baseline';
  } catch (error) {
    result.reason = error.code === 'ENOENT' ? 'Missing evidence' : error.message;
    if (result.attempts.length) result.attempts.at(-1).evidenceGap = result.reason;
  }
  return result;
}

if (import.meta.main) {
  const [, , file, cutoff, dir] = process.argv;
  const read = path => JSON.parse(readFileSync(path,'utf8'));
  try {
    const result = assess(read(file),cutoff,(id,n) => ({
      report:read(`${dir}/${id}/${n}/report.json`),
      state:read(`${dir}/${id}/${n}/state.json`),
    }));
    console.log(JSON.stringify(result,null,2));
    if (result.technical === 'insufficient') process.exitCode = 1;
  } catch {
    console.log(JSON.stringify({ technical: 'insufficient', reason: 'History unavailable' }));
    process.exitCode = 1;
  }
}
