// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CalculatorBody } from './CalculatorBody';
import { WhatIfBooster } from '@/components/calculator/WhatIfBooster';
import { computeCrs, DEFAULT_CONFIG } from '@/lib/calculator/crs-engine';
import { pgwpGraduate } from '@/lib/calculator/pgwp-graduate';
import type { CrsInputs } from '@/lib/calculator/types';

vi.mock('next/navigation', () => ({
  usePathname: () => window.location.pathname,
  useSearchParams: () => new URLSearchParams(window.location.search),
  useRouter: () => ({ replace: (url: string) => window.history.replaceState(null, '', url) }),
}));

const example = 'Example score based on default inputs.';
let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  window.history.replaceState(null, '', '/');
  vi.unstubAllGlobals();
});

function visit(query: string) {
  window.history.replaceState(null, '', '/calculator' + query);
  act(() => root.render(createElement(CalculatorBody)));
}

it.each(['', '?utm_source=instagram', '?ref=newsletter&campaign=spring'])(
  'labels the example when no profile is supplied (%s)',
  (query) => {
    visit(query);
    expect(container.textContent).toContain(example);
  },
);

it.each(['age=32', 'study=long', 'firstLang=french', 'offerBand=2', 'experienceBand=1'])(
  'recognises a profile alongside tracking (%s)',
  (profile) => {
    visit('?utm_source=instagram&' + profile);
    expect(container.textContent).not.toContain(example);
  },
);

async function copyQuery() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  const before = location.href;
  await act(async () => calculatorButton('Copy profile link').click());
  expect(location.href).toBe(before);
  expect(writeText).toHaveBeenCalledOnce();
  const url = new URL(writeText.mock.calls[0][0]);
  expect(url.origin + url.pathname).toBe(location.origin + '/calculator');
  return url.search;
}

it('hides the example for submitted and shared defaults until reset', async () => {
  visit('');
  act(() => container.querySelector<HTMLButtonElement>('button[type="submit"]')!.click());
  expect(location.search).toBe('');
  const shared = await copyQuery();
  expect(new URLSearchParams(shared).has('age')).toBe(true);
  expect(container.textContent).not.toContain(example);

  visit(shared + '&utm_source=instagram');
  expect(container.textContent).not.toContain(example);
  const reset = [...container.querySelectorAll('button')].find(button => button.textContent === 'Reset score')!;
  act(() => reset.click());
  expect(window.location.search).toBe('');
  expect(container.textContent).toContain(example);
});

it.each([
  ['PGWP Graduate', '357'],
  ['Skilled Worker Abroad', '320'],
  ['Francophone NCLC 7+', '322'],
  ['PNP +600', '963'],
])('reproduces %s from its shared URL', async (label, total) => {
  visit('');
  const button = [...container.querySelectorAll('button')].find(item => item.textContent === label)!;
  act(() => button.click());
  expect(location.search).toBe('');
  const shared = await copyQuery();
  expect(shared).toContain('age=');
  act(() => root.unmount());
  root = createRoot(container);
  visit(shared);
  expect(container.querySelector('#crs-total-heading + p')?.textContent).toBe(total);
});

it('keeps a restored profile out of navigation and web storage', () => {
  visit('?age=37&marital=spouse-common-law&spouseLangSpeaking=8');
  expect(container.querySelector<HTMLInputElement>('#age')?.value).toBe('37');
  const links = [...container.querySelectorAll('a')];
  expect(links.some(link => link.pathname.includes('language-conversion'))).toBe(true);
  for (const link of links) {
    expect(link.href).not.toMatch(/age=37|spouseLangSpeaking|spouse-common-law/);
  }
  for (const href of [
    '/guides/crs-score-breakdown#after-estimate',
    '/guides/express-entry-vs-pnp-levels-plan#canadian-work-periods',
    '/methodology#work',
    '/guides/pr-document-checklist-gckey-eca#read-eca',
  ]) {
    const link = links.find(anchor => anchor.getAttribute('href') === href)!;
    expect(link.target).toBe('_blank');
    expect([...link.relList]).toEqual(expect.arrayContaining(['noopener', 'noreferrer']));
    expect(link.textContent).toContain('opens in a new tab');
  }
  expect(localStorage.length).toBe(0);
  expect(sessionStorage.length).toBe(0);
});

