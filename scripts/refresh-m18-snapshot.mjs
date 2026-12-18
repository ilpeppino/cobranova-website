import { registerHooks } from "node:module";
import { writeFile } from "node:fs/promises";

// The adapter's TypeScript modules use extensionless internal imports.
registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/competition/") && /^\.\/[^.]+$/.test(specifier)) {
      return next(specifier + ".ts", context);
    }
    return next(specifier, context);
  },
});

const { mappingFor } = await import("../src/competition/mapping.ts");
const { nbbClient } = await import("../src/competition/nbb.ts");
const { decodeSnapshot } = await import("../src/competition/schema.ts");

const mapping = mappingFor(["u18"]);
const season = "2026-2027";
const snapshot = await nbbClient()(mapping, season);
const competitionIds = new Set([4117, 4466]);
if (snapshot.leagues.length !== competitionIds.size || snapshot.leagues.some(({ id }) => !competitionIds.has(id))) {
  throw new Error("NBB assignments changed. Review the new mapping before replacing the snapshot.");
}

snapshot.team.teams = snapshot.team.teams.filter(({ id }) => id === mapping.teamId);
snapshot.competitions.competities = snapshot.competitions.competities.filter(({ id }) => competitionIds.has(id));
const verified = decodeSnapshot(snapshot, mapping, season);
await writeFile(new URL("../src/competition/data/m18-1-2026-2027.json", import.meta.url), JSON.stringify(snapshot, null, 2) + "\n");
console.log(verified.syncedAt, verified.competitions.map(({ id, matches, standings }) => ({
  id, matches: matches.length, standings: standings.length,
})));
