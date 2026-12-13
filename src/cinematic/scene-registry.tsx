"use client";

import Image from "next/image";
import {
  Component, lazy, Suspense, useCallback, useEffect, useRef, useState,
  type ComponentType, type ReactNode,
} from "react";
import type { IntroScene } from "@/config/cinematic";
import { useCinematic } from "@/state/cinematic";
import { ballTextures, previewSource, sceneAssets, type SceneMedia } from "./assets";

import { VideoScene } from "./video-scene";

interface SceneProps {
  scene: IntroScene;
  description: string;
  selected: { media: SceneMedia; placeholder: boolean };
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

const ballFallback = {
  source: null, rendition: null, duration: null, position: null, state: "fallback", fallback: "ball-study",
} as const;

export function BallVisual({ description, reducedMotion, paused, catchEnabled }: {
  description: string;
  reducedMotion: boolean;
  paused: boolean;
  catchEnabled: boolean;
}) {
  const opening = useCinematic((state) => state.scene === "ball");
  const requestedQuality = useCinematic((state) => state.settings.quality);
  const appliedTier = useRef<"lite" | "full" | null>(null);
  const [tier, setTier] = useState<"lite" | "full" | null>(null);
  const [ready, setReady] = useState(false);
  const [failure, setFailure] = useState(false);
  const onReady = useCallback(() => {
    setReady(true);
    useCinematic.setState({ ballReady: true });
  }, []);
  const showFallback = useCallback(() => {
    setFailure(true);
    setTier(null);
    useCinematic.setState({ ballReady: false });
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
        useCinematic.setState({ ballReady: false });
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
        useCinematic.setState({ webgl: "available", ballReady: false });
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

  useEffect(() => () => useCinematic.setState({ ballReady: false }), []);

  useEffect(() => {
    if (!opening) return;
    if (reducedMotion || requestedQuality === "static" || failure) {
      useCinematic.setState({ quality: "static", assetStatus: "fallback", video: ballFallback });
    } else {
      useCinematic.setState({ quality: tier ?? "static", assetStatus: tier && ready ? "ready" : "loading", video: null });
    }
  }, [opening, reducedMotion, requestedQuality, ready, tier, failure]);

  return (
    <div className="ball-visual" role="img" aria-label={description}>
      {opening && (!tier || !ready) && (
        <div className="ball-still">
          <Image src={ballTextures.fallback} alt="" fill sizes="45vw" unoptimized />
        </div>
      )}
      {tier && (
        <div key={tier} className="ball-canvas" data-ready={ready} aria-hidden="true">
          <RenderingBoundary onFallback={onFallback}>
            <Suspense fallback={null}>
              <BallCanvas catchEnabled={catchEnabled} lite={tier === "lite"} paused={paused} onReady={onReady} onFallback={showFallback} onLost={onLost} />
            </Suspense>
          </RenderingBoundary>
        </div>
      )}
    </div>
  );
}

function StillScene({ media, placeholder, reducedMotion, description, onError }: {
  media: Exclude<SceneMedia, { kind: "video" }>;
  placeholder: boolean;
  reducedMotion: boolean;
  description: string;
  onError: () => void;
}) {
  const progress = useCinematic((state) => media.kind === "sequence" && !reducedMotion
    ? Math.round(state.mediaProgress * (media.frames.length - 1)) : 0);

  useEffect(() => {
    useCinematic.setState({ assetStatus: placeholder ? "placeholder" : "loading", quality: "static", video: placeholder ? {
      source: null, rendition: null, duration: null, position: null, state: "fallback", fallback: "storyboard",
    } : null });
    return () => useCinematic.setState({ video: null });
  }, [placeholder]);

  return (
    <div className="storyboard-image">
      <Image src={media.kind === "sequence" ? media.frames[progress] : media.src}
        alt={description} fill sizes="(max-width: 760px) 100vw, 65vw" unoptimized
        onLoad={() => useCinematic.setState({ assetStatus: placeholder ? "placeholder" : "ready" })} onError={onError} />
    </div>
  );
}

function StoryboardVisual({ scene, selected, description, reducedMotion, paused }: SceneProps) {
  const [failed, setFailed] = useState(false);
  const fallback = sceneAssets[scene].fallback;
  const { media, placeholder } = failed
    ? { media: fallback, placeholder: true } : selected;
  if (media.kind === "video") {
    return <VideoScene media={media} reducedMotion={reducedMotion} hidden={paused}
      description={description} onPosterError={() => setFailed(true)} />;
  }
  return <StillScene media={media} placeholder={placeholder} reducedMotion={reducedMotion} description={description}
    onError={() => {
      if (!placeholder) setFailed(true);
      else useCinematic.setState({ assetStatus: "fallback" });
    }} />;
}

export const sceneRegistry: Record<Exclude<IntroScene, "ball">, SceneDefinition> = {
  player: { Visual: StoryboardVisual },
  shot: { Visual: StoryboardVisual },
  score: { Visual: StoryboardVisual },
  team: { Visual: StoryboardVisual },
};

export function preloadScene(media: SceneMedia) {
  const image = new window.Image();
  image.src = previewSource(media);
}
