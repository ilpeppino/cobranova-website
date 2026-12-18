import type { Season, TeamMapping } from "./mapping";
import { competitionMapping } from "./schema";

const api = new URL("https://api.basketballstats.nl/db/json/");
type Parameters = {
  "team.pl": { clb_ID: number; seizoen: Season };
  "competities.pl": { clb_ID: number; seizoen: Season };
  "wedstrijd.pl": { cmp_ID: number; seizoen: Season } | { clb_ID: number; seizoen: Season; dagen_terug: number; dagen_vooruit: number };
  "stand.pl": { cmp_ID: number; seizoen: Season };
};

class UpstreamStatus extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`NBB HTTP ${status}`);
    this.status = status;
  }
}

async function limitedJson(response: Response) {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Empty NBB response body");
  const decoder = new TextDecoder();
  let length = 0;
  let json = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return JSON.parse(json + decoder.decode()) as unknown;
      length += value.byteLength;
      if (length > 1_000_000) {
        await reader.cancel();
        throw new Error("NBB response exceeds size limit");
      }
      json += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

function nbbRequest(request: typeof fetch) {
  return async function get<Endpoint extends keyof Parameters>(endpoint: Endpoint, params: Parameters[Endpoint]) {
    const url = new URL(endpoint, api);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
    let response: Response;
    async function send() {
      const result = await request(url, {
        headers: { Accept: "application/json", "User-Agent": "CobraNova board prototype/0.6C" }, cache: "no-store",
        redirect: "error", signal: AbortSignal.timeout(3_500),
      });
      if (!result.ok) {
        await result.body?.cancel();
        throw new UpstreamStatus(result.status);
      }
      return result;
    }
    try {
      response = await send();
    } catch (error) {
      if (error instanceof UpstreamStatus && error.status < 500) throw error;
      await new Promise((resolve) => setTimeout(resolve, 200));
      response = await send();
    }
    return limitedJson(response);
  };
}

export function nbbClient(request: typeof fetch = fetch) {
  const get = nbbRequest(request);
  return async (mapping: TeamMapping, season: Season) => {
    const params = { clb_ID: mapping.clubId, seizoen: season };
    const [team, competitions] = await Promise.all([get("team.pl", params), get("competities.pl", params)]);
    const mapped = competitionMapping(team, competitions, mapping, season);
    // Limit requests for a team participating in multiple concurrent competitions.
    const leagues = [];
    for (const { id } of mapped) {
      const params = { cmp_ID: id, seizoen: season };
      const [matches, standings] = await Promise.all([get("wedstrijd.pl", params), get("stand.pl", params)]);
      leagues.push({ id, matches, standings });
    }
    return { syncedAt: new Date().toISOString(), team, competitions, leagues };
  };
}

export async function fetchClubSchedule(clubId: number, season: Season, request: typeof fetch = fetch) {
  const get = nbbRequest(request);
  const scope = { clb_ID: clubId, seizoen: season };
  const [team, competitions, matches] = await Promise.all([
    get("team.pl", scope),
    get("competities.pl", scope),
    get("wedstrijd.pl", { ...scope, dagen_terug: 370, dagen_vooruit: 370 }),
  ]);
  return { syncedAt: new Date().toISOString(), team, competitions, matches };
}
