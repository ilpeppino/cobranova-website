import { chronological, matchStatus } from "./statistics";
import type { ClubSchedule } from "./schema";

type Range = "14" | "30" | "season";
export type MatchFilters = {
  view: "upcoming" | "results";
  team: string;
  side: string;
  category: string;
  phase: string;
  range: Range;
};

export function selectClubMatches(schedule: ClubSchedule, filters: MatchFilters, now: number) {
  const { clubId, matches, teams } = schedule;
  const categories = new Map(teams.map(({ id, category }) => [id, category]));
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Amsterdam" }).format(now);
  const recent = filters.view === "results";
  const limit = filters.range === "season" ? null : new Date(
    Date.parse(today + "T00:00:00Z") + (recent ? -1 : 1) * (Number(filters.range) - 1) * 86_400_000,
  ).toISOString().slice(0, 10);
  const eligible = matches.filter((match) => {
    const status = matchStatus(match, now);
    const exception = status === "cancelled" || status === "postponed";
    if (recent) {
      if (match.localDate > today || (limit && match.localDate < limit)) return false;
      if (status !== "completed" && status !== "administrative" && !exception) return false;
    } else {
      if (match.localDate < today || (limit && match.localDate > limit)) return false;
      if (status !== "scheduled" && status !== "unconfirmed" && !exception) return false;
    }
    if (filters.phase && filters.phase !== match.competition.phase) return false;
    return (["home", "away"] as const).some((side) => {
      const team = match[side];
      return team.clubId === clubId
        && (!filters.side || filters.side === side)
        && (!filters.team || filters.team === String(team.id))
        && (!filters.category || filters.category === categories.get(team.id));
    });
  });
  const ordered = chronological(eligible);
  return recent ? ordered.reverse() : ordered;
}
