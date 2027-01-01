// Private Cloud Run target. IAM authenticates the dedicated Scheduler caller
// BEFORE this container. Never trust scheduler headers as authentication.
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { compareSources } from '../pilot.ts';
import { sources } from '../sources.ts';

const hour = 3600000;
const writeSpacing = 1100;
class StorageThrottle extends Error {}
const endpoints = [sources.feed.url, 'https://www.canada.ca/content/dam/ircc/documents/json/ee_rounds_4_en.json'];
const journal = 'shadow.json';
const storage = 'https://storage.googleapis.com';
const metadata = 'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token';
const requireValid = ok => { if (!ok) throw Error('Hold'); };

function revision(meta) {
  const time = Date.parse(meta.timeCreated);
  requireValid(typeof meta.generation === 'string' && /^[1-9]\d*$/.test(meta.generation) && Number.isFinite(time));
  return { generation: meta.generation, time };
}

async function json(response) {
  requireValid(response.status === 200);
  return response.json();
}

export async function loadJournal(bucket, request) {
  const url = storage + '/storage/v1/b/' + bucket + '/o/' + journal;
  const rev = revision(await json(await request(url)));
  const data = await json(await request(url + '?alt=media&generation=' + rev.generation));
  return { ...rev, data };
}

export async function saveJournal(bucket, data, generation, request) {
  const url = storage + '/upload/storage/v1/b/' + bucket + '/o?uploadType=media&name=' +
    journal + '&ifGenerationMatch=' + generation;
  const body = JSON.stringify(data);
  requireValid(Buffer.byteLength(body) < 4000000);
  const response = await request(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
  });
  if (response.status === 429) {
    const seconds = response.headers.get('retry-after') ?? '1';
    await response.body?.cancel();
    // Retry only a short, explicit throttle. Never replay a conflict or an
    // ambiguous write, or shorten a longer / date-based Retry-After.
    if (/^[0-3]$/.test(seconds)) throw new StorageThrottle(seconds);
  }
  return revision(await json(response));
}

export async function ping(url, request = fetch) {
  requireValid(/^https:\/\/hc-ping\.com\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(url));
  const res = await request(url, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(5000) });
  requireValid(res.status === 200 && (await res.text()).trim() === 'OK');
}

function backoff(value, now) {
  const until = /^\d+$/.test(value) ? now + Number(value) * 1000 : Date.parse(value);
  if (!Number.isFinite(until)) return now + hour;
  return Math.min(8e15, Math.max(now + 60000, until));
}

async function download(url, before, io, data) {
  const res = await io.request(url, {
    redirect: 'manual', headers: { 'Cache-Control': 'no-cache' }, signal: AbortSignal.timeout(15000),
  });
  const h = res.headers;
  const now = io.now();
  try {
    if (res.status === 429 || (res.status !== 200 && h.has('retry-after'))) {
      data.retryAfter = backoff(h.get('retry-after') ?? '3600', now);
      throw Error('Backoff');
    }
    const date = Date.parse(h.get('date'));
    const modified = Date.parse(h.get('last-modified'));
    const age = Number(h.get('age') ?? 0);
    const limit = 12000000;
    requireValid(res.status === 200 && res.body && !res.redirected &&
      h.get('content-type')?.split(';')[0].trim().toLowerCase() === 'application/json' &&
      Number(h.get('content-length')) <= limit && date >= now - 1800000 && date <= now + 60000 &&
      Number.isSafeInteger(age) && age >= 0 && age <= 1800 &&
      modified <= now + 60000 && modified >= (before?.modified ?? 0));
    const chunks = [];
    let size = 0;
    for await (const chunk of res.body) {
      size += chunk.length;
      requireValid(size <= limit);
      chunks.push(chunk);
    }
    const bytes = Buffer.concat(chunks);
    const body = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    return { body, evidence: { date, modified, age, size, sha256 } };
  } finally {
    if (!res.bodyUsed) await res.body?.cancel();
  }
}

function validRow(row, job, last) {
  if (!Number.isSafeInteger(row.started) || row.started < row.scheduled) return false;
  if (row.outcome === 'failed') return Number.isSafeInteger(row.failedAt) &&
    row.failedAt >= row.started && row.saved === undefined && row.heartbeat === undefined;
  return ['review', 'unchanged'].includes(row.outcome) &&
    Number.isSafeInteger(row.latest) && row.latest >= 461 &&
    Array.isArray(row.changes) && (row.outcome === 'review'
      ? row.changes.length > 0 && row.editorialItem === job + '/' + row.scheduled
      : row.changes.length === 0) &&
    Array.isArray(row.sources) && row.sources.length === 2 &&
    row.sources.every(x => /^[a-f0-9]{64}$/.test(x.sha256) && Number.isSafeInteger(x.modified) &&
      Number.isSafeInteger(x.date) && Number.isSafeInteger(x.size) && x.size > 0) &&
    Number.isSafeInteger(row.validated) && row.validated >= row.started &&
    (row.saved === undefined ? last && row.heartbeat === undefined && !row.claimUntil
      : Number.isSafeInteger(row.saved) && row.saved >= row.scheduled && row.saved >= row.validated - 5000) &&
    (row.heartbeat === undefined || (Number.isSafeInteger(row.heartbeat) && row.heartbeat >= row.saved));
}