it.each(['PGWP Graduate', 'PNP +600'])('keeps %s and copied steps free of cutoff predictions', async label => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  visit('');
  const buttons = () => [...container.querySelectorAll('button')];
  act(() => buttons().find(button => button.textContent === label)!.click());
  await act(async () => buttons().find(button => button.textContent?.includes('Copy score'))!.click());
  expect(writeText).toHaveBeenCalledOnce();
  for (const href of [
    "/guides/crs-score-breakdown#after-estimate",
    "/guides/express-entry-vs-pnp-levels-plan#canadian-work-periods",
  ]) {
    expect(container.querySelector(`a[href="${href}"]`)?.getAttribute("rel")).toContain("noreferrer");
  }
  for (const text of [container.textContent, writeText.mock.calls[0][0]]) {
    expect(text).toContain('Invitation cutoffs vary by round and category');
    expect(text).toContain('Past cutoffs cannot guarantee an invitation');
    expect(text).toContain(label === 'PNP +600' ? 'Invitations still depend on the round' : 'Base provincial streams');
    expect(text).toContain('PTE Core');
    expect(text).toContain('under two years old');
    expect(text).not.toMatch(/(?<!cannot )(?<!not )guarante(?:e[sd]?|eing) (?:an )?invitation|regional streams|competitiv|reference cutoff|comparison cutoff|~500/i);
  }
  expect(container.querySelector('a[href="/draws"]')).toBeTruthy();
  expect(writeText.mock.calls[0][0]).toContain(window.location.origin + '/draws');
});

it('qualifies the nomination input and scenario before calculation', () => {
  visit('');
  expect(container.textContent).toContain('I accepted a provincial nomination through Express Entry');
  expect(container.textContent).toContain('Base nominations do not add CRS points.');
  expect(container.textContent).toContain('Models an accepted Express Entry nomination');
  expect(container.textContent).toContain('An accepted Express Entry nomination fills the 600-point additional factors allowance. Your score increase depends on the additional points you already have.');
  expect(container.textContent).toContain('Add Express Entry nomination (PNP)');
  expect(container.textContent).not.toContain('Add Express Entry nomination (PNP +600)');
  expect(container.textContent).toContain('Models an accepted Express Entry nomination that fills the 600-point additional factors allowance.');
});

it.each<[number, Partial<CrsInputs>, string]>([
  [0, { canadianStudy: 'none' }, '+600'],
  [15, {}, '+585'],
  [30, { canadianStudy: 'long', educationLevel: 'bachelors', yearsOfEducation: 3 }, '+570'],
  [50, {
    canadianStudy: 'none',
    secondLanguage: { speaking: 7, listening: 7, reading: 7, writing: 7 },
    frenchLanguageBonus: true,
  }, '+550'],
  [600, { hasProvincialNomination: true }, '±0'],
])('previews and applies the standalone nomination gain with %i additional points', (points, overrides, gain) => {
  const inputs = structuredClone({ ...pgwpGraduate, ...overrides });
  const original = structuredClone(inputs);
  expect(computeCrs(inputs, DEFAULT_CONFIG).breakdown.additionalPoints).toBe(points);
  act(() => root.render(createElement(WhatIfBooster, { inputs })));
  const button = [...container.querySelectorAll('button')].find(item =>
    item.textContent?.includes('Add Express Entry nomination'))!;
  expect(button.getAttribute('aria-pressed')).toBe('false');
  expect(button.textContent).toContain(`Try: ${gain}`);
  act(() => button.click());
  expect(button.getAttribute('aria-pressed')).toBe('true');
  expect(button.textContent).not.toContain('Try:');
  expect(button.textContent).toContain(gain);
  const projected = [...container.querySelectorAll('p')].find(item =>
    item.textContent === 'Projected score (with boosters)')!;
  expect(projected.parentElement?.lastElementChild?.textContent).toBe(gain);
  expect(inputs).toEqual(original);
});

