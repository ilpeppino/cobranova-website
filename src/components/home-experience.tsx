"use client";

import dynamic from "next/dynamic";
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import type { CinematicAssets } from "@/cinematic/assets";
import type { CinematicCopy } from "@/cinematic/messages";
import { introductionConfig, type IntroScene } from "@/config/cinematic";
import { introductionHash, navigationHubHash } from "@/config/preferences";
import { useCinematic, type CatchPreviewRequest } from "@/state/cinematic";
import { useVisitorPreferences } from "@/state/visitor-preferences";
import type { Locale } from "@/i18n/routes";
import type { AssetInventory } from "@/studio/inventory";
import { hydrateDeveloperSettings } from "@/studio/storage";

const Introduction = lazy(() => import("@/cinematic/intro"));
const Studio = process.env.NODE_ENV === "development"
  ? dynamic(() => import("@/studio/studio"), { ssr: false })
  : null;

export function HomeExperience({ children, copy, locale, assets, inventory }: {
  children: ReactNode;
  copy: CinematicCopy;
  locale: Locale;
  assets: CinematicAssets;
  inventory?: AssetInventory;
}) {
  const [session, setSession] = useState(0);
  const active = useCinematic((state) => state.running && state.session === session);
  const [reducedMotion, setReducedMotion] = useState(false);
  const focusHub = useRef(false);
  const opensHub = useRef(false);

  const start = useCallback(() => {
    if (process.env.NODE_ENV === "development") hydrateDeveloperSettings();
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    useCinematic.getState().start(assets.availablePlayers);
    setSession(useCinematic.getState().session);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [assets.availablePlayers]);

  const finish = useCallback(() => {
    useVisitorPreferences.getState().completeIntroduction();
    focusHub.current = true;
    useCinematic.getState().end();
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useLayoutEffect(() => {
    if (location.hash === navigationHubHash) opensHub.current = true;
    if (location.hash === navigationHubHash || location.hash === introductionHash) {
      history.replaceState(history.state, "", location.pathname + location.search);
    }
    // The visitor store uses synchronous localStorage. Decide before mounting the cinematic stage.
    void useVisitorPreferences.persist.rehydrate();
    let frame: number | undefined;
    if (opensHub.current) {
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (!useVisitorPreferences.getState().introductionCompleted) {
      frame = requestAnimationFrame(() => {
        if (!useCinematic.getState().running && !useVisitorPreferences.getState().introductionCompleted) start();
      });
    }
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      if (useCinematic.getState().running) useCinematic.getState().end();
    };
  }, [start]);

  useEffect(() => {
    if (!active && focusHub.current) {
      focusHub.current = false;
      document.getElementById("main")?.focus({ preventScroll: true });
    }
  }, [active]);

  function selectScene(scene: IntroScene) {
    if (!active) start();
    useCinematic.getState().seek(scene);
  }

  function previewCatch(request: CatchPreviewRequest) {
    if (!active && request.type !== "release") start();
    useCinematic.setState({ catchPreviewRequest: request });
  }

  return (
    <>
      {active ? (
        <Suspense fallback={
          <main className="cinematic-pending frame" id="main" tabIndex={-1}>
            <p role="status" className="label">{copy.loading}</p>
            <button type="button" className="label" onClick={finish}>{copy.skip}</button>
          </main>
        }>
          <Introduction key={session} copy={copy} scenes={assets.scenes} reducedMotion={reducedMotion} onFinish={finish} />
        </Suspense>
      ) : (
        <div className="hub-experience">
          {children}
          {introductionConfig.allowManualReplay && (
            <div className="hub-replay frame">
              <button type="button" className="label" onClick={start}>
                <RotateCcw size={15} aria-hidden />{copy.replay}
              </button>
            </div>
          )}
        </div>
      )}
      {Studio && inventory && (
        <Studio locale={locale} cinematic={copy} inventory={inventory} players={assets.availablePlayers} portraits={assets.portraits}
          onReplay={start} onSkip={finish} onScene={selectScene} onPreview={previewCatch} />
      )}
    </>
  );
}
