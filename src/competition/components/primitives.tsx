import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { membersOnly } from "@/members/deployment";
import type { Locale } from "@/i18n/routes";
import { competitionZone } from "../amsterdam";
import type { CompetitionFeed } from "../cache";
import clubLogos from "../data/logos.json";
import type { Match, Team } from "../schema";
import { matchStatus, sideOf, type TeamSummary } from "../statistics";
import { competitionMessages } from "./messages";
import styles from "./competition.module.css";

const logos: Readonly<Record<string, string>> = clubLogos;

export function MatchDate({ match, locale }: { match: Match; locale: Locale }) {
  const t = competitionMessages(locale);
  if (!match.kickoff) {
    const date = Date.parse(match.localDate + "T12:00:00Z");
    return Number.isFinite(date) ? <span>{new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: competitionZone }).format(date)} · {t.timePending}</span> : <span>{t.timePending}</span>;
  }
  return <time dateTime={match.kickoff}>{new Intl.DateTimeFormat(locale, {
    weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit",
    minute: "2-digit", hourCycle: "h23", timeZone: competitionZone,
  }).format(new Date(match.kickoff))}</time>;
}

export function MatchVenue({ match, locale }: { match: Match; locale: Locale }) {
  const t = competitionMessages(locale);
  const venue = [match.venue.name, match.venue.city].filter(Boolean).join(" · ");
  return <span className={styles.venue}><MapPin size={14} aria-hidden />{venue || t.venuePending}</span>;
}

export function SourceNote({ feed, locale }: { feed: CompetitionFeed; locale: Locale }) {
  const t = competitionMessages(locale);
  const date = feed.data && feed.status !== "synthetic" ? new Intl.DateTimeFormat(locale, {
    dateStyle: "medium", timeStyle: "short", timeZone: competitionZone,
  }).format(new Date(feed.data.syncedAt)) : null;
  return <div className={styles.source}>
    <span className="label" data-feed={feed.status}>{t[feed.status]}</span>
    {date && <span>{t.synced} <time dateTime={feed.data?.syncedAt}>{date}</time></span>}
    {feed.status === "cached" && <span>{t.cachedNote}</span>}
    {(feed.status === "live" || feed.status === "cached") && <a href="https://db.basketball.nl/help/koppelingen">{t.source} <ArrowUpRight size={13} aria-hidden /></a>}
  </div>;
}

export function ClubLogo({ team }: { team: Team }) {
  return <span className={styles.crest} aria-hidden>
    {team.clubId === 44 ? <BrandMark /> : !membersOnly() && logos[team.clubId]
      ? <Image alt="" src={`/images/competition/${team.clubId}.webp`} width={48} height={48} unoptimized />
      : team.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("")}
  </span>;
}

export function Score({ match, now }: { match: Match; now: number }) {
  const status = matchStatus(match, now);
  const numeric = /^(\d+)\s*-\s*(\d+)$/.exec(match.publishedResult);
  const show = status === "completed" || (status === "administrative" && numeric && (match.homeScore || match.awayScore));
  return <strong className={styles.score}>{show ? `${match.homeScore} – ${match.awayScore}` : "—"}</strong>;
}

export function Scoreboard({ locale, match, teamId, now, heading, href }: {
  locale: Locale; match: Match; teamId: number; now: number; heading: string; href?: string;
}) {
  const t = competitionMessages(locale);
  return (
    <section className={styles.scoreboard}>
      <div className={styles.boardTop}>
        <h2>{heading}</h2><span className="label">{t[sideOf(match, teamId)]} · {t[matchStatus(match, now)]}</span>
      </div>
      <div className={styles.duel}>
        <div><ClubLogo team={match.home} /><strong>{match.home.name}</strong></div>
        <Score match={match} now={now} />
        <div><ClubLogo team={match.away} /><strong>{match.away.name}</strong></div>
      </div>
      <div className={styles.boardFoot}>
        <span><MatchDate match={match} locale={locale} /><MatchVenue match={match} locale={locale} /></span>
        {href && <Link href={href} prefetch={false}>{t.details} <ArrowUpRight size={15} aria-hidden /></Link>}
      </div>
    </section>
  );
}

export function FormStrip({ locale, games }: { locale: Locale; games: TeamSummary["recent"] }) {
  const t = competitionMessages(locale);
  if (!games.length) return <span>—</span>;
  return <ol className={styles.form} aria-label={t.form}>{games.map(({ match, outcome }) => (
    <li key={match.id} data-outcome={outcome}><span className="sr-only">{t[outcome]}</span><span aria-hidden>{t[`${outcome}Short`]}</span></li>
  ))}</ol>;
}
