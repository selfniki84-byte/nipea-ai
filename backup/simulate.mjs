// Local Miniflare only. Run with dependencies installed outside the checkout.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const local = createRequire(resolve(process.argv[2], 'package.json'));
const { Miniflare, convertV4MiniflareOptions } = local('miniflare');
const { outputFiles } = await local('esbuild').build({
  entryPoints: ['backup/worker.mjs'], bundle: true, format: 'esm', write: false,
  external: ['cloudflare:workers', 'node:*'],
});
const mf = new Miniflare(convertV4MiniflareOptions({
  modules: true, script: outputFiles[0].text, compatibilityDate: '2026-12-01',
  compatibilityFlags: ['nodejs_compat'], outboundService: () => Response.error(),
  durableObjects: { LOCAL: { className: 'Ledger', useSQLite: true } },
  bindings: { OBSERVER: 'on', SHADOW: 'on', SIMULATION: 'fixture' },
}));
try {
  const ns = await mf.getDurableObjectNamespace('LOCAL');
  for (const mode of ['observer', 'shadow']) await ns.getByName(mode).initialize();
  const worker = await mf.getWorker();
  const scheduledTime = Date.now();
  assert.equal((await worker.scheduled({ scheduledTime })).outcome, 'ok');
  for (const mode of ['observer', 'shadow']) {
    assert.equal((await ns.getByName(mode).tick(scheduledTime)).status, 'duplicate');
  }
  console.log('Scheduled simulation and both SQLite ledgers passed');
} finally {
  await mf.dispose();
}
