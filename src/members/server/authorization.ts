import "server-only";

import type { Account, Player } from "./fixtures";

export function canConfirmAvailability(account: Account, player: Player) {
  return (account.role === "member" || account.role === "parent") && account.playerIds.includes(player.id);
}

export function coachesTeam(account: Account, team: string) {
  return account.role === "coach" && account.teamIds.includes(team);
}

export function canReadTeam(account: Account, team: string) {
  return account.role === "board" || coachesTeam(account, team);
}
