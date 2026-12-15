interface CatchReferenceFrame {
  session: number;
  progress: number;
  cameraPosition: number[];
  cameraTarget: number[];
  fieldOfViewDegrees: number;
  basketballPosition: number[];
  basketballRotation: [number, number, number, string];
  basketballNdc: number[];
  basketballScreenPixels: { x: number; y: number };
  viewport: { width: number; height: number; devicePixelRatio: number };
  canvas: { left: number; top: number; width: number; height: number };
}

let latestFrame: CatchReferenceFrame | undefined;

function layerGeometry(element: Element | null) {
  if (!element) return null;
  const bounds = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return {
    x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height,
    objectFit: style.objectFit || "fill", objectPosition: style.objectPosition,
    transform: style.transform, transformOrigin: style.transformOrigin,
  };
}

export function readCatchMediaGeometry(effectiveHandoffProgress: number, requestedScale: number) {
  const frame = document.querySelector(".catch-shared-frame");
  const container = frame?.closest(".catch-shared-media");
  const stage = frame?.closest(".cinematic-stage");
  const frameBounds = frame?.getBoundingClientRect();
  const containerBounds = container?.getBoundingClientRect();
  const availableWidth = containerBounds && Math.min(containerBounds.width, containerBounds.height * 16 / 9);
  const actualScale = availableWidth && frameBounds ? frameBounds.width / availableWidth : null;
  return {
    effectiveHandoffProgress,
    requestedScale,
    effectiveScale: actualScale,
    container: layerGeometry(container ?? null),
    stage: layerGeometry(stage ?? null),
    anticipationPlate: layerGeometry(frame?.querySelector(".catch-plate-image") ?? null),
    video: layerGeometry(frame?.querySelector(".catch-video-image") ?? null),
    frame: layerGeometry(frame),
  };
}

export function publishCatchReference(frame: CatchReferenceFrame) {
  latestFrame = frame;
}

export function readCatchReference(session: number, progress: number) {
  return latestFrame?.session === session && latestFrame.progress === progress ? latestFrame : undefined;
}
