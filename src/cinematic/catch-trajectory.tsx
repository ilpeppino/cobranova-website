"use client";

import { useMemo } from "react";
import { useCinematic } from "@/state/cinematic";
import { catchBallPosition } from "./catch-motion";

export function CatchTrajectory() {
  const settings = useCinematic((state) => state.catchMotion);
  const position = useMemo(() => {
    const points: number[] = [];
    function point(t: number) {
      const { x, y, z } = catchBallPosition(settings, t);
      points.push(x, y, z);
    }
    for (let i = 0; i < 32; i++) {
      point(i / 32);
      point((i + 1) / 32);
    }
    return new Float32Array(points);
  }, [settings]);

  return (
    <>
      <lineSegments renderOrder={2}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[position, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#70d7ff" depthTest={false} depthWrite={false} />
      </lineSegments>
      <mesh position={[settings.targetX, settings.targetY, settings.targetZ]} renderOrder={2}>
        <sphereGeometry args={[0.14, 12, 8]} />
        <meshBasicMaterial color="#ff925d" wireframe depthTest={false} depthWrite={false} />
      </mesh>
    </>
  );
}
