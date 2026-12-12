import type { IntroScene } from "@/config/cinematic";

interface SoundAsset {
  file?: `/audio/${string}`;
  loop?: boolean;
  scenes: readonly IntroScene[];
}

// Assign a local file only once the asset is delivered.
export const soundAssets = {
  bounce: { scenes: ["ball"] },
  impact: { scenes: ["player"] },
  net: { scenes: ["score"] },
  ambience: { scenes: ["ball", "player", "shot", "score", "team"], loop: true },
  celebration: { scenes: ["team"] },
} satisfies Record<string, SoundAsset>;

export type SoundCue = keyof typeof soundAssets;
export type SoundFiles = Partial<Record<SoundCue, NonNullable<SoundAsset["file"]>>>;
export const soundCues = Object.keys(soundAssets) as SoundCue[];
export function soundAsset(cue: SoundCue): SoundAsset { return soundAssets[cue]; }
