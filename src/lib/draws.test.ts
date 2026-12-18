// @vitest-environment jsdom
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import DrawPage from '@/app/draws/page';
import { DrawScroller } from '@/components/draws/DrawScroller';
import {
  publish,
  draws,
  countLabel,
  scoreLabel,
  dateLabel,
  notice,
  welcomeBC,
} from './draws';

const points = draws.find((d) => d.programme === 'BC PNP' && d.score === 123)!;
it('sorts by date and stable ID regardless of input order', () => {
  expect(publish([...draws].reverse()).map((d) => d.id)).toEqual(
    draws.map((d) => d.id),
  );
  expect(draws.map((d) => d.date)).toEqual(
    draws
      .map((d) => d.date)
      .sort()
      .reverse(),
  );
  expect(draws.map((d) => d.id)).toEqual(
    expect.arrayContaining([
      'bc-pnp-2026-12-10-high-impact-points',
      'bc-pnp-2026-12-10-high-impact-wage',
      'express-entry-458',
    ]),
  );
});
it('rejects duplicate keys even with a changed slug', () => {
  if (points.programme !== 'BC PNP') throw Error();
  expect(() => publish([points, { ...points, slug: 'other' }])).toThrow(
    'Duplicate',
  );
  expect(() => publish([points, { ...points, group: 'Other' }])).toThrow(
    'Duplicate',
  );
});
it('removes pending and withdrawn records and handles empty history', () => {
  expect(
    publish([
      { ...points, status: 'pending' },
      { ...points, status: 'withdrawn' },
    ]),
  ).toEqual(publish([]));
  expect(publish([])).toEqual([]);
});
it('keeps corrections on the same official entry', () => {
  expect(
    publish([
      { ...points, status: 'corrected', correction: 'Revised count' },
    ])[0],
  ).toMatchObject({
    id: points.id,
    source: welcomeBC,
    correction: 'Revised count',
  });
  expect(draws.find((d) => d.id === 'express-entry-458')?.source).toMatch(
    /www\.canada\.ca\/.*invitations.html\?q=458$/,
  );
});
it('preserves units, suppression and unavailable values', () => {
  expect(scoreLabel(points)).toBe('123 BC PNP points');
  expect(scoreLabel({ programme: 'Express Entry', score: [400, 450] })).toBe(
    'CRS 400–450',
  );
  expect(scoreLabel({ ...points, score: null })).toBe('No published score');
  expect(countLabel('<5')).toBe('<5 invitations');
});
it('uses UTC dates and explicit review states', () => {
  expect(dateLabel('2026-12-10T23:59:00-05:00')).toBe('11 Dec 2026');
  expect(notice('delayed')).toContain('delayed');
  expect(notice('unavailable')).toContain('unavailable');
});
it('server renders native filter targets and matching strip destinations', () => {
  document.body.innerHTML =
    renderToStaticMarkup(createElement(DrawScroller)) +
    renderToStaticMarkup(createElement(DrawPage));
  for (const link of document.querySelectorAll<HTMLAnchorElement>(
    '#draw-rail a',
  )) {
    expect(document.querySelector(link.hash)?.tagName).toBe('ARTICLE');
  }
  expect(document.querySelectorAll('#draw-rail a')).toHaveLength(
    Math.min(8, draws.length),
  );
  for (const id of ['all', 'express', 'bc'])
    expect(document.querySelector('#' + id)?.getAttribute('href')).toBe(
      '#' + id,
    );
  for (const programme of ['BC PNP', 'Express Entry'])
    expect(
      document.querySelectorAll('[data-programme="' + programme + '"]'),
    ).toHaveLength(draws.filter((d) => d.programme === programme).length);
});

it('keeps both BC streams separate and leads a tied date with the federal round', () => {
  expect(draws).toHaveLength(13);
  expect(draws.filter(d => d.programme === 'Express Entry')).toHaveLength(6);
  expect(draws.slice(0, 8).map(d => d.id)).toEqual([
    'express-entry-461', 'bc-pnp-2026-12-17-childcare', 'bc-pnp-2026-12-17-construction',
    'bc-pnp-2026-12-17-health', 'bc-pnp-2026-12-17-veterinary', 'express-entry-460',
    'bc-pnp-2026-12-15-entrepreneur-base', 'express-entry-459',
  ]);
  expect(draws[4]).toMatchObject({invitations:'<5', score:85, criteria:expect.stringContaining('32104')});
  expect(draws[6]).toMatchObject({stream:'Entrepreneur Immigration', score:124, invitations:6});
});
