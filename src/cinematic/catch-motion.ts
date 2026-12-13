import { catchMotionStart, type CatchMotionSettings } from "../config/cinematic";
import { catchEntryBall } from "../config/catch-handoff";

export function easeInOut(progress: number) {
  const t = Math.max(0, Math.min(1, progress));
  return t * t * t * (10 + t * (-15 + t * 6));
}

function bezier(t: number, start: number, first: number, second: number, end: number) {
  const rest = 1 - t;
  return rest ** 3 * start + 3 * rest * rest * t * first + 3 * rest * t * t * second + t ** 3 * end;
}

export function catchBallPosition(settings: CatchMotionSettings, t: number) {
  return {
    x: bezier(t, settings.startX, settings.bend, settings.control2X, settings.targetX),
    y: bezier(t, settings.startY, settings.lift, settings.control2Y, settings.targetY),
    z: bezier(t, settings.startZ, settings.control1Z, settings.control2Z, settings.targetZ),
  };
}

export function sampleCatchMotion(settings: CatchMotionSettings, scenePosition: number, arrival = settings.handoff) {
  const travel = easeInOut((scenePosition - catchMotionStart) / (arrival - catchMotionStart));
  return {
    position: catchBallPosition(settings, travel),
    angle: settings.turns * 2 * Math.PI * travel,
    travel,
  };
}

type Frame = Pick<DOMRectReadOnly, "left" | "top" | "width" | "height">;

export function catchScreenTarget(poster: Frame, canvas: Frame, entryFrame: number) {
  const catchPosterBall = catchEntryBall(entryFrame);
  const x = poster.left + poster.width * catchPosterBall.x - canvas.left;
  const y = poster.top + poster.height * catchPosterBall.y - canvas.top;
  return {
    x: 2 * x / canvas.width - 1,
    y: 1 - 2 * y / canvas.height,
    radius: 2 * poster.width * catchPosterBall.radius / canvas.height,
  };
}

export function catchCameraOffset(target: ReturnType<typeof catchScreenTarget>, aspect: number, tanHalfFov: number, radius: number) {
  // Fit a sphere's angular radius, then translate along the camera's local axes.
  const depth = radius * Math.hypot(1, 1 / (target.radius * tanHalfFov));
  return { x: -target.x * depth * tanHalfFov * aspect, y: -target.y * depth * tanHalfFov, z: depth };
}
