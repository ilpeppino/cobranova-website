"use client";

import { ArrowDown, ArrowUp, Menu, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { introductionConfig, introductionScenes } from "@/config/cinematic";
import { useCinematic } from "@/state/cinematic";
import { sceneMedia } from "./assets";
import type { CinematicCopy } from "./messages";
import { preloadScene, sceneRegistry } from "./scene-registry";
import { useSceneScroll } from "./use-scene-scroll";

export default function Introduction({ copy, reducedMotion, onFinish }: {
  copy: CinematicCopy;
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
  const { Visual } = sceneRegistry[id];
  const sceneCopy = copy.scenes[id];
  const navigate = useSceneScroll(track, stage, reducedMotion, onFinish);

  useEffect(() => {
    stage.current?.focus({ preventScroll: true });

    function visibility() { setHidden(document.hidden); }
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);

  useEffect(() => {
    if (index > 0) preloadScene(introductionScenes[index - 1], player);
    if (index + 1 < introductionScenes.length) preloadScene(introductionScenes[index + 1], player);
  }, [index, player]);

  function handleKeys(event: KeyboardEvent<HTMLElement>) {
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
        data-scene={id} data-player={player} data-blur={blur} data-asset-status={status}>
        <div className="cinematic-art" key={id}>
          <div className="cinematic-light" />
          <Visual scene={id} description={sceneCopy.visual} player={player} reducedMotion={reducedMotion} paused={paused || hidden} />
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
              {id !== "ball" && (status === "placeholder" || sceneMedia(id, player).placeholder) ? copy.placeholder : null}
              {status === "loading" && copy.loading}
              {id === "ball" && status === "fallback" && copy.fallback}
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
