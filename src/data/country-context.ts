/**
 * @fileoverview Country-of-origin and country-of-residence context data for the
 * Canada PR Points & Pathways Calculator.
 *
 * PURPOSE & SCOPE
 * - Countries of Origin / Residence are used ONLY for context, pathway guidance,
 *   document/credential notes, language-test options, and police-certificate
 *   considerations. They are NEVER used to award fake CRS points.
 * - This file is structured so future destination-PR calculators (e.g., Australia,
 *   UK) can plug their own country-context blocks in without touching the Canada
 *   CRS engine (`src/lib/calculator/*`).
 * - All personal inputs remain strictly client-side; nothing here is stored or
 *   logged server-side.
 *
 * NOT legal or immigration advice — verify rules on Canada.ca.
 * Rule set last reviewed: 2026-12-03.
 */

// ---------------------------------------------------------------------------
// Shared types
// ---------------------------------------------------------------------------

/** A single country's origin-context guidance (education/credential pitfalls). */
export interface OriginCountryContext {
  /** ISO-3166 alpha-2 code (stable lookup key). */
  code: string;
  /** Display name. */
  label: string;
  /** Common credential/grading context for applicants educated in this country. */
  credentialContext: string;
  /** Common ECA/transcript pitfalls to flag (verification reminders). */
  pitfalls: string[];
  /** Whether this country commonly uses CGPA/percentage grading (vs letter grade). */
  usesCgpaOrPercentage: boolean;
  /** Designated-ECA hint specific to this country's credential bodies. */
  ecaHint: string;
  /** Links to related guidance (hub/spoke directional internal links). */
  relatedLinks: Array<{ label: string; href: string }>;
}

/** A single country's residence-context guidance (language, police, inland/outland). */
export interface ResidenceCountryContext {
  /** ISO-3166 alpha-2 code (stable lookup key). */
  code: string;
  /** Display name. */
  label: string;
  /** Approved/accepted language test options for residents of this country. */
  languageTests: string[];
  /** Police-certificate considerations for this country of residence. */
  policeCertificate: string;
  /** Inland (in Canada) vs outland (outside Canada) application context. */
  inlandOutland: string;
  /** Links to related guidance (hub/spoke directional internal links). */
  relatedLinks: Array<{ label: string; href: string }>;
}

/** Combined per-country block: origin context + residence context. */
export interface CountryContextBlock {
  code: string;
  label: string;
  origin: OriginCountryContext;
  residence: ResidenceCountryContext;
}

/** Fallback for any country not explicitly listed. */
export interface OtherCountryContext {
  code: 'OTHER';
  label: string;
  origin: OriginCountryContext;
  residence: ResidenceCountryContext;
}

// ---------------------------------------------------------------------------
// Top origin countries (Canada PR applicant context)
// ---------------------------------------------------------------------------

