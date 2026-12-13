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

export function publishCatchReference(frame: CatchReferenceFrame) {
  latestFrame = frame;
}

export function readCatchReference(session: number, progress: number) {
  return latestFrame?.session === session && latestFrame.progress === progress ? latestFrame : undefined;
}
