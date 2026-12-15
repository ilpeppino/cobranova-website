import "server-only";

import { mappingFor } from "@/competition/mapping";
import { coachesTeam } from "./authorization";
import type { Account } from "./fixtures";

export function coachCompetitionMapping(account: Account) {
  const mapping = mappingFor(account.teamIds);
  return mapping && coachesTeam(account, mapping.portalTeamId) ? mapping : undefined;
}