const INDIA_ORIGIN: OriginCountryContext = {
  code: 'IN',
  label: 'India',
  credentialContext:
    'Indian degrees are commonly graded using CGPA (on a 10-point scale) or percentage. IRCC awards CRS education points for the ECA-verified credential level (e.g., bachelor’s = post-secondary), NOT for a CGPA-to-Canadian-percentage conversion.',
  pitfalls: [
    'Submitting only a mark-sheet/percentage without a WES/IQAS/CES ECA report.',
    'Assuming a CGPA of 7.0/10 automatically equals a specific Canadian grade — IRCC uses the ECA credential equivalency, not CGPA conversion.',
    'Missing the degree certificate (provisional certificates are often not accepted as final).',
    'Not verifying that the awarding institution is recognized/accredited before ECA submission.',
  ],
  usesCgpaOrPercentage: true,
  ecaHint:
    'Use an IRCC-designated ECA organization (WES, IQAS, CES, etc.) and request the report be issued to your IRCC profile. Indian transcripts often require the final degree certificate plus consolidated mark-sheet.',
  relatedLinks: [
    { label: 'ECA designated organizations', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'CRS score breakdown', href: '/guides/crs-score-breakdown' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const PHILIPPINES_ORIGIN: OriginCountryContext = {
  code: 'PH',
  label: 'Philippines',
  credentialContext:
    'Philippine degrees typically use a grade-point scale (1.0–5.0, where 1.0 is highest) or percentage. IRCC awards CRS points for the ECA-verified credential level, not for a grade-point conversion.',
  pitfalls: [
    'Submitting a transcript without the diploma/degree certificate.',
    'Confusing the Philippine 1.0–5.0 scale (1.0 = highest) with a 4.0 GPA scale.',
    'Not requesting the ECA report be sent to IRCC / your Express Entry profile.',
    'Using a non-designated evaluation service that IRCC will not accept.',
  ],
  usesCgpaOrPercentage: true,
  ecaHint:
    'Use an IRCC-designated ECA organization. Provide the official transcript and diploma; CHED-verified documents may be requested.',
  relatedLinks: [
    { label: 'ECA designated organizations', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'CRS score breakdown', href: '/guides/crs-score-breakdown' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const NIGERIA_ORIGIN: OriginCountryContext = {
  code: 'NG',
  label: 'Nigeria',
  credentialContext:
    'Nigerian universities commonly use CGPA (5.0 or 4.0 scale) or class of degree (First Class, Second Class Upper/Lower). IRCC awards CRS points for the ECA-verified credential level, not for CGPA or class-of-degree conversion.',
  pitfalls: [
    'Submitting only a statement of result instead of the final transcript and degree certificate.',
    'Assuming Second Class Lower maps to a fixed Canadian equivalency — IRCC uses the ECA report.',
    'Not verifying the university is NUC-accredited before ECA submission.',
    'Missing the graduation/completion date on the transcript.',
  ],
  usesCgpaOrPercentage: true,
  ecaHint:
    'Use an IRCC-designated ECA organization. Submit the final transcript, degree certificate, and (where required) NUC accreditation confirmation.',
  relatedLinks: [
    { label: 'ECA designated organizations', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'CRS score breakdown', href: '/guides/crs-score-breakdown' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const UK_ORIGIN: OriginCountryContext = {
  code: 'GB',
  label: 'United Kingdom',
  credentialContext:
    'UK degrees use honours classifications (First, Upper Second 2:1, Lower Second 2:2, Third) or ordinary/pass degrees. IRCC awards CRS points for the ECA-verified credential level; honours class is context only.',
  pitfalls: [
    'Submitting only a transcript without the degree certificate.',
    'Assuming a 2:1 automatically equals a fixed Canadian grade — IRCC uses ECA equivalency.',
    'Confusing an ordinary/pass degree with an honours degree for ECA purposes.',
    'Not confirming the awarding body is a recognized UK degree-awarding institution.',
  ],
  usesCgpaOrPercentage: false,
  ecaHint:
    'Use an IRCC-designated ECA organization. Provide the degree certificate and full transcript showing the honours classification awarded.',
  relatedLinks: [
    { label: 'ECA designated organizations', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'CRS score breakdown', href: '/guides/crs-score-breakdown' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const UAE_ORIGIN: OriginCountryContext = {
  code: 'AE',
  label: 'United Arab Emirates',
  credentialContext:
    'UAE-issued degrees often use GPA (4.0 scale) or percentage. Many expatriate applicants hold degrees from home countries; ensure the ECA matches the country where the credential was actually awarded, not the country of residence.',
  pitfalls: [
    'Submitting a UAE transcript for a degree actually earned in another country.',
    'Not verifying the UAE institution is licensed by the UAE Ministry of Education.',
    'Assuming GPA conversion determines CRS points — IRCC uses ECA-verified credential level.',
    'Missing attestation/equivalency documents where the ECA body requires them.',
  ],
  usesCgpaOrPercentage: true,
  ecaHint:
    'Confirm the country where the credential was awarded and use an IRCC-designated ECA organization for that country. UAE-issued credentials may need MOE attestation.',
  relatedLinks: [
    { label: 'ECA designated organizations', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'CRS score breakdown', href: '/guides/crs-score-breakdown' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const USA_ORIGIN: OriginCountryContext = {
  code: 'US',
  label: 'United States',
  credentialContext:
    'US degrees use GPA (4.0 scale) and semester/quarter credits. US-educated applicants usually do not need an ECA for CRS education points (Canadian-equivalent credential), but an ECA may still be beneficial in some profiles.',
  pitfalls: [
    'Assuming a US degree always requires an ECA — verify whether your program/pathway requires one.',
    'Not submitting transcripts showing the conferral date and degree awarded.',
    'Confusing credit-hours with years of study for CRS education inputs.',
    'Using a non-designated evaluator when an ECA is required.',
  ],
  usesCgpaOrPercentage: true,
  ecaHint:
    'If an ECA is required, use an IRCC-designated organization and submit the official transcript and degree certificate showing the conferral date.',
  relatedLinks: [
    { label: 'ECA designated organizations', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'CRS score breakdown', href: '/guides/crs-score-breakdown' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const CHINA_ORIGIN: OriginCountryContext = {
  code: 'CN',
  label: 'China',
  credentialContext:
    'Chinese degrees commonly use percentage grading or a GPA/4.0 scale, with a graduation certificate (毕业证) and degree certificate (学位证). IRCC awards CRS points for the ECA-verified credential level.',
  pitfalls: [
    'Submitting only the graduation certificate without the degree certificate.',
    'Not providing a certified English/French translation of the transcript and degree certificate.',
    'Assuming percentage scores map directly to CRS points — IRCC uses ECA equivalency.',
    'Not verifying the institution is recognized by the Chinese Ministry of Education.',
  ],
  usesCgpaOrPercentage: true,
  ecaHint:
    'Use an IRCC-designated ECA organization. Submit both the graduation and degree certificates with certified translations where required.',
  relatedLinks: [
    { label: 'ECA designated organizations', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'CRS score breakdown', href: '/guides/crs-score-breakdown' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const BRAZIL_ORIGIN: OriginCountryContext = {
  code: 'BR',
  label: 'Brazil',
  credentialContext:
    'Brazilian degrees (bacharelado/licenciatura, tecnólogo, etc.) commonly use a 0–10 grading scale. IRCC awards CRS points for the ECA-verified credential level, not for a grade conversion.',
  pitfalls: [
    'Submitting only a historical transcript without the final diploma (diploma de conclusão de curso).',
    'Assuming a 0–10 grade maps to a fixed Canadian equivalency — IRCC uses ECA equivalency.',
    'Not verifying the institution is recognized by the Brazilian Ministry of Education (MEC).',
    'Missing certified Portuguese-to-English/French translations where required.',
  ],
  usesCgpaOrPercentage: true,
  ecaHint:
    'Use an IRCC-designated ECA organization. Provide the diploma and transcript, with certified translations if not in English or French.',
  relatedLinks: [
    { label: 'ECA designated organizations', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'CRS score breakdown', href: '/guides/crs-score-breakdown' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const OTHER_ORIGIN: OriginCountryContext = {
  code: 'OTHER',
  label: 'Other Country',
  credentialContext:
    'For countries not explicitly listed, IRCC awards CRS education points for the ECA-verified credential level, not for any local grading-scale conversion.',
  pitfalls: [
    'Assuming your local grading scale converts automatically to Canadian equivalency.',
    'Using an evaluation service that is not IRCC-designated.',
    'Submitting incomplete transcripts or missing degree certificates.',
    'Not checking whether your country’s credentials require additional verification.',
  ],
  usesCgpaOrPercentage: false,
  ecaHint:
    'Use an IRCC-designated ECA organization and verify your country’s designated-document requirements on Canada.ca.',
  relatedLinks: [
    { label: 'ECA designated organizations', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'CRS score breakdown', href: '/guides/crs-score-breakdown' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

// ---------------------------------------------------------------------------
// Top residence countries (language tests, police, inland/outland context)
// ---------------------------------------------------------------------------

const INDIA_RESIDENCE: ResidenceCountryContext = {
  code: 'IN',
  label: 'India',
  languageTests: [
    'IELTS General Training (English) — designated by IRCC.',
    'CELPIP General (English) — where available/designated.',
    'PTE Core (English) — check current IRCC acceptance on Canada.ca.',
    'TEF Canada / TCF Canada (French) — for French-language bonus/Francophone streams.',
  ],
  policeCertificate:
    'Police clearance certificates from India can take weeks to months; order early from the relevant state/district authority and the Regional Passport Office where applicable.',
  inlandOutland:
    'Applicants residing in India typically apply outland (outside Canada) unless they already hold valid Canadian temporary status. Inland applicants must be in Canada with valid status at submission.',
  relatedLinks: [
    { label: 'PR document checklist (GCKey, ECA, language)', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'Express Entry vs PNP', href: '/guides/express-entry-vs-pnp-levels-plan' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const PHILIPPINES_RESIDENCE: ResidenceCountryContext = {
  code: 'PH',
  label: 'Philippines',
  languageTests: [
    'IELTS General Training (English).',
    'CELPIP General (English) — check availability.',
    'TEF Canada / TCF Canada (French).',
  ],
  policeCertificate:
    'Philippine police clearance (NBI or PNP clearance) processing times vary — request early and confirm which certificate IRCC accepts for your country of residence.',
  inlandOutland:
    'Most Philippine residents apply outland; inland applicants must already be in Canada on valid temporary status.',
  relatedLinks: [
    { label: 'PR document checklist (GCKey, ECA, language)', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'Express Entry vs PNP', href: '/guides/express-entry-vs-pnp-levels-plan' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const NIGERIA_RESIDENCE: ResidenceCountryContext = {
  code: 'NG',
  label: 'Nigeria',
  languageTests: [
    'IELTS General Training (English).',
    'TEF Canada / TCF Canada (French).',
  ],
  policeCertificate:
    'Nigerian police clearance certificates are obtained from the Nigeria Police Force; confirm validity periods and whether IRCC requires a specific issuing authority.',
  inlandOutland:
    'Most Nigerian residents apply outland; inland applicants must be in Canada with valid status.',
  relatedLinks: [
    { label: 'PR document checklist (GCKey, ECA, language)', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'Express Entry vs PNP', href: '/guides/express-entry-vs-pnp-levels-plan' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const UK_RESIDENCE: ResidenceCountryContext = {
  code: 'GB',
  label: 'United Kingdom',
  languageTests: [
    'IELTS General Training (English).',
    'TEF Canada / TCF Canada (French).',
  ],
  policeCertificate:
    'UK police certificates (ACRO or local police) — confirm which type IRCC accepts and the processing time.',
  inlandOutland:
    'UK residents typically apply outland unless already in Canada on valid temporary status.',
  relatedLinks: [
    { label: 'PR document checklist (GCKey, ECA, language)', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'Express Entry vs PNP', href: '/guides/express-entry-vs-pnp-levels-plan' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const UAE_RESIDENCE: ResidenceCountryContext = {
  code: 'AE',
  label: 'United Arab Emirates',
  languageTests: [
    'IELTS General Training (English).',
    'TEF Canada / TCF Canada (French).',
  ],
  policeCertificate:
    'UAE police clearance certificates (Good Conduct Certificate) are issued by emirate police authorities; confirm IRCC acceptance and validity.',
  inlandOutland:
    'UAE residents typically apply outland; inland applicants must already be in Canada on valid temporary status.',
  relatedLinks: [
    { label: 'PR document checklist (GCKey, ECA, language)', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'Express Entry vs PNP', href: '/guides/express-entry-vs-pnp-levels-plan' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const USA_RESIDENCE: ResidenceCountryContext = {
  code: 'US',
  label: 'United States',
  languageTests: [
    'IELTS General Training (English).',
    'CELPIP General (English) — widely available in the US.',
    'TEF Canada / TCF Canada (French).',
  ],
  policeCertificate:
    'US police clearance (FBI identity history summary / state police) — confirm IRCC accepts the issuing authority and validity period.',
  inlandOutland:
    'US residents may apply outland or, if already in Canada on valid status, inland.',
  relatedLinks: [
    { label: 'PR document checklist (GCKey, ECA, language)', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'Express Entry vs PNP', href: '/guides/express-entry-vs-pnp-levels-plan' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const CHINA_RESIDENCE: ResidenceCountryContext = {
  code: 'CN',
  label: 'China',
  languageTests: [
    'IELTS General Training (English).',
    'TEF Canada / TCF Canada (French).',
  ],
  policeCertificate:
    'Chinese police clearance certificates — confirm the issuing authority (Public Security Bureau) and that IRCC accepts it for your application type.',
  inlandOutland:
    'China residents typically apply outland unless already in Canada on valid temporary status.',
  relatedLinks: [
    { label: 'PR document checklist (GCKey, ECA, language)', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'Express Entry vs PNP', href: '/guides/express-entry-vs-pnp-levels-plan' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const BRAZIL_RESIDENCE: ResidenceCountryContext = {
  code: 'BR',
  label: 'Brazil',
  languageTests: [
    'IELTS General Training (English).',
    'TEF Canada / TCF Canada (French).',
  ],
  policeCertificate:
    'Brazilian police certificates (certidão de antecedentes criminais, federal/state) — confirm issuing authority and IRCC validity.',
  inlandOutland:
    'Brazil residents typically apply outland unless already in Canada on valid temporary status.',
  relatedLinks: [
    { label: 'PR document checklist (GCKey, ECA, language)', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'Express Entry vs PNP', href: '/guides/express-entry-vs-pnp-levels-plan' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

const OTHER_RESIDENCE: ResidenceCountryContext = {
  code: 'OTHER',
  label: 'Other Country',
  languageTests: [
    'IELTS General Training (English) or CELPIP General (English) — check current IRCC designation.',
    'TEF Canada / TCF Canada (French) — for French bonus/Francophone streams.',
  ],
  policeCertificate:
    'Obtain a police clearance certificate from your country of residence early; processing times and issuing authorities vary widely.',
  inlandOutland:
    'Apply outland (outside Canada) unless you already hold valid Canadian temporary status and qualify to apply inland.',
  relatedLinks: [
    { label: 'PR document checklist (GCKey, ECA, language)', href: '/guides/pr-document-checklist-gckey-eca' },
    { label: 'Express Entry vs PNP', href: '/guides/express-entry-vs-pnp-levels-plan' },
    { label: 'Express Entry calculator', href: '/calculator' },
  ],
};

// ---------------------------------------------------------------------------
// Combined country blocks (exported)
// ---------------------------------------------------------------------------

export const COUNTRY_CONTEXT: Record<string, CountryContextBlock> = {
  IN: { code: 'IN', label: 'India', origin: INDIA_ORIGIN, residence: INDIA_RESIDENCE },
  PH: { code: 'PH', label: 'Philippines', origin: PHILIPPINES_ORIGIN, residence: PHILIPPINES_RESIDENCE },
  NG: { code: 'NG', label: 'Nigeria', origin: NIGERIA_ORIGIN, residence: NIGERIA_RESIDENCE },
  GB: { code: 'GB', label: 'United Kingdom', origin: UK_ORIGIN, residence: UK_RESIDENCE },
  AE: { code: 'AE', label: 'United Arab Emirates', origin: UAE_ORIGIN, residence: UAE_RESIDENCE },
  US: { code: 'US', label: 'United States', origin: USA_ORIGIN, residence: USA_RESIDENCE },
  CN: { code: 'CN', label: 'China', origin: CHINA_ORIGIN, residence: CHINA_RESIDENCE },
  BR: { code: 'BR', label: 'Brazil', origin: BRAZIL_ORIGIN, residence: BRAZIL_RESIDENCE },
  OTHER: {
    code: 'OTHER',
    label: 'Other Country',
    origin: OTHER_ORIGIN,
    residence: OTHER_RESIDENCE,
  },
} as const;

/** Ordered list of top countries for UI select/display (OTHER last as fallback). */
export const TOP_COUNTRIES: CountryContextBlock[] = [
  COUNTRY_CONTEXT.IN,
  COUNTRY_CONTEXT.PH,
  COUNTRY_CONTEXT.NG,
  COUNTRY_CONTEXT.GB,
  COUNTRY_CONTEXT.AE,
  COUNTRY_CONTEXT.US,
  COUNTRY_CONTEXT.CN,
  COUNTRY_CONTEXT.BR,
  COUNTRY_CONTEXT.OTHER,
];

/** Lookup country context block by ISO-3166 alpha-2 code (defaults to OTHER). */
export function getCountryContext(code: string): CountryContextBlock {
  if (!code) return COUNTRY_CONTEXT.OTHER;
  return COUNTRY_CONTEXT[code.toUpperCase()] ?? COUNTRY_CONTEXT.OTHER;
}

/**
 * Origin-country context keyed by code, with OTHER fallback.
 * Use for credential/ECA guidance display; never to award CRS points.
 */
export function getOriginContext(code: string): OriginCountryContext {
  return getCountryContext(code).origin;
}

/**
 * Residence-country context keyed by code, with OTHER fallback.
 * Use for language-test / police / inland-outland guidance; never to award CRS points.
 */
export function getResidenceContext(code: string): ResidenceCountryContext {
  return getCountryContext(code).residence;
}

// ---------------------------------------------------------------------------
// Explicit guardrail: country context never awards CRS points
// ---------------------------------------------------------------------------

/**
 * Returns an empty CRS-points contribution for any country. Countries of
 * origin/residence influence context/pathways only; they must never add CRS
 * points. Throws if called to make the guardrail explicit at runtime.
 */
export function countryContextCrsPoints(): never {
  throw new Error(
    'Country of origin/residence must never award CRS points. Use country context for guidance/pathways only.',
  );
}
