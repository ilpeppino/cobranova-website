import { appearanceColors, appearanceNumbers, cinematicLeatherAppearance, originalAppearance, type AppearanceColor, type AppearanceNumber, type BallAppearance } from "@/config/ball-appearance";

const format = "cobranova-ball-appearance";
const version = 1;
export const maxAppearanceBytes = 32_768;

export type AppearancePreset = { name: string; settings: BallAppearance };
export const builtInAppearances: readonly AppearancePreset[] = [
  { name: "Original", settings: originalAppearance },
  { name: "Cinematic Leather 01", settings: cinematicLeatherAppearance },
];

type ImportError =
  | { kind: "tooLarge" | "syntax" | "envelope" | "version" | "empty" }
  | { kind: "unknown" | "color"; field: string }
  | { kind: "range"; field: string; min: number; max: number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function encodeAppearance(settings: BallAppearance) {
  return JSON.stringify({ format, version, settings }, null, 2);
}

export function decodeAppearance(raw: string, previous: BallAppearance): { settings: BallAppearance } | { error: ImportError } {
  if (new TextEncoder().encode(raw).length > maxAppearanceBytes) return { error: { kind: "tooLarge" } };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { error: { kind: "syntax" } };
  }
  if (!isRecord(data) || data.format !== format || Object.keys(data).length !== 3 ||
      !Object.hasOwn(data, "version") || !isRecord(data.settings)) return { error: { kind: "envelope" } };
  if (data.version !== version) return { error: { kind: "version" } };
  const entries = Object.entries(data.settings);
  if (!entries.length) return { error: { kind: "empty" } };
  const settings = { ...previous };
  for (const [field, value] of entries) {
    if (Object.hasOwn(appearanceNumbers, field)) {
      const { min, max } = appearanceNumbers[field as AppearanceNumber];
      if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) {
        return { error: { kind: "range", field, min, max } };
      }
      settings[field as AppearanceNumber] = value;
    } else if (Object.hasOwn(appearanceColors, field)) {
      if (typeof value !== "string" || !/^#[a-f\d]{6}$/i.test(value)) return { error: { kind: "color", field } };
      settings[field as AppearanceColor] = value.toLowerCase();
    } else {
      return { error: { kind: "unknown", field } };
    }
  }
  return { settings };
}
