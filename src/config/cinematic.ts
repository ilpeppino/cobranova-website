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

export const catchMotionStart = 0.1;

export const catchTitleControls = {
  outgoingEnd: { initial: 0.22, min: 0.02, max: 0.5, step: 0.01 },
  incomingStart: { initial: 0.8, min: 0.5, max: 0.98, step: 0.01 },
} as const;

export const catchTitleDefaults = {
  outgoingEnd: catchTitleControls.outgoingEnd.initial,
  incomingStart: catchTitleControls.incomingStart.initial,
};

export type CatchTitleSettings = Record<keyof typeof catchTitleControls, number>;

export const catchMotionControls = {
  startX: { initial: 0, min: -1, max: 1, step: 0.01 },
  startY: { initial: 0, min: -1, max: 1, step: 0.01 },
  startZ: { initial: 0, min: -1.5, max: 1, step: 0.01 },
  bend: { initial: 0.36, min: -3, max: 3, step: 0.01 },
  lift: { initial: 0.85, min: -2, max: 3, step: 0.01 },
  control1Z: { initial: -0.5, min: -6, max: 1, step: 0.01 },
  control2X: { initial: 1.33, min: -3, max: 3, step: 0.01 },
  control2Y: { initial: 1.09, min: -2, max: 3, step: 0.01 },
  control2Z: { initial: -2, min: -8, max: 1, step: 0.01 },
  targetX: { initial: 1.35, min: -2.5, max: 2.5, step: 0.01 },
  targetY: { initial: 0.62, min: -1.5, max: 1.5, step: 0.01 },
  targetZ: { initial: -3.4, min: -8, max: 0.5, step: 0.01 },
  turns: { initial: 1, min: -2, max: 2, step: 0.01 },
  cameraTracking: { initial: 0.28, min: 0, max: 1, step: 0.01 },
  cameraTargetX: { initial: 0, min: -2, max: 2, step: 0.01 },
  cameraTargetY: { initial: 0.27, min: -2, max: 2, step: 0.01 },
  cameraTargetZ: { initial: 0, min: -4, max: 1, step: 0.01 },
  handoff: { initial: 0.8, min: 0.57, max: 0.87, step: 0.01 },
} as const;

export type CatchMotionField = keyof typeof catchMotionControls;
export type CatchMotionSettings = Record<CatchMotionField, number>;

export const catchMotionDefaults = Object.fromEntries(
  Object.entries(catchMotionControls).map(([field, { initial }]) => [field, initial]),
) as CatchMotionSettings;
