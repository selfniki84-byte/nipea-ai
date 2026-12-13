/**
 * @fileoverview Client component: Country of Origin + Country of Residence
 * picker for the Canada PR calculator.
 *
 * Wire src/data/country-context.ts (top 8 countries + OTHER fallback) into
 * the calculator flow. Selecting an origin/residence country displays tailored
 * guidance (ECA/credential pitfalls, CGPA clarification, approved language
 * tests, police certificates, inland vs. outland) plus links to related guides.
 *
 * KEY GUARDRAIL: Country of origin / residence NEVER awards CRS points. They
 * drive context / pathway / document guidance only. Selection is client-side
 * only; never written to URL query params, never logged or stored server-side.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

'use client';

import {
  TOP_COUNTRIES,
  type CountryContextBlock,
  type OriginCountryContext,
  type ResidenceCountryContext,
  getCountryContext,
} from '@/data/country-context';

import React, { useCallback } from 'react';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Guide links shared by origin and residence context panels. */
const SHARED_LINKS = [
  { label: 'Country context guide', href: '/guides/country-context' },
  { label: 'PR document checklist (GCKey, ECA)', href: '/guides/pr-document-checklist-gckey-eca' },
  { label: 'CRS score breakdown', href: '/guides/crs-score-breakdown' },
] as const;

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface CountrySelectProps {
  label: string;
  value: string;
  options: CountryContextBlock[];
  onChange: (code: string) => void;
  hint?: string;
}

function CountrySelect({
  label,
  value,
  options,
  onChange,
  hint,
}: CountrySelectProps) {
  const selected = options.find((o) => o.code === value) ?? options[options.length - 1];
  return (
    <div className="space-y-2">
      <label
        htmlFor={`country-${label.toLowerCase().replace(/\s+/g, '-')}`}
        className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
      >
        {label}
      </label>
      <select
        id={`country-${label.toLowerCase().replace(/\s+/g, '-')}`}
        value={selected.code}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 dark:text-zinc-100"
      >
        {options.map((opt) => (
          <option key={opt.code} value={opt.code}>
            {opt.label}
          </option>
        ))}
      </select>
      {hint && (
        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
          {hint}
        </p>
      )}
    </div>
  );
}

interface GuidancePanelProps {
  title: string;
  origin?: OriginCountryContext;
  residence?: ResidenceCountryContext;
  extraLinks?: Array<{ label: string; href: string }>;
}

