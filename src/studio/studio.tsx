"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { introductionScenes, numericSettings, playerVariants, qualityOptions, type CinematicSettings, type IntroScene } from "@/config/cinematic";
import type { CinematicAssets } from "@/cinematic/assets";
import type { CinematicCopy } from "@/cinematic/messages";
import type { Locale } from "@/i18n/routes";
import { useCinematic, type CatchPreviewRequest } from "@/state/cinematic";
import { useVisitorPreferences } from "@/state/visitor-preferences";
import type { AssetInventory } from "./inventory";
import { CatchControls } from "./catch-controls";
import { AppearanceControls } from "./appearance-controls";
import { appearanceCopy } from "./appearance-messages";
import { Diagnostics } from "./diagnostics";
import { Presets } from "./presets";
import { studioCopy, type StudioCopy } from "./messages";
import { hydrateDeveloperSettings, persistDeveloperSettings } from "./storage";
import styles from "./studio.module.css";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <details className={styles.section}><summary>{title}</summary><div className={styles.sectionContent}>{children}</div></details>;
}

function Range({ field, copy, label = copy.settings[field] }: { field: keyof typeof numericSettings; copy: StudioCopy; label?: string }) {
  const input = useId();
  const value = useCinematic((state) => state.settings[field]);
  return (
    <div className={styles.stack}>
      <div className={styles.row}>
        <label htmlFor={input}>{label}</label>
        <output htmlFor={input}>{value}</output>
      </div>
      <input id={input} type="range" {...numericSettings[field]} value={value}
        onChange={(event) => useCinematic.getState().configure({ [field]: event.currentTarget.valueAsNumber })} />
    </div>
  );
}

function Toggle({ field, copy }: { field: "reflection" | "blur" | "sound"; copy: StudioCopy }) {
  const checked = useCinematic((state) => state.settings[field]);
  return <label className={styles.row}>{copy.settings[field]}
    <input type="checkbox" checked={checked}
      onChange={(event) => useCinematic.getState().configure({ [field]: event.currentTarget.checked })} />
  </label>;
}

function Unavailable({ label, copy }: { label: string; copy: StudioCopy }) {
  return (
    <label className={`${styles.row} ${styles.note}`}>
      <span>{label} · {copy.unavailable}</span><input type="checkbox" disabled />
    </label>
  );
}

function Controls({ locale, copy, cinematic, inventory, players, portraits, onReplay, onSkip, onScene, onPreview }: {
  locale: Locale;
  copy: StudioCopy;
  cinematic: CinematicCopy;
  inventory: AssetInventory;
  players: CinematicAssets["availablePlayers"];
  portraits: CinematicAssets["portraits"];
  onReplay: () => void;
  onSkip: () => void;
  onScene: (scene: IntroScene) => void;
  onPreview: (request: CatchPreviewRequest) => void;
}) {
  const sceneInput = useId();
  const qualityInput = useId();
  const playerInput = useId();
  const scene = useCinematic((state) => state.scene);
  const quality = useCinematic((state) => state.settings.quality);
  const player = useCinematic((state) => state.settings.player);
  const visitorSound = useVisitorPreferences((state) => state.sound);

  return (
    <>
      <p className={styles.note}>{copy.ballOnly}</p>
      <Section title={copy.basketball}>
        <Range field="rotation" copy={copy} /><Range field="floating" copy={copy} /><Range field="scale" copy={copy} />
      </Section>
      <Section title={copy.environment}>
        <Range field="lighting" copy={copy} /><Range field="particles" copy={copy} />
        <Toggle field="reflection" copy={copy} />
        <Unavailable label={copy.unsupported.temperature} copy={copy} />
      </Section>
      <Section title={appearanceCopy[locale].title}><AppearanceControls locale={locale} /></Section>
      <Section title={copy.camera}>
        <Range field="fov" copy={copy} /><Range field="framing" copy={copy} /><Range field="exposure" copy={copy} />
      </Section>
      <Section title={copy.effects}>
        <Toggle field="blur" copy={copy} />
        <Unavailable label={copy.unsupported.bloom} copy={copy} />
        <Unavailable label={copy.unsupported.motionBlur} copy={copy} />
      </Section>
      <Section title={copy.timeline}>
        <Range field="transition" copy={copy} />
        <div className={styles.stack}>
          <label htmlFor={sceneInput}>{copy.scene}</label>
          <select id={sceneInput} value={scene} onChange={(event) => {
            const next = event.target.value;
            if (next === "navigation") onSkip();
            else {
              const selected = introductionScenes.find((id) => id === next);
              if (selected) onScene(selected);
            }
          }}>
            <option value="navigation">{copy.nav}</option>
            {introductionScenes.map((id) => <option key={id} value={id}>{cinematic.scenes[id].title}</option>)}
          </select>
        </div>
        <div className={styles.actions}>
          <button type="button" onClick={onReplay}>{cinematic.replay}</button>
          <button type="button" disabled={scene === "navigation"} onClick={onSkip}>{cinematic.skip}</button>
        </div>
      </Section>
      <Section title={copy.catchMotion.title}>
        <CatchControls copy={copy.catchMotion} pilotAvailable={players.includes("adult-male")} onPreview={onPreview}>
          <Range field="transition" copy={copy} label={copy.catchMotion.duration} />
        </CatchControls>
      </Section>
      <Section title={copy.player}>
        <div className={styles.stack}>
          <label htmlFor={playerInput}>{copy.settings.player}</label>
          <select id={playerInput} value={player} onChange={(event) => useCinematic.getState().configure({
            player: event.target.value as CinematicSettings["player"],
          })}>
            {(["random", ...playerVariants] as const).map((id) => <option key={id} value={id}>{copy.players[id]}</option>)}
          </select>
        </div>
        <p className={styles.note}>{copy.pending}</p>
        <ul className={styles.inventory}>
          {playerVariants.map((id) => {
            const portrait = portraits[id];
            return <li key={id} className={styles.portrait}>
              {portrait && <Image src={portrait} width={32} height={40} unoptimized alt="" />}
              <span>{copy.players[id]} · {players.includes(id) ? copy.status.available : copy.mediaMissing}</span>
            </li>;
          })}
        </ul>
      </Section>
      <Section title={copy.audio}>
        <Toggle field="sound" copy={copy} />
        <Range field="volume" copy={copy} />
        <p className={styles.note}>{copy.visitorSound} · {visitorSound ? copy.on : copy.off}</p>
        <p className={styles.note}>{copy.audioNote}</p>
      </Section>
      <Section title={copy.performance}>
        <div className={styles.stack}>
          <label htmlFor={qualityInput}>{copy.settings.quality}</label>
          <select id={qualityInput} value={quality} onChange={(event) => useCinematic.getState().configure({
            quality: event.target.value as CinematicSettings["quality"],
          })}>
            {qualityOptions.map((option) => <option key={option} value={option}>{copy.status[option]}</option>)}
          </select>
        </div>
      </Section>
      <Section title={copy.presets}><Presets copy={copy} /></Section>
      <Section title={copy.diagnostics}><Diagnostics copy={copy} cinematic={cinematic} inventory={inventory} players={players} /></Section>
    </>
  );
}

