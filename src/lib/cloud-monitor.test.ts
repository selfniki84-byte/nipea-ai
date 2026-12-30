import { execFileSync } from 'node:child_process';
import { it } from 'vitest';

// Run the same dependency-free suite as the isolated Node container.
it('exercises the Cloud Run shadow monitor with no cloud credentials or egress', () => {
  execFileSync(process.execPath, ['--experimental-strip-types', '--test', 'monitor/cloud/service.test.mjs'],
    { timeout: 15000, stdio: 'pipe' });
}, 20000);
