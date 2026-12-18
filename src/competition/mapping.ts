export type Season = `${number}-${number}`;

export interface TeamMapping {
  portalTeamId: string;
  clubId: number;
  teamId: number;
  teamName: string;
  sourceTeamName: string;
  seasons: readonly Season[];
}

export const teamMappings: readonly TeamMapping[] = [{
  portalTeamId: "v14-1", clubId: 44, teamId: 631, teamName: "CobraNova V14-1",
  sourceTeamName: "Vrouwen U14 1", seasons: ["2026-2027"],
}, {
  portalTeamId: "u18", clubId: 44, teamId: 3531, teamName: "CobraNova M18-1",
  sourceTeamName: "Mannen U18 1", seasons: ["2026-2027"],
}];

export function mappingFor(teamIds: readonly string[]) {
  return teamMappings.find(({ portalTeamId }) => teamIds.includes(portalTeamId));
}

export function officialCalendarUrl(mapping: TeamMapping, season: Season) {
  const query = new URLSearchParams({ szn_Naam: season, plg_ID: String(mapping.teamId) });
  return new URL("/db/wedstrijd/ical.pl?" + query, "https://api.basketballstats.nl").href;
}
