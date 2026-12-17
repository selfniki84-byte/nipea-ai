import { existsSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { check } from './check.ts';
import { sources } from './sources.ts';

const path = 'previous/state.json';
const prior = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
const { state, ...report } = await check(prior, new Date().toISOString(), process.env.GITHUB_EVENT_NAME === 'schedule', sources.feed.confirmedDates);
writeFileSync('state.json', JSON.stringify(state, null, 2));
writeFileSync('report.json', JSON.stringify({ sources, ...report, checked: state.checked, success: state.success }, null, 2));
const message = [
  '## IRCC • ' + report.outcome,
  'Last valid check ' + (state.success ?? 'unknown'),
  'Missed hourly checks (estimated) ' + report.missed,
  'advisory' in report ? report.advisory : report.delayedBeforeCheck ? 'Recovered after delay' : '',
  'See report.json for proposed changes. Follow DRAWS.md before publishing.',
].join('\n\n');
console.log(message);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, message);
if (report.outcome !== 'unchanged' || ('delayedBeforeCheck' in report && report.delayedBeforeCheck))
  process.exitCode = 1;
