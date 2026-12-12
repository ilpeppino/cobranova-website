"use client";

import type { AudioStatus } from "@/audio/manager";
import { create } from "zustand";
import { cinematicDefaults, playerVariants, type CinematicScene, type CinematicSettings, type IntroScene, type PlayerVariant } from "@/config/cinematic";

type AssetStatus = "idle" | "loading" | "ready" | "placeholder" | "fallback";
type WebGLStatus = "unchecked" | "available" | "unavailable" | "lost";
type Quality = "static" | "lite" | "full";

interface CinematicState {
  settings: CinematicSettings;
  running: boolean;
  session: number;
  audioStatus: AudioStatus;
  scene: CinematicScene;
  scrollProgress: number;
  transitionProgress: number;
  snapProgress: number | null;
  selectedPlayer: PlayerVariant | null;
  quality: Quality;
  assetStatus: AssetStatus;
  webgl: WebGLStatus;
  fps: number | null;
  renderDpr: number | null;
  sceneRequest: { scene: IntroScene } | null;
  start: () => void;
  end: () => void;
  seek: (scene: IntroScene) => void;
  configure: (settings: Partial<CinematicSettings>) => void;
}

export const useCinematic = create<CinematicState>((set) => ({
  settings: { ...cinematicDefaults },
  running: false,
  session: 0,
  audioStatus: "locked",
  scene: "navigation",
  scrollProgress: 0,
  transitionProgress: 0,
  snapProgress: null,
  selectedPlayer: null,
  quality: "static",
  assetStatus: "idle",
  webgl: "unchecked",
  fps: null,
  renderDpr: null,
  sceneRequest: null,
  start: () => set(({ settings, session }) => ({
    session: session + 1,
    running: true,
    scene: "ball",
    scrollProgress: 0,
    transitionProgress: 0,
    snapProgress: null,
    selectedPlayer: settings.player === "random"
      ? playerVariants[Math.floor(Math.random() * playerVariants.length)]
      : settings.player,
    quality: "static",
    assetStatus: "idle",
    webgl: "unchecked",
    fps: null,
    renderDpr: null,
    sceneRequest: null,
  })),
  end: () => set({
    running: false,
    scene: "navigation",
    scrollProgress: 1,
    transitionProgress: 0,
    snapProgress: null,
    assetStatus: "idle",
    quality: "static",
    fps: null,
    renderDpr: null,
    sceneRequest: null,
  }),
  seek: (scene) => set({ sceneRequest: { scene } }),
  configure: (settings) => set((state) => ({ settings: { ...state.settings, ...settings } })),
}));
