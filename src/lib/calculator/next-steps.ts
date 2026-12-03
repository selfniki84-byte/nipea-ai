/**
 * @fileoverview Next-steps generator for the Canada PR / Express Entry calculator.
 *
 * Rule-set assumptions (reviewed 2026-12-03):
 * - Prioritized, actionable "Next Steps" list generated from CRS score bands, eligibility
 *   flags, job-offer/LMIA status, French proficiency, PNP status, and baseline readiness
 *   (GCKey, ECA, language test results, reference letters).
 * - CRS score bands are estimates: below ~400 (low), ~400–450 (moderate), ~450–500
 *   (competitive-ish), 500+ (strong) relative to a reference Express Entry draw cutoff
 *   (default 500; verify latest draw cutoff on Canada.ca).
 * - PNP nomination = 600 CRS points context; provincial streams are province-specific and
 *   NOT encoded here — verify with the relevant province and Canada.ca.
 * - Late-2026 job-offer / LMIA rule assumptions: a valid LMIA-backed job offer can add CRS
 *   points (TEER 0 = 200, other eligible TEER = 50); LMIA validity criteria change
 *   frequently — verify on Canada.ca.
 * - French-language / Francophone bonus (e.g., CLB/NCLC 7+ across abilities) may carry up
 *   to 50 additional CRS points and Francophone-targeted draw/stream context — verify on
 *   Canada.ca.
 * - 2027–2029 Immigration Levels Plan: ~380,000 annual PR target, regional/PNP/Francophone
 *   emphasis, temporary-to-PR transition measures. Planning targets, not guarantees.
 *
 * This is NOT legal or immigration advice — verify rules on Canada.ca. All outputs are
 * estimates requiring verification before any immigration decision is made.
 */

import type {
  CrsInputs,
  CrsResult,
  LanguageAbility,
} from './types';
import type { ExpressEntryFlags } from './eligibility';

/** Last-reviewed date for the rule set encoded in this module (kept in sync with crs-engine.ts). */
export const LAST_REVIEWED = '2026-12-03';

/** Non-legal disclaimer included in every next-steps result. */
export const DISCLAIMER =
  'Not legal or immigration advice — verify rules on Canada.ca.';

/** CRS score band labels used to prioritize steps. */
export type CrsBand = 'low' | 'moderate' | 'competitive' | 'strong';

/** A single actionable next step. */
export interface NextStep {
  /** Short action title. */
  title: string;
  /** Detailed guidance. */
  description: string;
  /** Priority: 1 = highest, larger = lower priority. */
  priority: number;
  /** Category for grouping/filtering (e.g., 'language', 'documents', 'pathways'). */
  category: string;
  /** Whether this step is conditional on a flag being true. */
  conditional?: boolean;
}

/** Metadata/notes included in the returned structure. */
export interface NextStepsMetadata {
  disclaimer: string;
  lastReviewed: string;
  crsBand: CrsBand;
  crsScore: number;
  referenceCutoff?: number;
  eligible: boolean;
  assumptions: string[];
}