it('restores tiers and ignores the hidden offer after submission and reload', async () => {
  visit('?canExp=2&experienceBand=1.5&jobOffer=1&offerBand=2');
  const total = () => Number(container.querySelector('#crs-total-heading + p')!.textContent);
  const initial = total();
  expect(container.querySelector<HTMLSelectElement>('#experienceBand')!.value).toBe('1.5');
  expect(container.querySelector<HTMLSelectElement>('#offerBand')!.value).toBe('2');
  act(() => container.querySelector<HTMLElement>('#hasValidJobOffer')!.click());
  expect(container.querySelector('#offerBand')).toBeNull();
  act(() => container.querySelector<HTMLButtonElement>('button[type="submit"]')!.click());
  expect(total()).toBe(initial - 7);
  expect(location.search).toBe('');
  const query = await copyQuery();
  act(() => root.unmount());
  root = createRoot(container);
  visit(query);
  expect(total()).toBe(initial - 7);
});

it('does not restore unrecognised occupation tiers', () => {
  visit('?canExp=2&experienceBand=old&jobOffer=1&offerBand=old');
  for (const id of ['experienceBand', 'offerBand']) {
    expect(container.querySelector<HTMLSelectElement>('#' + id)!.value).toBe('none');
  }
});

const tierProfile = '?canExp=2&experienceBand=1.5&jobOffer=1&offerBand=2';
const copyButton = () => container.querySelector<HTMLButtonElement>('[aria-label^="Copy your"]')!;
const score = () => container.querySelector('#crs-total-heading + p')?.textContent;
function edit(id: string, value: string) {
  const field = container.querySelector<HTMLInputElement | HTMLSelectElement>('#' + id)!;
  act(() => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')!.set!.call(field, value);
    field.dispatchEvent(new Event(field instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
  });
}
function click(selector: string) {
  act(() => container.querySelector<HTMLElement>(selector)!.click());
}

it('keeps print and copy tied to the restored offer until Calculate', () => {
  const writeText = vi.fn();
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  visit(tierProfile);
  expect(score()).toBe('273');
  edit('offerBand', '1.3');
  expect(copyButton().disabled).toBe(true);
  copyButton().click();
  expect(writeText).not.toHaveBeenCalled();
  expect(window.location.search).toBe('');
  expect(container.textContent).toContain('Projection from previous score');
  expect(container.querySelector('[role=status]')?.textContent).toContain('uncalculated');
  expect(container.querySelector('.print-profile')?.textContent).toContain('Offer tier 2×');
  expect(score()).toBe('273');
  edit('offerBand', '2');
  expect(copyButton().disabled).toBe(false);
  edit('offerBand', '1.3');
  click('button[type=submit]');
  expect(score()).toBe('266');
  expect(container.querySelector('.print-profile')?.textContent).toContain('Offer tier 1.3×');
  expect(copyButton().disabled).toBe(false);
  visit(tierProfile);
  expect(score()).toBe('273');
});

it('compares active fields including blanks, hidden tiers and spouse language', () => {
  visit('?age=30&marital=spouse-common-law&offerBand=2');
  edit('age', '030');
  expect(copyButton().disabled).toBe(false);
  for (const [id, value, original] of [
    ['spouse-firstLanguage-speaking','2','1'], ['secondLanguage-writing','2','1'],
    ['canadianWorkExperienceYears','','0'], ['firstLanguage-reading','8','7'],
  ]) {
    edit(id, value);
    expect(copyButton().disabled).toBe(true);
    edit(id, original);
    // An explicitly supplied first-language result affects eligibility.
    if (!id.startsWith('firstLanguage')) expect(copyButton().disabled).toBe(false);
  }
  visit('?offerBand=2');
  click('#hasValidJobOffer');
  edit('offerBand', '1.3');
  click('#hasValidJobOffer');
  expect(copyButton().disabled).toBe(false);
  click('#hasValidJobOffer');
  expect(copyButton().disabled).toBe(true);
  click('#hasProvincialNomination');
  edit('age','10');
  vi.stubGlobal('scrollTo', vi.fn());
  container.querySelector<HTMLInputElement>('#age')!.scrollIntoView = vi.fn();
  click('button[type=submit]');
  expect(document.activeElement?.id).toBe('age');
  expect(copyButton().disabled).toBe(true);
});

it.each(['denied', 'fallback refused'])('reports copy failure (%s) and clears it on retry', async (mode) => {
  const writeText = vi.fn().mockRejectedValueOnce(new Error('denied')).mockResolvedValue(undefined);
  const execCommand = vi.fn().mockReturnValueOnce(false).mockReturnValue(true);
  vi.stubGlobal('navigator', mode === 'denied' ? { clipboard: { writeText } } : {});
  if (mode !== 'denied') Object.defineProperty(document, 'execCommand', { configurable: true, value: execCommand });
  try {
    visit(tierProfile);
    const copy = async () => act(async () => { copyButton().click(); });
    const status = () => copyButton().parentElement!.querySelector('[role="status"]')?.textContent;
    await copy();
    expect(status()).toContain('Copy failed');
    expect(status()).toContain('Print checklist');
    expect(document.querySelector('textarea')).toBeNull();
    await copy();
    expect(status()).toBe('Copied!');
    edit('offerBand', '1.3');
    expect(status()).toBe('');
    expect(copyButton().disabled).toBe(true);
  } finally {
    if (mode !== 'denied') Reflect.deleteProperty(document, 'execCommand');
  }
});

it.each(['newer success', 'profile edit'])('ignores a late clipboard rejection after a %s', async (scenario) => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  try {
    let rejectFirst!: (reason: Error) => void;
    const first = new Promise<void>((_, reject) => { rejectFirst = reject; });
    const writeText = vi.fn().mockReturnValueOnce(first).mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    visit(tierProfile);
    const copy = async () => act(async () => { copyButton().click(); });
    const status = () => copyButton().parentElement!.querySelector('[role="status"]')?.textContent;

    await copy();
    expect(writeText).toHaveBeenCalledTimes(1);
    if (scenario === 'newer success') await copy();
    else edit('offerBand', '1.3');

    const expected = scenario === 'newer success' ? 'Copied!' : '';
    expect(status()).toBe(expected);
    await act(async () => rejectFirst(new Error('denied')));
    expect(status()).toBe(expected);
    expect(copyButton().disabled).toBe(scenario === 'profile edit');
  } finally {
    vi.useRealTimers();
  }
});

