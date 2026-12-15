import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { competitionCache, type CompetitionFeed } from "./cache";
import snapshot from "./data/v14-1-2026-2027.json";
import type { Season, TeamMapping } from "./mapping";
import { nbbClient } from "./nbb";
import { decodeSnapshot } from "./schema";
import { syntheticNow, syntheticSnapshot } from "./synthetic";

const runtime = globalThis as typeof globalThis & {
  cobranovaNbbFeeds?: Map<string, () => Promise<CompetitionFeed>>;
};
const feeds = runtime.cobranovaNbbFeeds ??= new Map();

function bundledSnapshot(mapping: TeamMapping, season: Season) {
  return mapping.clubId === 44 && mapping.teamId === 631 && snapshot.team.seizoen === season ? snapshot : undefined;
}

function refreshInterval() {
  const minutes = Number(process.env.COBRANOVA_NBB_REFRESH_MINUTES ?? 60);
  return Number.isInteger(minutes) && minutes >= 1 && minutes <= 1_440 ? minutes * 60_000 : 3_600_000;
}

async function competitionFeed(mapping: TeamMapping, season: Season): Promise<CompetitionFeed> {
  if (!mapping.seasons.includes(season)) return { status: "unavailable" };
  const mode = process.env.COBRANOVA_NBB_MODE;
  const decode = (payload: unknown) => decodeSnapshot(payload, mapping, season);
  if (mode === "synthetic") return { status: "synthetic", data: decode(syntheticSnapshot(mapping, season)) };
  if (mode === "unavailable") return { status: "unavailable" };

  const bundled = bundledSnapshot(mapping, season);
  const key = `${mapping.clubId}-${mapping.teamId}-${season}`;
  const directory = path.join(process.cwd(), ".cache", "nbb");
  const file = path.join(directory, key + ".json");

  async function loadStored() {
    try {
      const parsed: unknown = JSON.parse(await readFile(file, "utf8"));
      const data = decode(parsed);
      return !bundled || Date.parse(data.syncedAt) >= Date.parse(bundled.syncedAt) ? parsed : bundled;
    } catch {
      return bundled;
    }
  }

  if (mode === "snapshot") {
    const value = await loadStored();
    return value ? { status: "cached", data: decode(value) } : { status: "unavailable" };
  }

  const stored = feeds.get(key);
  if (stored) return stored();
  const client = nbbClient();
  const get = competitionCache({
    refreshMs: refreshInterval(), now: Date.now, decode,
    fetchLatest: () => client(mapping, season), loadStored,
    async saveStored(payload) {
      const staged = file + "." + randomUUID();
      await mkdir(directory, { recursive: true });
      try {
        await writeFile(staged, JSON.stringify(payload));
        await rename(staged, file);
      } finally {
        await rm(staged, { force: true });
      }
    },
  });
  feeds.set(key, get);
  return get();
}

export async function competitionView(mapping: TeamMapping, season: Season) {
  const feed = await competitionFeed(mapping, season);
  return { feed, now: feed.status === "synthetic" ? syntheticNow : Date.now() };
}