/** Output of generateNextSteps. */
export interface NextStepsResult {
  steps: NextStep[];
  metadata: NextStepsMetadata;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Determine CRS band from score and reference cutoff. */
function crsBand(score: number, referenceCutoff?: number): CrsBand {
  const cutoff = referenceCutoff ?? 500;
  if (score >= cutoff) return 'strong';
  if (score >= cutoff - 50) return 'competitive';
  if (score >= cutoff - 100) return 'moderate';
  return 'low';
}

/** Effective CLB = lowest ability across speaking/listening/reading/writing. */
function effectiveClb(ability: LanguageAbility): number {
  return Math.min(ability.speaking, ability.listening, ability.reading, ability.writing);
}

/** Whether French is strong (CLB/NCLC 7+ across all four abilities). */
function strongFrench(ability: LanguageAbility): boolean {
  return effectiveClb(ability) >= 7;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate a prioritized, actionable "Next Steps" list based on CRS score bands,
 * eligibility flags, job-offer/LMIA status, French proficiency, PNP status, and baseline
 * readiness (GCKey, ECA, language test results, reference letters).
 *
 * Pure, deterministic, and non-empty: always returns at least one step plus metadata.
 *
 * @param crsResult - CRS computation result (from crs-engine.ts).
 * @param inputs - Raw calculator inputs (from types.ts).
 * @param flags - Express Entry eligibility flags (from eligibility.ts).
 * @returns Next steps and metadata including disclaimer and rule-review date.
 */
export function generateNextSteps(
  crsResult: CrsResult,
  inputs: CrsInputs,
  flags: ExpressEntryFlags,
): NextStepsResult {
  const { total, referenceCutoff, assumptions } = crsResult;
  const band = crsBand(total, referenceCutoff);
  const maritalIsSpouse = inputs.maritalStatus === 'spouse-common-law' && !!inputs.spouse;

  const steps: NextStep[] = [];

  // ---- Tier 1: eligibility / CRS score foundation (always relevant) ----
  if (!flags.eligible) {
    steps.push({
      title: 'Confirm Express Entry baseline eligibility before creating a profile',
      description:
        'You do not currently appear to meet FSW, CEC, or FST baseline estimates. Review which program fits your profile (skilled work experience, language, education, trade qualification) and address any gaps (e.g., gain eligible Canadian work experience, improve language results, or obtain a certificate of qualification) before registering.',
      priority: 1,
      category: 'eligibility',
    });
  } else {
    steps.push({
      title: 'Confirm which Express Entry program you qualify under (FSW / CEC / FST)',
      description:
        `You appear potentially eligible via: ${flags.programs.fsw ? 'FSW ' : ''}${flags.programs.cec ? 'CEC ' : ''}${flags.programs.fst ? 'FST' : ''}. Verify program-specific requirements (work experience, language, education, trade qualification) on Canada.ca before submitting a profile.`,
      priority: 1,
      category: 'eligibility',
    });
  }

  // ---- Tier 2: CRS score band guidance ----
  if (band === 'low') {
    steps.push({
      title: 'Improve your CRS score before entering the pool',
      description:
        `Your estimated CRS score is ${total}, below the competitive band (reference cutoff ~${referenceCutoff ?? 500}). Focus on high-impact gains first: language test results (CLB), education credentials (ECA), Canadian work experience, and a valid job offer or provincial nomination.`,
      priority: 2,
      category: 'crs-score',
    });
  } else if (band === 'moderate') {
    steps.push({
      title: 'Strengthen your CRS profile to reach the competitive band',
      description:
        `Your estimated CRS score is ${total}. Targeted improvements — higher language CLB, additional education credentials, or a job offer / provincial nomination — can move you toward the reference cutoff (~${referenceCutoff ?? 500}).`,
      priority: 2,
      category: 'crs-score',
    });
  } else if (band === 'competitive') {
    steps.push({
      title: 'Prepare your Express Entry profile for submission',
      description:
        `Your estimated CRS score is ${total}, near the reference cutoff (~${referenceCutoff ?? 500}). Gather all documents (language results, ECA, reference letters, proof of funds) so you can submit promptly when ready.`,
      priority: 2,
      category: 'crs-score',
    });
  } else {
    steps.push({
      title: 'Your CRS score is strong; proceed to profile submission',
      description:
        `Your estimated CRS score is ${total} (at or above reference cutoff ~${referenceCutoff ?? 500}). Prepare your complete Express Entry profile and supporting documents, and monitor Express Entry draws on Canada.ca.`,
      priority: 2,
      category: 'crs-score',
    });
  }

  // ---- Tier 3: language ----
  if (flags.language.belowMinFirstLanguage) {
    steps.push({
      title: 'Retake your first-official-language test',
      description:
        'Your first language shows CLB < 4 in at least one ability, which does not meet the common Express Entry minimum language threshold. Retake the test (IELTS/CELPIP for English; TEF Canada/TCF Canada for French) and aim for CLB 7+ across all four abilities where your program requires it.',
      priority: 3,
      category: 'language',
      conditional: true,
    });
  } else if (!flags.language.meetsMinFirstLanguage) {
    steps.push({
      title: 'Improve first-language results to CLB 7+ where possible',
      description:
        'Higher first-language CLB (7+) significantly increases CRS points and strengthens eligibility. Consider retaking your language test if results are below CLB 7 in any ability.',
      priority: 4,
      category: 'language',
      conditional: true,
    });
  }

  if (flags.pathways.francophoneBonus && strongFrench(inputs.secondLanguage)) {
    steps.push({
      title: 'Leverage strong French proficiency for Francophone bonus / streams',
      description:
        'Your French shows CLB/NCLC 7+ across all four abilities. This may qualify you for CRS French-language bonus points (up to 50) and Francophone-targeted Express Entry draws or provincial streams. Document your French results and verify Francophone pathway criteria on Canada.ca.',
      priority: 3,
      category: 'language',
      conditional: true,
    });
  } else if (effectiveClb(inputs.secondLanguage) >= 5) {
    steps.push({
      title: 'Consider improving second-language French/English for extra CRS points',
      description:
        'Second-language ability can add CRS points and support Francophone or bilingual pathway eligibility. Verify exact second-language point banding on Canada.ca.',
      priority: 5,
      category: 'language',
      conditional: true,
    });
  }

  // ---- Tier 4: job offer / LMIA ----
  if (inputs.hasValidJobOffer && !inputs.jobOfferNocTeer) {
    steps.push({
      title: 'Validate your job offer / LMIA and NOC TEER',
      description:
        'You indicated a valid job offer but did not specify the NOC TEER. CRS additional points depend on TEER (TEER 0 = 200 pts; other eligible TEER = 50 pts) and a valid LMIA-backed offer meeting IRCC criteria. Confirm the NOC TEER and LMIA status on Canada.ca and with your employer.',
      priority: 3,
      category: 'job-offer',
      conditional: true,
    });
  } else if (inputs.hasValidJobOffer) {
    steps.push({
      title: 'Confirm LMIA-backed job offer details for CRS points',
      description:
        `A valid LMIA-backed job offer (NOC TEER ${inputs.jobOfferNocTeer ?? 'unspecified'}) can add CRS additional points. Keep your offer letter, LMIA, and NOC TEER documentation ready for your profile and any future invitation to apply.`,
      priority: 3,
      category: 'job-offer',
      conditional: true,
    });
  } else {
    steps.push({
      title: 'Explore a valid job offer or LMIA-supported employment',
      description:
        'You do not have a valid job offer recorded. A genuine LMIA-backed job offer can add meaningful CRS points and improve invitations prospects. Research Canadian employers in your occupation and verify LMIA requirements on Canada.ca.',
      priority: 4,
      category: 'job-offer',
      conditional: true,
    });
  }

  // ---- Tier 5: PNP / provincial ----
  if (flags.pathways.pnpNomination600) {
    steps.push({
      title: 'Use your provincial nomination (600 CRS points)',
      description:
        'A provincial nomination adds 600 CRS points, effectively guaranteeing an invitation in a subsequent draw. Complete your Express Entry profile and submit your permanent residence application through the nominated stream; verify stream requirements with the province and Canada.ca.',
      priority: 2,
      category: 'pathways',
      conditional: true,
    });
  } else if (flags.pathways.pnpCheck) {
    steps.push({
      title: 'Check provincial nominee program (PNP) streams',
      description:
        "You are not yet provincially nominated. PNP/regional streams align with the 2027–2029 Immigration Levels Plan emphasis and can add 600 CRS points upon nomination. Review province-specific streams (e.g., Ontario, BC, Alberta, Manitoba, Atlantic) on Canada.ca and each province's website.",
      priority: 3,
      category: 'pathways',
      conditional: true,
    });
  }

  // ---- Tier 6: baseline readiness documents ----
  steps.push({
    title: 'Set up your IRCC account (GCKey or Sign-In Partner)',
    description:
      'Create or recover your GCKey / Sign-In Partner credential so you can submit an Express Entry profile and receive an invitation to apply. Keep your credentials secure; do not share them.',
    priority: 4,
    category: 'documents',
  });

  steps.push({
    title: 'Obtain an Educational Credential Assessment (ECA)',
    description:
        'If your education was completed outside Canada, get an ECA from a designated organization to verify your foreign credential is equivalent to a Canadian one. An ECA is required for FSW and contributes to CRS education points.',
    priority: 4,
    category: 'documents',
    conditional: inputs.educationLevel !== 'none',
  });

  steps.push({
    title: 'Secure valid language test results',
    description:
      'Ensure your IELTS/CELPIP (English) or TEF Canada/TCF Canada (French) results are valid (generally within 2 years) and cover all four abilities. Enter your actual CLB levels, not self-assessed levels.',
    priority: 4,
    category: 'documents',
  });

  steps.push({
    title: 'Gather reference letters for work experience',
    description:
        'Collect detailed reference letters from employers covering job title, duties (matching your NOC TEER), hours per week, and duration. Reference letters support both eligibility (skilled work experience) and CRS points.',
    priority: 5,
    category: 'documents',
  });

  if (inputs.hasValidJobOffer) {
    steps.push({
      title: 'Keep job offer / LMIA documentation current',
      description:
        'Maintain a copy of your job offer letter, LMIA (if applicable), and proof of employment. These may be required at profile submission and after an invitation to apply.',
      priority: 5,
      category: 'documents',
      conditional: true,
    });
  }

  if (maritalIsSpouse) {
    steps.push({
      title: 'Prepare spouse / common-law partner documents',
      description:
        'If applying with a spouse or common-law partner, gather their language results, education (ECA if foreign), and Canadian work experience documents. Spouse factors affect CRS points and eligibility.',
      priority: 5,
      category: 'documents',
      conditional: true,
    });
  }

  // ---- Tier 7: edge cases ----
  if (flags.edgeCases.age47Plus) {
    steps.push({
      title: 'Note: age 47+ — FSW age points are 0',
      description:
        'At age 47 or older, FSW age points are 0 under the 67-point grid. Consider pathways less dependent on age points (e.g., CEC with strong Canadian experience, PNP, or a valid job offer), and verify current rules on Canada.ca.',
      priority: 5,
      category: 'edge-case',
      conditional: true,
    });
  }

  if (flags.edgeCases.marriedVsSingle) {
    steps.push({
      title: 'Account for spouse/common-law differences in CRS',
      description:
        'Applying with a spouse changes the CRS grid (lower maximums in some blocks, but spouse points can be added). Model both with-spouse and single scenarios if your situation may change.',
      priority: 5,
      category: 'edge-case',
      conditional: true,
    });
  }

  if (flags.edgeCases.jobOfferLmia && !inputs.hasValidJobOffer) {
    // handled in Tier 4; no duplicate step needed
  }

  // ---- Deduplicate and sort by priority ----
  const seen = new Set<string>();
  const uniqueSteps = steps.filter((s) => {
    if (seen.has(s.title)) return false;
    seen.add(s.title);
    return true;
  });
  uniqueSteps.sort((a, b) => a.priority - b.priority || a.title.localeCompare(b.title));

  // Ensure non-empty output.
  if (uniqueSteps.length === 0) {
    uniqueSteps.push({
      title: 'Review your Express Entry profile and documents',
      description:
        'Confirm your inputs, CRS score, and eligibility flags, then prepare your profile and supporting documents for submission. Verify all rules on Canada.ca.',
      priority: 1,
      category: 'general',
    });
  }

  return {
    steps: uniqueSteps,
    metadata: {
      disclaimer: DISCLAIMER,
      lastReviewed: LAST_REVIEWED,
      crsBand: band,
      crsScore: total,
      referenceCutoff,
      eligible: flags.eligible,
      assumptions,
    },
  };
}
