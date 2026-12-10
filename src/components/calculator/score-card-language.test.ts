// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { parseInputsFromUrl } from '@/app/calculator/CalculatorBody';
import { ScoreCard } from './ScoreCard';

it.each([
  [4, 'Conditional match', 'The reported second-language results meet the language benchmarks'],
  [3, 'Reported shortfall', 'writing (3 reported, 4 required)'],
])('scopes visible and copied language guidance with second-language writing at %i', async (writing, status, fstGuidance) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  vi.useFakeTimers();
  const container = document.createElement('div');
  const root = createRoot(container);
  const inputs = parseInputsFromUrl(new URLSearchParams(
    `forExp=2&cert=1&flSpeaking=7&flListening=7&flReading=3&flWriting=7&slSpeaking=5&slListening=5&slReading=4&slWriting=${writing}`,
  ));

  try {
    act(() => root.render(createElement(ScoreCard, { inputs })));
    const fstLabel = [...container.querySelectorAll('dt')].find((label) => label.textContent === 'Federal Skilled Trades (FST)');
    expect(fstLabel?.nextElementSibling?.textContent).toBe(status);

    const copyButton = [...container.querySelectorAll('button')].find((button) => button.textContent === 'Copy score & checklist');
    expect(copyButton).toBeDefined();
    await act(async () => copyButton!.click());
    expect(writeText).toHaveBeenCalledOnce();

    for (const text of [container.textContent, writeText.mock.calls[0][0]]) {
      expect(text).toContain('Improve first-language results for Federal Skilled Worker or Canadian Experience Class');
      expect(text).toContain('First-language results below CLB/NCLC 4 fall short of the Federal Skilled Worker (FSW) and Canadian Experience Class (CEC) language minimums.');
      expect(text).toContain('CLB/NCLC 7 in each ability for FSW');
      expect(text).toContain('5 in each ability for TEER 2–3 or 7 in each ability for TEER 0–1');
      expect(text).toContain(fstGuidance);
      expect(text).not.toContain('common Express Entry minimum threshold');
      expect(text).not.toContain('Retake your first-official-language test');
      if (writing === 3) {
        expect(text).not.toContain('Conditional match');
        expect(text).not.toContain('The reported second-language results meet the language benchmarks');
      }
    }
  } finally {
    act(() => root.unmount());
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
