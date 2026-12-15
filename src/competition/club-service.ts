import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { competitionCache, type CompetitionFeed } from "./cache";
import snapshot from "./data/club-44-2026-2027.json";
import { fetchClubSchedule } from "./nbb";
import { decodeClubSchedule, type ClubSchedule } from "./schema";

export const publicClubId = 44;
export const publicSeason = "2026-2027";
const decode = (value: unknown) => decodeClubSchedule(value, publicClubId, publicSeason);
const directory = path.join(process.cwd(), ".cache", "nbb");
const file = path.join(directory, "club-44-2026-2027.json");
const mode = process.env.COBRANOVA_PUBLIC_NBB_MODE;
const configured = Number(process.env.COBRANOVA_NBB_REFRESH_MINUTES ?? 60);
const minutes = Number.isInteger(configured) && configured >= 1 && configured <= 1_440 ? configured : 60;

const cachedSchedule = competitionCache({
  now: Date.now,
  refreshMs: minutes * 60_000,
  fetchLatest: () => fetchClubSchedule(publicClubId, publicSeason),
  async loadStored() {
    try {
      const data: unknown = JSON.parse(await readFile(file, "utf8"));
      return Date.parse(decode(data).syncedAt) >= Date.parse(snapshot.syncedAt) ? data : snapshot;
    } catch {
      return snapshot;
    }
  },
  async saveStored(payload) {
    await mkdir(directory, { recursive: true });
    const staged = file + "." + randomUUID();
    try {
      await writeFile(staged, JSON.stringify(payload));
      await rename(staged, file);
    } finally {
      await rm(staged, { force: true });
    }
  },
  decode,
});

async function readClubSchedule(): Promise<CompetitionFeed<ClubSchedule>> {
  if (mode === "unavailable") return { status: "unavailable" };
  if (mode === "snapshot") return { status: "cached", data: decode(snapshot) };
  return cachedSchedule();
}


export async function publicClubSchedule() {
  const feed = await readClubSchedule();
  return { feed, now: mode === "snapshot" ? Date.parse(snapshot.syncedAt) : Date.now() };
}
