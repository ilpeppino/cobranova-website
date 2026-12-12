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
  scale: 1,
  fov: 37,
  framing: 1,
  exposure: 1,
  quality: "auto",
  volume: 1,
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

export type CinematicScene = (typeof cinematicScenes)[number];
export type IntroScene = Exclude<CinematicScene, "navigation">;
export type PlayerVariant = (typeof playerVariants)[number];
export type CinematicSettings = {
  rotation: number;
  floating: number;
  lighting: number;
  particles: number;
  transition: number;
  player: PlayerVariant | "random";
  reflection: boolean;
  blur: boolean;
  sound: boolean;
  scale: number;
  fov: number;
  framing: number;
  exposure: number;
  quality: "auto" | "lite" | "full" | "static";
  volume: number;
};

export const introductionScenes = cinematicScenes.filter((scene): scene is IntroScene => scene !== "navigation");

export const numericSettings = {
  rotation: { min: 0, max: 100, step: 1 },
  floating: { min: 0, max: 100, step: 1 },
  scale: { min: 0.6, max: 1.4, step: 0.01 },
  lighting: { min: 0, max: 100, step: 1 },
  particles: { min: 0, max: 100, step: 1 },
  transition: { min: 0.15, max: 5, step: 0.05 },
  fov: { min: 28, max: 58, step: 1 },
  framing: { min: 0.8, max: 1.3, step: 0.01 },
  exposure: { min: 0.4, max: 1.8, step: 0.05 },
  volume: { min: 0, max: 1, step: 0.01 },
} as const satisfies Partial<Record<keyof CinematicSettings, { min: number; max: number; step: number }>>;

export const qualityOptions = ["auto", "lite", "full", "static"] as const;
