import { cinematicDefaults, numericSettings, playerVariants, qualityOptions, type CinematicSettings } from "@/config/cinematic";

export interface StudioPreset {
  name: string;
  settings: CinematicSettings;
}

export const builtInPresets: readonly StudioPreset[] = [
  { name: "CobraNova Default", settings: { ...cinematicDefaults } },
  { name: "Dark Cinematic", settings: { ...cinematicDefaults, lighting: 49, exposure: 0.8, particles: 27 } },
  { name: "Dramatic Lighting", settings: { ...cinematicDefaults, lighting: 98, exposure: 1.15, particles: 62 } },
  { name: "Mobile Performance", settings: { ...cinematicDefaults, quality: "lite", particles: 18, reflection: false } },
];

const format = "cobranova-studio";
const version = 1;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateSettings(value: unknown): CinematicSettings | null {
  if (!isRecord(value)) return null;
  const keys = Object.keys(cinematicDefaults);
  if (Object.keys(value).length !== keys.length || keys.some((key) => !Object.hasOwn(value, key))) return null;

  for (const [key, { min, max }] of Object.entries(numericSettings)) {
    const number = value[key];
    if (typeof number !== "number" || !Number.isFinite(number) || number < min || number > max) return null;
  }

  if ([value.reflection, value.blur, value.sound].some((setting) => typeof setting !== "boolean")) return null;
  if (!["random", ...playerVariants].some((player) => player === value.player)) return null;
  if (!qualityOptions.some((quality) => quality === value.quality)) return null;
  return { ...value } as CinematicSettings;
}

export function encodeConfiguration(settings: CinematicSettings) {
  return JSON.stringify({ format, version, settings }, null, 2);
}

export function decodeConfiguration(raw: string) {
  if (raw.length > 32_768) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || Object.keys(data).length !== 3 || data.format !== format || data.version !== version) return null;
    return validateSettings(data.settings);
  } catch {
    return null;
  }
}
