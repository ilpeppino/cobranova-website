import production from "../../docs/asset-inventory.json";
import { localAssetExists } from "@/config/local-assets";
import { soundAsset, soundCues, type SoundCue } from "@/audio/manifest";
import { ballTextures, sceneAssets, type SceneMedia } from "@/cinematic/assets";
import { introductionScenes, playerVariants, type CinematicScene, type PlayerVariant } from "@/config/cinematic";

export type InventoryAsset = {
  status: "available" | "placeholder" | "missing";
  kind: "texture" | "study" | "media" | "player" | "photo" | "shell" | "audio"
    | "brand" | "model" | "reference" | "poster" | "sequence" | "portrait" | "content";
  paths: readonly string[];
  player?: PlayerVariant;
  cue?: SoundCue;
  optional?: boolean;
  fileCount?: number;
};

export interface AssetInventory {
  scenes: { scene: CinematicScene; assets: InventoryAsset[] }[];
  content: InventoryAsset[];
  audio: InventoryAsset[];
}

type ProductionAsset = Pick<InventoryAsset, "kind" | "player" | "cue" | "optional"> & {
  path: string;
  scene?: CinematicScene;
  frames?: number;
  existing?: boolean;
};

const plan = production.assets as readonly ProductionAsset[];

function pathsFor(media?: SceneMedia): readonly string[] {
  if (!media) return [];
  if (media.kind === "sequence") return media.frames;
  return media.kind === "video" ? [media.desktop, media.mobile, media.poster] : [media.src];
}

function asset(kind: InventoryAsset["kind"], paths: readonly string[], placeholder = false): InventoryAsset {
  const present = paths.length > 0 && paths.every(localAssetExists);
  return { kind, paths, status: present ? (placeholder ? "placeholder" : "available") : "missing" };
}

function plannedAsset({ path, kind, frames, player, optional }: ProductionAsset): InventoryAsset {
  if (!frames) return { ...asset(kind, [path]), player, optional };
  const framePaths = Array.from({ length: frames }, (_, i) => path.replace("%04d", String(i + 1).padStart(4, "0")));
  return { ...asset(kind, framePaths), player, optional, paths: [path], fileCount: frames };
}

function addPlanned(scene: CinematicScene, runtime: InventoryAsset[]) {
  const registeredPaths = new Set(runtime.flatMap(({ paths }) => paths));
  return [...runtime, ...plan
    .filter((entry) => entry.scene === scene && !entry.existing && !registeredPaths.has(entry.path))
    .map(plannedAsset)];
}

export function inspectAssets(registered: typeof sceneAssets): AssetInventory {
  const scenes: AssetInventory["scenes"] = introductionScenes.map((scene) => {
    const entry = registered[scene];
    const assets: InventoryAsset[] = [asset("study", pathsFor(entry.fallback), scene !== "ball")];
    if (scene === "ball") assets.unshift(asset("texture", [ballTextures.height]), asset("texture", [ballTextures.grain]));
    if (entry.media) assets.push(asset("media", pathsFor(entry.media)));
    for (const player of playerVariants) {
      const media = entry.players?.[player];
      if (media) assets.push({ ...asset("player", pathsFor(media)), player });
    }
    return { scene, assets: addPlanned(scene, assets) };
  });

  scenes.push({ scene: "navigation", assets: addPlanned("navigation", [{ kind: "shell", status: "available", paths: [] }]) });
  const audio = soundCues.map((cue) => {
    const file = soundAsset(cue).file ?? plan.find((entry) => entry.cue === cue)?.path;
    return { ...asset("audio", file ? [file] : []), cue };
  });
  const content = plan.filter((entry) => entry.kind === "content").map(plannedAsset);
  return { scenes, content, audio };
}
