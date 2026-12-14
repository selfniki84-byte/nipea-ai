import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { AdvertisingSlot, type PreviewState } from './AdvertisingSlot';
import { inventory, type PlacementId } from './inventory';

const examples: PlacementId[] = Object.keys(inventory) as PlacementId[];

function example(id: PlacementId, state: PreviewState) {
  const { template, format } = inventory[id];
  const slot = (preview: PreviewState) => renderToStaticMarkup(
    createElement(AdvertisingSlot, { id, template, enabled: true, preview }),
  );
  const pending = state === 'delayed' || state === 'empty' || state === 'blocked';
  const result = state === 'delayed' ? 'filled' : state;
  return `<section>
    <h2 class="font-semibold">${format}</h2>
    ${pending ? slot('delayed') + '<template>' + slot(result) + '</template>' : slot(state)}
    <p class="text-sm text-me-fg-secondary">The article continues here.</p>
  </section>`;
}

// Optional local files only. No application route, client bundle or provider.
it('demonstrates all formats with surrounding copy and a single simulated response', () => {
  const out = process.env.AD_SLOT_DEMO === '1' && mkdtempSync(join(tmpdir(), 'mapleentry-'));
  const chunks = resolve('.next/static/chunks');
  const styles = out && readdirSync(chunks).filter(name => name.endsWith('.css'))
    .map(name => `<style>${readFileSync(join(chunks, name), 'utf8')}</style>`).join('');

  for (const state of ['filled', 'delayed', 'empty', 'blocked', 'disabled'] as const) {
    const sections = examples.map(id => example(id, state)).join('');
    expect(sections.match(/<section>/g)).toHaveLength(examples.length);
    if (state === 'disabled') expect(sections).not.toContain('<aside');
    if (state === 'delayed') expect(sections.match(/<template>/g)).toHaveLength(examples.length);
    if (state === 'filled') {
      for (const id of examples) {
        expect(sections).toContain(`data-placement="${id}" data-format="${inventory[id].format}"`);
      }
    }
    if (!out) continue;
    writeFileSync(join(out, state + '.html'), `<!doctype html>
      <html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <link rel="icon" href="data:,">
      <title>MapleEntry slot test · ${state}</title>${styles}
      <main class="mx-auto max-w-3xl space-y-8 p-4">
        <h1 class="text-xl font-semibold">MapleEntry · ${state}</h1>
        ${sections}
      </main>
      <script>
        setTimeout(() => {
          for (const response of document.querySelectorAll('template')) {
            response.previousElementSibling.replaceWith(response.content);
            response.remove();
          }
        }, 1200);
      </script></html>`);
  }
  if (out) console.info('Preview directory', out);
});