export default function Studio({ locale, cinematic, inventory, players, portraits, onReplay, onSkip, onScene, onPreview }: {
  locale: Locale;
  cinematic: CinematicCopy;
  inventory: AssetInventory;
  players: CinematicAssets["availablePlayers"];
  portraits: CinematicAssets["portraits"];
  onReplay: () => void;
  onSkip: () => void;
  onScene: (scene: IntroScene) => void;
  onPreview: (request: CatchPreviewRequest) => void;
}) {
  const copy = studioCopy[locale];
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const clean = useCinematic((state) => state.catchClean);
  const inspectionFocus = useRef<HTMLDivElement>(null);
  const toggleButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useId();
  const title = useId();

  useEffect(() => {
    hydrateDeveloperSettings();
    const unsubscribe = persistDeveloperSettings();
    const frame = requestAnimationFrame(() => setReady(true));
    return () => {
      cancelAnimationFrame(frame);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (clean) inspectionFocus.current?.focus({ preventScroll: true });
  }, [clean]);

  useEffect(() => {
    function keyboard(event: KeyboardEvent) {
      if (useCinematic.getState().catchClean) {
        if (event.key === "Escape") {
          event.preventDefault();
          useCinematic.setState({ catchClean: null });
        }
        return;
      }
      if (!event.repeat && event.altKey && event.shiftKey && !event.ctrlKey && !event.metaKey && event.code === "KeyS") {
        event.preventDefault();
        if (open) {
          useCinematic.setState({ catchPreviewRequest: { type: "release" } });
          toggleButton.current?.focus();
        }
        setOpen(!open);
      }
    }

    if (open) heading.current?.focus();
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [open]);

  function close() {
    onPreview({ type: "release" });
    setOpen(false);
    toggleButton.current?.focus();
  }

  return (
    <>
    <div className={styles.overlay} data-cobranova-studio>
      {open && (
        <aside id={panel} aria-labelledby={title} className={styles.panel}
          onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); close(); } }}>
          <header className={styles.header}>
            <div>
              <h2 id={title} ref={heading} tabIndex={-1}>CobraNova Studio</h2>
              <p>{copy.shortcut}</p>
            </div>
            <button type="button" aria-label={copy.close} onClick={close}><X size={18} aria-hidden /></button>
          </header>
          <Controls locale={locale} copy={copy} cinematic={cinematic} inventory={inventory} players={players} portraits={portraits}
            onReplay={onReplay} onSkip={onSkip} onScene={onScene} onPreview={onPreview} />
        </aside>
      )}
      <button ref={toggleButton} type="button" className={styles.launch} aria-controls={open ? panel : undefined}
        disabled={!ready} aria-expanded={open} aria-keyshortcuts="Alt+Shift+S" aria-label={open ? copy.close : copy.open}
        onClick={() => { if (open) close(); else setOpen(true); }}>
        <SlidersHorizontal size={17} aria-hidden /> Studio
      </button>
    </div>
      {clean && (
        <div ref={inspectionFocus} tabIndex={-1} role="group" aria-label={copy.catchMotion.clean}
          className={styles.inspectionExit}>
          <button type="button" onClick={() => useCinematic.setState({ catchClean: null })}>{copy.catchMotion.back}</button>
        </div>
      )}
    </>
  );
}
