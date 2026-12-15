import { catchMotionControls, catchMotionDefaults, catchTitleControls, catchTitleDefaults, cinematicDefaults, numericSettings, playerVariants, qualityOptions, type CatchMotionSettings, type CatchTitleSettings, type CinematicSettings } from "@/config/cinematic";
import { catchHandoffControls, catchHandoffDefaults, type CatchHandoffSettings } from "@/config/catch-handoff";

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

const catchFormat = "cobranova-catch-transition";
const catchFields = { ...catchMotionControls, duration: numericSettings.transition };
type LegacyCatchConfiguration = CatchMotionSettings & { duration: number };
export type CatchConfiguration = LegacyCatchConfiguration & { video: CatchHandoffSettings; titles: CatchTitleSettings };

export const approvedCatchCalibration = {
  name: "Cinematic Catch — Calibration 01",
  settings: {
    ...catchMotionDefaults, bend: 0.18, lift: 0.30, control2Y: 0.40, targetY: 0.35,
    turns: 0.65, cameraTracking: 0.14, handoff: 0.85, duration: 3,
  },
} satisfies { name: string; settings: LegacyCatchConfiguration };

export const finalPilotCatchCalibration = {
  name: "Cinematic Catch — Final Pilot 03",
  settings: { ...approvedCatchCalibration.settings, handoff: 0.65, duration: 3 },
  video: { ...catchHandoffDefaults, entryFrame: 26, exitFrame: 96, cutOffset: 0, mediaX: 0, mediaY: 0, mediaScale: 1 },
  titles: { ...catchTitleDefaults, incomingStart: 0.86 },
} satisfies {
  name: string;
  settings: LegacyCatchConfiguration;
  video: CatchHandoffSettings;
  titles: CatchTitleSettings;
};

export const finalPilot04CatchCalibration = {
  name: "Cinematic Catch — Final Pilot 04",
  settings: { ...approvedCatchCalibration.settings, handoff: 0.85, duration: 3 },
  video: { ...catchHandoffDefaults, entryFrame: 26, exitFrame: 96, cutOffset: -0.07, mediaX: 0, mediaY: 0, mediaScale: 1 },
  titles: { ...catchTitleDefaults, incomingStart: 0.86 },
} satisfies {
  name: string;
  settings: LegacyCatchConfiguration;
  video: CatchHandoffSettings;
  titles: CatchTitleSettings;
};

export function encodeCatchConfiguration(settings: CatchConfiguration) {
  return JSON.stringify({ format: catchFormat, version: 2, settings }, null, 2);
}

function validNumbers(settings: unknown, fields: Record<string, { min: number; max: number }>) {
  return isRecord(settings) && Object.keys(settings).length === Object.keys(fields).length &&
    Object.entries(fields).every(([field, { min, max }]) => {
      const value = settings[field];
      return Object.hasOwn(settings, field) && typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
    });
}

export function decodeCatchConfiguration(raw: string): CatchConfiguration | null {
  if (raw.length > 32_768) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || Object.keys(data).length !== 3 || data.format !== catchFormat || !isRecord(data.settings)) return null;
    if (data.version === 1 && validNumbers(data.settings, catchFields)) {
      return { ...(data.settings as LegacyCatchConfiguration), video: catchHandoffDefaults, titles: catchTitleDefaults };
    }
    if (data.version !== 2) return null;
    const { video, titles, ...motion } = data.settings;
    if (!validNumbers(motion, catchFields) || !validNumbers(video, catchHandoffControls) || !validNumbers(titles, catchTitleControls)) return null;
    const handoff = video as CatchHandoffSettings;
    if (!Number.isInteger(handoff.entryFrame) || !Number.isInteger(handoff.exitFrame) || handoff.revealStart >= handoff.revealEnd) return null;
    return data.settings as CatchConfiguration;
  } catch {
    return null;
  }
}

export function downloadConfiguration(json: string, filename: string) {
  const objectUrl = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
