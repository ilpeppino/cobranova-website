import { useCinematic } from "@/state/cinematic";
import { builtInPresets, decodeConfiguration, encodeConfiguration, validateSettings, type StudioPreset } from "./configuration";
import { cinematicLeatherAppearance } from "@/config/ball-appearance";
import { builtInAppearances, decodeAppearance, encodeAppearance, type AppearancePreset } from "./appearance-configuration";

const settingsKey = "cobranova-studio-settings";
const presetsKey = "cobranova-studio-presets";
const appearanceKey = "cobranova-studio-ball-appearance";
const appearancePresetsKey = "cobranova-studio-appearance-presets";
const maxPresets = 24;
let hydrated = false;

export function hydrateDeveloperSettings() {
  if (hydrated) return;
  hydrated = true;
  try {
    const settings = decodeConfiguration(localStorage.getItem(settingsKey) ?? "");
    if (settings) useCinematic.getState().configure(settings);
    const savedAppearance = localStorage.getItem(appearanceKey);
    if (savedAppearance) {
      const appearance = decodeAppearance(savedAppearance, cinematicLeatherAppearance);
      if ("settings" in appearance) useCinematic.setState({ ballAppearance: appearance.settings });
    }
  } catch {
    // Storage can be disabled or inaccessible.
  }
}

export function persistDeveloperSettings() {
  return useCinematic.subscribe((state, last) => {
    try {
      if (state.settings !== last.settings) localStorage.setItem(settingsKey, encodeConfiguration(state.settings));
      if (state.ballAppearance !== last.ballAppearance) localStorage.setItem(appearanceKey, encodeAppearance(state.ballAppearance));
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

export function validPresetName(name: string, current: readonly { name: string }[], reserved: readonly { name: string }[] = builtInPresets) {
  return name === name.trim() && name.length > 0 && name.length <= 40 &&
    ![...reserved, ...current].some((preset) => preset.name.toLowerCase() === name.toLowerCase());
}

export function readAppearancePresets(): AppearancePreset[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(appearancePresetsKey) ?? "[]");
    if (!Array.isArray(stored)) return [];
    const result: AppearancePreset[] = [];
    for (const preset of stored.slice(0, maxPresets)) {
      if (typeof preset?.name !== "string" || !validPresetName(preset.name, result, builtInAppearances)) continue;
      const settings = decodeAppearance(encodeAppearance(preset.settings), cinematicLeatherAppearance);
      if ("settings" in settings) result.push({ name: preset.name, settings: settings.settings });
    }
    return result;
  } catch {
    return [];
  }
}

export function saveAppearancePresets(presets: AppearancePreset[]) {
  if (presets.length > maxPresets) return false;
  try {
    localStorage.setItem(appearancePresetsKey, JSON.stringify(presets));
    return true;
  } catch {
    return false;
  }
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
