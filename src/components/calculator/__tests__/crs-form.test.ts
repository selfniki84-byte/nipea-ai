// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { CalculatorBody, parseInputsFromUrl, serializeInputsToUrl } from '@/app/calculator/CalculatorBody';
import { computeCrs } from '@/lib/calculator/crs-engine';
import { evaluateExpressEntryEligibility } from '@/lib/calculator/eligibility';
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

vi.mock('next/navigation', () => ({
  usePathname: () => window.location.pathname,
  useSearchParams: () => new URLSearchParams(window.location.search),
  useRouter: () => ({ replace: (url: string) => window.history.replaceState(null, '', url) }),
}));

const reviewUrl = '/calculator?age=30&edu=bachelors&flSpeaking=7&flListening=7&flReading=7&flWriting=7&forExp=3&canExp=0&jobOffer=1&offerBand=2';
const readProfile = (url: string) => parseInputsFromUrl(new URL(url, 'https://example.com').searchParams);

it('scores the reviewed CRS offer independently from FSW arranged employment', () => {
  const offer = readProfile(reviewUrl);
  const crs = computeCrs(offer);
  const noOffer = computeCrs({ ...offer, hasValidJobOffer: false });
  expect(crs.breakdown.coreHumanCapital - noOffer.breakdown.coreHumanCapital).toBe(100);
  expect(crs.breakdown.total - noOffer.breakdown.total).toBe(100);
  expect(offer.hasFswArrangedEmployment).toBe(false);
  expect(evaluateExpressEntryEligibility(offer).flags.programs).toMatchObject({ fsw: false, fswPoints: 59 });

  const confirmed = { ...offer, hasFswArrangedEmployment: true };
  expect(evaluateExpressEntryEligibility(confirmed).flags.programs).toMatchObject({ fsw: true, fswPoints: 69 });
  expect(computeCrs(confirmed)).toEqual(crs);

  const legacy = readProfile(reviewUrl.replace('jobOffer=1&offerBand=2', 'jobOffer=1&jobTeer=0'));
  expect(legacy.hasFswArrangedEmployment).toBe(false);
  expect(computeCrs(legacy).breakdown).toEqual(noOffer.breakdown);
  expect(evaluateExpressEntryEligibility(legacy).flags.programs).toMatchObject({ fsw: false, fswPoints: 59 });
});

it('renders, shares, reopens and clears the separate FSW confirmation', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const originalUrl = window.location.href;
  const container = document.createElement('div');
  document.body.append(container);
  let root = createRoot(container);
  const render = () => act(() => root.render(createElement(CalculatorBody)));
  const confirmation = () => container.querySelector<HTMLInputElement>('#hasFswArrangedEmployment')!;
  const submit = () => {
    act(() => container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    render();
  };

  try {
    window.history.replaceState(null, '', reviewUrl);
    render();
    expect(confirmation().checked).toBe(false);
    expect(container.textContent).toContain('59 pts');
    expect(container.textContent).not.toContain('Potentially eligible via: FSW');

    act(() => confirmation().click());
    submit();
    const sharedUrl = window.location.href;
    expect(new URL(sharedUrl).searchParams.get('fswArrangedEmployment')).toBe('1');

    act(() => root.unmount());
    window.history.replaceState(null, '', sharedUrl);
    root = createRoot(container);
    render();
    expect(confirmation().checked).toBe(true);
    expect(container.textContent).toContain('69 pts');
    expect(container.textContent).toContain('Potentially eligible via: FSW');
    expect(computeCrs(readProfile(sharedUrl))).toEqual(computeCrs(readProfile(reviewUrl)));

    act(() => confirmation().click());
    submit();
    expect(readProfile(window.location.href).hasFswArrangedEmployment).toBe(false);
    expect(container.textContent).toContain('59 pts');
    expect(container.textContent).not.toContain('Potentially eligible via: FSW');

    window.history.replaceState(null, '', sharedUrl);
    render();
    const preset = [...container.querySelectorAll('button')].find((button) => button.textContent === 'Skilled Worker Abroad')!;
    act(() => preset.click());
    render();
    expect(confirmation().checked).toBe(false);
    expect(container.textContent).toContain('59 pts');
  } finally {
    act(() => root.unmount());
    container.remove();
    window.history.replaceState(null, '', originalUrl);
    vi.unstubAllGlobals();
  }
});
