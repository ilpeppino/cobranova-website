"use client";

import { useEffect, useState } from "react";
import type { CinematicCopy } from "@/cinematic/messages";
import type { CinematicScene } from "@/config/cinematic";
import { useCinematic } from "@/state/cinematic";
import type { AssetInventory, InventoryAsset } from "./inventory";
import type { StudioCopy } from "./messages";
import styles from "./studio.module.css";

function capture() {
  const { scene, scrollProgress, transitionProgress, snapProgress, selectedPlayer, fps, webgl, quality, assetStatus, renderDpr, audioStatus } =
    useCinematic.getState();
  return {
    scene, scrollProgress, transitionProgress: snapProgress ?? transitionProgress, selectedPlayer, fps, webgl, quality, assetStatus, renderDpr, audioStatus,
    viewport: `${window.innerWidth} × ${window.innerHeight}`,
    dpr: window.devicePixelRatio,
    reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
}

function InventoryList({ assets, copy }: { assets: InventoryAsset[]; copy: StudioCopy }) {
  return (
    <ul className={styles.inventory}>
      {assets.map(({ status, paths, kind, player, cue, optional, fileCount = paths.length }) => (
        <li key={paths[0] ?? cue ?? kind}>
          <div>
            <span>{cue ? copy.cues[cue] : copy.assets[kind]}{player && ` · ${copy.players[player]}`}
              {optional && ` · ${copy.optionalAsset}`}</span>
            <span data-status={status}>{copy.status[status]}</span>
          </div>
          {paths.length > 0 && <code>{paths[0]}{fileCount > 1 && ` (+${fileCount - 1})`}</code>}
        </li>
      ))}
    </ul>
  );
}

export function Diagnostics({ copy, cinematic, inventory }: {
  copy: StudioCopy;
  cinematic: CinematicCopy;
  inventory: AssetInventory;
}) {
  const [sample, setSample] = useState<ReturnType<typeof capture> | null>(null);

  useEffect(() => {
    const update = () => setSample(capture());
    const frame = requestAnimationFrame(update);
    const timer = setInterval(update, 350);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, []);

  const sceneName = (scene: CinematicScene) => scene === "navigation" ? copy.nav : cinematic.scenes[scene].title;
  const missing = [...inventory.scenes.flatMap(({ assets }) => assets), ...inventory.content, ...inventory.audio]
    .filter(({ status, optional }) => status === "missing" && !optional).length;
  const unknown = "—";
  const values = sample && [
    [copy.scene, sceneName(sample.scene)],
    [copy.progress, `${Math.round(sample.transitionProgress * 100)}%`],
    [copy.scroll, `${Math.round(sample.scrollProgress * 100)}%`],
    [copy.selectedPlayer, sample.selectedPlayer ? copy.players[sample.selectedPlayer] : unknown],
    [copy.fps, sample.fps ?? unknown],
    [copy.webgl, copy.status[sample.webgl]],
    [copy.quality, copy.status[sample.quality]],
    [copy.viewport, sample.viewport],
    [copy.dpr, sample.dpr],
    [copy.renderDpr, sample.renderDpr ?? unknown],
    [copy.reduced, sample.reduced ? copy.on : copy.off],
    [copy.asset, copy.status[sample.assetStatus]],
    [copy.audioStatus, copy.status[sample.audioStatus]],
    [copy.missing, missing],
  ];

  return (
    <>
      {values && <dl className={styles.metrics}>
        {values.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>}
      {inventory.scenes.map(({ scene, assets }) => (
        <details key={scene}>
          <summary>{sceneName(scene)}</summary>
          <InventoryList assets={assets} copy={copy} />
        </details>
      ))}
      <details>
        <summary>{copy.contentFiles}</summary>
        <InventoryList assets={inventory.content} copy={copy} />
      </details>
      <details>
        <summary>{copy.audioFiles}</summary>
        <InventoryList assets={inventory.audio} copy={copy} />
      </details>
    </>
  );
}
