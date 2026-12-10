import type { CrsInputs } from './types';

const abilities = ['speaking', 'listening', 'reading', 'writing'] as const;

export const CEC_RULES_URL = 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/canadian-experience-class.html';
export const LANGUAGE_TEST_URL = 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-test.html';

export const CEC_VERIFICATION =
  'Verify paid work in Canada while authorized to work under temporary resident status, in NOC TEER 0–3. Match the NOC lead statement and most main duties. Check dates and at least 1,560 countable hours in the three years before applying, counting up to 30 hours per week. You can combine eligible periods. Work during full-time study (including co-op) and self-employment generally do not count. Check IRCC’s exception for eligible physicians. Use approved language results less than two years old at profile submission and when you apply, and intend to live outside Quebec.';

export function assessCec(inputs: CrsInputs) {
  const defaults = inputs.defaultFirstLanguageAbilities ?? [];
  const lowestReported = Math.min(
    ...abilities.filter((ability) => !defaults.includes(ability)).map((ability) => inputs.firstLanguage[ability]),
  );
  const messages: string[] = [];
  if (inputs.canadianWorkExperienceYears < 1) {
    messages.push('Less than one year of Canadian work was reported. CEC requires at least one qualifying Canadian year.');
  }
  if (lowestReported < 5) {
    messages.push('At least one reported first-language ability is below CLB/NCLC 5.');
  }
  const hasShortfall = messages.length > 0;
  if (defaults.length) {
    const displayed = defaults.map((ability) => `${ability} (${inputs.firstLanguage[ability]})`).join(', ');
    messages.push(`Displayed first-language defaults: ${displayed}. Enter your test results for these abilities.`);
  }

  const meetsEstimate = !hasShortfall && !defaults.length && lowestReported >= 7;
  const checkTeer = !hasShortfall && !defaults.length && lowestReported < 7;
  if (checkTeer) {
    messages.push('Check the TEER of your Canadian work. Each ability needs CLB/NCLC 5 for TEER 2–3 or 7 for TEER 0–1.');
  }
  if (meetsEstimate) {
    messages.push('Reported years and language meet the estimate. Verify qualifying work and test results.');
  }
  return { meetsEstimate, checkTeer, message: messages.join(' ') };
}
