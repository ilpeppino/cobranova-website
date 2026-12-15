import type { Season, TeamMapping } from "./mapping";

export const syntheticNow = Date.parse("2026-12-14T12:00:00Z");
export const syntheticOpponents = [
  { id: 9201, clubId: 9301, name: "Dune City Demo" },
  { id: 9202, clubId: 9302, name: "Harbour Demo" },
];

export function syntheticSnapshot(mapping: TeamMapping, season: Season) {
  const centre = { id: mapping.teamId, clubId: mapping.clubId, name: mapping.teamName };
  const [dune, harbour] = syntheticOpponents;
  const ids = { first: 9011, second: 9012 };
  const game = (id: number, comp: number, date: string, home: typeof centre, away: typeof centre,
    homeScore: string, awayScore: string, result = homeScore + " - " + awayScore) => ({
    id, cmp_id: comp, seizoen: season, datum: date + " 15:00:00.000", tijd: "15:00",
    thuis_ploeg_id: home.id, thuis_club_id: home.clubId, thuis_ploeg: home.name,
    uit_ploeg_id: away.id, uit_club_id: away.clubId, uit_ploeg: away.name,
    score_thuis: homeScore, score_uit: awayScore, uitslag: result,
    loc_id: 9401, loc_naam: "Demo Sports Hall", loc_plaats: "Demo City",
  });
  const first = [
    game(9101, ids.first, "2026-11-06", centre, dune, "65", "48"),
    game(9102, ids.first, "2026-11-14", harbour, centre, "71", "52"),
    game(9103, ids.first, "2026-11-21", dune, harbour, "48", "51"),
    game(9104, ids.first, "2026-11-27", dune, centre, "20", "0"),
    game(9105, ids.first, "2026-12-02", centre, harbour, "0", "0"),
    game(9106, ids.first, "2026-12-19", dune, centre, "0", "0"),
    game(9107, ids.first, "2026-12-21", harbour, centre, "", "", "Uitgesteld"),
    game(9108, ids.first, "2026-12-22", centre, harbour, "0", "0", "Afgelast"),
  ];
  const second = [game(9110, ids.second, "2027-01-16", centre, harbour, "0", "0")];
  const entry = (club: typeof centre, rank: number | null, home: number, away: number, played: number, points: number, won: number, lost: number) => ({
    ID: club.id, clb_id: club.clubId, team: club.name, afko: club.name, rang: rank, positie: rank,
    gespeeld: played, punten: points, eigenscore: home, tegenscore: away,
    saldo: home - away, gewonnen: won, verloren: lost, gelijk: 0, status: "Actief",
  });
  return {
    syncedAt: new Date(syntheticNow).toISOString(),
    team: { seizoen: season, teams: Object.entries(ids).map(([half, id]) => ({
      id: mapping.teamId, naam: mapping.sourceTeamName, club_id: mapping.clubId,
      comp_id: id, helft: half === "first" ? "1e" : "2e", soort: "Regulier",
    })) },
    competitions: { seizoen: season, competities: Object.entries(ids).map(([half, id]) => ({
      id, naam: half === "first" ? "Demo League · Phase A" : "Demo League · Phase B", nr: String(id),
    })) },
    leagues: Object.values(ids).map((id) => ({
      id,
      matches: { id, seizoen: season, wedstrijden: id === ids.first ? first : second },
      standings: { id, seizoen: season, stand: id === ids.first
        ? [entry(dune, 1, 116, 116, 3, 5, 1, 2), entry(centre, 2, 117, 139, 3, 2, 1, 2), entry(harbour, 3, 122, 100, 2, 4, 2, 0)]
        : [entry(harbour, null, 0, 0, 0, 0, 0, 0), entry(centre, 2, 0, 0, 0, 0, 0, 0)] },
    })),
  };
}
