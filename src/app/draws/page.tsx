import {
  advisory,
  draws,
  scoreLabel,
  dateLabel,
  countLabel,
  ircc,
  welcomeBC,
} from '@/lib/draws';
import { guides } from '@/lib/guides';
import { pageMetadata } from '@/lib/page-metadata';
import styles from './history.module.css';

export const metadata = pageMetadata(
  '/draws',
  'Canada Immigration Draws: Express Entry & BC PNP Scores',
  'Check selected Express Entry and BC PNP invitation rounds, minimum scores, tie-breaking times and selection criteria against official sources.',
);

export default function DrawPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-4xl flex-1 px-me-gutter py-8 text-me-fg [&_a]:font-semibold [&_a]:text-me-primary [&_a]:underline [&_a]:underline-offset-4 [&_a:focus-visible]:outline-me-focus"
    >
      <h1 className="font-serif text-3xl font-bold text-balance sm:text-5xl">
        Canada immigration draws and invitation scores
      </h1>
      <p className="my-4 max-w-prose text-me-fg-secondary">
        We manually check selected Express Entry and British Columbia Provincial
        Nominee Program (BC PNP) results. This partial history may omit recent
        rounds. Check the official notices before making decisions.
      </p>
      {advisory && (
        <p className="border-l-4 border-me-primary pl-3">{advisory}</p>
      )}
      <section className={styles.history}>
        <h2 className="mt-7 text-xl font-bold">Draw history</h2>
        {!draws.length ? (
          <p>No verified results are available yet.</p>
        ) : (
          <>
            <nav
              aria-label="Filter draw history"
              className="flex flex-wrap gap-x-5 text-sm"
            >
              <a id="all" href="#all">
                All draws
              </a>
              <a id="express" href="#express">
                Express Entry
              </a>
              <a id="bc" href="#bc">
                BC PNP
              </a>
            </nav>
            {draws.map((d) => (
              <article
                key={d.id}
                id={d.id}
                tabIndex={-1}
                data-programme={d.programme}
                className="grid scroll-mt-6 gap-2 border-t border-me-border py-5 target:bg-me-primary-soft sm:grid-cols-[10rem_1fr]"
              >
                <div className="text-sm font-semibold">
                  <time dateTime={d.date}>{dateLabel(d.date, true)}</time>
                  {d.programme === 'Express Entry' && (
                    <span className="ml-2 text-me-fg-secondary sm:ml-0 sm:block">
                      #{d.round} {d.time && d.time + ' UTC'}
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg leading-tight font-bold">
                    {d.programme} · {d.category}
                    {d.programme === 'BC PNP' && ' · ' + d.group}
                  </h3>
                  <p>
                    <strong className="text-me-primary">{scoreLabel(d)}</strong>{' '}
                    · {countLabel(d.invitations)}
                  </p>
                  {d.programme === 'BC PNP' && <p>{d.stream}</p>}
                  {d.criteria && <p>{d.criteria}</p>}
                  {d.programme === 'Express Entry' && d.tie && (
                    <p className="text-sm">
                      Tie-break ·{' '}
                      <time dateTime={d.tie}>
                        {dateLabel(d.tie)} at {d.tie.slice(11, 19)} UTC
                      </time>
                    </p>
                  )}
                  {d.status === 'corrected' && (
                    <p>Correction · {d.correction}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-x-4 text-sm text-me-fg-secondary">
                    <a
                      className="inline-flex min-h-[var(--me-target-min)] items-center"
                      href={d.source}
                    >
                      {d.programme === 'Express Entry'
                        ? 'IRCC round ' + d.round
                        : 'WelcomeBC results'}
                    </a>
                    <span>
                      Last verified{' '}
                      <time dateTime={d.verified}>
                        {dateLabel(d.verified, true)}
                      </time>
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </>
        )}
      </section>
      <section className="space-y-4 border-t-2 border-me-fg py-6 leading-relaxed">
        <h2 className="text-xl font-bold">How to read a draw</h2>
        <p>
          In an <a href={ircc}>Express Entry round</a>, the cutoff is the lowest
          Comprehensive Ranking System (CRS) score among invited candidates.
          Only profiles meeting that round’s requirements compete. At the
          cutoff, IRCC uses the profile submission time to break ties. Earlier
          submissions take priority.
        </p>
        <p>
          BC ranks candidates using its own points system. A provincial score
          cannot be converted to CRS. Some{' '}
          <a href={welcomeBC}>BC PNP selections</a> use wage and occupation
          requirements instead, so there may be no minimum score to report.
        </p>
        <p>
          The candidate pool, categories and number of invitations change.
          Matching a past score cannot guarantee a future invitation.
          {' '}<a href={guides.cec.href}>Compare three scores with a past CEC cutoff</a>.
        </p>
        <p>
          Use the <a href="/calculator">CRS calculator</a>, compare{' '}
          <a href={guides.pathways.href}>Express Entry and PNP pathways</a> or
          check the <a href={guides.language.href}>language conversion chart</a>
          .
        </p>
      </section>
    </main>
  );
}
