import { hasLocale } from "next-intl";
import { supportedLanguages } from "@/config/cinematic";
import { navigationHubHash } from "@/config/preferences";

export type Locale = (typeof supportedLanguages)[number];
export const languageNames = { nl: "Nederlands", en: "English" } satisfies Record<Locale, string>;

export const sections = {
  teams: { en: "teams", nl: "teams" },
  club: { en: "club", nl: "club" },
  coaches: { en: "coaches", nl: "trainers" },
  news: { en: "news", nl: "nieuws" },
  sponsors: { en: "sponsors", nl: "sponsoren" },
  history: { en: "history", nl: "geschiedenis" },
  contact: { en: "contact", nl: "contact" },
  membership: { en: "membership", nl: "lidmaatschap" },
  matches: { en: "matches", nl: "wedstrijden" },
} as const;

export type Section = keyof typeof sections;
export const sectionOrder = Object.keys(sections) as Section[];
export const hubEditorialSections = sectionOrder.filter((section) => section !== "membership" && section !== "matches");

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && hasLocale(supportedLanguages, value);
}

export function localizedPath(locale: Locale, section?: Section) {
  return section ? `/${locale}/${sections[section][locale]}` : `/${locale}`;
}

export function navigationHubPath(locale: Locale) {
  return localizedPath(locale) + navigationHubHash;
}
