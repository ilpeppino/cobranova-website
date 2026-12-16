"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { selectClubMatches, type MatchFilters } from "@/competition/club-selection";
import { matchStatus } from "@/competition/statistics";
import type { ClubMatch, ClubSchedule } from "@/competition/schema";
import { brandLogo } from "@/cinematic/assets";
import logos from "@/competition/data/club-logos.json";
import { localizedPath, type Locale } from "@/i18n/routes";
import { matchCopy } from "./match-copy";
import styles from "./match-browser.module.css";
import publicStyles from "./public-content.module.css";

const clubLogos: Record<string, { local: string }> = logos;

function MatchCard({ match, clubId, locale, now, dateLabel }: { match: ClubMatch; clubId: number; locale: Locale; now: number; dateLabel: string }) {
  const t = matchCopy[locale];
  const status = matchStatus(match, now);
  const score = status === "completed" || (status === "administrative" && /^\d+\s*-\s*\d+$/.test(match.publishedResult));
  const derby = match.home.clubId === clubId && match.away.clubId === clubId;
  const phase = t.phases[match.competition.phase as keyof typeof t.phases];
  return <article className={styles.card} data-status={status}>
    <header>
      <time dateTime={match.kickoff ?? match.localDate}>{dateLabel} · {match.localTime && match.kickoff ? match.localTime.slice(0, 5) : t.unknownTime}</time>
      <span>{derby ? t.derby : match.home.clubId === clubId ? t.home : t.away} · {t[status]}</span>
    </header>
    <div className={styles.teams}>
      {(["home", "away"] as const).map((side) => {
        const team = match[side];
        const ours = team.clubId === clubId;
        const logo = ours ? brandLogo : clubLogos[team.clubId]?.local;
        return <div key={side} className={styles.team} data-cobranova={ours} data-side={side}>
          {logo ? (
            // Already optimized local crests, including the club SVG.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" width={36} height={36} loading="lazy" />
          ) : <span aria-hidden="true" className={styles.fallback}>{team.name.slice(0, 2).toUpperCase()}</span>}
          <div><small>{t[side]} · #{team.id}</small><strong>{team.name}</strong></div>
          {score && <b>{side === "home" ? match.homeScore : match.awayScore}</b>}
        </div>;
      })}
    </div>
    <footer><span>{match.competition.name}{phase && ` · ${phase}`}</span><span>{[match.venue.name, match.venue.city].filter(Boolean).join(" · ") || t.unknownVenue}</span></footer>
  </article>;
}

type MatchBrowserProps = { locale: Locale; schedule: ClubSchedule; now: number };

export function MatchBrowser(props: MatchBrowserProps) {
  const params = useSearchParams();
  const team = params.get("team") ?? "";
  const side = params.get("side") === "home" ? "home" : "";
  return <MatchFiltersPanel key={`${team}:${side}`} {...props} initialTeam={team} initialSide={side} />;
}

function MatchFiltersPanel({ locale, schedule, now, initialTeam, initialSide }: MatchBrowserProps & {
  initialTeam: string;
  initialSide: "" | "home";
}) {
  const t = matchCopy[locale];
  const [filters, setFilters] = useState<MatchFilters>({
    view: "upcoming", team: schedule.teams.some(({ id }) => String(id) === initialTeam) ? initialTeam : "",
    side: initialSide, category: "", phase: "", range: "14",
  });
  const update = <Key extends keyof MatchFilters>(key: Key, value: MatchFilters[Key]) =>
    setFilters((current) => ({ ...current, [key]: value }));
  const results = filters.view === "results";
  const visible = selectClubMatches(schedule, filters, now);
  const groups = new Map<string, ClubMatch[]>();
  for (const match of visible) {
    const group = groups.get(match.localDate);
    if (group) group.push(match);
    else groups.set(match.localDate, [match]);
  }
  const date = new Intl.DateTimeFormat(locale, { weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  const teams = [...schedule.teams].sort((a, b) => a.name.localeCompare(b.name, locale, { numeric: true }));

  return (
    <div className={styles.browser}>
      <p><Link className={publicStyles.action} href={`${localizedPath(locale, "matches")}?side=home#schedule`}
        onClick={() => setFilters({ view: "upcoming", team: "", side: "home", category: "", phase: "", range: "14" })}>
        {t.homeFixtures}
      </Link></p>
      <div className={styles.switcher}>
        <button type="button" aria-pressed={!results} onClick={() => update("view", "upcoming")}>{t.upcoming}</button>
        <button type="button" aria-pressed={results} onClick={() => update("view", "results")}>{t.results}</button>
      </div>
      <div className={styles.filters}>
        <label>{t.team}<select value={filters.team} onChange={(event) => update("team", event.target.value)}>
          <option value="">{t.allTeam}</option>
          {teams.map(({ name, id }) => <option value={id} key={id}>{name}</option>)}
        </select></label>
        <label>{t.side}<select value={filters.side} onChange={(event) => update("side", event.target.value)}>
          <option value="">{t.allSides}</option><option value="home">{t.home}</option><option value="away">{t.away}</option>
        </select></label>
        <label>{t.category}<select value={filters.category} onChange={(event) => update("category", event.target.value)}>
          <option value="">{t.allCategories}</option><option value="youth">{t.youth}</option><option value="senior">{t.senior}</option>
        </select></label>
        <label>{t.phase}<select value={filters.phase} onChange={(event) => update("phase", event.target.value)}>
          <option value="">{t.allPhases}</option>{Object.entries(t.phases).map(([id, name]) => <option value={id} key={id}>{name}</option>)}
        </select></label>
        <label>{t.range}<select value={filters.range} onChange={(event) => update("range", event.target.value as MatchFilters["range"])}>
          <option value="14">{results ? t.past14 : t.next14}</option><option value="30">{results ? t.past30 : t.next30}</option>
          <option value="season">{results ? t.seasonResults : t.season}</option>
        </select></label>
      </div>
      {!visible.length && <p role="status">{t.empty}</p>}
      {[...groups].map(([day, matches]) => (
        <section key={day} className={styles.day} data-date={day}>
          <h3><time dateTime={day}>{date.format(new Date(day))}</time></h3>
          <div className={styles.cards}>{matches.map((match) => <MatchCard key={match.id} match={match} clubId={schedule.clubId} locale={locale} now={now} dateLabel={date.format(new Date(day))} />)}</div>
        </section>
      ))}
    </div>
  );
}