function GuidancePanel({
  title,
  origin,
  residence,
  extraLinks,
}: GuidancePanelProps) {
  const isOrigin = !!origin;
  const context = isOrigin ? origin : residence;
  // Callers can supply a link that is already in SHARED_LINKS; dedupe by href
  // so React keys stay unique and no destination is listed twice.
  const guidanceLinks = [...(extraLinks ?? []), ...SHARED_LINKS].filter(
    (link, index, all) =>
      all.findIndex((candidate) => candidate.href === link.href) === index,
  );

  return (
    <section
      className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-5 mb-6 print:break-inside-avoid-page"
      aria-labelledby={`country-guidance-${isOrigin ? 'origin' : 'residence'}`}
    >
      <h3
        id={`country-guidance-${isOrigin ? 'origin' : 'residence'}`}
        className="text-sm font-bold text-foreground mb-2 tracking-tight flex items-center gap-1"
      >
        {title}
      </h3>

      {isOrigin && origin ? (
        <div className="mb-3">
          <h4 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
            Credential / ECA context
          </h4>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-2">
            {origin.credentialContext}
          </p>
          {origin.usesCgpaOrPercentage && (
            <p className="text-[10px] text-blue-600 dark:text-blue-400 font-medium mb-2">
              Grading: CGPA / percentage scale — IRCC uses ECA-verified
              credential level, not a CGPA-to-percentage conversion.
            </p>
          )}
          <h4 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
            Common pitfalls
          </h4>
          <ul className="list-disc list-inside space-y-1 text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed mb-3">
            {origin.pitfalls.map((p: string, i: number) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
          <div className="rounded-lg border border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-900/10 p-3 text-[10px] text-amber-800 dark:text-amber-200 leading-relaxed">
            <span className="font-semibold mb-1 block">ECA hint:</span>
            {origin.ecaHint}
          </div>
        </div>
      ) : (
        residence ? (
          <div className="mb-3">
            <h4 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
              Approved language tests
            </h4>
            <ul className="list-disc list-inside space-y-1 text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed mb-3">
              {residence.languageTests.map((t: string, i: number) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
            <div className="space-y-1.5">
              <div>
                <h4 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
                  Police certificate
                </h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-2">
                  {residence.policeCertificate}
                </p>
              </div>
              <div>
                <h4 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
                  Inland vs. outland
                </h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {residence.inlandOutland}
                </p>
              </div>
            </div>
          </div>
        )
      : null)}

      <div className="print:hidden mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-800">
        <h4 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
          Related guidance
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {guidanceLinks.map((link: { label: string; href: string }) => (
            <a
              key={link.href}
              href={link.href}
              className="block rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-2 text-[10px] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-left"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>

      {/* Guardrail reminder — country context never awards CRS points */}
      <div className="mt-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-3 text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
        <span className="font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
          Country context never awards CRS points
        </span>
        {context?.label} context shapes document, language-test,
        police-certificate, and inland/outland guidance only. IRCC awards CRS
        education points for the ECA-verified credential level — never for
        country of origin or residence.
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// CountryPicker
// ---------------------------------------------------------------------------

interface CountryPickerProps {
  /** Controlled origin country code (client-side only; not synced to URL). */
  originCode: string;
  /** Controlled residence country code (client-side only; not synced to URL). */
  residenceCode: string;
  /** Callback when the origin country changes. */
  onOriginChange: (code: string) => void;
  /** Callback when the residence country changes. */
  onResidenceChange: (code: string) => void;
}

export function CountryPicker({
  originCode,
  residenceCode,
  onOriginChange,
  onResidenceChange,
}: CountryPickerProps) {
  const originBlock = useCallback(
    (): CountryContextBlock => getCountryContext(originCode),
    [originCode],
  );
  const residenceBlock = useCallback(
    (): CountryContextBlock => getCountryContext(residenceCode),
    [residenceCode],
  );

  const handleOriginChange = useCallback((code: string) => {
    onOriginChange(code);
  }, [onOriginChange]);
  const handleResidenceChange = useCallback((code: string) => {
    onResidenceChange(code);
  }, [onResidenceChange]);

  return (
    <section
      className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-5 mb-8"
      aria-labelledby="country-picker-heading"
    >
      <h2 id="country-picker-heading" className="text-sm font-bold text-foreground mb-3 tracking-tight flex items-center gap-1.5">
        <span className="text-[12px]" aria-hidden="true">&#127757;</span>
        Country of Origin &amp; Residence Context
      </h2>

      <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6 leading-relaxed">
        Your country of origin (where you studied) and country of residence
        (where you live now) shape your ECA, language-test, police-certificate,
        and inland/outland guidance. <strong>They never award CRS points.</strong>
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <CountrySelect
          label="Country of origin"
          value={originCode}
          options={TOP_COUNTRIES}
          onChange={handleOriginChange}
          hint="Where you completed your education. Drives credential/ECA guidance."
        />
        <CountrySelect
          label="Country of residence"
          value={residenceCode}
          options={TOP_COUNTRIES}
          onChange={handleResidenceChange}
          hint="Where you live now. Drives language-test, police, inland/outland guidance."
        />
      </div>

      <GuidancePanel
        title="Origin guidance (credential / ECA)"
        origin={originBlock().origin}
        extraLinks={[{ label: 'PR document checklist (GCKey, ECA)', href: '/guides/pr-document-checklist-gckey-eca' }]}
      />
      <GuidancePanel
        title="Residence guidance (language / police / inland-outland)"
        residence={residenceBlock().residence}
        extraLinks={[
          { label: 'Express Entry vs PNP', href: '/guides/express-entry-vs-pnp-levels-plan' },
        ]}
      />
    </section>
  );
}

export type { CountryContextBlock, OriginCountryContext, ResidenceCountryContext };
