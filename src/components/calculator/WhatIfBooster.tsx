/**
 * @fileoverview Client component: Interactive "What-If" score booster toggles
 * for the Canada PR calculator.
 *
 * Shows how hypothetical changes (e.g., PNP nomination, French NCLC 7+,
 * sibling in Canada, +1 CLB or NCLC level) move the estimated CRS total as a read-only
 * delta overlay. Booster toggles do NOT mutate the underlying CrsInputs, the
 * submitted/URL-synced score, or any server state.
 *
 * Purely client-side; nothing is stored or logged server-side.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

'use client';

import { siblingHint } from './sibling';

import type { CrsInputs } from '@/lib/calculator/types';
import { computeCrs, DEFAULT_CONFIG } from '@/lib/calculator/crs-engine';

import React, { useCallback, useMemo, useState } from 'react';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

type BoosterCopy = string | ((benchmark: 'CLB' | 'NCLC') => string);

interface BoosterDef {
  id: string;
  label: BoosterCopy;
  description: BoosterCopy;
  /** Apply the booster to a copy of inputs (never mutates original). */
  apply: (inputs: CrsInputs) => CrsInputs;
}

// Improve the original first-language levels before enforcing the French minimum.
const APPLICATION_ORDER = ['clbBand', 'french', 'pnp', 'sibling'] as const;

const BOOSTERS: BoosterDef[] = [
  {
    id: 'pnp',
    label: 'Add Express Entry nomination (PNP)',
    description: 'Models an accepted Express Entry nomination that fills the 600-point additional factors allowance.',
    apply: (inputs) => ({ ...inputs, hasProvincialNomination: true }),
  },
  {
    id: 'french',
    label: 'French NCLC 7+',
    description: 'Raises all four French skills to at least NCLC 7. The total change can include language points as well as the French bonus.',
    apply: (inputs) => ({
      ...inputs,
      [inputs.firstLanguageName === 'french' ? 'firstLanguage' : 'secondLanguage']: Object.fromEntries(
        Object.entries(inputs.firstLanguageName === 'french' ? inputs.firstLanguage : inputs.secondLanguage)
          .map(([ability, level]) => [ability, Math.max(7, level)]),
      ),
      frenchLanguageBonus: true,
    }),
  },
  {
    id: 'sibling',
    label: 'Sibling in Canada',
    description: siblingHint,
    apply: (inputs) => ({ ...inputs, hasSiblingInCanada: true }),
  },
  {
    id: 'clbBand',
    label: benchmark => `+1 ${benchmark} level (first language)`,
    description: benchmark => `Raises each of your four first-language skills by one ${benchmark} level, up to ${benchmark} 12.`,
    apply: (inputs) => ({
      ...inputs,
      firstLanguage: {
        speaking: Math.min(12, (inputs.firstLanguage.speaking ?? 1) + 1),
        listening: Math.min(12, (inputs.firstLanguage.listening ?? 1) + 1),
        reading: Math.min(12, (inputs.firstLanguage.reading ?? 1) + 1),
        writing: Math.min(12, (inputs.firstLanguage.writing ?? 1) + 1),
      },
    }),
  },
] as const;

// ---------------------------------------------------------------------------
// WhatIfBooster
// ---------------------------------------------------------------------------

interface WhatIfBoosterProps {
  /** The calculator's current normalized inputs (read-only reference). */
  inputs: CrsInputs;
  pending?: boolean;
}

