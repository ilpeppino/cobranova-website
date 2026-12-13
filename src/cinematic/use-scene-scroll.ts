"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { useEffect, useRef, type RefObject } from "react";
import { introductionConfig, introductionScenes } from "@/config/cinematic";
import { useCinematic, type CatchPreviewRequest } from "@/state/cinematic";

const count = introductionScenes.length;
const clampPosition = gsap.utils.clamp(0, count);

export function useSceneScroll(
  track: RefObject<HTMLDivElement | null>,
  stage: RefObject<HTMLElement | null>,
  reducedMotion: boolean,
  onFinish: () => void,
) {
  const navigate = useRef<(index: number, relative?: boolean) => void>(() => {});

  useEffect(() => {
    const element = track.current;
    const sticky = stage.current;
    if (!element || !sticky) return;

    let position = 0;
    let lastStop = 0;
    let target: number | null = null;
    let tween: gsap.core.Tween | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let inputHeld = false;
    let finished = false;
    let inspecting = false;

    function finish() {
      if (finished) return;
      finished = true;
      onFinish();
    }

    function publish(value: number) {
      position = value;
      const index = Math.min(count - 1, Math.round(value));
      const offset = value - index;
      sticky?.style.setProperty("--scene-offset", String(offset));
      sticky?.style.setProperty("--scene-fade", String(1 - Math.min(Math.abs(offset), 0.5) * 1.24));
      useCinematic.setState({
        scene: introductionScenes[index],
        scrollProgress: value / count,
        scenePosition: value,
        transitionProgress: value % 1,
        mediaProgress: Math.max(0, Math.min(1, offset + 0.5)),
      });
    }

    function observeSceneRequests() {
      const current = useCinematic.getState().sceneRequest;
      if (current) navigate.current(introductionScenes.indexOf(current.scene));
      return useCinematic.subscribe((state, last) => {
        if (state.sceneRequest && state.sceneRequest !== last.sceneRequest) {
          navigate.current(introductionScenes.indexOf(state.sceneRequest.scene));
        }
      });
    }

    publish(0);

    if (reducedMotion) {
      navigate.current = (index, relative) => {
        const next = clampPosition(relative ? position + index : index);
        if (next === count) finish();
        else publish(next);
      };
      const unsubscribe = observeSceneRequests();
      return () => {
        unsubscribe();
        navigate.current = () => {};
      };
    }

    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: element,
      start: () => `top top+=${parseFloat(getComputedStyle(sticky).top) || 0}`,
      end: "bottom bottom",
      invalidateOnRefresh: true,
      onUpdate(self) {
        if (finished || useCinematic.getState().catchClean) return;
        if (inspecting) releaseInspection();
        publish(self.progress * count);
        if (position >= count - 0.005 && target === null) {
          finish();
        } else if (target === null && !inputHeld && introductionConfig.scrollSnap) {
          scheduleSnap();
        }
      },
    });

    function stopTween() {
      tween?.kill();
      tween = null;
      target = null;
      clearTimeout(timer);
      if (process.env.NODE_ENV === "development") useCinematic.setState({ snapProgress: null });
    }

    function releaseInspection() {
      if (!inspecting) return;
      inspecting = false;
      stopTween();
      useCinematic.setState({ catchInspection: false, catchClean: null });
      const actual = clampPosition((window.scrollY - trigger.start) * count / (trigger.end - trigger.start));
      lastStop = Math.round(actual);
      publish(actual);
    }

    function preview(request: CatchPreviewRequest) {
      if (request.type === "release") {
        releaseInspection();
        return;
      }
      if (finished) return;
      stopTween();
      const { settings, selectedPlayer, webgl } = useCinematic.getState();
      if (selectedPlayer !== "adult-male" || settings.quality === "static" || webgl === "unavailable" || webgl === "lost") {
        releaseInspection();
        return;
      }
      inspecting = true;
      useCinematic.setState({ catchInspection: true });
      const progress = gsap.utils.clamp(0, 1, position);
      if (request.type === "seek" || request.type === "pause" || request.type === "clean") {
        publish(request.type === "seek" ? gsap.utils.clamp(0, 1, request.progress) : progress);
        if (request.type === "clean") {
          useCinematic.setState({ catchClean: window.innerWidth > document.documentElement.clientWidth ? "gutter" : "flush" });
        }
        return;
      }
      const end = request.type === "forward" ? 1 : 0;
      const cursor = { progress: progress === end ? 1 - end : progress };
      publish(cursor.progress);
      tween = gsap.to(cursor, {
        progress: end,
        duration: settings.transition * Math.abs(end - cursor.progress),
        ease: "none",
        onUpdate: () => publish(cursor.progress),
        onComplete() {
          tween = null;
          publish(end);
        },
      });
    }

    function snap(index: number) {
      if (finished) return;
      stopTween();
      target = index;
      if (process.env.NODE_ENV === "development") useCinematic.setState({ snapProgress: 0 });
      const cursor = { y: window.scrollY };
      const destination = trigger.start + (trigger.end - trigger.start) * index / count;
      const seconds = useCinematic.getState().settings.transition;
      tween = gsap.to(cursor, {
        y: destination,
        duration: seconds,
        ease: "power3.out",
        onUpdate() {
          window.scrollTo({ top: cursor.y, behavior: "instant" });
          trigger.update();
          if (process.env.NODE_ENV === "development" && tween) {
            useCinematic.setState({ snapProgress: tween.progress() });
          }
        },
        onComplete() {
          lastStop = index;
          target = null;
          tween = null;
          if (process.env.NODE_ENV === "development") useCinematic.setState({ snapProgress: null });
          if (index === count) finish();
          else publish(index);
        },
      });
    }

    function scheduleSnap() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (finished || inspecting || target !== null || inputHeld) return;
        // Read the native position after the last input, even if ScrollTrigger coalesced its updates.
        publish(clampPosition((window.scrollY - trigger.start) * count / (trigger.end - trigger.start)));
        if (position >= count - 0.005) {
          finish();
          return;
        }
        const delta = position - lastStop;
        const nearest = Math.round(position);
        const destination = nearest === lastStop && Math.abs(delta) > 0.12
          ? clampPosition(lastStop + Math.sign(delta))
          : nearest;
        if (Math.abs(position - destination) > 0.008) snap(destination);
      }, 170);
    }

    function isStudioInput(event: Event) {
      return process.env.NODE_ENV === "development" &&
        event.target instanceof Element && Boolean(event.target.closest("[data-cobranova-studio]"));
    }

    function handleWheel(event: WheelEvent) {
      if (isStudioInput(event) || useCinematic.getState().catchClean) return;
      releaseInspection();
      stopTween();
      if (introductionConfig.scrollSnap) scheduleSnap();
    }

    function holdTouch(event: TouchEvent) {
      if (isStudioInput(event) || useCinematic.getState().catchClean) return;
      releaseInspection();
      inputHeld = true;
      stopTween();
    }

    function releaseTouch(event: TouchEvent) {
      if (!inputHeld || isStudioInput(event)) return;
      inputHeld = false;
      if (introductionConfig.scrollSnap) scheduleSnap();
    }

    navigate.current = (index, relative) => {
      if (useCinematic.getState().catchClean) return;
      releaseInspection();
      const current = target ?? Math.round(position);
      const next = clampPosition(relative ? current + index : index);
      if (next !== current || Math.abs(position - next) > 0.008) snap(next);
    };

    const unsubscribe = observeSceneRequests();
    const unsubscribePreview = process.env.NODE_ENV === "development" ? useCinematic.subscribe((state, last) => {
      if (state.catchPreviewRequest && state.catchPreviewRequest !== last.catchPreviewRequest) preview(state.catchPreviewRequest);
      if (inspecting && (state.webgl === "lost" || state.webgl === "unavailable" || state.settings.quality === "static")) releaseInspection();
    }) : undefined;
    const initialPreview = useCinematic.getState().catchPreviewRequest;
    if (process.env.NODE_ENV === "development" && initialPreview) preview(initialPreview);
    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", holdTouch, { passive: true });
    window.addEventListener("touchend", releaseTouch, { passive: true });
    window.addEventListener("touchcancel", releaseTouch, { passive: true });

    return () => {
      finished = true;
      unsubscribe();
      unsubscribePreview?.();
      stopTween();
      trigger.kill();
      navigate.current = () => {};
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", holdTouch);
      window.removeEventListener("touchend", releaseTouch);
      window.removeEventListener("touchcancel", releaseTouch);
    };
  }, [track, stage, reducedMotion, onFinish]);

  return navigate;
}
