import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('publishes neither seller records nor example publisher IDs before approval', () => {
  const file = readFileSync('public/ads.txt', 'utf8');
  expect(file.trim()).toMatch(/^#[^\r\n]+$/);
  expect(file).not.toMatch(/pub-|google\.com/i);
});
