"use client";

import { useEffect } from "react";
import { useCinematic } from "@/state/cinematic";
import { useVisitorPreferences } from "@/state/visitor-preferences";
import type { SoundFiles } from "./manifest";
import { CinematicAudioManager } from "./manager";

export function CinematicAudio({ files }: { files: SoundFiles }) {
  useEffect(() => {
    const manager = new CinematicAudioManager(files, (audioStatus) => useCinematic.setState({ audioStatus }));

    function sync(newSession = false) {
      const { scene, settings } = useCinematic.getState();
      manager.update(useVisitorPreferences.getState().sound && settings.sound, settings.volume, scene, newSession);
    }

    const unsubscribeVisitor = useVisitorPreferences.subscribe((state, last) => {
      if (state.sound !== last.sound) sync();
    });
    const unsubscribeCinematic = useCinematic.subscribe((state, last) => {
      if (state.scene !== last.scene || state.session !== last.session ||
        state.settings.sound !== last.settings.sound || state.settings.volume !== last.settings.volume) {
        sync(state.session !== last.session);
      }
    });

    function onInteraction(event: Event) {
      if (!event.isTrusted || navigator.userActivation?.isActive === false) return;
      // The sound switch updates the visitor store before this bubbling listener runs.
      sync();
      void manager.unlock();
    }

    function onPointerUp(event: PointerEvent) {
      if (event.target instanceof Element && event.target.closest("button, a, input, select")) return;
      onInteraction(event);
    }

    // Click covers control activation. Pointerup also permits a native swipe to unlock audio.
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("click", onInteraction);
    window.addEventListener("keydown", onInteraction);
    sync();

    return () => {
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("click", onInteraction);
      window.removeEventListener("keydown", onInteraction);
      unsubscribeVisitor();
      unsubscribeCinematic();
      manager.dispose();
      useCinematic.setState({ audioStatus: "locked" });
    };
  }, [files]);

  return null;
}
