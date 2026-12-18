# NBB Competition Centre

The 0.6C demo uses the public NBB Database feed for Giuseppe Tempone’s CobraNova
V14-1 competition. The existing sign-in, team roster, attendance, training
planner and coaching resources use the local members demo. Competition screens
label their data source and the dashboard marks the boundary to fictional
coaching records.

## Verified mapping and connectivity

CobraNova has database club ID **44**. For 2026–2027 the team feed identifies
V14-1 as **Vrouwen U14 1**, database team **631**. Its separate upstream
`sportlink` value is 2162. The club lookup and the team, competition and
standings feeds supplied the database identifiers below.

| Season phase | NBB label | Database competition ID | Competition number |
| --- | --- | ---: | ---: |
| First half | Vrouwen U14 Regionaal 1e Helft Competitie - 4e divisie V14 4D B | 4809 | 11929 |
| Second half | Vrouwen U14 Regionaal 2e Helft Competitie - 4e divisie V14 4D 03 | 4547 | 12598 |

On 14 December 2026, the first-half competition returned 45 league fixture
rows, including nine for CobraNova, and a 10-team table. The table placed
CobraNova ninth with eight games played and zero competition points. NBB
published a 50–27 home result against Waterdragers on 13 December and an away
fixture at Forwodians on 19 December at 10:30 in De Schans, Voorhout. The
second-half competition returned seven standings rows and an empty fixture
list. Some unplayed entries have a provisional rank and one has a null rank.
The centre preserves the order and rank provided by the source.

