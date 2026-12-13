export const catchVideoFps = 24;
export const catchLastFrame = 96;

export const catchHandoffControls = {
  entryFrame: { initial: 26, min: 20, max: 36, step: 1 },
  exitFrame: { initial: catchLastFrame, min: 72, max: catchLastFrame, step: 1 },
  revealStart: { initial: 0.22, min: 0.12, max: 0.42, step: 0.01 },
  revealEnd: { initial: 0.50, min: 0.3, max: 0.55, step: 0.01 },
  cutOffset: { initial: 0, min: -0.12, max: 0.06, step: 0.001 },
  mediaX: { initial: 0, min: -1, max: 1, step: 0.01 },
  mediaY: { initial: 0, min: -1, max: 1, step: 0.01 },
  mediaScale: { initial: 1, min: 0.8, max: 1, step: 0.01 },
} as const;

export type CatchHandoffField = keyof typeof catchHandoffControls;
export type CatchHandoffSettings = Record<CatchHandoffField, number>;

export const catchHandoffDefaults = Object.fromEntries(
  Object.entries(catchHandoffControls).map(([field, { initial }]) => [field, initial]),
) as CatchHandoffSettings;

export function catchCut(handoff: number, offset: number) {
  return Math.round(Math.max(0.55, Math.min(0.93, handoff + offset)) * 1000) / 1000;
}

const securedFrame = 43;
const catchPart = 0.67;

export function catchFrameAt(position: number, cut: number, settings: CatchHandoffSettings) {
  const progress = Math.max(0, Math.min(1, (position - cut) / (1 - cut)));
  const { entryFrame, exitFrame } = settings;
  return Math.round(progress < catchPart
    ? entryFrame + (securedFrame - entryFrame) * progress / catchPart
    : securedFrame + (exitFrame - securedFrame) * (progress - catchPart) / (1 - catchPart));
}

export function positionAtCatchFrame(frame: number, cut: number, settings: CatchHandoffSettings) {
  const { entryFrame, exitFrame } = settings;
  const selected = Math.min(exitFrame, Math.max(entryFrame, frame));
  const progress = selected < securedFrame
    ? (selected - entryFrame) / (securedFrame - entryFrame) * catchPart
    : catchPart + (selected - securedFrame) / (exitFrame - securedFrame) * (1 - catchPart);
  return cut + (1 - cut) * progress;
}

// Approximate centers and full silhouette widths measured on the 16:9 delivery.
const samples = [
  { frame: 20, x: 0.914, y: 0.047, radius: 0.143 },
  { frame: 24, x: 0.875, y: 0.105, radius: 0.142 },
  { frame: 26, x: 0.856, y: 0.132, radius: 0.142 },
  { frame: 28, x: 0.845, y: 0.153, radius: 0.142 },
  { frame: 32, x: 0.819, y: 0.224, radius: 0.14 },
  { frame: 36, x: 0.792, y: 0.259, radius: 0.138 },
];

export function catchEntryBall(frame: number) {
  const end = samples.findIndex((sample) => sample.frame >= frame);
  if (end <= 0) return samples[end === -1 ? samples.length - 1 : 0];
  const first = samples[end - 1];
  const last = samples[end];
  const mix = (frame - first.frame) / (last.frame - first.frame);
  return {
    x: first.x + (last.x - first.x) * mix,
    y: first.y + (last.y - first.y) * mix,
    radius: first.radius + (last.radius - first.radius) * mix,
  };
}
