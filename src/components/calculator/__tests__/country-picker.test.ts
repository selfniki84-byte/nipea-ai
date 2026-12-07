import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import React from 'react';

import { CountryPicker } from '../CountryPicker';

const EXPECTED_HREFS = [
  '/guides/country-context',
  '/guides/pr-document-checklist-gckey-eca',
  '/guides/crs-score-breakdown',
  '/guides/express-entry-vs-pnp-levels-plan',
] as const;

function countOccurrences(markup: string, needle: string): number {
  let count = 0;
  let index = 0;
  while ((index = markup.indexOf(needle, index)) !== -1) {
    count += 1;
    index += needle.length;
  }
  return count;
}

describe('CountryPicker deduplication and link wording (F-03)', () => {
  it('preserves every unique related-guide destination at least once', () => {
    const markup = renderToStaticMarkup(
      React.createElement(CountryPicker, {
        originCode: 'OTHER',
        residenceCode: 'OTHER',
        onOriginChange: () => {},
        onResidenceChange: () => {},
      }),
    );

    for (const href of EXPECTED_HREFS) {
      expect(countOccurrences(markup, `href="${href}"`)).toBeGreaterThanOrEqual(
        1,
      );
    }
  });

  it('uses accurate link wording and does not imply an ECA organisation directory', () => {
    const markup = renderToStaticMarkup(
      React.createElement(CountryPicker, {
        originCode: 'OTHER',
        residenceCode: 'OTHER',
        onOriginChange: () => {},
        onResidenceChange: () => {},
      }),
    );

    expect(markup).toContain('PR document checklist (GCKey, ECA)');
    expect(markup).not.toContain('ECA designated organizations');
    expect(markup).toContain('Country context guide');
    expect(markup).toContain('CRS score breakdown');
    expect(markup).toContain('Express Entry vs PNP');
  });

  it('preserves unique hrefs and React keys across origin and residence panels', () => {
    const markup = renderToStaticMarkup(
      React.createElement(CountryPicker, {
        originCode: 'OTHER',
        residenceCode: 'OTHER',
        onOriginChange: () => {},
        onResidenceChange: () => {},
      }),
    );

    // Every expected destination is preserved at least once.
    for (const href of EXPECTED_HREFS) {
      expect(countOccurrences(markup, `href="${href}"`)).toBeGreaterThanOrEqual(
        1,
      );
    }

    // Each panel deduplicates independently, so a shared destination may appear
    // once per panel (maximum twice). More than two occurrences would indicate
    // a dedupe failure (duplicate React keys within a panel).
    const allHrefMatches = markup.match(/href="\/guides\/[^"]+"/g) ?? [];
    const counts = new Map<string, number>();
    for (const href of allHrefMatches) {
      counts.set(href, (counts.get(href) ?? 0) + 1);
    }
    for (const count of counts.values()) {
      expect(count).toBeLessThanOrEqual(2);
    }
  });
});