export function WhatIfBooster({ inputs, pending = false }: WhatIfBoosterProps) {
  const [activeBoosterIds, setActiveBoosterIds] = useState<Set<string>>(
    new Set(),
  );

  // Compute base score from the real (unboosted) inputs.
  const baseResult = useMemo(() => computeCrs(inputs, DEFAULT_CONFIG), [
    inputs,
  ]);

  // Compute boosted score by applying all active boosters to a copy of inputs.
  const boostedResult = useMemo(() => {
    let boosted = { ...inputs };
    for (const id of APPLICATION_ORDER) {
      if (!activeBoosterIds.has(id)) continue;
      const def = BOOSTERS.find((b) => b.id === id);
      if (def) boosted = def.apply(boosted);
    }
    return computeCrs(boosted, DEFAULT_CONFIG);
  }, [inputs, activeBoosterIds]);

  const delta = boostedResult.total - baseResult.total;

  const toggleBooster = useCallback((id: string) => {
    setActiveBoosterIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    setActiveBoosterIds(new Set());
  }, []);

  const benchmark = inputs.firstLanguageName === 'french' ? 'NCLC' : 'CLB';
  const copy = (value: BoosterCopy) => typeof value === 'string' ? value : value(benchmark);
  const isActive = (id: string) => activeBoosterIds.has(id);

  return (
    <section
      className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-5 mb-8"
      aria-labelledby="whatif-heading"
    >
      <h2 id="whatif-heading" className="text-sm font-bold text-foreground mb-3 tracking-tight flex items-center gap-1.5">
        <span className="text-[12px]" aria-hidden="true">&#128640;</span>
        What-If Score Boosters
      </h2>

      <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6 leading-relaxed">
        {pending ? 'These projections use the previous profile. Calculate to include your edits.' : (
          <>Toggle hypothetical changes to see how they move your estimated CRS
        total. <strong>This is a read-only view — your real inputs and URL-synced
        score are not changed.</strong></>
        )}
      </p>

      {/* Base vs projected score */}
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
            {pending ? 'Previous score' : 'Current score (real inputs)'}
          </p>
          <p className="text-3xl font-black text-foreground tracking-tight">
            {baseResult.total}
          </p>
        </div>
        <div className="rounded-lg border border-blue-200 dark:border-blue-800/50 bg-blue-50 dark:bg-blue-900/10 p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1">
            {pending ? 'Projection from previous score' : 'Projected score (with boosters)'}
          </p>
          <p className="text-3xl font-black text-blue-700 dark:text-blue-300 tracking-tight">
            {boostedResult.total}
          </p>
          <p className="mt-1.5 text-[10px] font-bold">
            {delta > 0 ? `+${delta}` : delta === 0 ? '±0' : delta}
          </p>
        </div>
      </div>

      {/* Booster toggles */}
      <div className="space-y-2">
        {BOOSTERS.map((def) => {
          const active = isActive(def.id);
          const boostedSingle = computeCrs(def.apply(inputs), DEFAULT_CONFIG);
          const singleDelta = boostedSingle.total - baseResult.total;
          const gain = singleDelta === 0 ? '±0' : singleDelta > 0 ? `+${singleDelta}` : String(singleDelta);
          return (
            <button
              key={def.id}
              type="button"
              onClick={() => toggleBooster(def.id)}
              aria-pressed={active}
              className={`w-full flex items-start gap-3.5 rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1
                ${active
                  ? 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'}`}
            >
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-foreground">
                    {copy(def.label)}
                  </span>
                  <span className="text-[10px] font-bold">
                    {active ? 'ON' : 'OFF'}
                  </span>
                </div>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed mb-2">
                  {copy(def.description)}
                </p>
                <span className={`text-xs font-semibold block ${active ? 'text-blue-700 dark:text-blue-300' : 'text-zinc-600 dark:text-zinc-300'}`}>
                  {active ? gain : `Try: ${gain}`} (alone)
                </span>
              </div>
              {active && (
                <span className="w-5 h-5 rounded-full border border-blue-500 dark:border-blue-400 flex items-center justify-center">
                  <span className="[0.4rem] text-blue-600 dark:text-blue-400 block" aria-hidden="true">✓</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeBoosterIds.size > 0 && (
        <button
          type="button"
          onClick={resetAll}
          className="mt-4 text-xs text-zinc-500 dark:text-zinc-400 underline decoration-zinc-400/30 hover:decoration-zinc-600/60 hover:text-zinc-700 dark:hover:text-zinc-300"
        >
          Clear all boosters
        </button>
      )}

      {/* Guardrail + estimate note */}
      <div className="mt-6 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-3 text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
        <span className="font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
          What-If boosters are estimates only
        </span>
        Booster deltas are computed client-side by re-running the CRS engine on
        hypothetical inputs. They do not persist, do not alter your submitted
        score, and do not guarantee an invitation. Verify draw cutoffs and
        program rules on Canada.ca.
      </div>
    </section>
  );
}

export type { BoosterDef };
export { BOOSTERS };
