import type { Locale } from "@/i18n/routes";

const en = {
  title: "Sponsors",
  heading: "Our Sponsors",
  summary: "Meet the sponsors and partners supporting CobraNova basketball.",
  notice: "Club partnerships · Website prototype",
  directory: "View all sponsors",
  official: "Official club listing",
  main: "Main sponsor",
  partner: "Sponsor or partner",
  become: "Become a Sponsor",
  enquiry: "Interested in supporting CobraNova? Start a conversation about player development, club activities or community basketball.",
  contact: "Email the sponsorship team",
  pause: "Pause sponsor marquee",
  play: "Play sponsor marquee",
  pauseLabel: "Pause",
  playLabel: "Play",
  browse: "Browse sponsor logos",
  unidentified: "Sponsor pending identification",
  unknownLogo: "Logo unavailable",
  visit: (name: string) => `Visit ${name} website`,
};

const nl: typeof en = {
  title: "Sponsoren",
  heading: "Onze Sponsors",
  summary: "Maak kennis met de sponsoren en partners die CobraNova Basketball steunen.",
  notice: "Clubpartners · Websiteprototype",
  directory: "Bekijk alle sponsoren",
  official: "Officieel cluboverzicht",
  main: "Hoofdsponsor",
  partner: "Sponsor of partner",
  become: "Word sponsor",
  enquiry: "Wil je CobraNova steunen? Ga met ons in gesprek over spelersontwikkeling, clubactiviteiten of basketbal in de buurt.",
  contact: "Mail het sponsorteam",
  pause: "Pauzeer de sponsorbanner",
  play: "Speel de sponsorbanner af",
  pauseLabel: "Pauze",
  playLabel: "Afspelen",
  browse: "Bekijk sponsorlogo’s",
  unidentified: "Sponsor in onderzoek",
  unknownLogo: "Logo niet beschikbaar",
  visit: (name: string) => `Bezoek de website van ${name}`,
};

export function sponsorMessages(locale: Locale) {
  return locale === "nl" ? nl : en;
}
