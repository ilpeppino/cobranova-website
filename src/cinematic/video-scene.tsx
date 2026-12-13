"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useCinematic, type VideoDiagnostics } from "@/state/cinematic";
import type { VideoMedia } from "./assets";

const mobileQuery = "(max-width: 760px), (pointer: coarse)";

function subscribeRendition(change: () => void) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

function currentRendition() {
  return window.matchMedia(mobileQuery).matches ? "mobile" : "desktop";
}

export function useVideoRendition() {
  return useSyncExternalStore(subscribeRendition, currentRendition, () => "desktop" as const);
}

export function videoTime(progress: number, duration: number, fps: number) {
  const normalized = Math.min(1, Math.max(0, progress));
  const lastFrame = Math.max(0, duration - 1 / fps);
  return Math.min(normalized * duration, lastFrame);
}

function ScrubVideo({ media, rendition, hidden, description, onPosterError }: {
  media: VideoMedia;
  rendition: "mobile" | "desktop";
  hidden: boolean;
  description: string;
  onPosterError: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const retrySeek = useRef<(() => void) | null>(null);
  const visible = useRef(!hidden);
  const [presenting, setPresenting] = useState(false);
  const source = media[rendition];

  useEffect(() => {
    visible.current = !hidden;
    if (!hidden) retrySeek.current?.();
  }, [hidden]);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const player = element;
    const scene = useCinematic.getState().scene;
    let failed = false;
    let pending = false;
    let shown = false;
    let diagnostics: VideoDiagnostics = { source, rendition, duration: null, position: null, state: "loading", fallback: "poster" };
    useCinematic.setState({ assetStatus: "loading", quality: "static", video: diagnostics });

    function report(state: VideoDiagnostics["state"], fallback: VideoDiagnostics["fallback"]) {
      diagnostics = {
        ...diagnostics, state, fallback,
        duration: Number.isFinite(player.duration) ? player.duration : null,
        position: player.readyState >= 1 ? player.currentTime : null,
      };
      useCinematic.setState({ video: diagnostics });
    }

    function fail() {
      if (failed) return;
      failed = true;
      clearTimeout(timer);
      setPresenting(false);
      report("fallback", "poster");
      useCinematic.setState({ assetStatus: "fallback" });
      player.pause();
      player.removeAttribute("src");
      player.load();
    }

    function seekLatest() {
      const state = useCinematic.getState();
      if (state.scene !== scene || failed || !visible.current || pending || player.seeking || player.readyState < 1 ||
          !Number.isFinite(player.duration) || player.duration <= 0) return;
      const time = videoTime(state.mediaProgress, player.duration, media.fps);
      if (Math.abs(time - player.currentTime) > 0.5 / media.fps) {
        try {
          pending = true;
          player.currentTime = time;
          report("seeking", shown ? null : "poster");
        } catch {
          fail();
        }
      } else if (player.readyState >= 2 && !shown) {
        shown = true;
        clearTimeout(timer);
        setPresenting(true);
        report("ready", null);
        useCinematic.setState({ assetStatus: "ready" });
      }
    }

    function settled() {
      pending = false;
      seekLatest();
      if (shown && !pending && !failed) report("ready", null);
    }

    retrySeek.current = seekLatest;
    player.addEventListener("loadedmetadata", seekLatest);
    player.addEventListener("loadeddata", seekLatest);
    player.addEventListener("seeked", settled);
    player.addEventListener("error", fail);
    const unsubscribe = useCinematic.subscribe((state, last) => {
      if (state.mediaProgress !== last.mediaProgress) seekLatest();
    });
    const timer = setTimeout(fail, 12_000);
    player.src = source;

    return () => {
      clearTimeout(timer);
      retrySeek.current = null;
      unsubscribe();
      player.removeEventListener("loadedmetadata", seekLatest);
      player.removeEventListener("loadeddata", seekLatest);
      player.removeEventListener("seeked", settled);
      player.removeEventListener("error", fail);
      player.pause();
      player.removeAttribute("src");
      player.load();
    };
  }, [source, rendition, media.fps]);

  return (
    <div className="cinematic-video" data-rendition={rendition} data-presenting={presenting}
      role="img" aria-label={description}>
      <Image src={media.poster} alt="" fill sizes="100vw" unoptimized onError={onPosterError} />
      <video ref={video} muted playsInline preload="auto" aria-hidden="true" />
    </div>
  );
}

export function VideoScene({ media, reducedMotion, hidden, description, onPosterError }: {
  media: VideoMedia;
  reducedMotion: boolean;
  hidden: boolean;
  description: string;
  onPosterError: () => void;
}) {
  const rendition = useVideoRendition();
  useEffect(() => {
    if (reducedMotion) {
      useCinematic.setState({ assetStatus: "ready", quality: "static", video: {
        source: null, rendition: null, duration: null, position: null, state: "fallback", fallback: "poster",
      } });
    }
    return () => useCinematic.setState({ video: null });
  }, [reducedMotion]);

  if (reducedMotion) {
    return <div className="cinematic-video" data-presenting="false">
      <Image src={media.poster} alt={description} fill sizes="100vw" unoptimized onError={onPosterError} />
    </div>;
  }

  return <ScrubVideo key={rendition} media={media} rendition={rendition} hidden={hidden}
    description={description} onPosterError={onPosterError} />;
}
