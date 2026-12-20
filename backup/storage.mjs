import { createHash } from 'node:crypto';

export const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const limit = 512 * 1024;
const empty = () => ({ previous: null, pending: [], issues: {}, state: null });

function encode(value) {
  const body = JSON.stringify(value);
  if (new TextEncoder().encode(body).length > limit) throw Error('Storage budget exceeded');
  return { body, hash: digest(value) };
}

function decode(row) {
  if (!row) throw Error('Missing state');
  const value = JSON.parse(row.body);
  if (digest(value) !== row.hash) throw Error('Corrupt state');
  return { value, hash: row.hash };
}

// One SQLite Durable Object per namespace. Bootstrap is explicit, never on read.
// The mutable head includes the outbox. Immutable evidence links across acks.
export function sqlite(storage) {
  const exec = (sql, ...args) => storage.sql.exec(sql, ...args);
  const read = () => {
    const head = decode([...exec('SELECT * FROM head WHERE id=1')][0]);
    const last = [...exec('SELECT * FROM evidence ORDER BY slot DESC LIMIT 1')][0];
    const previous = head.value.previous;
    if (last || previous) {
      if (!previous || decode(last).hash !== previous.digest || last.slot !== previous.slot)
        throw Error('Evidence mismatch');
    }
    return head;
  };
  return {
    read,
    initialize() {
      storage.transactionSync(() => {
        exec('CREATE TABLE head(id INTEGER PRIMARY KEY, body TEXT, hash TEXT)');
        exec('CREATE TABLE evidence(slot INTEGER PRIMARY KEY, body TEXT, hash TEXT)');
        const { body, hash } = encode(empty());
        exec('INSERT INTO head VALUES(1,?,?)', body, hash);
      });
    },
    commit(expected, value, event) {
      const next = encode(value);
      storage.transactionSync(() => {
        if (read().hash !== expected) throw Error('Concurrent writer');
        if (event) {
          const entry = encode(event);
          exec('INSERT INTO evidence VALUES(?,?,?)', event.slot, entry.body, entry.hash);
          exec('DELETE FROM evidence WHERE slot <= ?', event.slot - 30 * 86400000);
        }
        exec('UPDATE head SET body=?, hash=? WHERE id=1', next.body, next.hash);
      });
    },
  };
}

export function memory() {
  let head = encode(empty());
  const events = new Map();
  return {
    events, read: () => decode(head),
    commit(expected, value, event) {
      if (expected !== head.hash || (event && events.has(event.slot))) throw Error('Conflict');
      head = encode(value);
      if (event) {
        events.set(event.slot, structuredClone(event));
        for (const key of events.keys()) if (key <= event.slot - 30 * 86400000) events.delete(key);
      }
    },
  };
}