// One pre-seeded, generation-guarded journal for the boundary checks and
// 168 hourly observations. A lost journal must never become a fresh trial.
export async function run(config, name, scheduledTime, io) {
  const { job, start } = config;
  const scheduled = Date.parse(scheduledTime);
  const deadline = scheduled + 1800000;
  requireValid(job && name === job && typeof scheduledTime === 'string' &&
    /^\d{4}-\d\d-\d\dT\d\d:\d\d:00(?:\.0+)?(?:Z|[+-]\d\d:\d\d)$/.test(scheduledTime) &&
    start % hour === 23 * 60000 && scheduled % hour === 23 * 60000 &&
    scheduled >= start && scheduled < start + 170 * hour &&
    io.now() >= scheduled && io.now() < deadline);
  const state = await io.load();
  const { data } = state;
  requireValid(data.version === 1 && data.job === job && data.start === start &&
    Array.isArray(data.rows) && data.rows.length <= 170 &&
    data.rows.every((r, i, rows) => r.scheduled >= start && r.scheduled <= scheduled &&
      r.scheduled % hour === 23 * 60000 && (!i || rows[i-1].scheduled < r.scheduled) &&
      validRow(r, job, i === rows.length - 1)) &&
    (!data.retryAfter || Number.isSafeInteger(data.retryAfter)));
  // Cloud Storage permits one write per second to the same object name.
  // Use its generation time on restart and local acknowledgement thereafter.
  let nextWrite = state.time + writeSpacing;
  let retried = false;
  async function commit() {
    const wait = nextWrite - io.now();
    requireValid(wait <= 6000);
    if (wait > 0) await io.sleep(wait);
    requireValid(io.now() >= nextWrite);
    try {
      Object.assign(state, await io.save(data, state.generation));
    } catch (error) {
      if (retried || !(error instanceof StorageThrottle)) throw error;
      retried = true;
      await io.sleep(Math.max(writeSpacing, Number(error.message) * 1000));
      Object.assign(state, await io.save(data, state.generation));
    }
    nextWrite = Math.max(state.time, io.now()) + writeSpacing;
  }
  let row = data.rows.at(-1);
  // The generation time belongs to the comparison write if the process
  // crashed before persisting its receipt. Recover before any other write.
  function recover() {
    if (row && row.outcome !== 'failed' && row.saved === undefined) {
      requireValid(state.time >= row.scheduled && state.time >= row.validated - 5000);
      row.saved = state.time;
    }
  }
  recover();
  if (row?.scheduled !== scheduled) {
    requireValid(!(data.leaseUntil > io.now()));
    data.leaseUntil = io.now() + 120000;
    await commit();
    const prior = data.rows.findLast(r => r.outcome !== 'failed');
    row = { scheduled, started: io.now(), outcome: 'failed' };
    try {
      requireValid(!(data.retryAfter > io.now()) && io.now() < deadline);
      const pair = [];
      for (const [i, url] of endpoints.entries()) {
        pair.push(await download(url, prior?.sources[i], io, data));
      }
      const { changes, observations } = compareSources(pair[0].body, pair[1].body, new Date(io.now()).toISOString());
      const latest = observations[0].round;
      requireValid(!prior || latest >= prior.latest);
      Object.assign(row, { validated: io.now(), latest, sources: pair.map(x => x.evidence), changes,
        outcome: changes.length ? 'review' : 'unchanged',
        ...(changes.length ? { editorialItem: job + '/' + scheduled } : {}) });
    } catch {
      row.failedAt = io.now();
      row.reason = data.retryAfter > io.now() ? 'backoff' : 'source-or-validation';
    }
    delete data.leaseUntil;
    data.rows.push(row);
    await commit();
    recover();
  }
  requireValid(row.outcome !== 'failed');
  if (row.heartbeat !== undefined) return;
  // A conditional claim serializes duplicates. Delivery is at least once:
  // reconcile a lost final receipt against the independent ping history.
  requireValid(io.now() + 10000 < deadline && row.saved <= deadline && !(row.claimUntil > io.now()));
  row.claimUntil = io.now() + 60000;
  await commit();
  requireValid(io.now() >= row.saved && io.now() + 5000 < deadline);
  await io.signal();
  row.heartbeat = io.now();
  delete row.claimUntil;
  await commit();
}

async function invoke(req) {
  const { SHADOW_JOB: job, SHADOW_START, SHADOW_BUCKET: bucket } = process.env;
  const start = Date.parse(SHADOW_START);
  requireValid(/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket ?? '') &&
    /^[a-zA-Z0-9_-]{1,100}$/.test(job ?? ''));
  const secret = readFileSync('/secrets/healthchecks/url', 'utf8').trim();
  const token = await json(await fetch(metadata, { headers: { 'Metadata-Flavor': 'Google' },
    redirect: 'error', signal: AbortSignal.timeout(3000) }));
  requireValid(typeof token.access_token === 'string' && token.access_token);
  const request = (url, options = {}) => fetch(url, { ...options, redirect: 'error',
    headers: { ...options.headers, Authorization: 'Bearer ' + token.access_token }, signal: AbortSignal.timeout(8000) });
  await run({ job, start }, req.headers['x-cloudscheduler-jobname'], req.headers['x-cloudscheduler-scheduletime'], {
    now: Date.now, sleep, request: fetch, load: () => loadJournal(bucket, request),
    save: (data, gen) => saveJournal(bucket, data, gen, request), signal: () => ping(secret),
  });
}

export function shadowServer(mode, poll = invoke) {
  return createServer(async (req, res) => {
    let status = 404;
    if (req.method === 'GET' && req.url === '/health') status = 204;
    if (req.method === 'POST' && req.url === '/poll') {
      if (mode === 'disabled') {
        res.writeHead(409, { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' }).end('polling-disabled');
        return;
      }
      try { requireValid(mode === 'trial'); await poll(req); status = 204; }
      catch { status = 503; }
    }
    res.writeHead(status, { 'Cache-Control': 'no-store' }).end();
  });
}

if (import.meta.main) {
  shadowServer(process.env.SHADOW_MODE).listen(Number(process.env.PORT || 8080), '0.0.0.0');
}
