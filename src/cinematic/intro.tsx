"use client";

import Image from "next/image";
import { ArrowDown, ArrowUp, Menu, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { introductionConfig, introductionScenes } from "@/config/cinematic";
import { catchCut } from "@/config/catch-handoff";
import { useCinematic } from "@/state/cinematic";
import { courtReference, sceneMedia, type CinematicAssets } from "./assets";
import type { CinematicCopy } from "./messages";
import { easeInOut } from "./catch-motion";
import { CatchVideo } from "./catch-video";
import { BallVisual, preloadScene, sceneRegistry } from "./scene-registry";
import { useSceneScroll } from "./use-scene-scroll";

export default function Introduction({ copy, scenes, reducedMotion, onFinish }: {
  copy: CinematicCopy;
  scenes: CinematicAssets["scenes"];
  reducedMotion: boolean;
  onFinish: () => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const scene = useCinematic((state) => state.scene);
  const player = useCinematic((state) => state.selectedPlayer);
  const status = useCinematic((state) => state.assetStatus);
  const blur = useCinematic((state) => state.settings.blur);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const index = scene === "navigation" ? 0 : introductionScenes.indexOf(scene);
  const id = introductionScenes[index];
  const Visual = id === "ball" ? null : sceneRegistry[id].Visual;
  const selected = sceneMedia(scenes, id, player);
  const incoming = sceneMedia(scenes, "player", player).media;
  const catchVideo = !reducedMotion && player === "adult-male" && incoming.kind === "video" ? incoming : null;
  const reference = catchVideo?.anticipation;
  const catchEnabled = Boolean(catchVideo);
  const ballReady = useCinematic((state) => state.ballReady);
  const inspection = useCinematic((state) => state.catchInspection);
  const clean = useCinematic((state) => state.catchClean);
  const inFlight = useCinematic((state) => state.scenePosition > 0.001);
  const decoderFailed = useCinematic((state) => state.catchDecoder?.phase === "failed");
  const showMedia = useCinematic((state) => state.scenePosition >= catchCut(state.catchMotion.handoff, state.catchHandoff.cutOffset) &&
    (state.catchDecoder?.owns === true || state.catchDecoder?.phase === "failed"));
  const nearCatch = id === "ball" || id === "player";
  const showProof = catchEnabled && !showMedia && inFlight && nearCatch;
  const showBall = id === "ball" || showProof;
  const sceneCopy = copy.scenes[id];
  const navigate = useSceneScroll(track, stage, reducedMotion, onFinish);

  useEffect(() => {
    if (!document.activeElement?.closest("[data-cobranova-studio]")) stage.current?.focus({ preventScroll: true });

    function visibility() { setHidden(document.hidden); }
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);

  useEffect(() => {
    if (index > 0) preloadScene(sceneMedia(scenes, introductionScenes[index - 1], player).media);
    if (index + 1 < introductionScenes.length) preloadScene(sceneMedia(scenes, introductionScenes[index + 1], player).media);
  }, [index, player, scenes]);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    function paint() {
      const { scenePosition, catchMotion, catchHandoff, catchTitles, catchDecoder, scene } = useCinematic.getState();
      const cut = catchCut(catchMotion.handoff, catchHandoff.cutOffset);
      if (!reducedMotion && scenePosition <= 1) {
        const opacity = scene === "ball"
          ? 1 - easeInOut(scenePosition / catchTitles.outgoingEnd)
          : easeInOut((scenePosition - catchTitles.incomingStart) / (1 - catchTitles.incomingStart));
        const waitingForCut = catchEnabled && catchTitles.incomingStart >= cut && scenePosition >= cut &&
          !catchDecoder?.owns && catchDecoder?.phase !== "failed";
        element?.style.setProperty("--title-opacity", waitingForCut ? "0" : String(opacity));
      } else {
        element?.style.removeProperty("--title-opacity");
      }
      if (catchEnabled) {
        element?.style.setProperty("--catch-poster-opacity", String(easeInOut(
          (scenePosition - catchHandoff.revealStart) / (catchHandoff.revealEnd - catchHandoff.revealStart))));
        element?.style.setProperty("--catch-aperture", String(easeInOut((scenePosition - cut + 0.09) / 0.09)));
        element?.style.setProperty("--catch-media-x", String(0.5 + catchHandoff.mediaX / 2));
        element?.style.setProperty("--catch-media-y", String(0.5 + catchHandoff.mediaY / 2));
        element?.style.setProperty("--catch-media-scale", String(catchHandoff.mediaScale));
      }
    }
    paint();
    return useCinematic.subscribe((state, last) => {
      if (state.scenePosition !== last.scenePosition || state.catchHandoff !== last.catchHandoff ||
          state.catchMotion !== last.catchMotion || state.catchTitles !== last.catchTitles || state.scene !== last.scene ||
          state.catchDecoder?.owns !== last.catchDecoder?.owns || state.catchDecoder?.phase !== last.catchDecoder?.phase) paint();
    });
  }, [catchEnabled, reducedMotion]);

  function handleKeys(event: KeyboardEvent<HTMLElement>) {
    if (clean) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "Escape" && introductionConfig.allowSkip) {
      event.preventDefault();
      onFinish();
    } else if (["ArrowDown", "PageDown", "ArrowRight"].includes(event.key)) {
      event.preventDefault();
      navigate.current(1, true);
    } else if (["ArrowUp", "PageUp", "ArrowLeft"].includes(event.key)) {
      event.preventDefault();
      navigate.current(-1, true);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      navigate.current(event.key === "Home" ? 0 : introductionScenes.length);
    }
  }

  return (
    <div ref={track} className="cinematic-track" data-reduced={reducedMotion}
      style={{ "--scene-count": introductionScenes.length } as CSSProperties}>
      <main id="main" ref={stage} className="cinematic-stage" tabIndex={-1} onKeyDown={handleKeys}
        data-scene={id} data-player={player} data-blur={blur} data-asset-status={status} data-catch-clean={clean || undefined}
        data-catch-renderer={catchEnabled && nearCatch ? showMedia ? decoderFailed ? "possession-poster" : "video" :
          ballReady ? "three" : "anticipation" : undefined}>
        <div className="ball-court-reference" data-active={id === "ball" || id === "player"} aria-hidden="true">
          <Image src={courtReference} alt="" fill sizes="100vw" unoptimized loading="eager" />
        </div>
        {catchVideo && nearCatch ? (
          <div className="cinematic-art catch-media catch-video-layer" data-catch-flight={!showMedia} key="hybrid-catch">
            <CatchVideo media={catchVideo} description={copy.scenes.player.visual} hidden={hidden} />
          </div>
        ) : Visual && (
          <div className="cinematic-art" data-video={selected.media.kind === "video"} key={id}>
            {id !== "player" && <div className="cinematic-light" />}
            <Visual scene={id} description={sceneCopy.visual} selected={selected} reducedMotion={reducedMotion} paused={hidden} />
          </div>
        )}
        {reference && (
          <div className="catch-reference catch-media" data-active={showProof} aria-hidden="true">
            <div className="catch-reference-frame">
              <Image src={reference} alt="" fill sizes="100vw" unoptimized loading="eager" />
            </div>
          </div>
        )}
        <div className="cinematic-ball-layer" data-active={showBall} data-linked={catchEnabled} aria-hidden={id !== "ball"}>
          <BallVisual description={copy.scenes.ball.visual} reducedMotion={reducedMotion}
            catchEnabled={catchEnabled} paused={hidden || !showBall || inspection || (paused && !showProof)} />
        </div>
        <div className="cinematic-content frame">
          <div className="cinematic-top">
            <p className="label">{String(index + 1).padStart(2, "0")} / {String(introductionScenes.length).padStart(2, "0")}</p>
            <div className="cinematic-actions">
              {introductionConfig.allowSkip && <button className="label" onClick={onFinish}>{copy.skip}</button>}
              <button className="cinematic-icon" aria-label={copy.menu} onClick={onFinish}><Menu size={20} aria-hidden /></button>
            </div>
          </div>
          <div className="cinematic-title">
            <div className="cinematic-copy" aria-live="polite">
              <p className="label muted">{sceneCopy.title}</p>
              <h1>{sceneCopy.headline}</h1>
            </div>
            <p className="cinematic-status label muted" role="status">
              {id !== "ball" && (status === "placeholder" || selected.placeholder) ? copy.placeholder : null}
              {showProof && ballReady && copy.catchProof}
              {!showProof && !showMedia && status === "loading" && copy.loading}
              {id === "ball" && status === "fallback" && copy.fallback}
              {id !== "ball" && !selected.placeholder && (catchVideo && nearCatch ? showMedia && decoderFailed : status === "fallback") && copy.posterFallback}
            </p>
          </div>
          <div className="cinematic-controls">
            <nav className="scene-steps" aria-label={copy.progress}>
              {introductionScenes.map((step, stepIndex) => (
                <button key={step} type="button" aria-label={copy.scenes[step].title}
                  aria-current={step === id ? "step" : undefined} onClick={() => navigate.current(stepIndex)}>
                  <span aria-hidden>{String(stepIndex + 1).padStart(2, "0")}</span>
                </button>
              ))}
            </nav>
            <div className="cinematic-actions">
              {!reducedMotion && <span className="cinematic-scroll-label label muted">{copy.scroll}</span>}
              {id === "ball" && status === "ready" && (
                <button className="cinematic-icon" type="button" aria-label={paused ? copy.resume : copy.pause}
                  onClick={() => setPaused(!paused)}>
                  {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
                </button>
              )}
              <button className="cinematic-icon" type="button" aria-label={copy.previous} disabled={index === 0}
                onClick={() => navigate.current(-1, true)}><ArrowUp size={17} aria-hidden /></button>
              <button className="cinematic-icon" type="button" aria-label={index === introductionScenes.length - 1 ? copy.finish : copy.next}
                onClick={() => navigate.current(1, true)}><ArrowDown size={17} aria-hidden /></button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
