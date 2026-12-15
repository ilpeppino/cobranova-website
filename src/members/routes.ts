import { localizedPath, type Locale } from "@/i18n/routes";

export const roles = ["member", "parent", "coach", "board"] as const;
export type Role = (typeof roles)[number];

export const roleSections = {
  member: ["overview", "schedule", "announcements", "profile"],
  parent: ["overview", "children", "schedule", "announcements"],
  coach: ["overview", "competition", "teams", "schedule", "attendance", "resources", "planner", "announcements", "profile"],
  board: ["overview", "teams", "membership", "operations", "announcements"],
} as const satisfies Record<Role, readonly string[]>;

export type PortalSection = (typeof roleSections)[Role][number];

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && roles.some((role) => role === value);
}

export function isRoleSection(role: Role, value: string): value is PortalSection {
  return roleSections[role].some((section) => section === value);
}

export function membersLoginPath(locale: Locale) {
  return localizedPath(locale) + "/members/login";
}

export function portalPath(locale: Locale, role: Role, section: PortalSection = "overview", resource?: string) {
  const overview = localizedPath(locale) + "/members/" + role;
  return section === "overview" ? overview : [overview, section, resource].filter(Boolean).join("/");
}
