import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { utc } from './diagnosis.mjs';
import { observe } from './observer.mjs';

function readState(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8')) ?? {};
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

export async function poll({ now = Date.now(), history, request = fetch, file } = {}) {
  return observe({ now, history, request, token: process.env.GH_TOKEN,
    load: file && (() => readState(file)),
    save: file && (state => {
      const temp = file + '.' + process.pid;
      writeFileSync(temp, JSON.stringify(state), { flag: 'wx', mode: 0o600 });
      renameSync(temp, file);
    }) });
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
