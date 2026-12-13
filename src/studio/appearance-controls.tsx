"use client";

import { useState, type ChangeEvent } from "react";
import { appearanceNumbers, cinematicLeatherAppearance, type AppearanceColor, type AppearanceNumber, type BallAppearance } from "@/config/ball-appearance";
import type { Locale } from "@/i18n/routes";
import { useCinematic } from "@/state/cinematic";
import { builtInAppearances, decodeAppearance, encodeAppearance, maxAppearanceBytes } from "./appearance-configuration";
import { appearanceCopy } from "./appearance-messages";
import { downloadConfiguration } from "./configuration";
import { readAppearancePresets, saveAppearancePresets, validPresetName } from "./storage";
import styles from "./studio.module.css";

const groups = {
  material: ["leatherColor", "textureIntensity", "bumpStrength", "roughness", "roughnessVariation", "seamDefinition", "reflectionIntensity"],
  lighting: ["keyIntensity", "keyX", "keyY", "keyZ", "blueIntensity", "blueColor", "blueX", "blueY", "blueZ",
    "orangeIntensity", "orangeColor", "orangeX", "orangeY", "orangeZ", "ambientIntensity", "environmentIntensity"],
  logo: ["logoScale", "logoOpacity", "logoIntegration"],
} as const satisfies Record<string, readonly (keyof BallAppearance)[]>;

export function AppearanceControls({ locale }: { locale: Locale }) {
  const copy = appearanceCopy[locale];
  const settings = useCinematic((state) => state.ballAppearance);
  const canUndo = useCinematic((state) => state.appearanceBeforeImport !== null);
  const [custom, setCustom] = useState(readAppearancePresets);
  const [selected, setSelected] = useState("Cinematic Leather 01");
  const [name, setName] = useState("");
  const [pastedJson, setPastedJson] = useState("");
  const [notice, setNotice] = useState("");
  const preset = [...builtInAppearances, ...custom].find((item) => item.name === selected);
  const isCustom = custom.some((item) => item.name === selected);

  function apply(next: BallAppearance) {
    useCinematic.setState({ ballAppearance: next });
  }

  function importText(raw: string) {
    const previous = useCinematic.getState().ballAppearance;
    const result = decodeAppearance(raw, previous);
    if ("settings" in result) {
      useCinematic.setState({ ballAppearance: result.settings, appearanceBeforeImport: previous });
      setNotice(copy.imported);
      return;
    }
    const error = result.error;
    if (error.kind === "range") {
      setNotice(`${error.field} ${copy.errors.range} ${error.min}–${error.max}.`);
    } else if (error.kind === "color" || error.kind === "unknown") {
      setNotice(`${error.field} ${copy.errors[error.kind]}`);
    } else {
      setNotice(copy.errors[error.kind]);
    }
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (file.size > maxAppearanceBytes) {
      setNotice(copy.errors.tooLarge);
      return;
    }
    try {
      importText(await file.text());
    } catch {
      setNotice(copy.errors.unreadable);
    }
  }

  function save() {
    const savedName = name.trim();
    if (!validPresetName(savedName, custom, builtInAppearances)) {
      setNotice(copy.invalidName);
      return;
    }
    const next = [...custom, { name: savedName, settings: useCinematic.getState().ballAppearance }];
    if (!saveAppearancePresets(next)) {
      setNotice(copy.storage);
      return;
    }
    setCustom(next);
    setSelected(savedName);
    setName("");
    setNotice(copy.saved);
  }

  function remove() {
    const next = custom.filter((item) => item.name !== selected);
    if (!saveAppearancePresets(next)) {
      setNotice(copy.storage);
      return;
    }
    setCustom(next);
    setSelected("Cinematic Leather 01");
    setNotice(copy.deleted);
  }

  function json() {
    return encodeAppearance(useCinematic.getState().ballAppearance);
  }

  return (
    <>
      <label className={styles.stack}>
        {copy.preset}
        <select value={selected} onChange={(event) => setSelected(event.target.value)}>
          {[...builtInAppearances, ...custom].map(({ name }) => <option key={name}>{name}</option>)}
        </select>
      </label>
      <div className={styles.actions}>
        <button type="button" disabled={!preset} onClick={() => {
          if (preset) { apply(preset.settings); setNotice(copy.applied); }
        }}>{copy.apply}</button>
        <button type="button" disabled={!isCustom} onClick={remove}>{copy.delete}</button>
        <button type="button" onClick={() => {
          apply(cinematicLeatherAppearance);
          setSelected("Cinematic Leather 01");
          setNotice(copy.restored);
        }}>{copy.restore}</button>
      </div>
      <form className={styles.actions} onSubmit={(event) => { event.preventDefault(); save(); }}>
        <label className={styles.stack}>{copy.name}
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={40} />
        </label>
        <button type="submit">{copy.save}</button>
      </form>

      {(Object.keys(groups) as (keyof typeof groups)[]).map((group) => (
        <details key={group} className={styles.section}>
          <summary>{copy.groups[group]}</summary>
          <div className={styles.sectionContent}>
            {group === "material" && <p className={styles.note}>{copy.seams}</p>}
            {groups[group].map((field) => {
              const label = copy.fields[field];
              if (Object.hasOwn(appearanceNumbers, field)) {
                const key = field as AppearanceNumber;
                const { min, max, step } = appearanceNumbers[key];
                return (
                  <label key={field} className={styles.stack}>
                    <span className={styles.row}><span>{label}</span><span>{settings[key]}</span></span>
                    <input type="range" min={min} max={max} step={step} value={settings[key]} aria-label={label}
                      onChange={(event) => apply({ ...settings, [key]: event.currentTarget.valueAsNumber })} />
                  </label>
                );
              }
              const key = field as AppearanceColor;
              return (
                <label key={field} className={styles.row}>{label}
                  <input type="color" value={settings[key]} onChange={(event) => apply({ ...settings, [key]: event.target.value })} />
                </label>
              );
            })}
          </div>
        </details>
      ))}

      <details className={styles.section}>
        <summary>{copy.json}</summary>
        <div className={styles.sectionContent}>
          <label className={styles.stack}>{copy.paste}
            <textarea className={styles.jsonInput} rows={5} value={pastedJson} onChange={(event) => setPastedJson(event.target.value)} />
          </label>
          <div className={styles.actions}>
            <button type="button" disabled={!pastedJson.trim()} onClick={() => importText(pastedJson)}>{copy.importPaste}</button>
            <button type="button" disabled={!canUndo} onClick={() => {
              const previous = useCinematic.getState().appearanceBeforeImport;
              if (previous) useCinematic.setState({ ballAppearance: previous, appearanceBeforeImport: null });
              setNotice(copy.undone);
            }}>{copy.undo}</button>
          </div>
          <label className={styles.stack}>{copy.file}
            <input type="file" accept=".json,application/json" onChange={importFile} />
          </label>
          <div className={styles.actions}>
            <button type="button" onClick={() => downloadConfiguration(json(), "cobranova-ball-appearance.json")}>{copy.export}</button>
            <button type="button" onClick={async () => {
              try {
                await navigator.clipboard.writeText(json());
                setNotice(copy.copied);
              } catch {
                setNotice(copy.clipboard);
              }
            }}>{copy.copy}</button>
          </div>
        </div>
      </details>
      <p className={styles.note} role="status">{notice}</p>
    </>
  );
}
