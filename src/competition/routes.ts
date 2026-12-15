import { portalPath } from "@/members/routes";
import type { Locale } from "@/i18n/routes";
import type { Season, TeamMapping } from "./mapping";

export const competitionViews = ["overview", "matches", "standings", "team", "opponent", "calendar"] as const;
export type CompetitionView = (typeof competitionViews)[number];

export interface CompetitionFilters {
  season: Season;
  view: CompetitionView;
  competition?: number;
  side?: "home" | "away";
}

type Query = Record<string, string | string[] | undefined>;

export function competitionFilters(query: Query, mapping: TeamMapping): CompetitionFilters {
  const view = competitionViews.find((item) => item === query.view) ?? "overview";
  const season = mapping.seasons.find((item) => item === query.season) ?? mapping.seasons[0];
  const competition = (view === "matches" || view === "standings" || view === "team")
    && typeof query.competition === "string" && /^\d{1,8}$/.test(query.competition) ? Number(query.competition) : undefined;
  const side = view === "matches" && (query.side === "home" || query.side === "away") ? query.side : undefined;
  return { season, view, competition, side };
}

export function competitionQuery(filters: CompetitionFilters) {
  const query = new URLSearchParams({ season: filters.season });
  if (filters.view !== "overview") query.set("view", filters.view);
  if (filters.competition) query.set("competition", String(filters.competition));
  if (filters.side) query.set("side", filters.side);
  return "?" + query;
}

export function competitionPath(locale: Locale, filters?: CompetitionFilters, matchId?: number) {
  return portalPath(locale, "coach", "competition", matchId?.toString()) + (filters ? competitionQuery(filters) : "");
}

export function calendarPath(locale: Locale, season: Season, matchId: number) {
  return `${competitionPath(locale)}/calendar/${matchId}?${new URLSearchParams({ season })}`;
}
