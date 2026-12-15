"use client";

import { catchCut, catchFrameAt, catchHandoffControls, catchVideoFps, positionAtCatchFrame, type CatchHandoffField } from "@/config/catch-handoff";
import { catchMotionControls } from "@/config/cinematic";
import { useCinematic, type CatchPreviewRequest } from "@/state/cinematic";
import type { StudioCopy } from "./messages";
import styles from "./studio.module.css";

export function CatchHandoffControls({ copy, onPreview, disabled }: {
  copy: StudioCopy["catchMotion"];
  onPreview: (request: CatchPreviewRequest) => void;
  disabled: boolean;
}) {
  const labels = copy.video;
  const video = useCinematic((state) => state.catchHandoff);
  const decoder = useCinematic((state) => state.catchDecoder);
  const base = useCinematic((state) => state.catchMotion.handoff);
  const position = useCinematic((state) => Math.min(1, state.scenePosition));
  const active = useCinematic((state) => state.scene === "ball" || state.scene === "player");
  const ballReady = useCinematic((state) => state.ballReady);
  const apertureDebug = useCinematic((state) => state.debugCatchAperture);
  const cut = catchCut(base, video.cutOffset);
  const frame = catchFrameAt(position, cut, video);
  const mediaVisible = active && position >= cut && (decoder?.owns === true || decoder?.phase === "failed");
  const ballVisible = active && ballReady && !mediaVisible;
  const cannotStep = disabled || decoder?.phase === "failed";

  function stepFrame(direction: -1 | 1) {
    const next = position < cut ? video.entryFrame : frame + direction;
    onPreview({ type: "seek", progress: positionAtCatchFrame(next, cut, video) });
  }

  return (
    <details className={styles.section}>
      <summary>{labels.title}</summary>
      <div className={styles.sectionContent}>
        <p className={styles.note}>{labels.note}</p>
        <label className={styles.stack}>
          <span className={styles.row}><span>{copy.fields.handoff}</span><span>{base}</span></span>
          <input type="range" min={catchMotionControls.handoff.min} max={catchMotionControls.handoff.max}
            step={catchMotionControls.handoff.step} value={base} aria-label={copy.fields.handoff}
            onChange={(event) => useCinematic.getState().configureCatch({ handoff: event.currentTarget.valueAsNumber })} />
        </label>
        {(Object.keys(catchHandoffControls) as CatchHandoffField[]).map((field) => {
          const { min, max, step } = catchHandoffControls[field];
          const low = field === "revealEnd" ? Math.max(min, video.revealStart + step) : min;
          const high = field === "revealStart" ? Math.min(max, video.revealEnd - step) : max;
          const display = field === "entryFrame" || field === "exitFrame"
            ? `${(video[field] / catchVideoFps).toFixed(3)} s · #${video[field]}` : video[field];
          return (
            <label key={field} className={styles.stack}>
              <span className={styles.row}><span>{labels.fields[field]}</span><span>{display}</span></span>
              <input type="range" min={low} max={high} step={step} value={video[field]} aria-label={labels.fields[field]}
                onChange={(event) => {
                  const value = event.currentTarget.valueAsNumber;
                  useCinematic.setState((state) => ({ catchHandoff: { ...state.catchHandoff, [field]: value } }));
                }} />
            </label>
          );
        })}
        <div className={styles.actions}>
          <button type="button" disabled={cannotStep || position < cut || frame <= video.entryFrame} onClick={() => stepFrame(-1)}>{labels.previous}</button>
          <button type="button" disabled={cannotStep || frame >= video.exitFrame} onClick={() => stepFrame(1)}>{labels.next}</button>
        </div>
        <label className={styles.row}>{labels.apertureDebug}
          <input type="checkbox" checked={apertureDebug}
            onChange={(event) => useCinematic.setState({ debugCatchAperture: event.currentTarget.checked })} />
        </label>
        <dl className={styles.metrics}>
          <div><dt>{copy.progress}</dt><dd>{position.toFixed(3)}</dd></div>
          <div><dt>{labels.actualCut}</dt><dd>{cut.toFixed(3)}</dd></div>
          <div><dt>{labels.renderer}</dt><dd>{!active ? "—" : mediaVisible ? decoder?.phase === "failed" ? labels.poster : "MP4" : ballVisible ? "Three.js" : labels.plate}</dd></div>
          <div><dt>{labels.time}</dt><dd>{decoder?.frame == null ? "—" : `${(decoder.frame / catchVideoFps).toFixed(3)} s · #${decoder.frame}`}</dd></div>
          <div><dt>{labels.playhead}</dt><dd>{decoder?.time?.toFixed(3) ?? "—"}</dd></div>
          <div><dt>{labels.duration}</dt><dd>{decoder?.duration?.toFixed(3) ?? "—"}</dd></div>
          <div><dt>{labels.readiness}</dt><dd>{decoder ? labels.phases[decoder.phase] : "—"}</dd></div>
          <div><dt>{labels.rendition}</dt><dd>{decoder ? labels.renditions[decoder.rendition] : "—"}</dd></div>
          <div><dt>{labels.ball}</dt><dd>{ballVisible ? labels.yes : labels.no}</dd></div>
          <div><dt>{labels.media}</dt><dd>{mediaVisible ? labels.yes : labels.no}</dd></div>
        </dl>
      </div>
    </details>
  );
}