See the [integration overview](https://db.basketball.nl/help/koppelingen),
[club lookup](https://db.basketball.nl/db/service/howtolink.pl),
[JSON reference](https://db.basketball.nl/help/koppelingen/json),
[calendar reference](https://db.basketball.nl/help/koppelingen/icalendar)
and [React client reference](https://db.basketball.nl/help/koppelingen/react).
The optional [NBB-Stats client](https://github.com/Hashim-K/NBB-Stats) was
reviewed. The prototype uses native fetch and local JSON storage.

## Endpoint and response evidence

The JSON base is `https://api.basketballstats.nl/db/json/`. Query keys are
case-sensitive. The probe covered one region’s club list, CobraNova’s current
teams and competitions, the two V14-1 divisions, specific matches and a venue.

| Endpoint and probe | Observed shape and behavior |
| --- | --- |
| [club.pl](https://api.basketballstats.nl/db/json/club.pl?org_id=2) with `org_id=2` | `clubs[]` includes numeric `id`, name `naam`, numeric `org_id` and `logo`. Club 44 appeared in the regional list. Adding `clb_ID=44` still returned a regional list. |
| [team.pl](https://api.basketballstats.nl/db/json/team.pl?clb_ID=44&seizoen=2026-2027) with `clb_ID`, `seizoen` | `seizoen` and `teams[]`. Assignment records contain numeric `id`, `club_id` and `comp_id`, plus `naam`, `soort` and `helft` (`1e`, `2e`, or `heel`). Team IDs can repeat for separate assignments. |
| [competities.pl](https://api.basketballstats.nl/db/json/competities.pl?clb_ID=44&seizoen=2026-2027) with `clb_ID`, `seizoen` | `seizoen`, `competities[]` with numeric `id`, display name `naam`, number `nr`, and `org_id`. |
| [wedstrijd.pl](https://api.basketballstats.nl/db/json/wedstrijd.pl?plg_ID=631&seizoen=2026-2027) with `plg_ID`, `cmp_ID` or `wed_ID` and `seizoen` | `seizoen`, competition `id` in competition scope, `aantal_wedstrijden` and `wedstrijden[]`. Records have `id`, `cmp_id`, `thuis_ploeg_id`, `uit_ploeg_id`, team and club labels and IDs, `datum`, `tijd`, `loc_naam`, `loc_plaats`, `loc_id`, `uitslag`, `score_thuis`, `score_uit`, logo URLs and a `stats` flag. Counts and scores can be strings. The observed rows carry no separate completion, cancellation or award status code. The adapter fetches the two scoped division lists for opponent analysis. |
| [stand.pl](https://api.basketballstats.nl/db/json/stand.pl?cmp_ID=4547&seizoen=2026-2027) with `cmp_ID`, `seizoen` | Competition and season at the top level, `stand[]` with `ID` (team ID), `clb_id`, `afko`, nullable `rang`, `positie`, `gespeeld`, `punten`, `gewonnen`, `verloren`, `gelijk`, `eigenscore`, `tegenscore`, `saldo` and `status`. Ranking and competition points come directly from this array. |
| [locatie.pl](https://api.basketballstats.nl/db/json/locatie.pl?loc_id=921) | `loc_id=921` returned `locaties[]` with venue name, city and address. The club-level probe using `club_id=44&uitwedstrijden=1` returned an empty list. The runtime uses venue fields embedded in matches. |
| [stats.pl](https://api.basketballstats.nl/db/json/stats.pl?wed_ID=1085770) with `wed_ID` | Both sampled V14-1 results returned HTTP 200 with match metadata and a `ploeg` field. The checked fixture rows set `stats` to `0`. The sample produced no usable team box score. The live adapter skips this endpoint and stores no player stats. |
| [ical.pl](https://api.basketballstats.nl/db/wedstrijd/ical.pl?szn_Naam=2026-2027&plg_ID=631) with `szn_Naam`, `plg_ID` | The official subscription returned HTTP 200 and `text/calendar`, with the Forwodians fixture at 09:30 UTC. Individual downloads generated by CobraNova use the same local tip-off converted to UTC. |

The ten opposing club marks used by the mapped divisions are optimized locally.
The [logo manifest](../src/competition/data/logos.json) records the NBB-supplied
club image URLs. Confirm reuse rights before public distribution. A generic
club-initial treatment covers clubs without an installed logo.

## Runtime boundaries, refresh and cache

- `src/competition/mapping.ts` defines verified club, team and supported seasons.
  Live assignments come from the intersection of the team and club-competition
  responses for the requested season. The POC exposes one verified season.
- `src/competition/nbb.ts` uses only the fixed NBB origin and four scoped JSON
  endpoints. Redirects fail closed, each request has a 3.5-second timeout and a
  1 MB body cap. Network and 5xx failures receive one retry. A 4xx or schema
  failure uses the cache path.
- `src/competition/schema.ts` validates identifiers, season, participant
  identity, match counts where supplied, scores and standing fields before use.
  The [bundled snapshot](../src/competition/data/v14-1-2026-2027.json) preserves
  the scoped 14 December response fields and synchronization timestamp.
- The process coalesces concurrent refreshes by club, team and season. The
  default interval is 60 minutes and `COBRANOVA_NBB_REFRESH_MINUTES` accepts
  1–1,440. Refresh happens on an authenticated visit after expiration.
  Successful snapshots are written atomically to the ignored `.cache/nbb/`
  directory. In-process data is retained if a disk write fails.
- On a failed refresh, the last verified response stays visible and is labelled
  **Cached NBB data**. The next eligible visit can retry after one minute.
  With neither valid disk data nor a bundled snapshot, the page displays the
  unavailable state. There is no background polling.
- `COBRANOVA_NBB_MODE=live` is the default. `snapshot` reads only verified
  local data, `synthetic` explicitly loads test fixtures with a fixed clock,
  and `unavailable` exercises the empty state. Upstream failures never select
  synthetic mode.
- The authenticated server boundary uses the same assigned-team authorization
  for the dashboard, centre and iCalendar route. Competition records and
  caches are independent of members’ demo sessions. The browser sends view,
  phase and season selections. It cannot provide an upstream hostname or
  select another assigned team.

## Match status and derived metrics

A result needs matching home and away integers in the structured scores and
published score string, a valid elapsed Amsterdam tip-off and a nonzero score.
A future 0–0 with a published tip-off is displayed as scheduled. A past 0–0,
a missing score or an inconsistent score is unconfirmed. Recognizable explicit
cancellation, postponement or awarded-result text is displayed when present.
The observed JSON does not expose a documented status enumeration. The public
HTML also showed the Marathon 20–0 without an award or walkover marker. The
centre shows the score with its result type unverified and excludes 20–0 and
0–20 from analysis. A published result can differ from the standings totals.

Team and opponent analysis use only eligible matches. Away metrics take
CobraNova’s score from the away column. Points for and against per game are
arithmetic averages. Differential is total points for minus total points
against. Wins, losses and ties compare the two scores. Form shows the latest
five eligible results, most recent first. Home and away splits use team IDs
to determine venue side. The trend shows the last six eligible scores in
chronological order. Opponent comparisons use the upcoming fixture’s division;
head-to-head uses eligible meetings in the covered season. Player-level
statistics and box scores are outside this POC.

Amsterdam wall times are resolved with the IANA Europe/Amsterdam zone and
serialized as UTC for e-mail-free local calendar files. Ambiguous or nonexistent
clock times and unsupported match states are ineligible for export.

## Manual acceptance

Start from the repository root with a production build on loopback.

```sh
pnpm build
COBRANOVA_MEMBERS_DEMO=1 \
COBRANOVA_DEMO_HTTP_LOOPBACK=1 \
COBRANOVA_DEMO_SESSION_SECRET="$(openssl rand -hex 32)" \
COBRANOVA_NBB_MODE=live \
pnpm start --hostname 127.0.0.1 --port 3110
```

1. Open [Members Login](http://127.0.0.1:3110/en/members/login) and select
   **Coach**. Compare the next match, latest result and synchronization status
   with the NBB source. The fictional coaching tools appear below the competition preview.
2. Open the [Competition Centre](http://127.0.0.1:3110/en/members/coach/competition)
   or switch to the [Competitiecentrum](http://127.0.0.1:3110/nl/members/coach/competition).
   Filter matches by half and home or away. Inspect both standings tables and the
   team and opponent views.
3. Open an upcoming match and download its `.ics`. Check the calendar local
   time and compare the official NBB subscription from the Calendar tab.
4. Sign in as a member or parent and confirm the coach-only centre denies
   access. To demonstrate offline behavior, restart the demo with
   `COBRANOVA_NBB_MODE=snapshot` and confirm the cached label.

The same server adapter can later support other verified teams, portal roles
and public match pages. Each expansion needs verified season mappings, a
separate resource-access policy, and a review of which source fields to expose.

## Verification record

TypeScript, ESLint and production build passed. Playwright passed 52 public
site, adapter and cinematic cases, 38 members portal and competition cases,
and 24 Studio cases across desktop and emulated mobile Chromium. The
automated portal suite used controlled synthetic and unavailable modes.

A separate real-data run completed a validated native-fetch refresh on
14 December 2026 at 21:13 Amsterdam time. The desktop and mobile checks
confirmed the scoreboards, both halves’ standings, Dutch routing, and the
Forwodians calendar event at `20261219T093000Z`. The restarted server served the
same results from the local cache with the normal 60-minute interval.

The desktop and mobile dashboard, Competition Centre and standings captures
in `graphics/review/milestone-0.6c/` were visually reviewed. The real-data
checks reported zero browser console errors. The Studio baseline continues
to emit the existing `THREE.Clock` deprecation warning.

## 0.8B public club-wide Match Centre

The public bilingual Matches routes reuse the bounded NBB client, validation,
status rules and caching for CobraNova club **44**, season **2026–2027**.
The public scope reads team assignments, competition names and a club-scoped
fixture list. The request to `wedstrijd.pl` specifies `clb_ID=44`,
`seizoen=2026-2027`, `dagen_terug=370` and `dagen_vooruit=370`. The app
validates each fixture against the season, club and published team roster.

The live check on 15 December 2026 validated 317 fixture rows, 29 registered
team IDs, 78 scheduled matches and 231 completed results. The first 14 days
contained three scheduled matches. Seven administrative or ambiguous results
and one unconfirmed row were counted separately. Five teams returned no
fixtures, including on individual queries. Competition phase labels use the
published team assignments and are distinct from fixture availability.

The public cache refreshes every 60 minutes by default and retains the latest
verified data if NBB becomes unavailable. It is separate from the members
portal. Set `COBRANOVA_PUBLIC_NBB_MODE=snapshot` for offline review or
`COBRANOVA_PUBLIC_NBB_MODE=unavailable` to exercise the unavailable state.

The production-browser smoke check refreshed successfully at 17:49 CET and
also verified the cached and unavailable modes. Explicit snapshot mode uses
the snapshot timestamp as its reference for date filters, keeping browser tests
and offline captures reproducible. Live mode uses the current Amsterdam date
even when serving cached data.

## 0.9 M18-1 board review

The private coach account now maps to club **44**, database team **3531**
(**Mannen U18 1**, Sportlink **2157**) for **2026–2027**. The live team and
club competition endpoints verified first-half **4117** and second-half
**4466**. The existing adapter fetched and validated both division responses
on 18 December 2026 at 09:58 CET. See the [M18-1 snapshot](../src/competition/data/m18-1-2026-2027.json).

| Competition | Division fixtures | Standings rows | CobraNova fixture rows |
| --- | ---: | ---: | ---: |
| 4117 | 66 | 12 | 11 |
| 4466 | 0 | 7 | 0 |

All 11 first-half CobraNova matches had published scores at capture time,
including the 55–37 result against Zoebas on 13 December. The second-half
table was available and its fixture feed was empty. The snapshot therefore
shows the latest published results and match details and an empty upcoming
state. It offers the official team calendar link. Individual iCalendar
downloads appear when a verified upcoming tip-off is present.

Run `node scripts/refresh-m18-snapshot.mjs` with Node 24.4+ to capture new
data and validate it with the adapter. Review mapping changes before updating
the two expected competition IDs. The board defaults to the bundled snapshot,
with the original synchronization time displayed. In live mode the serverless
process keeps a warm cache and uses the bundled snapshot on upstream failure.
The deployment makes no disk cache writes. The V14-1 snapshot remains as
historical integration evidence and has no access path from Jordan’s demo.
