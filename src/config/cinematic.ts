export const cinematicDefaults = {
  rotation: 30,
  floating: 50,
  lighting: 75,
  particles: 40,
  transition: 2,
  player: "random",
  reflection: true,
  blur: true,
  sound: true,
} as const;

export const playerVariants = [
  "youth-male",
  "youth-female",
  "adult-male",
  "adult-female",
] as const;

export const supportedLanguages = ["nl", "en"] as const;

export const cinematicScenes = [
  "ball",
  "player",
  "shot",
  "score",
  "team",
  "navigation",
] as const;

export const introductionConfig = {
  firstVisitOnly: true,
  replayOnReturnHome: true,
  allowManualReplay: true,
  allowSkip: true,
  scrollSnap: true,
  reverseAnimation: true,
} as const;

export const projectConfig = {
  name: "CobraNova",
  title: "Beyond the Game",
  version: "0.1.0",
  prototype: true,
  localOnly: true,
} as const;
