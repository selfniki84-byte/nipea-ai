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
let outboundAttempts = 0;
const options = simulation => convertV4MiniflareOptions({
  modules: true, script: outputFiles[0].text, compatibilityDate: '2026-12-01',
  compatibilityFlags: ['nodejs_compat'], outboundService: () => {
    outboundAttempts++;
    return Response.error();
  },
  durableObjects: { LOCAL: { className: 'Ledger', useSQLite: true } },
  bindings: { OBSERVER: 'on', SHADOW: 'on', SIMULATION: simulation },
});
const mf = new Miniflare(options('off'));
try {
  // Even with both mode switches on, only explicit fixture mode may run.
  const disabled = await mf.getDurableObjectNamespace('LOCAL');
  for (const mode of ['observer', 'shadow']) {
    assert.equal((await disabled.getByName(mode).tick(Date.now())).status, 'disabled');
  }
  await mf.setOptions(options('fixture'));
  const ns = await mf.getDurableObjectNamespace('LOCAL');
  for (const mode of ['observer', 'shadow']) await ns.getByName(mode).initialize();
  const worker = await mf.getWorker();
  const scheduledTime = Date.now();
  assert.equal((await worker.scheduled({ scheduledTime })).outcome, 'ok');
  for (const mode of ['observer', 'shadow']) {
    assert.equal((await ns.getByName(mode).tick(scheduledTime)).status, 'duplicate');
  }
  assert.equal(outboundAttempts, 0);
  console.log('Disabled modes, scheduled fixtures and both SQLite ledgers passed with no outbound requests');
} finally {
  await mf.dispose();
}
