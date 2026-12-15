"use client";

import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { catchMotionControls, catchMotionDefaults, catchTitleControls, catchTitleDefaults, cinematicDefaults, type CatchMotionField } from "@/config/cinematic";
import { readCatchMediaGeometry, readCatchReference } from "@/cinematic/catch-reference-frame";
import { catchCut, catchHandoffDefaults } from "@/config/catch-handoff";
import { useCinematic, type CatchPreviewRequest } from "@/state/cinematic";
import { approvedCatchCalibration, decodeCatchConfiguration, downloadConfiguration, encodeCatchConfiguration, finalPilot04CatchCalibration, finalPilotCatchCalibration, type CatchConfiguration } from "./configuration";
import { CatchHandoffControls } from "./catch-handoff-controls";
import type { StudioCopy } from "./messages";
import styles from "./studio.module.css";

export function CatchControls({ copy, pilotAvailable, onPreview, children }: {
  copy: StudioCopy["catchMotion"];
  pilotAvailable: boolean;
  onPreview: (request: CatchPreviewRequest) => void;
  children: ReactNode;
}) {
  const values = useCinematic((state) => state.catchMotion);
  const debug = useCinematic((state) => state.debugCatch);
  const inspection = useCinematic((state) => state.catchInspection);
  const clean = useCinematic((state) => state.catchClean);
  const titles = useCinematic((state) => state.catchTitles);
  const ballReady = useCinematic((state) => state.ballReady);
  const cleanButton = useRef<HTMLButtonElement>(null);
  const wasClean = useRef(false);
  const progress = useCinematic((state) => Math.min(1, Math.round(state.scenePosition * 1000) / 1000));
  const blocked = useCinematic((state) => state.settings.quality === "static" ||
    (state.running && (state.selectedPlayer !== "adult-male" || state.webgl === "unavailable" || state.webgl === "lost")) ||
    (!state.running && !["adult-male", "random"].includes(state.settings.player)));
  const [reduced] = useState(() => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  const [notice, setNotice] = useState("");
  const disabled = !pilotAvailable || blocked || reduced;

  useEffect(() => {
    if (!clean && wasClean.current) cleanButton.current?.focus({ preventScroll: true });
    wasClean.current = Boolean(clean);
  }, [clean]);

  function apply(settings: typeof values, duration: number) {
    useCinematic.setState((state) => ({ catchMotion: settings, settings: { ...state.settings, transition: duration } }));
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    try {
      const settings: CatchConfiguration | null = file.size <= 32_768 ? decodeCatchConfiguration(await file.text()) : null;
      if (settings) {
        const { duration, video, titles, ...motion } = settings;
        useCinematic.setState((state) => ({ catchMotion: motion, catchHandoff: video, catchTitles: titles,
          settings: { ...state.settings, transition: duration } }));
        setNotice(copy.imported);
        return;
      }
    } catch {
      // The same validation notice covers unreadable files.
    }
    setNotice(copy.invalid);
  }

  async function exportReference() {
    onPreview({ type: "pause" });
    // Let the demand-rendered Canvas submit the selected pose before reading it.
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const state = useCinematic.getState();
    const frame = readCatchReference(state.session, state.scenePosition);
    if (!state.catchInspection || !state.ballReady || !frame) {
      setNotice(copy.referenceUnavailable);
      return;
    }
    const layer = document.querySelector<HTMLElement>(".cinematic-ball-layer");
    const basketballVisible = layer?.dataset.active === "true" && Number(getComputedStyle(layer).opacity) > 0;
    downloadConfiguration(JSON.stringify({
      format: "cobranova-catch-reference",
      version: 1,
      ...frame,
      basketballVisible,
      selectedPlayer: state.selectedPlayer,
      transition: { ...state.catchMotion, duration: state.settings.transition, titles: state.catchTitles, video: state.catchHandoff },
      decoder: state.catchDecoder,
      appearance: state.ballAppearance,
      mediaRendering: readCatchMediaGeometry(catchCut(state.catchMotion.handoff, state.catchHandoff.cutOffset), state.catchHandoff.mediaScale),
    }, null, 2), "cobranova-catch-reference.json");
    setNotice(copy.referenceExported);
  }

  return (
    <>
      <p className={styles.note}>{copy.note}</p>
      <label className={styles.stack}>
        <span className={styles.row}><span>{copy.progress}</span><span>{progress.toFixed(3)}</span></span>
        <input type="range" min={0} max={1} step={0.001} value={progress} disabled={disabled}
          aria-label={copy.progress} onChange={(event) => onPreview({ type: "seek", progress: event.currentTarget.valueAsNumber })} />
      </label>
      <div className={styles.actions} role="group" aria-label={copy.exactProgress}>
        {[0, 25, 50, 75, 100].map((percent) => (
          <button key={percent} type="button" disabled={disabled}
            onClick={() => onPreview({ type: "seek", progress: percent / 100 })}>{percent}%</button>
        ))}
      </div>
      <div className={styles.actions}>
        <button type="button" disabled={disabled} onClick={() => onPreview({ type: "forward" })}>{copy.forward}</button>
        <button type="button" disabled={disabled} onClick={() => onPreview({ type: "reverse" })}>{copy.reverse}</button>
        <button type="button" disabled={disabled || !inspection} onClick={() => onPreview({ type: "pause" })}>{copy.pause}</button>
        <button type="button" disabled={!inspection} onClick={() => onPreview({ type: "release" })}>{copy.release}</button>
      </div>
      <div className={styles.actions}>
        <button ref={cleanButton} type="button" disabled={disabled || !inspection || !ballReady}
          onClick={() => onPreview({ type: "clean" })}>{copy.clean}</button>
        <button type="button" disabled={disabled || !inspection || !ballReady} onClick={exportReference}>{copy.referenceExport}</button>
      </div>
      <p className={styles.note}>{copy.cleanHint}</p>
      {disabled && <p className={styles.note}>{copy.previewUnavailable}</p>}
      {children}
      <CatchHandoffControls copy={copy} disabled={disabled} onPreview={onPreview} />
      {(Object.keys(catchTitleControls) as (keyof typeof catchTitleControls)[]).map((field) => {
        const { min, max, step } = catchTitleControls[field];
        return (
          <label key={field} className={styles.stack}>
            <span className={styles.row}><span>{copy.titles[field]}</span><span>{titles[field].toFixed(2)}</span></span>
            <input type="range" min={min} max={max} step={step} value={titles[field]} aria-label={copy.titles[field]}
              onChange={(event) => {
                const value = event.currentTarget.valueAsNumber;
                useCinematic.setState((state) => ({ catchTitles: { ...state.catchTitles, [field]: value } }));
              }} />
          </label>
        );
      })}
      {(Object.keys(catchMotionControls) as CatchMotionField[]).filter((field) => field !== "handoff").map((field) => {
        const { min, max, step } = catchMotionControls[field];
        return (
          <label key={field} className={styles.stack}>
            <span className={styles.row}><span>{copy.fields[field]}</span><span>{values[field].toFixed(2)}</span></span>
            <input type="range" min={min} max={max} step={step} value={values[field]} aria-label={copy.fields[field]}
              onChange={(event) => useCinematic.getState().configureCatch({ [field]: event.currentTarget.valueAsNumber })} />
          </label>
        );
      })}
      <label className={styles.row}>{copy.debug}
        <input type="checkbox" checked={debug} onChange={(event) => useCinematic.setState({ debugCatch: event.currentTarget.checked })} />
      </label>
      <div className={styles.actions}>
        <button type="button" onClick={() => {
          const { duration, ...motion } = approvedCatchCalibration.settings;
          apply(motion, duration);
        }}>{approvedCatchCalibration.name}</button>
        <button type="button" onClick={() => {
          const { duration, ...motion } = finalPilotCatchCalibration.settings;
          apply(motion, duration);
          useCinematic.setState({ catchHandoff: finalPilotCatchCalibration.video, catchTitles: finalPilotCatchCalibration.titles });
        }}>{finalPilotCatchCalibration.name}</button>
        <button type="button" onClick={() => {
          const { duration, ...motion } = finalPilot04CatchCalibration.settings;
          apply(motion, duration);
          useCinematic.setState({ catchHandoff: finalPilot04CatchCalibration.video, catchTitles: finalPilot04CatchCalibration.titles });
        }}>{finalPilot04CatchCalibration.name}</button>
        <button type="button" onClick={() => {
          apply(catchMotionDefaults, cinematicDefaults.transition);
          useCinematic.setState({ catchTitles: catchTitleDefaults, catchHandoff: catchHandoffDefaults });
          setNotice("");
        }}>{copy.reset}</button>
        <button type="button" onClick={() => {
          const state = useCinematic.getState();
          downloadConfiguration(encodeCatchConfiguration({ ...state.catchMotion, duration: state.settings.transition,
            video: state.catchHandoff, titles: state.catchTitles }), "cobranova-catch-transition.json");
        }}>{copy.export}</button>
      </div>
      <label className={styles.stack}>
        {copy.import}
        <input type="file" accept=".json,application/json" onChange={importFile} />
      </label>
      <p className={styles.note} role="status">{notice}</p>
    </>
  );
}
