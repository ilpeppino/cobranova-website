"use client";

import Image from "next/image";
import {
  Component, lazy, Suspense, useCallback, useEffect, useRef, useState,
  type ComponentType, type ReactNode,
} from "react";
import type { IntroScene, PlayerVariant } from "@/config/cinematic";
import { useCinematic } from "@/state/cinematic";
import { ballTextures, previewSource, sceneAssets, sceneMedia, type SceneMedia } from "./assets";

interface SceneProps {
  scene: IntroScene;
  description: string;
  player: PlayerVariant | null;
  reducedMotion: boolean;
  paused: boolean;
}

interface SceneDefinition {
  Visual: ComponentType<SceneProps>;
}

const BallCanvas = lazy(() => import("./ball-canvas"));

class RenderingBoundary extends Component<{ children: ReactNode; onFallback: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFallback(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function BallVisual({ description, reducedMotion, paused }: SceneProps) {
  const requestedQuality = useCinematic((state) => state.settings.quality);
  const appliedTier = useRef<"lite" | "full" | null>(null);
  const [tier, setTier] = useState<"lite" | "full" | null>(null);
  const [ready, setReady] = useState(false);
  const [failure, setFailure] = useState(false);
  const onReady = useCallback(() => {
    setReady(true);
    useCinematic.setState({ assetStatus: "ready" });
  }, []);
  const showFallback = useCallback(() => {
    setFailure(true);
    setTier(null);
    useCinematic.setState({ quality: "static", assetStatus: "fallback" });
  }, []);
  const onFallback = useCallback(() => {
    showFallback();
    useCinematic.setState({ webgl: "unavailable" });
  }, [showFallback]);
  const onLost = useCallback(() => {
    showFallback();
    useCinematic.setState({ webgl: "lost" });
  }, [showFallback]);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 760px), (pointer: coarse)");

    function applyQuality() {
      if (failure) return;
      if (reducedMotion || requestedQuality === "static") {
        appliedTier.current = null;
        setTier(null);
        useCinematic.setState({ quality: "static", assetStatus: "fallback" });
        return;
      }

      try {
        if (useCinematic.getState().webgl !== "available") {
          const supported = document.createElement("canvas").getContext("webgl2");
          if (!supported) {
            onFallback();
            return;
          }
          supported.getExtension("WEBGL_lose_context")?.loseContext();
        }
        const quality = requestedQuality === "auto" ? (mobile.matches ? "lite" : "full") : requestedQuality;
        if (quality === appliedTier.current) return;
        appliedTier.current = quality;
        setReady(false);
        setTier(quality);
        useCinematic.setState({ webgl: "available", quality, assetStatus: "loading" });
      } catch {
        onFallback();
      }
    }

    const frame = requestAnimationFrame(applyQuality);
    if (requestedQuality === "auto") mobile.addEventListener("change", applyQuality);
    return () => {
      cancelAnimationFrame(frame);
      mobile.removeEventListener("change", applyQuality);
    };
  }, [reducedMotion, requestedQuality, onFallback, failure]);

  return (
    <div className="ball-visual" role="img" aria-label={description}>
      {(!tier || !ready) && (
        <div className="ball-still">
          <Image src={ballTextures.fallback} alt="" fill sizes="45vw" unoptimized />
        </div>
      )}
      {tier && (
        <div key={tier} className="ball-canvas" data-ready={ready} aria-hidden="true">
          <RenderingBoundary onFallback={onFallback}>
            <Suspense fallback={null}>
              <BallCanvas lite={tier === "lite"} paused={paused} onReady={onReady} onFallback={showFallback} onLost={onLost} />
            </Suspense>
          </RenderingBoundary>
        </div>
      )}
    </div>
  );
}

function useProgressMedia(media: SceneMedia, reducedMotion: boolean) {
  const video = useRef<HTMLVideoElement>(null);
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (reducedMotion || media.kind === "image") return;

    function sync() {
      const progress = useCinematic.getState().transitionProgress;
      if (media.kind === "sequence") setFrame(Math.round(progress * (media.frames.length - 1)));
      if (media.kind === "video" && video.current && Number.isFinite(video.current.duration)) {
        video.current.currentTime = progress * video.current.duration;
      }
    }

    return useCinematic.subscribe((state, last) => {
      if (state.transitionProgress !== last.transitionProgress) sync();
    });
  }, [media, reducedMotion]);

  return { video, frame };
}

function StoryboardVisual({ scene, player, description, reducedMotion }: SceneProps) {
  const selected = sceneMedia(scene, player);
  const [failed, setFailed] = useState(false);
  const { media, placeholder } = failed ? { media: sceneAssets[scene].fallback, placeholder: true } : selected;
  const { video, frame } = useProgressMedia(media, reducedMotion);

  useEffect(() => {
    useCinematic.setState({ assetStatus: placeholder ? "placeholder" : "loading", quality: "static" });
  }, [media, placeholder]);

  const ready = () => useCinematic.setState({ assetStatus: placeholder ? "placeholder" : "ready" });
  const fallback = () => {
    if (placeholder) useCinematic.setState({ assetStatus: "fallback" });
    else setFailed(true);
  };
  if (media.kind === "video" && !reducedMotion) {
    return <video className="storyboard-image" ref={video} src={media.src} poster={media.poster}
      muted playsInline preload="metadata" aria-label={description} onLoadedMetadata={ready} onError={fallback} />;
  }

  return (
    <div className="storyboard-image">
      <Image src={media.kind === "sequence" ? media.frames[reducedMotion ? 0 : frame] ?? media.frames[0] : previewSource(media)}
        alt={description} fill sizes="(max-width: 760px) 100vw, 65vw" unoptimized onLoad={ready} onError={fallback} />
    </div>
  );
}

export const sceneRegistry: Record<IntroScene, SceneDefinition> = {
  ball: { Visual: BallVisual },
  player: { Visual: StoryboardVisual },
  shot: { Visual: StoryboardVisual },
  score: { Visual: StoryboardVisual },
  team: { Visual: StoryboardVisual },
};

export function preloadScene(scene: IntroScene, player: PlayerVariant | null) {
  const image = new window.Image();
  image.src = previewSource(sceneMedia(scene, player).media);
}
