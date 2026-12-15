import type { CompetitionData } from "./schema";

export type CompetitionFeed =
  | { status: "live" | "cached" | "synthetic"; data: CompetitionData }
  | { status: "unavailable"; data?: undefined };

interface CacheOptions {
  refreshMs: number;
  now: () => number;
  fetchLatest: () => Promise<unknown>;
  loadStored: () => Promise<unknown>;
  saveStored: (payload: unknown) => Promise<void>;
  decode: (payload: unknown) => CompetitionData;
}

export function competitionCache(options: CacheOptions) {
  let value: CompetitionFeed = { status: "unavailable" };
  let validUntil = 0;
  let initialized = false;
  let pending: Promise<CompetitionFeed> | undefined;

  async function synchronize(): Promise<CompetitionFeed> {
    if (!initialized) {
      initialized = true;
      try {
        const data = options.decode(await options.loadStored());
        const age = options.now() - Date.parse(data.syncedAt);
        value = { status: "cached", data };
        if (age >= 0 && age < options.refreshMs) {
          validUntil = Date.parse(data.syncedAt) + options.refreshMs;
          return value;
        }
      } catch {
        // A missing or invalid local copy can be replaced by a validated upstream response.
      }
    }

    try {
      const payload = await options.fetchLatest();
      const data = options.decode(payload);
      value = { status: "live", data };
      validUntil = options.now() + options.refreshMs;
      // The working demo can still serve memory if the local disk is read-only.
      await options.saveStored(payload).catch(() => undefined);
    } catch {
      value = value.data ? { status: "cached", data: value.data } : { status: "unavailable" };
      validUntil = options.now() + Math.min(options.refreshMs, 60_000);
    }
    return value;
  }

  return function get(): Promise<CompetitionFeed> {
    if (pending) return pending;
    if (initialized && options.now() < validUntil) return Promise.resolve(value);
    pending = synchronize().finally(() => { pending = undefined; });
    return pending;
  };
}
