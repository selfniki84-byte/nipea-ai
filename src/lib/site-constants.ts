/**
 * @fileoverview Neutral, site-wide constants shared by the application shell
 * and guide/calculator surfaces.
 *
 * These values are intentionally independent of any single component family so
 * the global footer does not depend on the guide-specific shell module. Text,
 * dates, and URLs are preserved exactly from the approved content.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 */

/** Non-legal disclaimer shown on every guide page and in the global footer. */
export const GUIDE_DISCLAIMER =
  'Not legal or immigration advice — verify official rules on Canada.ca before any immigration decision.';

/** General guidance review. The calculator and individual guides have separate review dates. */
export const RULE_SET_LAST_REVIEWED = '2026-12-03';

/** Official IRCC hub used for all verification reminders. */
export const CANADA_CA_URL =
  'https://www.canada.ca/en/immigration-refugees-citizenship.html';
