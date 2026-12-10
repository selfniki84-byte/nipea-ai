import type { CrsInputs, LanguageAbility } from './types';

export const FST_RULES_URL = 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/federal-skilled-trades.html';

const minimums = { speaking: 5, listening: 5, reading: 4, writing: 4 } satisfies LanguageAbility;
const abilities = Object.keys(minimums) as (keyof LanguageAbility)[];

function assessLanguage(results: LanguageAbility, missing: readonly (keyof LanguageAbility)[], label: string) {
  const short = abilities.filter((ability) => !missing.includes(ability) && results[ability] < minimums[ability]);
  const messages: string[] = [];
  if (short.length) {
    const required = short.map((ability) => `${ability} (${results[ability]} reported, ${minimums[ability]} required)`).join(', ');
    messages.push(`Language shortfall in the ${label} official language. CLB/NCLC benchmarks for ${required}.`);
  }
  if (missing.length) messages.push(`Missing ${label}-language test results for ${missing.join(', ')}.`);
  return { meetsMinimum: messages.length === 0, hasShortfall: short.length > 0, messages };
}

export function assessFst(inputs: CrsInputs, totalExperience: number) {
  const workShortfall = totalExperience < 2;
  const first = assessLanguage(inputs.firstLanguage, inputs.defaultFirstLanguageAbilities ?? [], 'first');
  // The optional second language uses 1 as the displayed value for missing results.
  const secondMissing = abilities.filter((ability) => inputs.secondLanguage[ability] === 1);
  const second = assessLanguage(inputs.secondLanguage, secondMissing, 'second');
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
    if (secondMissing.length < abilities.length) messages.push(...second.messages);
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
