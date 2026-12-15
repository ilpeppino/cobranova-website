import "server-only";

import { canConfirmAvailability, canReadTeam, coachesTeam } from "./authorization";
import { announcements, pastTrainings, players, teams, upcomingEvents } from "./fixtures";
import type { Attendance, Availability, PortalSession } from "./session";

const entryKey = (event: string, player: string) => event + "/" + player;

export function portalData({ account, record }: PortalSession) {
  const owned = players.filter((player) => canConfirmAvailability(account, player));
  const visibleTeams = teams.filter((team) => canReadTeam(account, team.id) || owned.some((player) => player.team === team.id));
  const roster = players.filter((player) => coachesTeam(account, player.team));
  const schedule = upcomingEvents().filter((event) => visibleTeams.some((team) => team.id === event.team)).map((event) => ({
    ...event,
    replies: owned.filter((player) => player.team === event.team).map((player) => ({
      id: player.id,
      name: player.name,
      status: record.availability.get(entryKey(event.id, player.id)),
    })),
  }));
  const attendance = pastTrainings.filter((training) => coachesTeam(account, training.team)).map((training) => ({
    ...training,
    players: roster.filter((player) => player.team === training.team).map((player) => ({
      id: player.id,
      name: player.name,
      number: player.number,
      status: record.attendance.get(entryKey(training.id, player.id)),
    })),
  }));
  const trainingReplies = schedule.flatMap((event) => roster.filter((player) => player.team === event.team).map((player) => ({
    event: event.id,
    player: player.name,
    status: (player.id === "jamie" ? undefined : player.id === "robin" ? "unavailable" : "available") as Availability | undefined,
  })));
  const clubOverview = account.role === "board" ? {
    players: players.length,
    teams: teams.map((team) => ({ ...team, size: players.filter((player) => player.team === team.id).length })),
    coaches: [...new Set(teams.flatMap((team) => team.coach ? [team.coach] : []))].map((name) => ({
      name, teams: teams.filter((team) => team.coach === name).map((team) => team.name),
    })),
  } : null;

  return { owned, visibleTeams, roster, schedule, attendance, trainingReplies, clubOverview, announcements };
}

export type PortalData = ReturnType<typeof portalData>;

export function updateAvailability(session: PortalSession, eventId: string, playerId: string, value: Availability) {
  const event = upcomingEvents().find(({ id }) => id === eventId);
  const player = players.find(({ id }) => id === playerId);
  if (!event || !player || event.team !== player.team || !canConfirmAvailability(session.account, player)) return false;

  session.record.availability.set(entryKey(eventId, playerId), value);
  return true;
}

export function updateAttendance(session: PortalSession, eventId: string, playerId: string, value: Attendance) {
  const training = pastTrainings.find(({ id }) => id === eventId);
  const player = players.find(({ id }) => id === playerId);
  if (!training || !player || training.team !== player.team || !coachesTeam(session.account, training.team)) return false;

  session.record.attendance.set(entryKey(eventId, playerId), value);
  return true;
}
