import type { Locale } from "@/i18n/routes";

const en = {
  title: "Coaches & Board",
  summary: "Meet the people who coach our teams and keep the club running.",
  notice: "Club directory · Website prototype",
  source: "Official club directory",
  filters: "Filter directory",
  search: "Search by name",
  searchHint: "Enter a name",
  team: "Team",
  role: "Role",
  allTeams: "All teams",
  allRoles: "All roles",
  noTeam: "No team assignment",
  clear: "Clear filters",
  results: "{count, plural, one {# person} other {# people}}",
  noResults: "No results. Try a different name, team or role.",
  navigate: "Directory sections",
  coaching: "Coaching staff",
  board: "Board",
  technical: "Technical committee",
  organization: "Club organization",
  missingPortrait: "Portrait unavailable",
  email: "Email {name} at {email}",
  profile: "Official profile for {name}",
};

const nl: typeof en = {
  title: "Trainers & Bestuur",
  summary: "Maak kennis met de mensen die onze teams trainen en de club draaiende houden.",
  notice: "Cluboverzicht · Websiteprototype",
  source: "Officieel cluboverzicht",
  filters: "Cluboverzicht filteren",
  search: "Zoeken op naam",
  searchHint: "Voer een naam in",
  team: "Team",
  role: "Rol",
  allTeams: "Alle teams",
  allRoles: "Alle rollen",
  noTeam: "Geen team",
  clear: "Wis filters",
  results: "{count, plural, one {# persoon} other {# personen}}",
  noResults: "Geen resultaten. Probeer een andere naam, team of rol.",
  navigate: "Onderdelen van het cluboverzicht",
  coaching: "Trainersstaf",
  board: "Bestuur",
  technical: "Technische commissie",
  organization: "Cluborganisatie",
  missingPortrait: "Geen portret beschikbaar",
  email: "Mail {name} via {email}",
  profile: "Officieel profiel van {name}",
};

const translations: Readonly<Record<string, string>> = {
  "assistent coach": "Assistant coach",
  bestuur: "Board member",
  ledenadministratie: "Membership administration",
  penningmeester: "Treasurer",
  secretaris: "Secretary",
  tc: "Technical committee",
  trainer: "Trainer",
  vacature: "Vacancy",
  vertrouwenspersoon: "Confidential adviser",
  voorzitter: "Chair",
};

export function coachMessages(locale: Locale) {
  return locale === "nl" ? nl : en;
}

export function roleLabel(locale: Locale, role: string) {
  return locale === "nl" ? role : translations[role.toLowerCase()] ?? role;
}
