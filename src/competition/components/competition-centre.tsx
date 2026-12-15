import Link from "next/link";
import { ArrowDownToLine, ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Locale } from "@/i18n/routes";
import type { CompetitionFeed } from "../cache";
import { officialCalendarUrl, type TeamMapping } from "../mapping";
import { calendarPath, competitionPath, competitionViews, type CompetitionFilters } from "../routes";
import type { Competition, CompetitionData, Match } from "../schema";
import {
  chronological, matchStatus, opponentOf, sideOf, summarizeTeam, teamMatches, teamOverview, type TeamSummary,
} from "../statistics";
import { competitionMessages } from "./messages";
import { FormStrip, MatchDate, MatchVenue, Score, Scoreboard, SourceNote } from "./primitives";
import styles from "./competition.module.css";

type CentreData = { locale: Locale; data: CompetitionData; now: number };
type CentreProps = {
  locale: Locale; feed: CompetitionFeed; mapping: TeamMapping; now: number;
  filters: CompetitionFilters; resource?: string;
};

function Empty({ children }: { children: string }) {
  return <p className={styles.empty}>{children}</p>;
}

function MatchRows({ matches, locale, teamId, now, filters, link = true }: {
  matches: readonly Match[]; locale: Locale; teamId: number; now: number; filters: CompetitionFilters; link?: boolean;
}) {
  const t = competitionMessages(locale);
  if (!matches.length) return <Empty>{t.noMatches}</Empty>;
  return <ul className={styles.matchList}>{matches.map((match) => (
    <li key={match.id}>
      <div className={styles.matchText}>
        <p className="label">{t[sideOf(match, teamId)]} · {t[matchStatus(match, now)]}</p>
        <strong>{match.home.name} – {match.away.name}</strong>
        <span><MatchDate match={match} locale={locale} /><MatchVenue match={match} locale={locale} /></span>
      </div>
      <Score match={match} now={now} />
      {link && <Link href={competitionPath(locale, filters, match.id)} prefetch={false} aria-label={`${t.details} · ${match.home.name} – ${match.away.name}`}><ArrowUpRight size={19} aria-hidden /></Link>}
    </li>
  ))}</ul>;
}

function Metrics({ metrics }: { metrics: [string, React.ReactNode][] }) {
  return <dl className={styles.metrics}>{metrics.map(([name, value]) => (
    <div key={name}><dt className="label">{name}</dt><dd>{value ?? "—"}</dd></div>
  ))}</dl>;
}

function CompetitionOverview({ locale, data, now }: CentreData) {
  const t = competitionMessages(locale);
  const { mapping, season } = data;
  const { next, recent, standing, current, form } = teamOverview(data, now);
  const filters = { season, view: "matches" } as const;
  const detail = (match: Match) => competitionPath(locale, filters, match.id);
  return (
    <>
      <div className={styles.scoreGrid}>
        {next[0] ? <Scoreboard locale={locale} match={next[0]} teamId={mapping.teamId} now={now} heading={t.next} href={detail(next[0])} />
          : <section className={styles.emptyScore}><h2>{t.next}</h2><Empty>{t.noFixtures}</Empty></section>}
        {recent ? <Scoreboard locale={locale} match={recent} teamId={mapping.teamId} now={now} heading={t.result} href={detail(recent)} />
          : <section className={styles.emptyScore}><h2>{t.result}</h2><Empty>{t.noResult}</Empty></section>}
      </div>
      {current && <section className={styles.block}>
        <p className="label">{t.current} · {t[current.half]}</p>
        <h2>{current.name}</h2>
        <Metrics metrics={[[t.rank, standing?.rank], [t.played, standing?.played], [t.points, standing?.points],
          [t.form, <FormStrip key="form" locale={locale} games={form.recent} />]]} />
      </section>}
      <section className={styles.block}>
        <h2>{t.upcoming}</h2>
        {next.length ? <MatchRows matches={next.slice(0, 3)} locale={locale} teamId={mapping.teamId} now={now} filters={filters} /> : <Empty>{t.noFixtures}</Empty>}
      </section>
    </>
  );
}

