import { readFileSync } from 'node:fs';
import { diagnose } from './diagnosis.mjs';
export { diagnose, utc } from './diagnosis.mjs';

if (import.meta.main) {
  try {
    console.log(JSON.stringify(diagnose(JSON.parse(readFileSync(process.argv[2], 'utf8')), process.argv[3]), null, 2));
  } catch (error) {
    console.error('History unavailable:', error.message);
    process.exitCode = 1;
  }
}