it('expires only the latest copy and ignores late completion after reset', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  const schedule = vi.spyOn(globalThis, 'setTimeout');
  const cancel = vi.spyOn(globalThis, 'clearTimeout');
  try {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    visit(tierProfile);
    const copy = async () => act(async () => { copyButton().click(); });
    await copy();
    act(() => vi.advanceTimersByTime(1500));
    await copy();
    act(() => vi.advanceTimersByTime(1999));
    expect(copyButton().textContent).toBe('Copied!');
    act(() => vi.advanceTimersByTime(1));
    expect(copyButton().textContent).toContain('Copy score');
    await copy();
    edit('offerBand','1.3');
    expect(copyButton().textContent).toContain('Copy score');
    edit('offerBand','2');
    let finish!: () => void;
    writeText.mockReturnValueOnce(new Promise<void>(resolve => { finish = resolve; }));
    await copy();
    const reset = [...container.querySelectorAll('button')].find(button => button.textContent === 'Reset score')!;
    act(() => reset.click());
    await act(async () => finish());
    expect(copyButton().textContent).toContain('Copy score');
    expect(container.textContent).toContain(example);
    expect(writeText).toHaveBeenCalledTimes(4);
    const confirmations = schedule.mock.results.filter((_, i) => schedule.mock.calls[i][1] === 2000);
    expect(confirmations).toHaveLength(3);
    expect(cancel).toHaveBeenCalledWith(confirmations[0].value);
    expect(cancel).toHaveBeenCalledWith(confirmations[2].value);
    // Next links schedule 1 ms idle callbacks on the reset render.
    act(() => vi.advanceTimersByTime(1));
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    schedule.mockRestore();
    cancel.mockRestore();
    vi.useRealTimers();
  }
});

