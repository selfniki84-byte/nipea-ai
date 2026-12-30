// Offline only. Keep official payloads and reports outside the checkout.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { compareSources } from './pilot.ts';

const [feedFile, instructionsFile] = process.argv.slice(2);
if (!feedFile || !instructionsFile || process.argv.length !== 4) {
  console.error('Expected paths to the two IRCC JSON downloads.');
  process.exitCode = 2;
} else {
  try {
    const now = new Date().toISOString();
    const files = [feedFile, instructionsFile].map(path => readFileSync(path, 'utf8'));
    const result = compareSources(files[0], files[1], now);
    const sha256 = files.map(file => createHash('sha256').update(file).digest('hex'));
    console.log(JSON.stringify({ mode: 'offline', compared: now, sha256, ...result }, null, 2));
    if (result.changes.length) process.exitCode = 1;
  } catch {
    console.error('Hold for review. Unable to validate both official inputs.');
    process.exitCode = 2;
  }
}
