import { expect, it } from 'vitest';
import CalculatorPage from './page';

it('sizes the shared calculator main independently of Suspense content', () => {
  const main = CalculatorPage();
  expect(main.type).toBe('main');
  expect(main.props.className.split(' ')).toEqual(expect.arrayContaining(['w-full', 'max-w-4xl']));
});
