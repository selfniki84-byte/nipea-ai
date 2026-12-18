export const guides = {
  clb: {
    href: '/guides/clb-9-crs-score-improvement',
    title: 'How much can CLB 9 improve your CRS score?',
    description: 'Compare a writing retest with moving all four abilities up one level.',
  },
  cec: {
    href: '/guides/compare-crs-with-cec-draws',
    title: 'Compare your CRS score with past CEC draws',
    description: 'Use one historical round to see when a tie-breaking time matters.',
  },
  pathways: {
    href: '/guides/express-entry-vs-pnp-levels-plan',
    title: 'Express Entry vs PNP',
    description: 'Compare federal programs, review Canadian work periods and check where nomination fits.',
  },
  crs: {
    href: '/guides/crs-score-breakdown',
    title: 'CRS score breakdown',
    description: 'Review your estimate with a printable worksheet and compare two ways to improve your CRS score.',
  },
  language: {
    href: '/guides/clb-nclc-language-conversion-chart',
    title: 'CLB / NCLC language conversion',
    description: 'Match English and French test scores to Canadian benchmarks for each skill.',
  },
  offers: {
    href: '/guides/lmia-job-offer-and-french-bonus',
    title: 'Job offers and French bonus points',
    description: 'Check how LMIAs and qualifying offers fit into CRS scoring, then see a French bonus calculation.',
  },
  country: {
    href: '/guides/country-context',
    title: 'Country of origin and residence',
    description: 'Learn why your places of study and residence matter for credential assessments and police certificates.',
  },
  documents: {
    href: '/guides/pr-document-checklist-gckey-eca',
    title: 'PR document checklist',
    description: 'Organize the records you need before and after an invitation to apply.',
  },
} as const;

export type GuideId = keyof typeof guides;

export const topics = [
  { id: 'pathways', title: 'Permanent residence pathways', articles: ['pathways', 'cec'] },
  { id: 'points', title: 'CRS points and language tests', articles: ['crs', 'language', 'offers', 'clb'] },
  { id: 'preparation', title: 'Application documents', articles: ['documents', 'country'] },
] satisfies { id: string; title: string; articles: GuideId[] }[];

export const related = {
  clb: ['crs', 'language', 'cec'],
  cec: ['pathways', 'crs', 'clb'],
  pathways: ['crs', 'documents', 'cec'],
  crs: ['language', 'offers', 'pathways'],
  language: ['crs', 'offers', 'clb'],
  offers: ['crs', 'language'],
  country: ['documents', 'pathways'],
  documents: ['country', 'language', 'pathways'],
} satisfies Record<GuideId, GuideId[]>;
