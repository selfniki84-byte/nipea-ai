import { RelatedGuides } from '@/components/guides/GuideDiscovery';
import { CalculatorCta, GuideHeader, GuideMain, guideLinkClass } from '@/components/guides/GuideShell';
import { guides } from '@/lib/guides';
import { pageMetadata } from '@/lib/page-metadata';
import { getSiteUrl } from '@/lib/site-url';

const title = 'How Much Can CLB 9 Improve Your CRS Score?';
const description = 'Compare two English retests worth 82 and 31 CRS points. See how a single CLB 8 affects education and foreign work points with an accompanying spouse.';
const path = guides.clb.href;
export const metadata = pageMetadata(path, title, description);

const url = getSiteUrl() + path;
const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Article', headline: title, description, url },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'All guides', item: getSiteUrl() + '/guides' },
      { '@type': 'ListItem', position: 2, name: title, item: url },
    ] },
  ],
};


function Comparison({ caption, columns, rows }: { caption: string; columns: string[]; rows: string[][] }) {
  return (
    <table className="w-full text-left text-sm [&_tr]:border-b [&_tr]:border-me-border [&_th]:pr-2 [&_td]:py-3">
      <caption className="pb-2 text-left font-semibold">{caption}</caption>
      <thead><tr>{columns.map(c => <th scope="col" key={c}>{c}</th>)}</tr></thead>
      <tbody>{rows.map(([factor, ...cells]) => (
        <tr key={factor}><th scope="row">{factor}</th>{cells.map((cell, i) => <td key={columns[i+1]}>{cell}</td>)}</tr>
      ))}</tbody>
    </table>
  );
}

export default function ClbGuide() {
  return (
    <GuideMain>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <GuideHeader title={title} subtitle="One writing improvement adds 31 points in our second example. Raising speaking instead adds just three. The difference comes from how your lowest result interacts with education and work." />
      <article className="space-y-5 leading-relaxed [&_h2]:text-me-section-title">
        <nav aria-label="On this page" className="flex flex-wrap gap-x-6">
          <a className={guideLinkClass + ' py-3'} href="#levels">CLB levels</a>
          <a className={guideLinkClass + ' py-3'} href="#examples">Two retests</a>
          <a className={guideLinkClass + ' py-3'} href="#plan">Plan a comparison</a>
        </nav>
        <h2 id="levels">Start with four numbers</h2>
        <p>CLB 9 means level nine on the Canadian Language Benchmarks scale for an English ability. Use the <a className={guideLinkClass} href="/guides/clb-nclc-language-conversion-chart">language conversion chart</a> separately for speaking, listening, reading and writing. A test band or overall average cannot substitute for those four entries.</p>
        <Comparison caption="First official language points per ability" columns={['Accompanying spouse', 'CLB 8', 'CLB 9', 'CLB 10+']}
          rows={[['Without', '23', '31', '34'], ['With', '22', '29', '32']]} />
        <p>Multiply only if all four levels match. The move from 9 to 10 adds three core points per changed ability in either column. It does not unlock another education or foreign work language tier. Compare that with taking the last 8 to 9 when the other three are already 9.</p>
        <p>Skill transferability rewards combinations of qualifications. With at least 7 in every ability but one or more below 9, the language pairings use a lower tier. Reach 9 in all four and both pairings can rise together.</p>
        <h2 id="examples">Two retests with different starting points</h2>
        <p>Both principal applicants are 27. Assume valid assessed foreign credentials, qualifying full-time skilled work abroad, no Canadian work or study, no trade certificate, offer, second language points, sibling points, nomination or other additions. English is first. Each comparison holds the date, age, partner and experience fixed.</p>
        <p><strong>A · Single, master’s equivalent, three years abroad.</strong> Speaking, listening, reading and writing each move from 8 to 9. Age 110 and education 135 stay fixed. Language rises from 4 × 23 to 4 × 31. Education paired with language rises from 25 to 50 and foreign work paired with language from 25 to 50.</p>
        <p><strong>B · Accompanying spouse, one four-year bachelor’s equivalent, one year abroad.</strong> Speaking, listening and reading stay at 9. Writing moves from 8 to 9. The spouse has a bachelor’s equivalent, English 7 in every ability, no Canadian work and no other factors, giving 8 + 4 × 3 = 20 throughout. Principal age 100 and education 112 stay fixed. Language changes from 3 × 29 + 22 to 4 × 29. Each pairing moves from 13 to 25.</p>
        <Comparison caption="CRS points before and after each retest" columns={['Factor', 'A · Single', 'B · With spouse']}
          rows={[
            ['Age', '110', '100'], ['Education', '135', '112'], ['Language', '92 → 124', '109 → 116'],
            ['Spouse', '0', '20'], ['Education + language', '25 → 50', '13 → 25'],
            ['Foreign work + language', '25 → 50', '13 → 25'], ['Total', '387 → 469', '367 → 398'],
            ['Gain', '+82', '+31'],
          ]} />
        <p>Education and foreign work each have a 50-point ceiling across their pairings, with 100 overall for transferability. Canadian work may already use some of that room. A reaches both ceilings. B has lower pairing values even after the retest. Comparing A with B cannot isolate a marriage effect because their credentials, work and starting scores differ too.</p>
        <p><strong>What if B raised speaking to 10 instead?</strong> Writing would still be 8. Only the three extra core points would appear, for 370.</p>
        <p><strong>Does every last 8 produce 31 points?</strong> No. Check the other three levels, education tier, years abroad and remaining room under each cap. A larger ranking estimate alone cannot establish program eligibility or an invitation.</p>
        <h2 id="plan">Before you book another test</h2>
        <ol className="list-decimal space-y-3 pl-5">
          <li>Record your current four benchmarks and confirm the accompanying spouse setting in the <a className={guideLinkClass} href="/calculator">calculator</a>.</li>
          <li>Write down core, spouse, transferability and additional points separately. Read the <a className={guideLinkClass} href="/methodology">methodology</a> for model limits.</li>
          <li>Change just one ability first. Compare the result with all four at target. For a real result enter all four actual levels, including any decreases.</li>
          <li>Reconcile the differences against the <a className={guideLinkClass} href="/guides/crs-score-breakdown">CRS breakdown</a> and current official grid before weighing retest cost and timing.</li>
        </ol>
        <p>Rules last reviewed: 17 December 2026. Check the <a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html">IRCC scoring grid</a> and <a className={guideLinkClass} href="https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-application-management-system/current.html">Ministerial Instructions</a>. This comparison is educational and cannot provide legal or immigration advice.</p>
      </article>
      <RelatedGuides current="clb"><CalculatorCta nested /></RelatedGuides>
    </GuideMain>
  );
}
