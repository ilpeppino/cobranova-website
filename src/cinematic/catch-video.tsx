"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { catchCut, catchFrameAt } from "@/config/catch-handoff";
import { useCinematic, type CatchDecoder } from "@/state/cinematic";
import { sceneAssets, type VideoMedia } from "./assets";
import { useVideoRendition } from "./video-scene";

function CatchDecoderVideo({ media, anticipation, rendition, hidden, active, finalFallback, description }: {
  media: VideoMedia;
  anticipation: string;
  rendition: "desktop" | "mobile";
  hidden: boolean;
  active: boolean;
  finalFallback: boolean;
  description: string;
}) {
  const element = useRef<HTMLVideoElement>(null);
  const wake = useRef<(() => void) | null>(null);
  const suspended = useRef(hidden);
  const decoder = useCinematic((state) => state.catchDecoder);
  const [posterFailed, setPosterFailed] = useState(false);
  const source = media[rendition];
  const fps = media.fps;

  useEffect(() => {
    suspended.current = hidden;
    if (!hidden) wake.current?.();
  }, [hidden]);

  useEffect(() => {
    const video = element.current!;
    let phase: CatchDecoder["phase"] = "loading";
    let decoded: number | null = null;
    let pending: number | null = null;
    let owns = false;
    let timer: ReturnType<typeof setTimeout>;

    function report() {
      const state = useCinematic.getState();
      const duration = Number.isFinite(video.duration) ? video.duration : null;
      const time = video.readyState >= 1 ? video.currentTime : null;
      const previous = state.catchDecoder;
      if (previous?.phase === phase && previous.frame === decoded && previous.owns === owns &&
          previous.time === time && previous.duration === duration && previous.rendition === rendition &&
          (state.scene !== "player" || state.video?.source === source)) return;
      useCinematic.setState({
        catchDecoder: { phase, frame: decoded, time, duration, rendition, owns },
        ...(state.scene === "player" && { video: { source, rendition, duration, position: time,
          state: phase === "failed" ? "fallback" : phase, fallback: phase === "failed" ? "poster" : null } }),
      });
    }

    function fail() {
      if (phase === "failed") return;
      phase = "failed";
      owns = false;
      clearTimeout(timer);
      report();
      video.removeAttribute("src");
      video.load();
    }

    function update() {
      if (phase === "failed") return;
      const state = useCinematic.getState();
      const cut = catchCut(state.catchMotion.handoff, state.catchHandoff.cutOffset);
      const afterCut = state.scenePosition >= cut;
      if (!afterCut && owns) {
        owns = false;
        report();
      }
      if (suspended.current || pending !== null || video.seeking || video.readyState < 1 ||
          !Number.isFinite(video.duration) || video.duration <= 0) return;

      const last = Math.max(0, Math.round(video.duration * fps) - 1);
      const frame = Math.min(last, catchFrameAt(state.scenePosition, cut, state.catchHandoff));
      if (decoded !== frame) {
        pending = frame;
        phase = "seeking";
        try {
          // An interior timestamp avoids decoder rounding across a frame boundary.
          const time = Math.min(video.duration - 0.001, (frame + 0.25) / fps);
          if (Math.abs(video.currentTime - time) > 0.001) {
            video.currentTime = time;
            clearTimeout(timer);
            timer = setTimeout(fail, 12_000);
            report();
            return;
          }
          if (video.readyState < 2) {
            pending = null;
            return;
          }
          decoded = frame;
          pending = null;
        } catch {
          fail();
          return;
        }
      }
      phase = "ready";
      owns = afterCut;
      clearTimeout(timer);
      report();
    }

    function settled() {
      if (video.seeking) return;
      if (pending !== null && video.readyState >= 2) {
        decoded = pending;
        pending = null;
      }
      update();
    }

    wake.current = update;
    video.addEventListener("loadedmetadata", update);
    video.addEventListener("loadeddata", settled);
    video.addEventListener("seeked", settled);
    video.addEventListener("error", fail);
    const unsubscribe = useCinematic.subscribe((state, last) => {
      if (state.scenePosition !== last.scenePosition || state.catchHandoff !== last.catchHandoff ||
          state.catchMotion.handoff !== last.catchMotion.handoff) update();
    });
    timer = setTimeout(fail, 12_000);
    report();
    video.src = source;
    return () => {
      wake.current = null;
      clearTimeout(timer);
      unsubscribe();
      video.removeEventListener("loadedmetadata", update);
      video.removeEventListener("loadeddata", settled);
      video.removeEventListener("seeked", settled);
      video.removeEventListener("error", fail);
      video.removeAttribute("src");
      video.load();
      useCinematic.setState({ catchDecoder: null });
    };
  }, [source, rendition, fps]);

  const presenting = decoder?.owns === true;
  const failed = decoder?.phase === "failed";
  return (
    <div className="catch-reference catch-media catch-shared-media" data-active={active}
      data-presenting={presenting} data-rendition={rendition} role="img" aria-label={description}>
      <div className="catch-reference-frame catch-shared-frame">
        <Image className="catch-plate-image" src={finalFallback && failed ? (posterFailed ? sceneAssets.player.fallback.src : media.poster) : anticipation}
          alt="" fill sizes="100vw" unoptimized loading="eager" onError={() => setPosterFailed(true)} />
        <video className="catch-video-image" ref={element} muted playsInline preload="auto" aria-hidden="true" />
      </div>
    </div>
  );
}

export function CatchVideo(props: { media: VideoMedia; anticipation: string; hidden: boolean; active: boolean; finalFallback: boolean; description: string }) {
  const rendition = useVideoRendition();
  return <CatchDecoderVideo key={rendition} rendition={rendition} {...props} />;
}
