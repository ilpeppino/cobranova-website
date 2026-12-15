import { amsterdamKickoff } from "./amsterdam";
import type { CompetitionData, Match } from "./schema";

export type MatchStatus = "scheduled" | "completed" | "administrative" | "postponed" | "cancelled" | "unconfirmed";

export function matchStatus(match: Match, now: number): MatchStatus {
  // The checked JSON feed has no status code. Recognize explicit result text if present.
  const source = match.publishedResult.toLowerCase();
  if (/^(afgelast|geannuleerd|cancelled)$/.test(source)) return "cancelled";
  if (/^(uitgesteld|postponed)$/.test(source)) return "postponed";
  if (/^(reglementair|walkover|niet opgekomen)$/.test(source)) return "administrative";
  if (!match.kickoff) return "unconfirmed";
  const { homeScore, awayScore } = match;
  const result = /^(\d+)\s*-\s*(\d+)$/.exec(source);
  const consistent = result && Number(result[1]) === homeScore && Number(result[2]) === awayScore;
  if (Date.parse(match.kickoff) > now) {
    return (!source && homeScore === null && awayScore === null) || (consistent && homeScore === 0 && awayScore === 0)
      ? "scheduled" : "unconfirmed";
  }
  if (!consistent || homeScore === null || awayScore === null || (homeScore === 0 && awayScore === 0)) return "unconfirmed";
  if ((homeScore === 20 && awayScore === 0) || (homeScore === 0 && awayScore === 20)) return "administrative";
  return "completed";
}

export function teamMatches(matches: readonly Match[], teamId: number) {
  return matches.filter(({ home, away }) => home.id === teamId || away.id === teamId);
}

export function sideOf(match: Match, teamId: number) {
  return match.home.id === teamId ? "home" : "away";
}

export function opponentOf(match: Match, teamId: number) {
  return sideOf(match, teamId) === "home" ? match.away : match.home;
}

export function chronological<Item extends Match>(matches: readonly Item[]) {
  return [...matches].sort((a, b) => a.localDate.localeCompare(b.localDate) || a.localTime.localeCompare(b.localTime) || a.id - b.id);
}

export function summarizeTeam(matches: readonly Match[], teamId: number, now: number) {
  const games = chronological(teamMatches(matches, teamId)).flatMap((match) => {
    if (matchStatus(match, now) !== "completed" || match.homeScore === null || match.awayScore === null) return [];
    const side = sideOf(match, teamId);
    const [scored, conceded] = side === "home" ? [match.homeScore, match.awayScore] : [match.awayScore, match.homeScore];
    const outcome = scored > conceded ? "win" : scored < conceded ? "loss" : "draw";
    return [{ match, side, scored, conceded, outcome }] as const;
  });
  const total = games.reduce((sum, game) => sum + game.scored, 0);
  const against = games.reduce((sum, game) => sum + game.conceded, 0);
  const tally = (sample: typeof games) => ({
    played: sample.length, wins: sample.filter((game) => game.outcome === "win").length,
    losses: sample.filter((game) => game.outcome === "loss").length,
    draws: sample.filter((game) => game.outcome === "draw").length,
  });
  return {
    ...tally(games), games,
    averageScored: games.length ? total / games.length : null,
    averageConceded: games.length ? against / games.length : null,
    differential: games.length ? total - against : null,
    home: tally(games.filter(({ side }) => side === "home")),
    away: tally(games.filter(({ side }) => side === "away")),
    recent: games.slice(-5).reverse(),
  };
}

export function teamOverview(data: CompetitionData, now: number) {
  const { mapping, competitions } = data;
  const matches = chronological(teamMatches(competitions.flatMap(({ matches }) => matches), mapping.teamId));
  const next = matches.filter((match) => matchStatus(match, now) === "scheduled");
  const results = matches.filter((match) => matchStatus(match, now) === "completed");
  const secondHalfStarts = amsterdamKickoff(data.season.split("-")[1] + "-01-01", "00:00");
  const phase = secondHalfStarts && now >= Date.parse(secondHalfStarts) ? "second" : "first";
  const current = competitions.find(({ id }) => id === next[0]?.competitionId)
    ?? competitions.find(({ half, kind }) => half === phase && kind === "Regulier")
    ?? competitions.find(({ id }) => id === results.at(-1)?.competitionId)
    ?? competitions[0];
  const standing = current?.standings.find(({ id }) => id === mapping.teamId);
  return { matches, next, recent: results.at(-1), current, standing, form: summarizeTeam(matches, mapping.teamId, now) };
}

export type TeamSummary = ReturnType<typeof summarizeTeam>;
