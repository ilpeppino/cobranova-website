import { amsterdamKickoff } from "./amsterdam";
import type { Season, TeamMapping } from "./mapping";

type RecordValue = Record<string, unknown>;

function record(value: unknown): RecordValue {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error("Expected an NBB object");
  return value as RecordValue;
}

function rows(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new Error("Expected an NBB list");
  return value;
}

function text(value: unknown) {
  if (typeof value !== "string") throw new Error("Expected NBB text");
  return value.trim();
}

function integer(value: unknown) {
  const number = typeof value === "string" && /^-?\d+$/.test(value) ? Number(value) : value;
  if (typeof number !== "number" || !Number.isSafeInteger(number)) throw new Error("Expected an NBB integer");
  return number;
}

function positive(value: unknown) {
  const id = integer(value);
  if (id < 1) throw new Error("Expected a positive NBB identifier");
  return id;
}

function optionalInteger(value: unknown) {
  return value === null || value === "" || value === undefined ? null : integer(value);
}

function score(value: unknown) {
  const number = optionalInteger(value);
  if (number !== null && number < 0) throw new Error("Negative NBB score");
  return number;
}

function label(value: unknown) {
  const name = text(value);
  if (!name) throw new Error("Missing NBB name");
  return name;
}

function sameSeason(value: unknown, season: Season) {
  if (value !== season) throw new Error("Unexpected NBB season");
}

const halfNames = { "1e": "first", "2e": "second", heel: "full" } as const;
const phaseOrder = { first: 0, second: 1, full: 2 } as const;

export function competitionMapping(teamPayload: unknown, clubCompetitions: unknown, mapping: TeamMapping, season: Season) {
  const teamFeed = record(teamPayload);
  const competitionFeed = record(clubCompetitions);
  sameSeason(teamFeed.seizoen, season);
  sameSeason(competitionFeed.seizoen, season);
  const assignments = rows(teamFeed.teams).map(record)
    .filter((row) => row.id === mapping.teamId && row.club_id === mapping.clubId && row.naam === mapping.sourceTeamName);
  if (!assignments.length) throw new Error("Verified team absent from NBB season");
  const catalogue = rows(competitionFeed.competities).map(record);
  const mapped = assignments.map((row) => {
    const id = positive(row.comp_id);
    const lookup = catalogue.find((entry) => entry.id === id);
    const half = halfNames[text(row.helft) as keyof typeof halfNames];
    if (!lookup || !half) throw new Error("No matching NBB competition or season phase");
    return { id, half, name: label(lookup.naam), number: label(lookup.nr), kind: label(row.soort) };
  });
  return [...new Map(mapped.map((entry) => [entry.id, entry])).values()]
    .sort((a, b) => phaseOrder[a.half] - phaseOrder[b.half]);
}

function match(value: unknown, season: Season, competitionId: number) {
  const row = record(value);
  sameSeason(row.seizoen, season);
  if (positive(row.cmp_id) !== competitionId) throw new Error("NBB match in wrong competition");
  const localDate = text(row.datum ?? "").slice(0, 10);
  const localTime = text(row.tijd ?? "");
  return {
    id: positive(row.id), competitionId, season, localDate, localTime,
    kickoff: amsterdamKickoff(localDate, localTime),
    home: { id: positive(row.thuis_ploeg_id), clubId: positive(row.thuis_club_id), name: label(row.thuis_ploeg) },
    away: { id: positive(row.uit_ploeg_id), clubId: positive(row.uit_club_id), name: label(row.uit_ploeg) },
    homeScore: score(row.score_thuis), awayScore: score(row.score_uit), publishedResult: text(row.uitslag ?? ""),
    venue: { id: optionalInteger(row.loc_id), name: text(row.loc_naam ?? ""), city: text(row.loc_plaats ?? "") },
  };
}

function standing(value: unknown) {
  const row = record(value);
  return {
    id: positive(row.ID), clubId: positive(row.clb_id), name: label(row.afko || row.team),
    rank: optionalInteger(row.rang), position: optionalInteger(row.positie), played: score(row.gespeeld),
    points: optionalInteger(row.punten), scored: score(row.eigenscore), conceded: score(row.tegenscore),
    differential: optionalInteger(row.saldo), won: score(row.gewonnen), lost: score(row.verloren),
    drawn: score(row.gelijk), status: text(row.status ?? ""),
  };
}

