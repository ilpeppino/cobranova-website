import { expect, test } from "@playwright/test";
import { amsterdamKickoff } from "../src/competition/amsterdam";
import { competitionCache } from "../src/competition/cache";
import { matchCalendar } from "../src/competition/calendar";
import m18Snapshot from "../src/competition/data/m18-1-2026-2027.json";
import snapshot from "../src/competition/data/v14-1-2026-2027.json";
import { mappingFor, officialCalendarUrl, teamMappings } from "../src/competition/mapping";
import { nbbClient } from "../src/competition/nbb";
import { competitionFilters } from "../src/competition/routes";
import { decodeSnapshot } from "../src/competition/schema";
import { matchStatus, sideOf, summarizeTeam, teamOverview } from "../src/competition/statistics";
import { syntheticNow, syntheticSnapshot } from "../src/competition/synthetic";

const mapping = teamMappings[0];
const season = "2026-2027";
const build = () => syntheticSnapshot(mapping, season);
const decode = (value: unknown) => decodeSnapshot(value, mapping, season);

test("validates the recorded club, team, season, divisions and official table order", () => {
  expect(mappingFor(["senior"])).toBeUndefined();
  expect(mappingFor(["v14-1"])).toMatchObject({ clubId: 44, teamId: 631 });
  const result = decode(snapshot);
  expect(result.competitions).toEqual([
    expect.objectContaining({ id: 4809, half: "first" }),
    expect.objectContaining({ id: 4547, half: "second", matches: [] }),
  ]);
  const first = result.competitions.find(({ id }) => id === 4809)!;
  const second = result.competitions.find(({ id }) => id === 4547)!;
  expect(first.standings[8]).toMatchObject({ id: 631, rank: 9, played: 8, points: 0 });
  expect(second.standings[0]).toMatchObject({ id: 634, rank: null });
  expect(second.standings).toHaveLength(7);
  expect(officialCalendarUrl(mapping, season)).toBe("https://api.basketballstats.nl/db/wedstrijd/ical.pl?szn_Naam=2026-2027&plg_ID=631");
});

test("validates the bundled M18-1 mapping, real results and absence of upcoming fixtures", () => {
  const m18 = mappingFor(["u18"])!;
  expect(m18).toMatchObject({ clubId: 44, teamId: 3531, sourceTeamName: "Mannen U18 1" });
  const result = decodeSnapshot(m18Snapshot, m18, season);
  expect(result.competitions.map(({ id }) => id)).toEqual([4117, 4466]);
  const overview = teamOverview(result, Date.parse(result.syncedAt));
  expect(overview.next).toHaveLength(0);
  expect(result.competitions[0].matches.find(({ id }) => id === 1074597)).toMatchObject({ homeScore: 55, awayScore: 37 });
  expect(result.competitions[1].standings.find(({ id }) => id === 3531)).toBeDefined();
  expect(() => decode(m18Snapshot)).toThrow("team");
  expect(officialCalendarUrl(m18, season)).toContain("plg_ID=3531");
});

test("rejects malformed, mislabeled and out-of-scope NBB responses", () => {
  const valid = build();
  expect(decode(valid).competitions).toHaveLength(2);
  expect(() => decode({ ...valid, team: { ...valid.team, seizoen: "2025-2026" } })).toThrow("season");
  expect(() => decode({ ...valid, team: { ...valid.team, teams: [] } })).toThrow("team");
  expect(() => decode({ ...valid, leagues: [] })).toThrow("competition payload");
  const invalid = structuredClone(valid);
  invalid.leagues[0].matches.wedstrijden[0].cmp_id = 4444;
  expect(() => decode(invalid)).toThrow("wrong competition");
  const score = structuredClone(valid);
  score.leagues[0].matches.wedstrijden[0].score_thuis = "pending";
  expect(() => decode(score)).toThrow("integer");
  expect(competitionFilters({ season: "2025-2026", view: "matches", competition: ["9011"], side: "away" }, mapping))
    .toMatchObject({ season, view: "matches", competition: undefined, side: "away" });
});

test("treats placeholders, cancellations and ambiguous administrative scores conservatively", () => {
  const data = decode(build());
  const first = data.competitions.find(({ half }) => half === "first")!;
  const status = new Map(first.matches.map((match) => [match.id, matchStatus(match, syntheticNow)]));
  expect(Object.fromEntries(status)).toMatchObject({
    9101: "completed", 9104: "administrative", 9105: "unconfirmed", 9106: "scheduled", 9107: "postponed", 9108: "cancelled",
  });
  const row = first.matches[0];
  expect(matchStatus({ ...row, publishedResult: "16 - 4" }, syntheticNow)).toBe("unconfirmed");
  expect(matchStatus({ ...row, kickoff: "2027-01-20T14:00:00.000Z" }, syntheticNow)).toBe("unconfirmed");
  const summary = summarizeTeam(first.matches, mapping.teamId, syntheticNow);
  expect(summary).toMatchObject({
    played: 2, wins: 1, losses: 1, averageScored: 58.5, averageConceded: 59.5, differential: -2,
    home: { played: 1, wins: 1 }, away: { played: 1, losses: 1 },
  });
  const overview = teamOverview(data, syntheticNow);
  expect(overview.recent?.id).toBe(9102);
  expect(overview.next.map(({ id }) => id)).toEqual([9106, 9110]);
  expect(sideOf(overview.next[0], mapping.teamId)).toBe("away");
  const recorded = teamOverview(decode(snapshot), syntheticNow);
  expect(recorded.recent).toMatchObject({ id: 1085770, homeScore: 50, awayScore: 27 });
  expect(recorded.next[0]).toMatchObject({ id: 1085771, venue: { id: 921, name: "De Schans", city: "Voorhout" } });
});

