import type { Match } from "./schema";
import { matchStatus } from "./statistics";

function escapeText(value: string) {
  return value.replaceAll("\\", "\\\\").replace(/\r?\n/g, "\\n").replaceAll(";", "\\;").replaceAll(",", "\\,");
}

function utcStamp(value: string) {
  return value.replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function fold(line: string) {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let size = 0;
  let part = "";
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (size + bytes > 75) {
      parts.push(part);
      part = " ";
      size = 1;
    }
    part += character;
    size += bytes;
  }
  return [...parts, part].join("\r\n");
}

export function matchCalendar(match: Match, now: number) {
  const status = matchStatus(match, now);
  if (!match.kickoff || (status !== "scheduled" && status !== "completed")) return null;
  const venue = [match.venue.name, match.venue.city].filter(Boolean).join(", ");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CobraNova//Competition Centre//EN", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT", `UID:nbb-${match.season}-${match.id}@cobranova.local`, `DTSTAMP:${utcStamp(new Date(now).toISOString())}`,
    `DTSTART:${utcStamp(match.kickoff)}`, `SUMMARY:${escapeText(match.home.name + " – " + match.away.name)}`,
    ...(venue ? [`LOCATION:${escapeText(venue)}`] : []), "END:VEVENT", "END:VCALENDAR", "",
  ].map(fold).join("\r\n");
}