export function CompetitionBrief({ locale, feed, now }: { locale: Locale; feed: CompetitionFeed; now: number }) {
  const t = competitionMessages(locale);
  return <section className={styles.brief} aria-labelledby="competition-preview">
    <div className={styles.briefHeader}>
      <h2 id="competition-preview">{t.title}</h2>
      <a href={competitionPath(locale)}>{t.title} <ArrowUpRight size={16} aria-hidden /></a>
    </div>
    <SourceNote locale={locale} feed={feed} />
    {feed.data ? <CompetitionOverview locale={locale} data={feed.data} now={now} /> : <Empty>{t.unavailableNote}</Empty>}
    <div className={styles.demoBoundary}><h2>{t.demoHeading}</h2><p>{t.demoNote}</p></div>
  </section>;
}

function Filters({ locale, data, filters }: { locale: Locale; data: CompetitionData; filters: CompetitionFilters }) {
  const t = competitionMessages(locale);
  return <form className={styles.filters} action={competitionPath(locale)} method="get">
    <input type="hidden" name="view" value={filters.view} />
    <label htmlFor="nbb-season">{t.season}</label>
    <select id="nbb-season" name="season" defaultValue={filters.season}>
      {data.mapping.seasons.map((season) => <option key={season}>{season}</option>)}
    </select>
    <label htmlFor="nbb-competition">{t.phase}</label>
    <select id="nbb-competition" name="competition" defaultValue={filters.competition ?? ""}>
      <option value="">{t.allCompetitions}</option>
      {data.competitions.map(({ id, half, number }) => {
        const multiple = data.competitions.filter((competition) => competition.half === half).length > 1;
        return <option key={id} value={id}>{t[half]}{multiple ? ` · ${number}` : ""}</option>;
      })}
    </select>
    {filters.view === "matches" && <>
      <label htmlFor="nbb-side">{t.side}</label>
      <select id="nbb-side" name="side" defaultValue={filters.side ?? ""}>
        <option value="">{t.all}</option><option value="home">{t.home}</option><option value="away">{t.away}</option>
      </select>
    </>}
    <button type="submit">{t.apply}</button>
  </form>;
}

function MatchView({ locale, data, now, filters, competitions }: CentreData & { filters: CompetitionFilters; competitions: Competition[] }) {
  const t = competitionMessages(locale);
  const teamId = data.mapping.teamId;
  const matches = chronological(teamMatches(competitions.flatMap(({ matches }) => matches), teamId))
    .filter((match) => !filters.side || sideOf(match, teamId) === filters.side);
  const scheduled = matches.filter((match) => matchStatus(match, now) === "scheduled");
  const history = matches.filter((match) => matchStatus(match, now) !== "scheduled").reverse();
  return <div className={styles.columns}>
    <section className={styles.block}><h2>{t.upcoming}</h2><MatchRows matches={scheduled} locale={locale} now={now} teamId={teamId} filters={filters} /></section>
    <section className={styles.block}><h2>{t.matches}</h2><MatchRows matches={history} locale={locale} now={now} teamId={teamId} filters={filters} /></section>
  </div>;
}

