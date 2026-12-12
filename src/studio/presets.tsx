"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { cinematicDefaults } from "@/config/cinematic";
import { useCinematic } from "@/state/cinematic";
import { builtInPresets, decodeConfiguration, encodeConfiguration, type StudioPreset } from "./configuration";
import { readCustomPresets, saveCustomPresets, validPresetName } from "./storage";
import type { StudioCopy } from "./messages";
import styles from "./studio.module.css";

export function Presets({ copy }: { copy: StudioCopy }) {
  const [custom, setCustom] = useState<StudioPreset[]>([]);
  const [selected, setSelected] = useState(builtInPresets[0].name);
  const [name, setName] = useState("");
  const [notice, setNotice] = useState("");
  const preset = [...builtInPresets, ...custom].find((item) => item.name === selected);
  const isCustom = custom.some((item) => item.name === selected);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setCustom(readCustomPresets()));
    return () => cancelAnimationFrame(frame);
  }, []);

  function save() {
    const savedName = name.trim();
    if (!validPresetName(savedName, custom)) {
      setNotice(copy.invalidName);
      return;
    }
    const next = [...custom, { name: savedName, settings: { ...useCinematic.getState().settings } }];
    if (!saveCustomPresets(next)) {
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
    if (!saveCustomPresets(next)) {
      setNotice(copy.storage);
      return;
    }
    setCustom(next);
    setSelected(builtInPresets[0].name);
    setNotice(copy.removed);
  }

  function exportFile() {
    const json = encodeConfiguration(useCinematic.getState().settings);
    const objectUrl = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = "cobranova-studio.json";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    setNotice(copy.exported);
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    try {
      const settings = file.size <= 32_768 ? decodeConfiguration(await file.text()) : null;
      if (settings) {
        useCinematic.getState().configure(settings);
        setNotice(copy.imported);
        return;
      }
    } catch {
      // Unreadable files are treated like invalid configurations.
    }
    setNotice(copy.invalid);
  }

  return (
    <>
      <label className={styles.stack}>
        {copy.presetChoice}
        <select value={selected} onChange={(event) => setSelected(event.target.value)}>
          {[...builtInPresets, ...custom].map((item) => <option key={item.name}>{item.name}</option>)}
        </select>
      </label>
      <div className={styles.actions}>
        <button type="button" disabled={!preset} onClick={() => {
          if (preset) useCinematic.getState().configure(preset.settings);
          setNotice(copy.loaded);
        }}>{copy.load}</button>
        <button type="button" disabled={!isCustom} onClick={remove}>{copy.delete}</button>
      </div>
      <form className={styles.actions} onSubmit={(event) => { event.preventDefault(); save(); }}>
        <label className={styles.stack}>
          {copy.presetName}
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={40} />
        </label>
        <button type="submit">{copy.save}</button>
      </form>
      <div className={styles.actions}>
        <button type="button" onClick={() => {
          useCinematic.getState().configure(cinematicDefaults);
          setNotice(copy.restored);
        }}>{copy.reset}</button>
        <button type="button" onClick={exportFile}>{copy.export}</button>
      </div>
      <label className={styles.stack}>
        {copy.import}
        <input type="file" accept=".json,application/json" onChange={importFile} />
      </label>
      <p className={styles.note} role="status">{notice}</p>
    </>
  );
}
