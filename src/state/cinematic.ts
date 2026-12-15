"use client";

import type { AudioStatus } from "@/audio/manager";
import { create } from "zustand";
import { cinematicLeatherAppearance, type BallAppearance } from "@/config/ball-appearance";
import { catchHandoffDefaults, type CatchHandoffSettings } from "@/config/catch-handoff";
import { catchMotionDefaults, catchTitleDefaults, cinematicDefaults, type CatchMotionSettings, type CatchTitleSettings, type CinematicScene, type CinematicSettings, type IntroScene, type PlayerVariant } from "@/config/cinematic";

type AssetStatus = "idle" | "loading" | "ready" | "placeholder" | "fallback";
type WebGLStatus = "unchecked" | "available" | "unavailable" | "lost";
type Quality = "static" | "lite" | "full";
export type CatchPreviewRequest = { type: "seek"; progress: number } | { type: "forward" | "reverse" | "pause" | "clean" | "release" };

export interface VideoDiagnostics {
  source: string | null;
  rendition: "desktop" | "mobile" | null;
  duration: number | null;
  position: number | null;
  state: "loading" | "seeking" | "ready" | "fallback";
  fallback: "poster" | "storyboard" | "ball-study" | null;
}

export interface CatchDecoder {
  phase: "loading" | "seeking" | "ready" | "failed";
  frame: number | null;
  time: number | null;
  duration: number | null;
  rendition: "desktop" | "mobile";
  owns: boolean;
}

interface CinematicState {
  settings: CinematicSettings;
  ballAppearance: BallAppearance;
  appearanceBeforeImport: BallAppearance | null;
  catchMotion: CatchMotionSettings;
  catchHandoff: CatchHandoffSettings;
  catchDecoder: CatchDecoder | null;
  catchTitles: CatchTitleSettings;
  debugCatch: boolean;
  debugCatchAperture: boolean;
  catchInspection: boolean;
  catchClean: "gutter" | "flush" | null;
  catchPreviewRequest: CatchPreviewRequest | null;
  ballReady: boolean;
  scenePosition: number;
  configureCatch: (settings: Partial<CatchMotionSettings>) => void;
  running: boolean;
  session: number;
  audioStatus: AudioStatus;
  scene: CinematicScene;
  scrollProgress: number;
  transitionProgress: number;
  mediaProgress: number;
  video: VideoDiagnostics | null;
  snapProgress: number | null;
  selectedPlayer: PlayerVariant | null;
  quality: Quality;
  assetStatus: AssetStatus;
  webgl: WebGLStatus;
  fps: number | null;
  renderDpr: number | null;
  sceneRequest: { scene: IntroScene } | null;
  start: (availablePlayers: readonly PlayerVariant[]) => void;
  end: () => void;
  seek: (scene: IntroScene) => void;
  configure: (settings: Partial<CinematicSettings>) => void;
}

export const useCinematic = create<CinematicState>((set) => ({
  settings: { ...cinematicDefaults },
  ballAppearance: cinematicLeatherAppearance,
  appearanceBeforeImport: null,
  catchMotion: catchMotionDefaults,
  catchHandoff: catchHandoffDefaults,
  catchDecoder: null,
  catchTitles: catchTitleDefaults,
  debugCatch: false,
  debugCatchAperture: false,
  catchInspection: false,
  catchClean: null,
  catchPreviewRequest: null,
  ballReady: false,
  scenePosition: 0,
  configureCatch: (settings) => set((state) => ({ catchMotion: { ...state.catchMotion, ...settings } })),
  running: false,
  session: 0,
  audioStatus: "locked",
  scene: "navigation",
  scrollProgress: 0,
  transitionProgress: 0,
  mediaProgress: 0,
  video: null,
  snapProgress: null,
  selectedPlayer: null,
  quality: "static",
  assetStatus: "idle",
  webgl: "unchecked",
  fps: null,
  renderDpr: null,
  sceneRequest: null,
  start: (availablePlayers) => set(({ settings, session }) => ({
    session: session + 1,
    running: true,
    scene: "ball",
    scrollProgress: 0,
    scenePosition: 0,
    ballReady: false,
    catchDecoder: null,
    catchInspection: false,
    catchClean: null,
    catchPreviewRequest: null,
    transitionProgress: 0,
    mediaProgress: 0,
    video: null,
    snapProgress: null,
    selectedPlayer: settings.player === "random"
      ? availablePlayers[Math.floor(Math.random() * availablePlayers.length)] ?? null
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
    ballReady: false,
    catchDecoder: null,
    catchInspection: false,
    catchClean: null,
    catchPreviewRequest: null,
    transitionProgress: 0,
    mediaProgress: 0,
    video: null,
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
