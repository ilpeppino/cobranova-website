import type { Locale } from "@/i18n/routes";
import type { IntroScene } from "@/config/cinematic";

interface SceneCopy {
  title: string;
  headline: string;
  visual: string;
}

export interface CinematicCopy {
  replay: string;
  skip: string;
  menu: string;
  progress: string;
  previous: string;
  next: string;
  finish: string;
  loading: string;
  fallback: string;
  posterFallback: string;
  catchProof: string;
  placeholder: string;
  scroll: string;
  pause: string;
  resume: string;
  scenes: Record<IntroScene, SceneCopy>;
}

export const cinematicCopy = {
  en: {
    replay: "Replay introduction",
    skip: "Skip introduction",
    menu: "Open navigation hub",
    progress: "Introduction scenes",
    previous: "Previous scene",
    next: "Next scene",
    finish: "Finish introduction",
    loading: "Loading scene",
    fallback: "Static ball study",
    posterFallback: "Video unavailable · scene still",
    catchProof: "Catch composition study",
    placeholder: "Storyboard placeholder",
    pause: "Pause ball animation",
    resume: "Resume ball animation",
    scroll: "Scroll to continue",
    scenes: {
      ball: { title: "The Ball", headline: "It all starts here.", visual: "A matte black basketball floats under a spotlight." },
      player: { title: "The Player", headline: "Believe in yourself.", visual: "The ball arriving in a player’s hands." },
      shot: { title: "The Shot", headline: "Aim higher.", visual: "The ball arcing toward the basket." },
      score: { title: "The Score", headline: "Make it count.", visual: "The ball passing through the net." },
      team: { title: "The Team", headline: "We rise together.", visual: "The team celebrating after scoring." },
    },
  },
  nl: {
    replay: "Introductie opnieuw afspelen",
    skip: "Introductie overslaan",
    menu: "Navigatie openen",
    progress: "Introductiescènes",
    previous: "Vorige scène",
    next: "Volgende scène",
    finish: "Introductie afronden",
    loading: "Scène laden",
    fallback: "Statisch beeld van de bal",
    posterFallback: "Video niet beschikbaar · stilstaand beeld",
    catchProof: "Compositiestudie van de vangst",
    placeholder: "Voorlopig storyboardbeeld",
    pause: "Balanimatie pauzeren",
    resume: "Balanimatie hervatten",
    scroll: "Scrol om verder te gaan",
    scenes: {
      ball: { title: "De bal", headline: "Hier begint het allemaal.", visual: "Een matzwarte basketbal zweeft onder een spot." },
      player: { title: "De speler", headline: "Geloof in jezelf.", visual: "De bal die in de handen van een speler terechtkomt." },
      shot: { title: "Het schot", headline: "Mik hoger.", visual: "De bal die in een boog naar de basket vliegt." },
      score: { title: "De score", headline: "Laat het tellen.", visual: "De bal die door het net valt." },
      team: { title: "Het team", headline: "Samen groeien we.", visual: "Het team viert de score." },
    },
  },
} satisfies Record<Locale, CinematicCopy>;