it('clears edits on repeated presets, recalculation and history restoration', async () => {
  visit('');
  const preset = () => act(() => {
    [...container.querySelectorAll('button')].find(button => button.textContent === 'PGWP Graduate')!.click();
  });
  preset();
  const query = await copyQuery();
  click('#hasProvincialNomination');
  expect(copyButton().disabled).toBe(true);
  expect(container.textContent).not.toContain('synced to the URL');
  preset();
  expect(copyButton().disabled).toBe(false);
  expect(score()).toBe('357');
  click('button[type=submit]');
  expect(location.search).toBe('');
  edit('age','40');
  visit(tierProfile);
  expect(copyButton().disabled).toBe(false);
  visit(query);
  expect(score()).toBe('357');
  expect(copyButton().disabled).toBe(false);
});

function calculatorButton(label: string) {
  return [...container.querySelectorAll('button')].find(button => button.textContent.includes(label))!;
}

function projection() {
  const heading = [...container.querySelectorAll('p')].find(p => p.textContent === 'Projected score (with boosters)')!;
  return [heading.nextElementSibling?.textContent, heading.parentElement?.lastElementChild?.textContent];
}

it('previews no sibling gain on the PNP preset and leaves the profile intact', () => {
  visit('');
  act(() => calculatorButton('PNP +600').click());
  const url = window.location.href;
  const sibling = calculatorButton('Sibling in Canada');
  const preview = sibling.textContent;
  act(() => sibling.click());
  expect([preview, ...projection()]).toEqual([expect.stringContaining('Try: ±0'), '963', '±0']);
  expect(preview).toContain('600-point cap');
  expect(preview).not.toMatch(/\+15|adaptability/);
  expect(window.location.href).toBe(url);
});

it.each<[Partial<CrsInputs>, number, string]>([
  [{ canadianStudy: 'none' }, 0, '+15'],
  [{ hasSiblingInCanada: true }, 30, '±0'],
  [{ canadianStudy: 'long', educationLevel: 'bachelors', yearsOfEducation: 3,
    secondLanguage: { speaking: 7, listening: 7, reading: 7, writing: 7 },
    frenchLanguageBonus: true }, 80, '+15'],
])('projects a standalone sibling gain for %o', (overrides, points, gain) => {
  const inputs = { ...pgwpGraduate, ...overrides };
  expect(computeCrs(inputs, DEFAULT_CONFIG).breakdown.additionalPoints).toBe(points);
  act(() => root.render(createElement(WhatIfBooster, { inputs })));
  const sibling = calculatorButton('Sibling in Canada');
  expect(sibling.textContent).toContain(`Try: ${gain} (alone)`);
  act(() => sibling.click());
  expect(projection()[1]).toBe(gain);
});

