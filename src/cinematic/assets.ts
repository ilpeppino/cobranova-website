import type { IntroScene, PlayerVariant } from "@/config/cinematic";

export type LocalPath = `/${string}`;

export type VideoMedia = {
  kind: "video";
  desktop: LocalPath;
  mobile: LocalPath;
  poster: LocalPath;
  anticipation?: LocalPath;
  fps: number;
};

export type SceneMedia =
  | { kind: "image"; src: LocalPath }
  | VideoMedia
  | { kind: "sequence"; frames: readonly [LocalPath, ...LocalPath[]] };

interface SceneAssets {
  fallback: Extract<SceneMedia, { kind: "image" }>;
  media?: SceneMedia;
  players?: Partial<Record<PlayerVariant, SceneMedia>>;
}

export const brandLogo = "/images/brand/cobranova-logo.svg";
export const courtReference = "/images/court/court-lighting-reference.webp";
export const ballTextures = {
  height: "/textures/ball-relief.webp",
  grain: "/textures/ball-leather-grain.webp",
  fallback: "/images/court/ball-study.webp",
  decal: "/textures/ball-brand-decal.png",
} as const;

export const sceneAssets: Record<IntroScene, SceneAssets> = {
  ball: { fallback: { kind: "image", src: ballTextures.fallback } },
  player: { fallback: { kind: "image", src: "/images/court/player-study.webp" } },
  shot: { fallback: { kind: "image", src: "/images/court/shot-study.webp" } },
  score: { fallback: { kind: "image", src: "/images/court/score-study.webp" } },
  team: { fallback: { kind: "image", src: "/images/court/team-study.webp" } },
};

export interface CinematicAssets {
  scenes: typeof sceneAssets;
  portraits: Partial<Record<PlayerVariant, LocalPath>>;
  availablePlayers: PlayerVariant[];
}

export function sceneMedia(scenes: typeof sceneAssets, scene: IntroScene, player: PlayerVariant | null) {
  const assets = scenes[scene];
  const media = scene === "player" || scene === "shot"
    ? player && assets.players?.[player]
    : assets.media;
  return { media: media ?? assets.fallback, placeholder: !media };
}

export function previewSource(media: SceneMedia) {
  if (media.kind === "video") return media.poster;
  return media.kind === "sequence" ? media.frames[0] : media.src;
}
