import Link from 'next/link';
import { PublisherArticle } from '@/components/layout/PublisherArticle';
import { CEC_RULES_URL } from '@/lib/calculator/cec';
import { computeCrs } from '@/lib/calculator/crs-engine';
import { FST_RULES_URL } from '@/lib/calculator/fst';
import { pgwpGraduate } from '@/lib/calculator/pgwp-graduate';
import { pageMetadata } from '@/lib/page-metadata';

export const metadata = pageMetadata(
  '/methodology',
  'CRS calculator methodology',
  'Follow a graduate’s CRS estimate from inputs to total and see what MapleEntry checks and leaves open for Canadian Experience Class, Skilled Worker and Skilled Trades.',
);

function GraduateExample() {
  const { breakdown } = computeCrs(pgwpGraduate);
  const rows = [
    ['Core human capital', breakdown.coreHumanCapital],
    ['Spouse or partner', breakdown.spouseCommonLaw],
    ['Skill transferability', breakdown.skillTransferability],
    ['Additional points', breakdown.additionalPoints],
  ] as const;

  return (
    <>
      <p>
        Choose <strong>PGWP Graduate</strong> in the <Link href="/calculator">calculator</Link>.
        This sample post-graduation work permit holder is 27, single, with a two-year Canadian
        credential, English CLB 7 in each ability and one year of Canadian work without a tier premium.
        It assumes no foreign work, trade certificate, offer, nomination or sibling points.
        The second language stays at level 1 throughout and earns zero.
      </p>
      <table className="w-full text-left tabular-nums [&_td]:text-right [&_th]:py-2">
        <caption className="border-b-2 border-me-fg pb-2 text-left font-bold">PGWP Graduate · estimated CRS points</caption>
        <thead><tr><th scope="col">Factor</th><th scope="col" className="text-right">Points</th></tr></thead>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-t border-me-border">
              <th scope="row" className="font-normal">{label}</th><td>{value}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 border-me-fg font-bold">
          <tr><th scope="row">Total</th><td>{breakdown.total}</td></tr>
        </tfoot>
      </table>
      <p>
        Age contributes 110, education 98, English 68 (four abilities at 17 each) and Canadian
        work 40. The credential pairs twice, earning 13 with language and 13 with Canadian work.
        The short Canadian study selection adds 15. The permit itself earns no points.
      </p>
    </>
  );
}

