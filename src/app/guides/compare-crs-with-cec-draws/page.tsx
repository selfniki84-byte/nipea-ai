import { RelatedGuides } from '@/components/guides/GuideDiscovery';
import { CalculatorCta, GuideHeader, GuideMain, guideLinkClass } from '@/components/guides/GuideShell';
import { CEC_RULES_URL } from '@/lib/calculator/cec';
import { countLabel, dateLabel, draws, ircc } from '@/lib/draws';
import { guides } from '@/lib/guides';
import { pageMetadata } from '@/lib/page-metadata';
import { getSiteUrl } from '@/lib/site-url';

const title = 'How to Compare Your CRS Score With Past CEC Draws';
const description = 'Work through Canadian Experience Class round 458. Compare scores above, at and below the cutoff and check the profile submission time for a tie.';
const path = guides.cec.href;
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

export default function CecComparison() {
  const round = draws.find(d => d.programme === 'Express Entry' && d.round === 458);
  if (!round || round.programme !== 'Express Entry' || round.category !== 'Canadian Experience Class'
    || typeof round.score !== 'number' || !round.tie || !('verified' in round)) {
    throw new Error('Review the CEC case study before publishing a changed snapshot.');
  }
  const { score, tie } = round;
  return (
    <GuideMain>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <GuideHeader title={title} subtitle="Subtract the historical cutoff from your Comprehensive Ranking System (CRS) score. If the difference is zero, check when you submitted your profile. First make sure the round was for the Canadian Experience Class (CEC)." />
      <article className="space-y-5 leading-relaxed [&_h2]:text-me-section-title [&_li]:mb-3">
        <nav aria-label="On this page" className="flex flex-wrap gap-x-6">
          <a className={guideLinkClass + ' py-3'} href="#round">Round 458</a>
          <a className={guideLinkClass + ' py-3'} href="#compare">Three scores</a>
          <a className={guideLinkClass + ' py-3'} href="#repeat">Your comparison</a>
        </nav>
        <h2>Which rounds belong in your comparison?</h2>
        <p>A CEC draw is a program-specific Express Entry invitation round for CEC candidates. Start with the <a className={guideLinkClass} href={CEC_RULES_URL}>official CEC requirements</a>. A ranking score alone cannot show that your work experience or language results qualify.</p>
        <p>Read the round label before copying the number. General rounds can include several programs. Category-based rounds apply a category test, such as an occupation requirement. A Provincial Nominee Program round is program-specific too, but selects nominees. Even if you meet more than one set of conditions, keep separate comparison lists.</p>
        <h2 id="round">One historical CEC round</h2>
        <p>This December 2026 example is the only CEC round in our reviewed snapshot. It cannot establish a trend. The invitation count tells you how many invitations IRCC issued. The cutoff is the lowest invited score. Neither tells you how many people tied there.</p>
        <table className="w-full table-fixed text-left text-sm [&_tr]:border-b [&_tr]:border-me-border [&_th]:pr-3 [&_td]:py-3">
          <caption className="pb-2 text-left font-semibold">IRCC round {round.round} · verified {dateLabel(round.verified, true)}</caption>
          <tbody>
            <tr><th scope="row">Round type</th><td>{round.category}</td></tr>
            <tr><th scope="row">Draw date</th><td>{dateLabel(round.date, true)}</td></tr>
            <tr><th scope="row">Issued</th><td>{countLabel(round.invitations)}</td></tr>
            <tr><th scope="row">Minimum CRS</th><td>{score}</td></tr>
            <tr><th scope="row">Tie-breaking time</th><td><time dateTime={tie}>{dateLabel(tie)} at {tie.slice(11, 19)} UTC</time></td></tr>
            <tr><th scope="row">Official source</th><td><a className={guideLinkClass} href={round.source}>Round {round.round} instructions</a></td></tr>
          </tbody>
        </table>
        <h2 id="compare">Three scores against the same cutoff</h2>
        <ul className="list-disc pl-5">
          <li><strong>{score + 5} (+5).</strong> Five points above the minimum. This clears the historical score comparison. A profile created after the draw could never have competed in it.</li>
          <li><strong>{score} (even).</strong> Earlier profile submissions take priority at the cutoff. Imagine two otherwise eligible profiles submitted one minute either side of the time above. The earlier one falls before the tie boundary and the later one misses it. Comparing calendar dates alone would hide that difference.</li>
          <li><strong>{score - 5} (−5).</strong> Five points short in this round. An earlier submission cannot close a score gap. This result says nothing about the minimum in the next round.</li>
        </ul>
        <h2 id="repeat">Build a comparison you can repeat</h2>
        <ol className="list-decimal pl-5">
          <li>Choose your question. For a past result, reconstruct your score on the draw date. For a planning exercise, label your current <a className={guideLinkClass} href="/calculator">CRS estimate</a> with today’s date. Keep later test results out of a historical reconstruction.</li>
          <li>Open the <a className={guideLinkClass} href="/draws#express">Express Entry tracker</a>. Copy only CEC rows. Check the <a className={guideLinkClass} href={ircc}>IRCC rounds list</a> for missing dates and open each round’s instructions.</li>
          <li>Write one line per round with its number, date, invitation count, cutoff and your signed difference. For a zero, compare the profile submission timestamp in UTC. If you only know the day, mark the tie unresolved.</li>
          <li>Keep your observations separate from your next decision. A larger invitation count alone cannot tell you whether the cutoff will fall. The competing profiles can change too.</li>
        </ol>
        <p>If the result surprises you, check your dates and <a className={guideLinkClass} href="/guides/crs-score-breakdown#improve">compare possible score changes</a> before changing plans. No historical margin guarantees an invitation to apply.</p>
      </article>
      <RelatedGuides current="cec"><CalculatorCta nested /></RelatedGuides>
    </GuideMain>
  );
}