it('distinguishes standalone sibling points from a combined nomination projection', () => {
  act(() => root.render(createElement(WhatIfBooster, { inputs: pgwpGraduate })));
  const nomination = calculatorButton('Add Express Entry nomination');
  act(() => nomination.click());
  const sibling = calculatorButton('Sibling in Canada');
  expect(sibling.textContent).toContain('Try: +15 (alone)');
  act(() => sibling.click());
  expect(sibling.textContent).toContain('+15 (alone)');
  expect(projection()[1]).toBe('+585');
  act(() => nomination.click());
  expect(projection()[1]).toBe('+15');
  act(() => calculatorButton('Clear all boosters').click());
  expect(projection()[1]).toBe('±0');
});

it('uses the selected first-language benchmark and reports French results in NCLC', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  visit('');
  expect(calculatorButton('+1 CLB').textContent).toContain('CLB 12');
  act(() => calculatorButton('Francophone NCLC 7+').click());
  const profile = container.querySelector('.print-profile')!.textContent;
  expect(profile).toContain('French (NCLC) 7');
  expect(profile).toContain('English (CLB) 1');
  const booster = calculatorButton('+1 NCLC');
  expect(booster.textContent).toContain('NCLC 12');
  expect(booster.textContent).not.toContain('CLB');
  await act(async () => calculatorButton('Copy score').click());
  for (const text of [container.textContent, writeText.mock.calls[0][0]]) {
    expect(text).toContain('Strong French (NCLC 7+');
    expect(text).toContain('Your French shows NCLC 7+');
    expect(text).not.toMatch(/French (?:shows |\()?CLB|Francophone CLB/);
  }
});

it('projects 382 in both selection orders for a French-first PGWP graduate at NCLC 6', () => {
  const inputs: CrsInputs = {
    ...pgwpGraduate,
    firstLanguageName: 'french',
    firstLanguage: { speaking: 6, listening: 6, reading: 6, writing: 6 },
  };
  const original = structuredClone(inputs);
  act(() => root.render(createElement(WhatIfBooster, { inputs })));
  const french = calculatorButton('French NCLC 7+');
  const level = calculatorButton('+1 NCLC');
  act(() => french.click());
  act(() => level.click());
  const frenchFirst = projection()[0];
  act(() => french.click());
  expect(projection()[0]).toBe('382');
  act(() => french.click());
  expect([frenchFirst, projection()[0]]).toEqual(['382', '382']);
  act(() => calculatorButton('Clear all boosters').click());
  expect(projection()).toEqual([String(computeCrs(original, DEFAULT_CONFIG).total), '±0']);
  expect(inputs).toEqual(original);
});

const mixed = { speaking: 4, listening: 6, reading: 8, writing: 12 };
const seven = { speaking: 7, listening: 7, reading: 7, writing: 7 };
const eight = { speaking: 8, listening: 8, reading: 8, writing: 8 };
const twelve = { speaking: 12, listening: 12, reading: 12, writing: 12 };

it.each([
  { language: 'french', levels: mixed, expected: { ...mixed, speaking: 7, listening: 7, reading: 9 } },
  { language: 'french', levels: seven, expected: eight },
  { language: 'french', levels: twelve, expected: twelve },
  { language: 'english', levels: mixed, expected: { ...mixed, speaking: 7, listening: 7 } },
] as const)('combines both language boosters with $language first and French at $levels', ({ language, levels, expected }) => {
  const frenchFirst = language === 'french';
  const inputs = structuredClone({
    ...pgwpGraduate,
    firstLanguageName: language,
    firstLanguage: frenchFirst ? levels : seven,
    secondLanguage: frenchFirst ? pgwpGraduate.secondLanguage : levels,
  });
  const original = structuredClone(inputs);
  const boosted = {
    ...original,
    firstLanguage: frenchFirst ? expected : eight,
    secondLanguage: frenchFirst ? original.secondLanguage : expected,
    frenchLanguageBonus: true,
  };
  act(() => root.render(createElement(WhatIfBooster, { inputs })));
  const labels = ['French NCLC 7+', frenchFirst ? '+1 NCLC' : '+1 CLB'];
  for (const order of [labels, [...labels].reverse()]) {
    for (const label of order) act(() => calculatorButton(label).click());
    expect(projection()[0]).toBe(String(computeCrs(boosted, DEFAULT_CONFIG).total));
    act(() => calculatorButton('Clear all boosters').click());
  }
  expect(inputs).toEqual(original);
});

