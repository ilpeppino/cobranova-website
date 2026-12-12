import type { IntroScene, PlayerVariant } from "@/config/cinematic";

type LocalPath = `/${string}`;

export type SceneMedia =
  | { kind: "image"; src: LocalPath }
  | { kind: "video"; src: LocalPath; poster: LocalPath }
  | { kind: "sequence"; frames: readonly [LocalPath, ...LocalPath[]] };

interface SceneAssets {
  fallback: SceneMedia;
  media?: SceneMedia;
  players?: Partial<Record<PlayerVariant, SceneMedia>>;
}

export const ballTextures = {
  height: "/textures/ball-relief.webp",
  fallback: "/images/court/ball-study.webp",
} as const;

export const sceneAssets: Record<IntroScene, SceneAssets> = {
  ball: { fallback: { kind: "image", src: ballTextures.fallback } },
  player: { fallback: { kind: "image", src: "/images/court/player-study.webp" } },
  shot: { fallback: { kind: "image", src: "/images/court/shot-study.webp" } },
  score: { fallback: { kind: "image", src: "/images/court/score-study.webp" } },
  team: { fallback: { kind: "image", src: "/images/court/team-study.webp" } },
};

export function sceneMedia(scene: IntroScene, player: PlayerVariant | null) {
  const assets = sceneAssets[scene];
  const media = (player && assets.players?.[player]) || assets.media;
  return { media: media ?? assets.fallback, placeholder: !media };
}

export function previewSource(media: SceneMedia) {
  if (media.kind === "video") return media.poster;
  return media.kind === "sequence" ? media.frames[0] : media.src;
}
