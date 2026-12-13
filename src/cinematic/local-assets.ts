import inventory from "../../docs/asset-inventory.json";
import { localAssetExists } from "@/config/local-assets";
import { playerVariants, type PlayerVariant } from "@/config/cinematic";
import { sceneAssets, type CinematicAssets, type LocalPath, type VideoMedia } from "./assets";

type VideoScene = "player" | "shot" | "score" | "team";

export function resolveCinematicAssets(): CinematicAssets {
  function installed(scene: VideoScene, profile: string, player?: PlayerVariant): LocalPath | undefined {
    const path = inventory.assets.find((entry) =>
      entry.scene === scene && entry.profile === profile && entry.player === player)?.path;
    if (path?.startsWith("/") && localAssetExists(path)) return path as LocalPath;
  }

  function video(scene: VideoScene, player?: PlayerVariant): VideoMedia | undefined {
    const desktop = installed(scene, "video-desktop", player);
    const mobile = installed(scene, "video-mobile", player);
    const poster = installed(scene, "poster", player);
    if (desktop && mobile && poster) {
      return { kind: "video", desktop, mobile, poster, fps: inventory.profiles["video-desktop"].fps,
        anticipation: scene === "player" && player === "adult-male" ? installed(scene, "anticipation", player) : undefined };
    }
  }

  const scenes = {
    ...sceneAssets,
    player: { ...sceneAssets.player, players: {} },
    shot: { ...sceneAssets.shot, players: {} },
    score: { ...sceneAssets.score, media: video("score") },
    team: { ...sceneAssets.team, media: video("team") },
  } satisfies typeof sceneAssets;
  const assets: CinematicAssets = { scenes, portraits: {}, availablePlayers: [] };

  for (const player of playerVariants) {
    const portrait = installed("player", "player-photo", player);
    if (portrait) assets.portraits[player] = portrait;
    const catchVideo = video("player", player);
    const shotVideo = video("shot", player);
    if (catchVideo && shotVideo) {
      const catchPlayers = assets.scenes.player.players ??= {};
      const shotPlayers = assets.scenes.shot.players ??= {};
      catchPlayers[player] = catchVideo;
      shotPlayers[player] = shotVideo;
      assets.availablePlayers.push(player);
    }
  }
  return assets;
}
