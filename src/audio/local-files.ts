import { localAssetExists } from "@/config/local-assets";
import { soundAsset, soundCues, type SoundFiles } from "./manifest";

export function localSoundFiles(): SoundFiles {
  const files: SoundFiles = {};
  for (const cue of soundCues) {
    const file = soundAsset(cue).file;
    if (file && localAssetExists(file)) files[cue] = file;
  }
  return files;
}
