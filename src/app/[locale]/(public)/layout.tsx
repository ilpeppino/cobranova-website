import type { ReactNode } from "react";
import { localSoundFiles } from "@/audio/local-files";
import { CinematicAudio } from "@/audio/runtime";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <>{children}<CinematicAudio files={localSoundFiles()} /></>;
}
