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

async function copyProfile(container: HTMLElement) {
  const writeText = vi.fn<(value: string) => Promise<void>>().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { clipboard: { writeText } }));
  const button = [...container.querySelectorAll('button')].find(item => item.textContent === 'Copy profile link')!;
  expect(location.search).toBe('');
  await act(async () => button.click());
  expect(location.search).toBe('');
  expect(writeText).toHaveBeenCalledOnce();
  return writeText.mock.calls[0][0];
}

it('renders, shares, reopens and clears the separate FSW confirmation', async () => {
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
    const sharedUrl = await copyProfile(container);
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
    expect(new URL(await copyProfile(container)).searchParams.has('fswArrangedEmployment')).toBe(false);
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

it('keeps a hidden spouse draft through calculation and deliberate link sharing', async () => {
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
  const submit = async () => {
    act(() => container.querySelector<HTMLButtonElement>('button[type="submit"]')!.click());
    render();
    return new URL(await copyProfile(container)).searchParams;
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

    const single = await submit();
    const singleUrl = location.origin + '/calculator?' + single;
    expect(single.get('marital')).toBe('single');
    expect([...single.keys()].some((key) => key.startsWith('spouse'))).toBe(false);
    expect(spousePoints()).toBe('0');
    expect(single.get('jobOffer')).toBe('0');
    expect(container.querySelector('#offerBand')).toBeNull();
    act(() => field<HTMLInputElement>('hasValidJobOffer').click());
    expect(field('offerBand').value).toBe('2');

    chooseStatus('spouse-common-law');
    expectSpouse('masters', '10');
    const accompanied = await submit();
    expect(accompanied.get('spouseEdu')).toBe('masters');
    expect(accompanied.get('spouseLangSpeaking')).toBe('10');
    expect(spousePoints()).toBe('15');

    chooseStatus('single');
    const lastSingle = (await submit()).toString();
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
    await submit();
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

const cecConditional = 'Check the TEER of your Canadian work.';
const cecVerified = 'Reported years and language meet the estimate. Verify qualifying work and test results.';
const canadianShortfall = 'Less than one year of Canadian work was reported.';
const languageShortfall = 'At least one reported first-language ability is below CLB/NCLC 5.';
const fourFives = 'flSpeaking=5&flListening=5&flReading=5&flWriting=5';
const fourSevens = 'flSpeaking=7&flListening=7&flReading=7&flWriting=7';

it.each([
  ['canExp=1&' + fourFives, cecConditional],
  ['canExp=1&flSpeaking=7&flListening=7&flReading=6&flWriting=7', cecConditional],
  ['canExp=1&' + fourFives.replace('flWriting=5', 'flWriting=4'), languageShortfall],
  ['canExp=1&edu=none&' + fourSevens, cecVerified],
  ['canExp=0&' + fourSevens, canadianShortfall],
  ['canExp=0.99&' + fourSevens, canadianShortfall],
  ['canExp=0&forExp=4&' + fourSevens, canadianShortfall],
])('assesses CEC for %s', (query, expected) => {
  const { flags } = evaluateExpressEntryEligibility(readProfile('/calculator?' + query));
  expect(flags.summary).toContain(expected);
  expect(flags.programs.cec).toBe(expected === cecVerified);
});

it('keeps CEC independent of legacy job TEER and wage tiers', () => {
  const assessment = (params: string) => evaluateExpressEntryEligibility(
    readProfile(`/calculator?canExp=1&${fourFives}&jobOffer=1&${params}`),
  ).flags.cecAssessment;

  expect(assessment('jobTeer=0&offerBand=1&experienceBand=2')).toEqual(
    assessment('jobTeer=3&offerBand=2&experienceBand=1'),
  );
  expect(assessment('jobTeer=3').message).toContain(cecConditional);
});

it.each([
  {
    query: 'canExp=1',
    expected: ['speaking (7), listening (7), reading (7), writing (7)', 'Enter your test results'],
    supplied: [],
  },
  {
    query: 'canExp=0&flSpeaking=7&flWriting=4',
    expected: ['listening (7), reading (7)', canadianShortfall, languageShortfall],
    supplied: ['flSpeaking=7', 'flWriting=4'],
  },
  { query: 'canExp=1&' + fourSevens, expected: [cecVerified], supplied: fourSevens.split('&') },
  {
    query: 'canExp=1&cert=1&' + fourFives,
    expected: [cecConditional, 'CLB/NCLC 5 for TEER 2–3 or 7 for TEER 0–1', 'Work shortfall. Reported work totals 1 year'],
    supplied: fourFives.split('&'),
  },
  {
    query: 'cert=1&forExp=2',
    expected: ['Missing first-language test results for speaking, listening, reading, writing.'],
    supplied: [],
  },
  {
    query: 'cert=1&forExp=2&flSpeaking=5&flWriting=4',
    expected: ['Missing first-language test results for listening, reading.'],
    supplied: ['flSpeaking=5', 'flWriting=4'],
  },
  {
    query: 'cert=1&forExp=2&slSpeaking=5&slListening=5&slReading=4&slWriting=1',
    expected: [
      'Missing first-language test results for speaking, listening, reading, writing.',
      'Meet the second-language minimums for writing (CLB/NCLC 4 or higher).',
    ],
    supplied: [],
    fst: false,
  },
  {
    query: 'cert=1&forExp=2&slSpeaking=5&slListening=5&slReading=4&slWriting=4',
    expected: ['Conditional match based on reported work, language and a declared certificate.'],
    supplied: [],
    fst: true,
  },
])('renders, copies, recalculates and reopens pathway estimates for $query', async ({ query, expected, supplied, fst }) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { clipboard: { writeText } }));
  const originalUrl = window.location.href;
  const container = document.createElement('div');
  document.body.append(container);
  let root = createRoot(container);
  const render = () => act(() => root.render(createElement(CalculatorBody)));
  const verifyOutputs = async (messages: string[]) => {
    const card = container.querySelector('[aria-labelledby="eligibility-heading"]')!;
    const guidance = [...container.querySelectorAll('p')]
      .find((item) => item.textContent === 'Check your Express Entry pathways')!.parentElement!.parentElement!;
    expect(guidance.textContent).toContain('P1');
    const copy = container.querySelector<HTMLButtonElement>('button[aria-label^="Copy your CRS score"]')!;
    await act(async () => copy.click());
    const checklist = writeText.mock.lastCall![0];
    expect(checklist).toContain(
      'Your score is calculated in your browser. Calculator URLs may contain personal profile details and may appear in browser history or hosting logs. Review links before sharing.',
    );
    expect(checklist).not.toContain('no personal inputs are stored on a server');
    expect(checklist).toContain('P1 — Check your Express Entry pathways');
    expect(checklist).toContain('canadian-experience-class.html');
    expect(checklist).toContain('language-test.html');
    expect(checklist).toContain('federal-skilled-trades.html');
    expect(checklist).not.toMatch(/FST: (Yes|No)/);
    expect(card.querySelector('a[href$="canadian-experience-class.html"]')).not.toBeNull();
    expect(card.querySelector('a[href$="language-test.html"]')).not.toBeNull();
    for (const output of [card.textContent, guidance.textContent, checklist]) {
      for (const message of messages) expect(output).toContain(message);
      expect(output).not.toContain('Missing second-language test results');
      expect(output).not.toContain('no matching pathway');
      if (!messages.includes(cecVerified)) expect(output).not.toContain(cecVerified);
    }
    for (const message of messages) expect(checklist.split(message)).toHaveLength(3);
    if (messages.includes(cecConditional)) {
      expect(checklist).not.toContain('Improve first-language results to CLB 7+');
      expect(checklist).not.toContain('Improve your CRS score before entering the pool');
    }
  };

  try {
    window.history.replaceState(null, '', `/calculator?${query}`);
    render();
    await verifyOutputs(expected);

    act(() => container.querySelector<HTMLButtonElement>('button[type="submit"]')!.click());
    render();
    expect(location.search).toBe('');
    const share = [...container.querySelectorAll('button')].find(item => item.textContent === 'Copy profile link')!;
    await act(async () => share.click());
    const sharedUrl = writeText.mock.lastCall![0];
    const params = new URL(sharedUrl).searchParams;
    expect([...params].filter(([key]) => key.startsWith('fl')).map(([key, value]) => `${key}=${value}`))
      .toEqual(supplied);
    await verifyOutputs(expected);

    act(() => root.unmount());
    window.history.replaceState(null, '', sharedUrl);
    root = createRoot(container);
    render();
    await verifyOutputs(expected);
    if (fst !== undefined) {
      expect(evaluateExpressEntryEligibility(readProfile(sharedUrl)).flags.programs.fst).toBe(fst);
    }

    if (query === 'canExp=1') {
      for (const ability of ['speaking', 'listening', 'reading', 'writing']) {
        const field = container.querySelector<HTMLInputElement>(`#firstLanguage-${ability}`)!;
        const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
        for (const value of ['', '7']) {
          act(() => {
            setValue.call(field, value);
            field.dispatchEvent(new Event('input', { bubbles: true }));
          });
        }
      }
      act(() => container.querySelector<HTMLButtonElement>('button[type="submit"]')!.click());
      render();
      await verifyOutputs([cecVerified]);
    }
  } finally {
    act(() => root.unmount());
    container.remove();
    window.history.replaceState(null, '', originalUrl);
    vi.unstubAllGlobals();
  }
});
