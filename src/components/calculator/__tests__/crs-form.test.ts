// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { parseInputsFromUrl, serializeInputsToUrl } from '@/app/calculator/CalculatorBody';
import { computeCrs } from '@/lib/calculator/crs-engine';
import { InputForm } from '../InputForm';

it('retains edited credentials and occupation tiers through submit and share-link reload', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  const submit = vi.fn();
  const initial = parseInputsFromUrl(new URLSearchParams('age=32&edu=post-secondary&jobOffer=1&jobTeer=0'));
  expect(computeCrs(initial).assumptions.join(' ')).toContain('Incomplete estimate');
  try {
    act(() => root.render(createElement(InputForm, { initialInputs: initial, onSubmit: submit })));
    for (const [id, value] of [['educationLevel','masters'], ['offerBand','2'], ['firstLanguageName','french'], ['canadianStudy','short']]) {
      const field = container.querySelector<HTMLSelectElement>('#' + id)!;
      act(() => {
        field.focus();
        field.value = value;
        field.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }
    act(() => container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(submit).toHaveBeenCalledTimes(1);
    const restored = parseInputsFromUrl(serializeInputsToUrl(submit.mock.calls[0][0]));
    expect(restored).toMatchObject({ age:32, educationLevel:'masters', offerBand:'2', firstLanguageName:'french', canadianStudy:'short' });
    // Age 94 + master's 135 + four first-language levels at 7 (68) + offer 100.
    expect(computeCrs(restored).breakdown).toMatchObject({coreHumanCapital:397,skillTransferability:25,additionalPoints:40,total:462});
  } finally {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  }
});
