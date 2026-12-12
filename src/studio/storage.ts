import { useCinematic } from "@/state/cinematic";
import { builtInPresets, decodeConfiguration, encodeConfiguration, validateSettings, type StudioPreset } from "./configuration";

const settingsKey = "cobranova-studio-settings";
const presetsKey = "cobranova-studio-presets";
const maxPresets = 24;
let hydrated = false;

export function hydrateDeveloperSettings() {
  if (hydrated) return;
  hydrated = true;
  try {
    const settings = decodeConfiguration(localStorage.getItem(settingsKey) ?? "");
    if (settings) useCinematic.getState().configure(settings);
  } catch {
    // Storage can be disabled or inaccessible.
  }
}

export function persistDeveloperSettings() {
  return useCinematic.subscribe((state, last) => {
    if (state.settings === last.settings) return;
    try {
      localStorage.setItem(settingsKey, encodeConfiguration(state.settings));
    } catch {
      // The active configuration still works without local persistence.
    }
  });
}

export function readCustomPresets(): StudioPreset[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(presetsKey) ?? "[]");
    if (!Array.isArray(stored)) return [];
    const result: StudioPreset[] = [];
    for (const preset of stored.slice(0, maxPresets)) {
      if (typeof preset?.name !== "string" || !validPresetName(preset.name, result)) continue;
      const settings = validateSettings(preset.settings);
      if (settings) result.push({ name: preset.name, settings });
    }
    return result;
  } catch {
    return [];
  }
}

export function validPresetName(name: string, current: StudioPreset[]) {
  return name === name.trim() && name.length > 0 && name.length <= 40 &&
    ![...builtInPresets, ...current].some((preset) => preset.name.toLowerCase() === name.toLowerCase());
}

export function saveCustomPresets(presets: StudioPreset[]) {
  if (presets.length > maxPresets) return false;
  try {
    localStorage.setItem(presetsKey, JSON.stringify(presets));
    return true;
  } catch {
    return false;
  }
}