export function decodeSnapshot(value: unknown, mapping: TeamMapping, season: Season) {
  const input = record(value);
  const syncedAt = text(input.syncedAt);
  if (!/^\d{4}-\d{2}-\d{2}T/.test(syncedAt) || !Number.isFinite(Date.parse(syncedAt))) throw new Error("Invalid synchronization timestamp");
  const mapped = competitionMapping(input.team, input.competitions, mapping, season);
  const leagues = rows(input.leagues).map(record);
  const competitions = mapped.map((competition) => {
    const entry = leagues.find((league) => league.id === competition.id);
    if (!entry) throw new Error("Missing NBB competition payload");
    const matches = record(entry.matches);
    const standings = record(entry.standings);
    sameSeason(matches.seizoen, season);
    sameSeason(standings.seizoen, season);
    if (positive(matches.id) !== competition.id || positive(standings.id) !== competition.id) throw new Error("Wrong NBB competition payload");
    // Upstream array order is authoritative, even if a team has no rank.
    const table = rows(standings.stand).map(standing);
    if (standings.aantal_teams !== undefined && integer(standings.aantal_teams) !== table.length) {
      throw new Error("NBB team count differs from the standings");
    }
    if (competition.kind === "Regulier" && !table.some((row) => row.id === mapping.teamId && row.clubId === mapping.clubId)) {
      throw new Error("Verified team missing from NBB league table");
    }
    const games = rows(matches.wedstrijden).map((value) => match(value, season, competition.id));
    if (matches.aantal_wedstrijden !== undefined && integer(matches.aantal_wedstrijden) !== games.length) {
      throw new Error("NBB match count differs from the competition");
    }
    if (games.some(({ home, away }) => home.id === away.id) || new Set(games.map(({ id }) => id)).size !== games.length) {
      throw new Error("Invalid or duplicate NBB match");
    }
    return { ...competition, matches: games, standings: table };
  });
  return { syncedAt, season, mapping, competitions };
}

export type CompetitionData = ReturnType<typeof decodeSnapshot>;
export type Competition = CompetitionData["competitions"][number];
export type Match = Competition["matches"][number];
export type Team = Match["home"];

export function decodeClubSchedule(value: unknown, clubId: number, season: Season) {
  const input = record(value);
  const syncedAt = text(input.syncedAt);
  if (!Number.isFinite(Date.parse(syncedAt))) throw new Error("Invalid synchronization timestamp");
  const teamFeed = record(input.team);
  const competitionFeed = record(input.competitions);
  const matchFeed = record(input.matches);
  for (const feed of [teamFeed, competitionFeed, matchFeed]) sameSeason(feed.seizoen, season);
  if (matchFeed.id !== "" && positive(matchFeed.id) !== clubId) throw new Error("Wrong NBB club fixture scope");

  const teams = new Map<number, { id: number; name: string; category: "youth" | "senior" }>();
  const phases = new Map<number, string>();
  const assignments = rows(teamFeed.teams).map(record);
  for (const entry of assignments) {
    if (positive(entry.club_id) !== clubId) throw new Error("Unrelated team in club scope");
    const id = positive(entry.id);
    const name = label(entry.naam);
    teams.set(id, { id, name, category: /\bU\d+\b/i.test(name) ? "youth" : "senior" });
    phases.set(positive(entry.comp_id), label(entry.helft));
  }
  if (!teams.size) throw new Error("Missing NBB club teams");
  const competitions = new Map(rows(competitionFeed.competities).map(record).map((entry) => {
    const id = positive(entry.id);
    return [id, { name: label(entry.naam), phase: phases.get(id) ?? "" }] as const;
  }));
  const matches = rows(matchFeed.wedstrijden).map((raw) => {
    const entry = record(raw);
    const id = positive(entry.cmp_id);
    const competition = competitions.get(id);
    if (!competition) throw new Error("Unknown club competition");
    const fixture = match(entry, season, id);
    const participants = [fixture.home, fixture.away].filter(({ clubId: club }) => club === clubId);
    if (fixture.home.id === fixture.away.id || !participants.length || participants.some(({ id }) => !teams.has(id))) {
      throw new Error("Invalid club fixture participants");
    }
    return { ...fixture, competition };
  });
  if (matches.length !== integer(matchFeed.aantal_wedstrijden) || new Set(matches.map(({ id }) => id)).size !== matches.length) {
    throw new Error("Incomplete or duplicate club fixtures");
  }
  return { syncedAt, season, clubId, teams: [...teams.values()], matches };
}

export type ClubSchedule = ReturnType<typeof decodeClubSchedule>;
export type ClubMatch = ClubSchedule["matches"][number];
