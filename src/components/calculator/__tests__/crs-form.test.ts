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
  expect(crs.breakdown).toMatchObject({ total: 431, coreHumanCapital: 393, skillTransferability: 38 });
  const noOffer = computeCrs({ ...offer, hasValidJobOffer: false });
  expect(crs.breakdown.coreHumanCapital - noOffer.breakdown.coreHumanCapital).toBe(100);
  expect(crs.breakdown.total - noOffer.breakdown.total).toBe(100);
  expect(offer.hasFswArrangedEmployment).toBe(false);
  expect(evaluateExpressEntryEligibility(offer).flags.programs).toMatchObject({ fsw: false, fswPoints: 60 });

  const confirmed = { ...offer, hasFswArrangedEmployment: true };
  expect(evaluateExpressEntryEligibility(confirmed).flags.programs).toMatchObject({ fsw: true, fswPoints: 75 });
  expect(computeCrs(confirmed)).toEqual(crs);

  const legacy = readProfile(reviewUrl.replace('jobOffer=1&offerBand=2', 'jobOffer=1&jobTeer=0'));
  expect(legacy.hasFswArrangedEmployment).toBe(false);
  expect(computeCrs(legacy).breakdown).toEqual(noOffer.breakdown);
  expect(evaluateExpressEntryEligibility(legacy).flags.programs).toMatchObject({ fsw: false, fswPoints: 60 });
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
    expect(container.textContent).toContain('60 points counted. Below the 67-point threshold');
    expect(container.textContent).not.toContain('The FSW points estimate reaches the threshold');

    act(() => confirmation().click());
    submit();
    const sharedUrl = window.location.href;
    expect(new URL(sharedUrl).searchParams.get('fswArrangedEmployment')).toBe('1');

    act(() => root.unmount());
    window.history.replaceState(null, '', sharedUrl);
    root = createRoot(container);
    render();
    expect(confirmation().checked).toBe(true);
    expect(container.textContent).toContain('75 points counted. The 67-point threshold is reached');
    expect(container.textContent).toContain('The FSW points estimate reaches the threshold');
    expect(container.textContent).toContain('one qualifying continuous year');
    expect(computeCrs(readProfile(sharedUrl))).toEqual(computeCrs(readProfile(reviewUrl)));

    act(() => confirmation().click());
    submit();
    expect(new URL(window.location.href).searchParams.has('fswArrangedEmployment')).toBe(false);
    expect(container.textContent).toContain('60 points counted. Below the 67-point threshold');
    expect(container.textContent).not.toContain('The FSW points estimate reaches the threshold');

    window.history.replaceState(null, '', sharedUrl);
    render();
    const preset = [...container.querySelectorAll('button')].find((button) => button.textContent === 'Skilled Worker Abroad')!;
    act(() => preset.click());
    render();
    expect(confirmation().checked).toBe(false);
    expect(container.textContent).toContain('60 points counted. Below the 67-point threshold');
  } finally {
    act(() => root.unmount());
    container.remove();
    window.history.replaceState(null, '', originalUrl);
    vi.unstubAllGlobals();
  }
});

it('keeps a hidden spouse draft through calculation and URL synchronization', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const originalUrl = window.location.href;
  const container = document.createElement('div');
  document.body.append(container);
  let root = createRoot(container);
  const render = () => act(() => root.render(createElement(CalculatorBody)));
  const field = <T extends HTMLInputElement | HTMLSelectElement>(id: string) =>
    container.querySelector<T>(`#${id}`)!;
  const chooseStatus = (value: string) =>
    act(() => container.querySelector<HTMLInputElement>(`[name="maritalStatus"][value="${value}"]`)!.click());
  const select = (id: string, value: string) => act(() => {
    const input = field<HTMLSelectElement>(id);
    input.value = value;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  const submit = () => {
    act(() => container.querySelector<HTMLButtonElement>('button[type="submit"]')!.click());
    render();
    return new URLSearchParams(window.location.search);
  };
  const spousePoints = () => [...container.querySelectorAll('span')]
    .find((span) => span.textContent === 'Spouse / Common-law')?.nextElementSibling?.textContent;
  const expectSpouse = (education: string, speaking: string) => {
    expect(field('spouse-educationLevel').value).toBe(education);
    expect(field('spouse-firstLanguage-speaking').value).toBe(speaking);
  };

  try {
    window.history.replaceState(null, '', reviewUrl);
    render();
    chooseStatus('spouse-common-law');
    select('spouse-educationLevel', 'masters');
    act(() => {
      const speaking = field<HTMLInputElement>('spouse-firstLanguage-speaking');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(speaking, '10');
      speaking.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expectSpouse('masters', '10');
    chooseStatus('single');
    act(() => field<HTMLInputElement>('hasValidJobOffer').click());

    const single = submit();
    const singleUrl = window.location.href;
    expect(single.get('marital')).toBe('single');
    expect([...single.keys()].some((key) => key.startsWith('spouse'))).toBe(false);
    expect(spousePoints()).toBe('0');
    expect(single.get('jobOffer')).toBe('0');
    expect(container.querySelector('#offerBand')).toBeNull();
    act(() => field<HTMLInputElement>('hasValidJobOffer').click());
    expect(field('offerBand').value).toBe('2');

    chooseStatus('spouse-common-law');
    expectSpouse('masters', '10');
    const accompanied = submit();
    expect(accompanied.get('spouseEdu')).toBe('masters');
    expect(accompanied.get('spouseLangSpeaking')).toBe('10');
    expect(spousePoints()).toBe('15');

    chooseStatus('single');
    const lastSingle = submit().toString();
    window.history.replaceState(null, '', '/calculator?marital=spouse-common-law&spouseEdu=bachelors&spouseLangSpeaking=8');
    render();
    expectSpouse('bachelors', '8');
    window.history.replaceState(null, '', `/calculator?${lastSingle}`);
    render();
    chooseStatus('spouse-common-law');
    expectSpouse('none', '1');

    window.history.replaceState(null, '', singleUrl);
    render();
    act(() => root.unmount());
    root = createRoot(container);
    render();
    expect(container.querySelector<HTMLInputElement>('[name="maritalStatus"][value="single"]')?.checked).toBe(true);
    expect(spousePoints()).toBe('0');
    chooseStatus('spouse-common-law');
    expectSpouse('none', '1');

    select('spouse-educationLevel', 'masters');
    chooseStatus('single');
    submit();
    const preset = [...container.querySelectorAll('button')].find((button) => button.textContent === 'Skilled Worker Abroad')!;
    act(() => preset.click());
    render();
    chooseStatus('spouse-common-law');
    expectSpouse('none', '1');

    // Applying the same preset again should also discard unsaved edits.
    select('spouse-educationLevel', 'masters');
    act(() => preset.click());
    render();
    expect(container.querySelector<HTMLInputElement>('[name="maritalStatus"][value="single"]')?.checked).toBe(true);
    chooseStatus('spouse-common-law');
    expectSpouse('none', '1');
  } finally {
    act(() => root.unmount());
    container.remove();
    window.history.replaceState(null, '', originalUrl);
    vi.unstubAllGlobals();
  }
});