it('keeps the submitted French profile and URL intact across all four boosters', () => {
  visit('?age=27&edu=two-year&study=short&canExp=1&firstLang=french&flSpeaking=6&flListening=6&flReading=6&flWriting=6');
  const url = window.location.href;
  const score = () => container.querySelector('#crs-total-heading + p')!.textContent;
  const original = score();
  const labels = ['Sibling in Canada', 'French NCLC 7+', 'Add Express Entry nomination', '+1 NCLC'];
  for (const order of [labels, [...labels].reverse()]) {
    for (const label of order) act(() => calculatorButton(label).click());
    const capped = projection();
    expect(capped[0]).toBe('942');
    act(() => calculatorButton('Sibling in Canada').click());
    expect(projection()).toEqual(capped);
    act(() => calculatorButton('Add Express Entry nomination').click());
    expect(projection()[0]).toBe('382');
    expect(score()).toBe(original);
    expect(window.location.href).toBe(url);
    act(() => calculatorButton('Clear all boosters').click());
    expect(projection()).toEqual([original, '±0']);
    expect(window.location.href).toBe(url);
  }
});

it('explains the same sibling qualifications and cap in the form and booster', () => {
  visit('');
  const hint = container.querySelector('#hasSiblingInCanada-hint')!.textContent;
  expect(hint).toContain('Your sibling or a sibling of your accompanying spouse or common-law partner');
  expect(hint).toContain('18 or older, live in Canada and be a Canadian citizen or permanent resident');
  expect(hint).toContain('600-point cap on additional points');
  expect(calculatorButton('Sibling in Canada').textContent).toContain(hint);
});

it('never routes a profile or writes the clipboard during normal use', () => {
  const writeText = vi.fn();
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  visit('');
  const replace = vi.spyOn(history, 'replaceState');
  const push = vi.spyOn(history, 'pushState');
  try {
    edit('age', '37');
    click('button[type=submit]');
    act(() => calculatorButton('PGWP Graduate').click());
    act(() => calculatorButton('Reset score').click());
    expect([replace.mock.calls, push.mock.calls, writeText.mock.calls]).toEqual([[], [], []]);
    expect(localStorage.length + sessionStorage.length).toBe(0);
    expect(container.textContent).toContain(example);
  } finally {
    replace.mockRestore();
    push.mockRestore();
  }
});

it('warns before sharing, excludes tracking and ignores stale copy responses', async () => {
  let reject!: (error: Error) => void;
  const writeText = vi.fn().mockReturnValueOnce(new Promise<void>((_, fail) => { reject = fail; }))
    .mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('blocked'));
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  visit('?age=37&utm_source=other');
  const button = () => calculatorButton('Copy profile link');
  const warning = container.querySelector('#profile-link-warning')!.textContent;
  expect(button().getAttribute('aria-describedby')).toBe('profile-link-warning');
  for (const word of ['Anyone', 'history', 'preview', 'Cloudflare']) expect(warning).toContain(word);
  await act(async () => button().click());
  await act(async () => button().click());
  expect(writeText.mock.calls[0][0]).not.toContain('utm_source');
  await act(async () => reject(new Error('late')));
  expect(container.textContent).toContain('Profile link copied');
  edit('age', '38');
  expect(location.search).toBe('');
  expect(button().disabled).toBe(true);
  expect(container.textContent).not.toContain('Profile link copied');
  click('button[type=submit]');
  await act(async () => button().click());
  expect(container.textContent).toContain('Could not copy');
  expect(location.search).toBe('');
  expect(writeText.mock.calls[2][0]).toContain('age=38');
  expect(container.innerHTML).not.toContain('age=38');
});
