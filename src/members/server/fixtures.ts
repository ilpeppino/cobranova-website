import "server-only";

import type { Locale } from "@/i18n/routes";
import directoryOverrides from "@/content/coaches/overrides.json";
import type { Role } from "../routes";

export type LocalCopy = Record<Locale, string>;
const copy = (en: string, nl: string): LocalCopy => ({ en, nl });

export interface Account {
  role: Role;
  name: string;
  email: string;
  initials: string;
  preferredName?: string;
  portrait?: string;
  playerIds: readonly string[];
  teamIds: readonly string[];
}

const coachProfile = directoryOverrides["giuseppe-tempone"];
const demoCoachTeam = "v14-1";

export const accounts: Record<Role, Account> = {
  member: { role: "member", name: "Alex Demo", email: "member@example.test", initials: "AD", playerIds: ["alex"], teamIds: [] },
  parent: { role: "parent", name: "Morgan Demo", email: "parent@example.test", initials: "MD", playerIds: ["river", "sam"], teamIds: [] },
  coach: {
    role: "coach", name: coachProfile.name, preferredName: coachProfile.preferredName,
    portrait: coachProfile.portrait.localPath, email: "coach@example.test", initials: "GT",
    playerIds: [], teamIds: [demoCoachTeam],
  },
  board: { role: "board", name: "Taylor Demo", email: "board@example.test", initials: "TD", playerIds: [], teamIds: [] },
};

export const demoPassword = "CobraNova-Demo-06A";

export const teams = [
  { id: "u18", name: "CobraNova U18", coach: "Jordan Demo", level: copy("Youth · Under 18", "Jeugd · Onder 18") },
  { id: demoCoachTeam, name: "V14-1", coach: null, level: copy("Youth · Under 14", "Jeugd · Onder 14") },
  { id: "senior", name: "CobraNova Seniors", coach: "Casey Demo", level: copy("Adult · Senior", "Volwassenen · Senioren") },
];

export const players = [
  { id: "alex", name: "Alex Demo", team: "u18", number: 12, portrait: "/images/players/youth-male-portrait.webp", attended: 7, sessions: 8 },
  { id: "river", name: "River Demo", team: "u18", number: 8, portrait: "/images/players/youth-female-portrait.webp", attended: 6, sessions: 8 },
  { id: "jamie", name: "Jamie Demo", team: "u18", number: 19, attended: 7, sessions: 8 },
  { id: "sam", name: "Sam Demo", team: demoCoachTeam, number: 4, attended: 5, sessions: 6 },
  { id: "robin", name: "Robin Demo", team: demoCoachTeam, number: 7, attended: 6, sessions: 6 },
  { id: "avery", name: "Avery Demo", team: "senior", number: 21, attended: 4, sessions: 5 },
];

export type Team = (typeof teams)[number];
export type Player = (typeof players)[number];
export type EventKind = "training" | "match";

const eventTemplates = [
  { id: "u18-training", team: "u18", kind: "training", offset: 1, hour: 18, minute: 30, title: copy("Team practice", "Teamtraining") },
  { id: "u14-training", team: demoCoachTeam, kind: "training", offset: 2, hour: 17, minute: 0, title: copy("Fundamentals session", "Basistraining") },
  { id: "u18-match", team: "u18", kind: "match", offset: 4, hour: 14, minute: 0, title: copy("Home scrimmage", "Oefenwedstrijd thuis") },
  { id: "u14-match", team: demoCoachTeam, kind: "match", offset: 5, hour: 11, minute: 0, title: copy("Youth scrimmage", "Oefenwedstrijd jeugd") },
  { id: "u18-training-next", team: "u18", kind: "training", offset: 7, hour: 18, minute: 30, title: copy("Shooting & footwork", "Schieten & voetenwerk") },
  { id: "u14-training-next", team: demoCoachTeam, kind: "training", offset: 8, hour: 17, minute: 0, title: copy("Passing & movement", "Passen & vrijlopen") },
  { id: "senior-training", team: "senior", kind: "training", offset: 3, hour: 20, minute: 0, title: copy("Senior practice", "Seniorentraining") },
] satisfies { id: string; team: string; kind: EventKind; offset: number; hour: number; minute: number; title: LocalCopy }[];

export const pastTrainings = [
  { id: "u18-last-training", team: "u18", title: copy("Previous U18 training", "Vorige U18-training") },
  { id: "u14-last-training", team: demoCoachTeam, title: copy("Previous V14-1 training", "Vorige V14-1-training") },
  { id: "senior-last-training", team: "senior", title: copy("Previous senior training", "Vorige seniorentraining") },
];

export function upcomingEvents(now = new Date()) {
  return eventTemplates.map(({ offset, hour, minute, ...event }) => ({
    ...event,
    // These are fictional local calendar times, encoded in UTC for consistent formatting.
    date: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offset, hour, minute)),
  })).sort((first, second) => first.date.getTime() - second.date.getTime());
}

export const announcements = [
  {
    id: "skills",
    category: copy("Player development", "Spelersontwikkeling"),
    title: copy("Skills clinic preview", "Vooruitblik op de techniekclinic"),
    summary: copy("A look at a sample session for building confidence with the ball.", "Een voorbeeldtraining om zekerder aan de bal te worden."),
    body: copy(
      "The sample clinic starts with ball-handling, adds finishing under light pressure and ends with small-sided games. Players can work at their own pace and reflect on one skill to carry into practice.",
      "De voorbeeldclinic begint met balvaardigheid, gaat verder met afwerken onder lichte druk en eindigt met partijvormen. Spelers oefenen op hun eigen tempo en kiezen één vaardigheid voor de volgende training.",
    ),
  },
  {
    id: "court",
    category: copy("Club operations", "Cluborganisatie"),
    title: copy("Training arrival reminder", "Herinnering voor de training"),
    summary: copy("An example of how a team can share practical information before practice.", "Een voorbeeld van praktische clubinformatie voorafgaand aan de training."),
    body: copy(
      "In this sample notice, players meet at the court entrance ten minutes before practice. Guardians can check the schedule in the portal and mark their player's availability.",
      "In dit voorbeeld verzamelen spelers tien minuten voor de training bij de ingang van de zaal. Ouders en verzorgers kunnen in het portaal het programma bekijken en beschikbaarheid doorgeven.",
    ),
  },
];