function Standings({ locale, competitions, teamId }: { locale: Locale; competitions: Competition[]; teamId: number }) {
  const t = competitionMessages(locale);
  return <>{competitions.map((competition) => (
    <section className={styles.block} key={competition.id}>
      <p className="label">{t[competition.half]}</p><h2>{competition.name}</h2>
      {competition.standings.length > 0 && competition.standings.every(({ played }) => played === 0) && <p className={styles.note}>{t.provisional}</p>}
      <div className={styles.tableScroll} tabIndex={0} role="region" aria-label={competition.name}>
        <table className={styles.table}>
          <caption className="sr-only">{t.table} · {competition.name}</caption>
          <thead><tr>{[t.rank, t.teamName, t.played, t.points, t.won, t.lost, t.drawn, t.scored, t.conceded, t.differential].map((name) =>
            <th key={name} scope="col">{name}</th>)}</tr></thead>
          <tbody>{competition.standings.map((row) => (
            <tr key={row.id} data-own={row.id === teamId ? true : undefined}>
              <td>{row.rank ?? "—"}</td><th scope="row">{row.name}</th>
              {[row.played, row.points, row.won, row.lost, row.drawn, row.scored, row.conceded, row.differential].map((value, index) => (
                <td key={index}>{value ?? "—"}</td>
              ))}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  ))}</>;
}

function recordLine(summary: Pick<TeamSummary, "wins" | "losses" | "draws">, locale: Locale) {
  const t = competitionMessages(locale);
  return `${summary.wins} ${t.winShort} · ${summary.losses} ${t.lossShort}${summary.draws ? ` · ${summary.draws} ${t.drawShort}` : ""}`;
}

function average(value: number | null, locale: Locale) {
  return value === null ? "—" : new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
}

function TeamStats({ locale, summary }: { locale: Locale; summary: TeamSummary }) {
  const t = competitionMessages(locale);
  const games = summary.games.slice(-6);
  const scale = Math.max(1, ...games.flatMap(({ scored, conceded }) => [scored, conceded]));
  return <>
    <section className={styles.block}>
      <h2>{t.team}</h2><p className={styles.note}>{t.analysisNote}</p>
      <Metrics metrics={[[t.samples, summary.played], [t.averageScored, average(summary.averageScored, locale)],
        [t.averageConceded, average(summary.averageConceded, locale)], [t.differential, summary.differential],
        [t.won, summary.wins], [t.lost, summary.losses],
        [t.form, <FormStrip key="form" locale={locale} games={summary.recent} />]]} />
    </section>
    <section className={styles.block}>
      <h2>{t.split}</h2><Metrics metrics={[[t.home, recordLine(summary.home, locale)], [t.away, recordLine(summary.away, locale)]]} />
    </section>
    <section className={styles.block}>
      <h2>{t.trends}</h2>
      {games.length ? <ul className={styles.chart}>{games.map(({ match, scored, conceded }) => (
        <li key={match.id}>
          <p><MatchDate match={match} locale={locale} /></p>
          {([["scored", scored], ["conceded", conceded]] as const).map(([field, value]) => (
            <div key={field} data-metric={field}>
              <span>{t[field]}</span><span className={styles.track} aria-hidden><i style={{ width: `${value / scale * 100}%` }} /></span><strong>{value}</strong>
            </div>
          ))}
        </li>
      ))}</ul> : <Empty>{t.noHistory}</Empty>}
    </section>
  </>;
}

function OpponentView({ locale, data, now, filters }: CentreData & { filters: CompetitionFilters }) {
  const t = competitionMessages(locale);
  const teamId = data.mapping.teamId;
  const [next] = teamOverview(data, now).next;
  const league = data.competitions.find(({ id }) => id === next?.competitionId);
  if (!next || !league) return <Empty>{t.noOpponent}</Empty>;
  const opponent = opponentOf(next, teamId);
  const rank = league.standings.find(({ id }) => id === opponent.id)?.rank;
  const ours = summarizeTeam(league.matches, teamId, now);
  const theirs = summarizeTeam(league.matches, opponent.id, now);
  const headToHead = summarizeTeam(data.competitions.flatMap(({ matches }) => matches)
    .filter((match) => opponentOf(match, teamId).id === opponent.id), teamId, now);
  return <>
    <Scoreboard locale={locale} match={next} teamId={teamId} now={now} heading={t.next} href={competitionPath(locale, filters, next.id)} />
    <section className={styles.block}>
      <h2>{t.impact}</h2>
      <Metrics metrics={[[t.rank + " · " + opponent.name, rank], [data.mapping.teamName + " · " + t.averageScored, average(ours.averageScored, locale)],
        [opponent.name + " · " + t.averageScored, average(theirs.averageScored, locale)]]} />
      <p className={styles.note}>{t.analysisNote}</p>
    </section>
    <div className={styles.columns}>
      <section className={styles.block}><h2>{t.opponentForm}</h2>
        {theirs.recent.length ? <MatchRows locale={locale} matches={theirs.recent.map(({ match }) => match)} teamId={opponent.id} now={now} filters={filters} link={false} /> : <Empty>{t.noHistory}</Empty>}
      </section>
      <section className={styles.block}><h2>{t.headToHead}</h2>
        {headToHead.recent.length ? <MatchRows locale={locale} matches={headToHead.recent.map(({ match }) => match)} teamId={teamId} now={now} filters={filters} /> : <Empty>{t.noHistory}</Empty>}
      </section>
    </div>
  </>;
}

function ExportLink({ match, locale }: { match: Match; locale: Locale }) {
  return <a className={styles.download} href={calendarPath(locale, match.season, match.id)}>
    <ArrowDownToLine size={17} aria-hidden />{competitionMessages(locale).download}
  </a>;
}

function CalendarView({ locale, data, now, feed }: CentreData & { feed: CompetitionFeed }) {
  const t = competitionMessages(locale);
  const { mapping, season } = data;
  const { next } = teamOverview(data, now);
  return <section className={styles.block}>
    <h2>{t.calendar}</h2>
    <p className={styles.note}>{t.calendarNote}</p>
    {feed.status !== "synthetic" && mapping.teamId === 631 && season === "2026-2027" && <a className={styles.download} href={officialCalendarUrl(mapping, season)}>{t.subscribe} <ArrowUpRight size={16} aria-hidden /></a>}
    {next.length ? <ul className={styles.calendarList}>{next.map((match) => (
      <li key={match.id}><div><strong>{match.home.name} – {match.away.name}</strong><MatchDate locale={locale} match={match} /></div><ExportLink locale={locale} match={match} /></li>
    ))}</ul> : <Empty>{t.calendarEmpty}</Empty>}
  </section>;
}

export function CompetitionCentre({ locale, feed, mapping, now, filters, resource }: CentreProps) {
  const t = competitionMessages(locale);
  const data = feed.data;
  const header = (
    <header className={styles.header}>
      <p className="label">{mapping.teamName} · {filters.season}</p>
      <h1>{t.title}</h1>
      <SourceNote locale={locale} feed={feed} />
    </header>
  );
  if (!data) return <div className={styles.centre}>{header}<Empty>{t.unavailableNote}</Empty></div>;

  const teamId = mapping.teamId;
  if (resource !== undefined) {
    const found = teamOverview(data, now).matches.find(({ id }) => String(id) === resource);
    const status = found && matchStatus(found, now);
    const league = found && data.competitions.find(({ id }) => id === found.competitionId);
    return <div className={styles.centre}>{header}
      <Link className={styles.download} prefetch={false} href={competitionPath(locale, { season: filters.season, view: "matches" })}>
        <ArrowLeft size={16} aria-hidden />{t.back}
      </Link>
      {found ? <>
        {league && <p className={styles.note}>{league.name}</p>}
        <Scoreboard locale={locale} match={found} teamId={teamId} now={now} heading={t.details} />
        {status === "administrative" && <p className={styles.note}>{t.resultNote}</p>}
        {status === "unconfirmed" && <p className={styles.note}>{t.resultPending}</p>}
        {(status === "scheduled" || status === "completed") && <ExportLink match={found} locale={locale} />}
      </> : <Empty>{t.matchMissing}</Empty>}
    </div>;
  }

  const competition = data.competitions.find(({ id }) => id === filters.competition);
  const competitions = competition ? [competition] : data.competitions;
  const renderFilters = filters.view === "matches" || filters.view === "standings" || filters.view === "team";
  return (
    <div className={styles.centre}>
      {header}
      <nav className={styles.tabs} aria-label={t.title}>
        {competitionViews.map((view) => (
          <Link key={view} href={competitionPath(locale, { season: filters.season, view })} prefetch={false} aria-current={filters.view === view ? "page" : undefined}>{t[view]}</Link>
        ))}
      </nav>
      {renderFilters && <Filters locale={locale} data={data} filters={{ ...filters, competition: competition?.id }} key={`${filters.view}-${competition?.id}-${filters.side}`} />}
      {filters.view === "overview" && <CompetitionOverview locale={locale} data={data} now={now} />}
      {filters.view === "matches" && <MatchView locale={locale} data={data} now={now} filters={filters} competitions={competitions} />}
      {filters.view === "standings" && <Standings locale={locale} competitions={competitions} teamId={teamId} />}
      {filters.view === "team" && <TeamStats locale={locale} summary={summarizeTeam(competitions.flatMap(({ matches }) => matches), teamId, now)} />}
      {filters.view === "opponent" && <OpponentView locale={locale} data={data} now={now} filters={filters} />}
      {filters.view === "calendar" && <CalendarView locale={locale} data={data} now={now} feed={feed} />}
    </div>
  );
}