export default function Methodology() {
  return (
    <PublisherArticle
      title="Calculator methodology"
      intro="The Comprehensive Ranking System (CRS) score estimates your ranking points. Programme eligibility is a separate question. MapleEntry checks parts of three Express Entry programmes even if your score is low."
      sections={[
        {
          id: 'ranking',
          title: 'How the score adds up',
          body: <>
            <p>
              The figures below describe MapleEntry’s calculator. It adds four categories for a
              maximum of 1,270 points. Compare your inputs with the{' '}
              <a href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html">IRCC scoring grid</a>{' '}
              before relying on an estimate.
            </p>
            <h3>Core human capital</h3>
            <p>
              Age, completed education, languages and labour market integration contribute up to
              570 without an accompanying partner or 530 with one. Choose the Canadian equivalent
              shown on your educational credential assessment for foreign study. Years of study alone
              cannot establish equivalency. An unspecified older education entry earns zero education points.
            </p>
            <p>
              Enter speaking, listening, reading and writing separately using Canadian Language
              Benchmarks (CLB) for English or Niveaux de compétence linguistique canadiens (NCLC)
              for French. The calculator scores each ability and caps the second language at 24
              points alone or 22 with a partner. Use the{' '}
              <Link href="/guides/clb-nclc-language-conversion-chart">conversion chart</Link> for test scores.
            </p>
            <h3>Accompanying spouse or common-law partner</h3>
            <p>
              The accompanying option switches the main applicant to the lower core scale.
              Partner education adds up to 10, first-language results up to 20 and Canadian
              work up to 10, for a separate maximum of 40.
            </p>
            <h3>Skill transferability</h3>
            <p>
              The calculator pairs education with first-language results and with Canadian work.
              It repeats those comparisons for foreign work, distinguishing one or two years from
              three or more. Foreign work earns no core points. The pairings use the lowest
              first-language level (7 or 9) and Canadian work bands of one or at least two years.
            </p>
            <p>
              Education and foreign work each contribute up to 50. A declared trade certificate
              adds 25 if all first-language abilities reach 5, rising to 50 if all reach 7.
              Together these factors stop at 100.
            </p>
            <h3>Additional points</h3>
            <p>
              An accepted Express Entry nomination fills the entire 600-point category. Otherwise,
              the calculator adds 15 for a reported qualifying sibling, 15 or 30 for short or
              long Canadian study respectively, and any French bonus.
            </p>
            <p>
              With NCLC 7 or higher throughout in French, no English test or CLB 4 or lower throughout gives 25 additional points.
              CLB 5 or higher in all four English abilities gives 50. Check mixed results with IRCC.
              See the <Link href="/guides/crs-score-breakdown">CRS breakdown</Link> and <Link href="/guides/express-entry-vs-pnp-levels-plan">program comparison</Link>.
            </p>
          </>,
        },
        {
          id: 'work',
          title: 'Work and job offers',
          body: <>
            <p>
              For labour market integration, the calculator compares two amounts and keeps the higher.
              Canadian experience earns up to 80 base points alone or 70 with a partner. With at least
              one year, the 1.3×, 1.5× and 2× occupation tiers add 20, 40 and 70 respectively.
              A reported valid job offer at those tiers is worth 50, 70 or 100. An unknown tier
              contributes no premium or offer points.
            </p>
            <p>
              For example, two Canadian years without a partner earn 53. A 1.5× experience tier
              brings that to 93. A 2× offer wins the comparison at 100, so the core calculation
              uses 100, never 193. Canadian years still count for transferability.
              Check the <a href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/high-wage.html">IRCC occupation list</a>{' '}
              before selecting a tier.
            </p>
          </>,
        },
        { id: 'example', title: 'Graduate example', body: <GraduateExample /> },
        {
          id: 'screening',
          title: 'Programme screening',
          body: <>
            <p>
              A positive overall result means at least one screen found a potential match.
              A reported shortfall means a value falls below a check. Missing evidence leaves a
              question open. Replace any example or default values with your own results, since
              displayed values can contribute to CRS and Skilled Worker points.
            </p>
            <h3>Canadian Experience Class (CEC)</h3>
            <p>
              The screen looks for at least one Canadian year and four reported first-language
              levels of 7 or higher. With enough work and complete results, a lowest level of 5
              or 6 prompts a check of the occupation category (TEER 2–3 versus 0–1). Below 5
              is a shortfall. Unconfirmed first-language defaults block a match.
              Check <a href={CEC_RULES_URL}>CEC requirements</a> for work dates, status,
              authorization, duties, hours, student work and self-employment.
            </p>
            <h3>Federal Skilled Worker (FSW)</h3>
            <p>
              This separate grid looks for 67 points, a specific secondary or higher credential,
              at least one year across Canada and abroad, and 7 in every first-language ability.
              It scores age, education, languages, work, arranged employment and adaptability.
              A CRS offer alone earns no FSW points. Separate confirmation adds 10 for arranged
              employment and 5 for adaptability.
            </p>
            <p>
              Only that confirmation and a sibling (5) count towards the 10 adaptability points
              modelled here. Other relatives, Canadian study or work by either partner and partner
              language results could change a partial assessment. Verify continuity of work,
              evidence of education and settlement funds against the{' '}
              <a href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/federal-skilled-workers.html">FSW criteria</a>.
            </p>
            <h3>Federal Skilled Trades (FST)</h3>
            <p>
              The calculator adds Canadian and foreign years and looks for at least two.
              Either language can clear the screen on its own with 5 in speaking and listening
              and 4 in reading and writing. It never combines abilities across languages.
              It treats second-language level 1 as unconfirmed. A reported shortfall can appear
              even when other results are missing.
            </p>
            <p>
              If work and language clear, a declared certificate of qualification gives a{' '}
              <strong>Conditional match</strong>. Without it, the result is{' '}
              <strong>Offer route unassessed</strong>, even with a CRS offer. The form cannot
              establish the offer terms, employers or applicable exemptions. Check the{' '}
              <a href={FST_RULES_URL}>FST criteria</a> for the trade, time window, hours,
              qualification to practise and certificate authority.
            </p>
          </>,
        },
        {
          id: 'limits',
          title: 'What remains uncertain',
          body: <>
            <p>
              The calculator cannot authenticate records, check test expiry, establish admissibility
              or decide whether a province will nominate you. Its comparison score is illustrative.
              Check <Link href="/draws">past invitation rounds</Link> for the group selected and date.
              No estimate guarantees eligibility, an invitation, admission or permanent residence.
            </p>
            <p>
              A shared calculator URL can reveal profile details such as age, education and language
              levels. Review what you entered before sending the link.
            </p>
          </>,
        },
      ]}
    />
  );
}
