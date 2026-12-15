export const competitionZone = "Europe/Amsterdam";

const zonedClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: competitionZone, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export function amsterdamKickoff(date: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const wallTime = date + " " + time;
  const naive = Date.parse(date + "T" + time + ":00Z");
  if (!Number.isFinite(naive)) return null;
  // Try the offsets on both sides of the wall time to detect DST gaps and overlaps.
  const offsets = [naive - 43_200_000, naive + 43_200_000].map((instant) =>
    Date.parse(zonedClock.format(instant).replace(" ", "T") + ":00Z") - instant
  );
  const matches = [...new Set(offsets)].map((offset) => naive - offset)
    .filter((instant) => zonedClock.format(instant) === wallTime);
  return matches.length === 1 ? new Date(matches[0]).toISOString() : null;
}
