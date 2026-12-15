import { coachMessages } from "./coaches/messages";
import { sponsorMessages } from "@/data/sponsor-messages";
import type { Locale, Section } from "@/i18n/routes";

export const content = {
  en: {
    teams: { title: "Teams", summary: "Find your team and check the club’s published training schedule." },
    club: { title: "About the Club", summary: "Basketball for every age, background and level, with room to grow as a player and teammate." },
    coaches: { title: "Coaches", summary: coachMessages("en").summary },
    news: { title: "Club News", summary: "Announcements and stories from CobraNova’s official channels." },
    sponsors: { title: sponsorMessages("en").title, summary: sponsorMessages("en").summary },
    history: { title: "Club History", summary: "Club milestones and the volunteers CobraNova has recognised for their contribution." },
    contact: { title: "Contact & Facilities", summary: "Find the right club inbox or check where CobraNova trains and plays." },
    membership: { title: "Membership", summary: "Try basketball at CobraNova, check the 2026–2027 fees and apply through the club." },
    matches: { title: "Matches", summary: "Follow CobraNova’s home fixtures and find the club’s competition information." },
  },
  nl: {
    teams: { title: "Teams", summary: "Vind je team en bekijk het trainingsrooster van de vereniging." },
    club: { title: "Over de Club", summary: "Basketbal voor elke leeftijd, achtergrond en elk niveau, met ruimte om te groeien als speler en teamgenoot." },
    coaches: { title: "Trainers", summary: coachMessages("nl").summary },
    news: { title: "Clubnieuws", summary: "Berichten en verhalen via de officiële kanalen van CobraNova." },
    sponsors: { title: sponsorMessages("nl").title, summary: sponsorMessages("nl").summary },
    history: { title: "Clubgeschiedenis", summary: "Mijlpalen van de club en vrijwilligers die CobraNova voor hun inzet heeft onderscheiden." },
    contact: { title: "Contact & Accommodaties", summary: "Vind het juiste clubadres of bekijk waar CobraNova traint en speelt." },
    membership: { title: "Lidmaatschap", summary: "Probeer basketbal bij CobraNova, bekijk de contributie voor 2026–2027 en schrijf je in bij de club." },
    matches: { title: "Wedstrijden", summary: "Volg de thuiswedstrijden van CobraNova en vind de competitie-informatie van de club." },
  },
} satisfies Record<Locale, Record<Section, { title: string; summary: string }>>;
