// @vitest-environment jsdom
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import Language from '@/app/guides/clb-nclc-language-conversion-chart/page';

// Independently transcribed by ability from the external IRCC review of 14 December 2026.
// Each column runs from benchmark 4 to 10+. TEF uses Express Entry previous scores.
const fixtures = [
  {
    id: 'ielts-general-training', label: 'CLB', maxima: [9, 9, 9, 9],
    Listening: '4.5 5.0 5.5 6.0 7.5 8.0 8.5–9.0',
    Reading: '3.5 4.0 5.0 6.0 6.5 7.0 8.0–9.0',
    Writing: '4.0 5.0 5.5 6.0 6.5 7.0 7.5–9.0',
    Speaking: '4.0 5.0 5.5 6.0 6.5 7.0 7.5–9.0',
  },
  {
    id: 'celpip-general', label: 'CLB', maxima: [12, 12, 12, 12],
    Listening: '4 5 6 7 8 9 10–12',
    Reading: '4 5 6 7 8 9 10–12',
    Writing: '4 5 6 7 8 9 10–12',
    Speaking: '4 5 6 7 8 9 10–12',
  },
  {
    id: 'pte-core', label: 'CLB', maxima: [90, 90, 90, 90],
    Listening: '28–38 39–49 50–59 60–70 71–81 82–88 89–90',
    Reading: '33–41 42–50 51–59 60–68 69–77 78–87 88–90',
    Writing: '41–50 51–59 60–68 69–78 79–87 88–89 90',
    Speaking: '42–50 51–58 59–67 68–75 76–83 84–88 89–90',
  },
  {
    id: 'tef-canada', label: 'NCLC', maxima: [360, 300, 450, 450],
    Listening: '145–180 181–216 217–248 249–279 280–297 298–315 316–360',
    Reading: '121–150 151–180 181–206 207–232 233–247 248–262 263–300',
    Writing: '181–225 226–270 271–309 310–348 349–370 371–392 393–450',
    Speaking: '181–225 226–270 271–309 310–348 349–370 371–392 393–450',
  },
  {
    id: 'tcf-canada', label: 'NCLC', maxima: [699, 699, 20, 20],
    Listening: '331–368 369–397 398–457 458–502 503–522 523–548 549–699',
    Reading: '342–374 375–405 406–452 453–498 499–523 524–548 549–699',
    Writing: '4–5 6 7–9 10–11 12–13 14–15 16–20',
    Speaking: '4–5 6 7–9 10–11 12–13 14–15 16–20',
  },
];

const abilities = ['Listening', 'Reading', 'Writing', 'Speaking'] as const;
const main = new DOMParser().parseFromString(renderToStaticMarkup(createElement(Language)), 'text/html')
  .querySelector('main')!;

it.each(fixtures)('$id has the correct anchor, benchmarks, scores and boundaries', fixture => {
  const { id, label, maxima } = fixture;
  expect(main.querySelectorAll(`a[href="#${id}"]`)).toHaveLength(1);
  expect(main.querySelectorAll(`h3#${id}`)).toHaveLength(1);
  const heading = main.querySelector(`h3#${id}`)!;
  const table = heading.parentElement!.parentElement!.querySelector('table')!;
  expect(table.closest('[role="region"]')?.getAttribute('aria-label')).toBe(heading.textContent);
  expect(Array.from(table.querySelectorAll('thead th[scope="col"]'), th => th.textContent.trim()))
    .toEqual([label, ...abilities]);
  const rows = Array.from(table.tBodies[0].rows);
  expect(rows.map(row => row.querySelector('th[scope="row"]')?.textContent.trim()))
    .toEqual(['4', '5', '6', '7', '8', '9', '10+']);
  for (const row of rows) expect(row.querySelectorAll('td')).toHaveLength(4);

  abilities.forEach((ability, column) => {
    const scores = rows.map(row => row.cells[column + 1].textContent.trim());
    expect(scores, ability).toEqual(fixture[ability].split(' '));
    let previous: number | undefined;
    for (const score of scores) {
      const [low, high = low] = score.split('–').map(Number);
      expect(high).toBeGreaterThanOrEqual(low);
      if (previous !== undefined) {
        // IELTS bands between minima inherit the highest threshold met.
        if (id === 'ielts-general-training') expect(low).toBeGreaterThan(previous);
        else expect(low).toBe(previous + 1);
      }
      previous = high;
    }
    expect(previous).toBe(maxima[column]);
  });
});

it('explains IELTS minima and directs lower scores to IRCC without placeholders', () => {
  expect(main.textContent).toContain('CLB 4–9 are minimum thresholds');
  expect(main.textContent).toContain('highest level whose minimum you meet');
  expect(main.textContent).toContain('listening score of 7.0 meets CLB 7');
  expect(main.textContent).toContain('below the first threshold');
  expect(main.textContent).not.toMatch(/Check IRCC for all four skills|only level 7 examples|unverified/i);
  const link = main.querySelector('a[href$="/express-entry/documents/language-test.html"]');
  expect(link?.getAttribute('target')).toBe('_blank');
  expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
});

it('keeps TEF Express Entry scores separate from Score / 699 and explains revised results', () => {
  const text = main.querySelector('#tef-canada')!.parentElement!.parentElement!.textContent;
  expect(text).toContain('For Express Entry, use the “Équivalence ancien score” column for each ability');
  expect(text).toContain('Do not enter “Score / 699”');
  expect(text).toContain('11 December 2023 through 6 May 2024');
  expect(text).toContain('CCI may have sent revised scores');
  expect(text).toContain('updating your profile or application');
  expect(text).toContain('does not extend test validity');
});