test("converts summer and winter tip-offs, handles DST gaps and serializes iCalendar", () => {
  expect(amsterdamKickoff("2026-09-12", "09:30")).toBe("2026-09-12T07:30:00.000Z");
  expect(amsterdamKickoff("2026-12-19", "10:30")).toBe("2026-12-19T09:30:00.000Z");
  expect(amsterdamKickoff("2026-03-29", "02:30")).toBeNull();
  expect(amsterdamKickoff("2026-10-25", "02:30")).toBeNull();
  const match = teamOverview(decode(snapshot), syntheticNow).next[0];
  const ics = matchCalendar({ ...match, venue: { ...match.venue, name: "Venue; East, South" } }, syntheticNow);
  expect(ics).toContain("DTSTART:20261219T093000Z\r\n");
  expect(ics).toContain("LOCATION:Venue\\; East\\, South\\, Voorhout");
  expect(ics).toContain("UID:nbb-2026-2027-1085771@cobranova.local");
  expect(matchCalendar({ ...match, publishedResult: "Afgelast" }, syntheticNow)).toBeNull();
});

test("calls the fixed NBB endpoints with case-sensitive filters and retries once", async () => {
  const fixture = build();
  const urls: URL[] = [];
  let failed = false;
  const client = nbbClient(async (input, init) => {
    const url = new URL(String(input));
    urls.push(url);
    expect(url.origin).toBe("https://api.basketballstats.nl");
    expect(init).toMatchObject({ redirect: "error", cache: "no-store" });
    expect(url.searchParams.get("seizoen")).toBe(season);
    if (url.pathname.endsWith("/team.pl")) {
      expect(url.searchParams.get("clb_ID")).toBe("44");
      if (!failed) { failed = true; return new Response(null, { status: 503 }); }
      return Response.json(fixture.team);
    }
    if (url.pathname.endsWith("/competities.pl")) return Response.json(fixture.competitions);
    const league = fixture.leagues.find(({ id }) => String(id) === url.searchParams.get("cmp_ID"));
    if (!league) throw new Error("Missing test competition");
    return Response.json(url.pathname.endsWith("/wedstrijd.pl") ? league.matches : league.standings);
  });
  expect(decode(await client(mapping, season)).competitions).toHaveLength(2);
  expect(urls).toHaveLength(7);
  expect(urls.filter(({ pathname }) => pathname.endsWith("/team.pl"))).toHaveLength(2);
});

test("deduplicates refreshes, uses fresh disk data and retains the last valid data through an outage", async () => {
  const interval = 3_600_000;
  let now = syntheticNow;
  let calls = 0;
  let writes = 0;
  let outage = false;
  let disk: unknown = build();
  const get = competitionCache({
    refreshMs: interval, now: () => now, decode,
    loadStored: async () => disk, saveStored: async (value) => { disk = value; writes++; },
    fetchLatest: async () => {
      calls++;
      if (outage) throw new Error("Upstream unavailable");
      return { ...build(), syncedAt: new Date(now).toISOString() };
    },
  });
  expect((await get()).status).toBe("cached");
  expect(calls).toBe(0);
  now += interval;
  const outcomes = await Promise.all([get(), get(), get()]);
  expect(calls).toBe(1);
  expect(writes).toBe(1);
  expect(outcomes.every(({ status }) => status === "live")).toBe(true);
  const knownDate = outcomes[0].data?.syncedAt;
  now += interval;
  outage = true;
  expect(await get()).toMatchObject({ status: "cached", data: { syncedAt: knownDate } });
  expect(await get()).toMatchObject({ status: "cached" });
  expect(calls).toBe(2);
  now += 60_000;
  outage = false;
  expect((await get()).status).toBe("live");
  expect(writes).toBe(2);
  const empty = competitionCache({
    refreshMs: interval, now: () => now, decode, loadStored: async () => undefined,
    fetchLatest: async () => ({ malformed: true }), saveStored: async () => { throw new Error("Invalid writes are forbidden"); },
  });
  expect(await empty()).toEqual({ status: "unavailable" });
});
