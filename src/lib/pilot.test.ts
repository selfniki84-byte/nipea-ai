import { expect, it } from 'vitest';
import { rounds } from './fixtures/ircc.json';
import { compareSources, reference, fingerprint } from '../../monitor/pilot';

const now = '2026-12-30T00:23:00.000Z';
function sample() {
  const baseline = structuredClone(reference);
  const rows = rounds.map(row => {
    const { issued, programmes } = baseline[Number(row.drawNumber)];
    return { ...row, drawDateTime: issued, drawText2: programmes };
  });
  const instructions = Object.fromEntries(rows.map(row => {
    const before = baseline[Number(row.drawNumber)];
    const { drawDate, ...fields } = row;
    const rule = {
      ...fields, drawDateFull: new Date(drawDate).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' }),
      fullText: 'Synthetic instructions',
      pageContent: '<p>The number of invitations that may be issued to eligible foreign nationals in the grouping established in section 5 is ' +
        row.drawSize + '.</p><p>Applicants who rank among the first ' + before.rank + ' eligible foreign nationals qualify.</p>',
    };
    before.text = fingerprint(rule);
    return ['r' + row.drawNumber, rule];
  }));
  const run = () => compareSources(JSON.stringify({ rounds: rows }), JSON.stringify({ rounds: instructions }), now, baseline);
  return { rows, instructions, run, baseline };
}

it('checks all six rounds and keeps a rank-only difference open across checks', () => {
  const { run, instructions } = sample();
  expect(run().changes).toEqual([]);
  const rule = instructions.r461;
  rule.pageContent = rule.pageContent.replace('first 500', 'first 499');
  for (let n = 0; n < 2; n++)
    expect(run().changes).toContainEqual({ round: 461, field: 'rank', before: 500, after: 499 });
});

it.each([
  ['drawDateTime', '2026-12-17T11:58:57Z', 'issued'],
  ['drawText2', 'Canadian Experience Class', 'programmes'],
  ['drawCRS', '519', 'score'],
  ['drawCutOff', '2026-10-06T16:31:50Z', 'tie'],
  ['drawName', 'Updated group', 'category'],
])('flags matching corrections in both files for %s', (key, value, field) => {
  const { run, instructions, rows } = sample();
  for (const row of [rows[0], instructions.r461]) Object.assign(row, { [key]: value });
  expect(run().changes).toContainEqual(expect.objectContaining({ round: 461, field }));
});

it('detects instruction wording and standalone eligibility changes', () => {
  const { run, instructions, rows } = sample();
  instructions.r461.fullText += ' revised';
  expect(run().changes[0].field).toBe('text');
  Object.assign(rows[0], { newEligibility: true });
  expect(run).toThrow(/schema/);
});

it.each(['missing row','missing rule','duplicate','conflicting programme','bad rank','conflicting limit','new rule field','truncated','stale time'])(
  'holds %s', reason => {
    const { run, instructions, rows } = sample();
    if (reason === 'missing row') rows.shift();
    if (reason === 'missing rule') Reflect.deleteProperty(instructions, 'r461');
    if (reason === 'duplicate') rows.push(rows[0]);
    if (reason === 'conflicting programme') rows[0].drawText2 = 'Changed';
    if (reason === 'bad rank') instructions.r461.pageContent += ' rank among the first 100 eligible foreign nationals';
    if (reason === 'conflicting limit') instructions.r461.pageContent = instructions.r461.pageContent.replace('is 500', 'is 50');
    if (reason === 'new rule field') Object.assign(instructions.r461, { unknown: true });
    if (reason === 'truncated') rows.splice(2, 1);
    if (reason === 'stale time') rows[0].drawDateTime = '2026-12-16T11:58:56Z';
    expect(run).toThrow();
  });

it('treats a complete new record as editorial work without promoting it', () => {
  const { run, instructions, rows } = sample();
  rows.unshift({ ...rows[0], drawNumber: '462' });
  instructions.r462 = { ...instructions.r461, drawNumber: '462' };
  expect(run().changes).toContainEqual(expect.objectContaining({ round: 462, field: 'new' }));
  expect(reference[462]).toBeUndefined();
});

it('rejects duplicate JSON properties even when escaped or identical', () => {
  const { rows, instructions, baseline } = sample();
  const feed = JSON.stringify({ rounds: rows });
  const numbered = JSON.stringify({ rounds: instructions });
  const duplicate = numbered.replace('"r461":', '"r461":{}, "r461":');
  expect(() => compareSources(feed, duplicate, now, baseline)).toThrow(/Duplicate source key/);
  const alias = feed.replace('"drawCRS":', '"draw\\u0043RS":"1","drawCRS":');
  expect(() => compareSources(alias, numbered, now, baseline)).toThrow(/Duplicate source key/);
});
