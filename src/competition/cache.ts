import type { CompetitionData } from "./schema";

export type CompetitionFeed<Data = CompetitionData> =
  | { status: "live" | "cached" | "synthetic"; data: Data }
  | { status: "unavailable"; data?: undefined };

interface CacheOptions<Data> {
  refreshMs: number;
  now: () => number;
  fetchLatest: () => Promise<unknown>;
  loadStored: () => Promise<unknown>;
  saveStored: (payload: unknown) => Promise<void>;
  decode: (payload: unknown) => Data;
}

export function competitionCache<Data extends { syncedAt: string }>(options: CacheOptions<Data>) {
  let value: CompetitionFeed<Data> = { status: "unavailable" };
  let validUntil = 0;
  let initialized = false;
  let pending: Promise<CompetitionFeed<Data>> | undefined;

  async function synchronize(): Promise<CompetitionFeed<Data>> {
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

  return function get(): Promise<CompetitionFeed<Data>> {
    if (pending) return pending;
    if (initialized && options.now() < validUntil) return Promise.resolve(value);
    pending = synchronize().finally(() => { pending = undefined; });
    return pending;
  };
}
