import { createTranslator } from "next-intl";
import type { Locale } from "./routes";

const en = {
  headline: "<orange>More</orange> than a <blue>game</blue>.",
  tagline: "Beyond the game",
  intro: "Build your game. Find your team.",
  explore: "Explore CobraNova",
  home: "Home",
  membersLogin: "Members Login",
  menu: "Open site menu",
  back: "Back to the hub",
  language: "Language",
  skip: "Skip to content",
  notice: "Club information · Website prototype",
  join: "Join CobraNova",
  shop: "Official webshop",
  prototype: "CobraNova website prototype",
  sound: "Sound preference",
  soundOn: "Sound on",
  soundOff: "Sound off",
  soundNote: "Controls cinematic audio when local sound assets are available.",
  next: "Next section",
  description: "A bilingual basketball club website prototype.",
};

const nl: typeof en = {
  headline: "<orange>Meer</orange> dan een <blue>spel</blue>.",
  tagline: "Meer dan basketbal",
  intro: "Ontwikkel je spel. Vind je team.",
  explore: "Ontdek CobraNova",
  home: "Home",
  membersLogin: "Ledenlogin",
  menu: "Open het websitemenu",
  back: "Terug naar het overzicht",
  language: "Taal",
  skip: "Naar de inhoud",
  notice: "Clubinformatie · Websiteprototype",
  join: "Word lid van CobraNova",
  shop: "Officiële webshop",
  prototype: "CobraNova-websiteprototype",
  sound: "Geluidsvoorkeur",
  soundOn: "Geluid aan",
  soundOff: "Geluid uit",
  soundNote: "Regelt het filmgeluid zodra lokale geluidsbestanden beschikbaar zijn.",
  next: "Volgende onderdeel",
  description: "Een tweetalig websiteprototype voor een basketbalclub.",
};

export function siteMessages(locale: Locale) {
  return createTranslator({ locale, messages: locale === "nl" ? nl : en });
}
