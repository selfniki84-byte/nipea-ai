import type { CrsInputs, LanguageAbility } from './types';

export const FST_RULES_URL = 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/federal-skilled-trades.html';

const minimums = { speaking: 5, listening: 5, reading: 4, writing: 4 } satisfies LanguageAbility;
const abilities = Object.keys(minimums) as (keyof LanguageAbility)[];

function assessLanguage(results: LanguageAbility, unconfirmed: readonly (keyof LanguageAbility)[], label: 'first' | 'second') {
  const short = abilities.filter((ability) => !unconfirmed.includes(ability) && results[ability] < minimums[ability]);
  const messages: string[] = [];
  if (short.length) {
    const required = short.map((ability) => `${ability} (${results[ability]} reported, ${minimums[ability]} required)`).join(', ');
    messages.push(`Language shortfall in the ${label} official language. CLB/NCLC benchmarks for ${required}.`);
  }
  if (unconfirmed.length && label === 'first') {
    messages.push(`Missing first-language test results for ${unconfirmed.join(', ')}.`);
  }
  if (unconfirmed.length && label === 'second') {
    const required = unconfirmed.map((ability) => `${ability} (CLB/NCLC ${minimums[ability]} or higher)`).join(', ');
    messages.push(`Meet the second-language minimums for ${required}.`);
  }
  return { meetsMinimum: messages.length === 0, hasShortfall: short.length > 0, messages };
}

export function assessFst(inputs: CrsInputs, totalExperience: number) {
  const workShortfall = totalExperience < 2;
  const first = assessLanguage(inputs.firstLanguage, inputs.defaultFirstLanguageAbilities ?? [], 'first');
  // A second-language 1 can be an entered benchmark or the default for no result.
  const secondUnconfirmed = abilities.filter((ability) => inputs.secondLanguage[ability] === 1);
  const second = assessLanguage(inputs.secondLanguage, secondUnconfirmed, 'second');
  const languageClears = first.meetsMinimum || second.meetsMinimum;
  const certificateDeclared = inputs.certificateOfQualification === 'provincial';
  const meetsEstimate = !workShortfall && languageClears && certificateDeclared;
  const messages: string[] = [];

  if (workShortfall) {
    const years = totalExperience === 1 ? 'year' : 'years';
    messages.push(`Work shortfall. Reported work totals ${totalExperience} ${years} across Canada and abroad. FST requires 2 qualifying years.`);
  } else {
    messages.push('Reported duration clears the screen. Verify at least 2 years of countable work in the same eligible trade within the preceding 5 years, including hours, duties and qualification to practise.');
  }
  if (!languageClears) {
    messages.push(...first.messages);
    if (secondUnconfirmed.length < abilities.length) messages.push(...second.messages);
  }
  if (!certificateDeclared) {
    messages.push('No certificate declared. A qualifying trade offer is an alternative. This form has not assessed that route.');
  }
  if (meetsEstimate) {
    messages.unshift('Conditional match based on reported work, language and a declared certificate.');
    messages.push('Verify that your Canadian certificate of qualification covers the eligible trade.');
  }

  const hasShortfall = workShortfall || (!languageClears && (first.hasShortfall || second.hasShortfall));
  const status = meetsEstimate ? 'Conditional match'
    : hasShortfall ? 'Reported shortfall'
    : !languageClears ? 'Missing language evidence'
    : 'Offer route unassessed';
  return { meetsEstimate, status, message: messages.join(' ') };
}
