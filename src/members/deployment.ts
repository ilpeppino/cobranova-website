import { boardPackage } from "./board-package";

export function membersOnly() {
  return boardPackage || process.env.COBRANOVA_DEPLOYMENT_MODE === "members-only";
}
