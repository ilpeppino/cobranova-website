"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { catchMotionStart } from "@/config/cinematic";
import { catchCut } from "@/config/catch-handoff";
import { useCinematic } from "@/state/cinematic";
import { ballTextures } from "./assets";
import { catchCameraOffset, catchScreenTarget, easeInOut, sampleCatchMotion } from "./catch-motion";
import { CatchTrajectory } from "./catch-trajectory";
import { publishCatchReference } from "./catch-reference-frame";
import { applyBallSurface, ballSurfaceUniforms, compileBallSurface, createBallEnvironment } from "./ball-surface";

function groovedSphere() {
  const geometry = new THREE.SphereGeometry(1, 200, 140);
  const position = geometry.attributes.position;
  const colors = new Float32Array(position.count * 3);
  const black = new THREE.Color("#353535");
  const groove = new THREE.Color("#101010");
  const shade = new THREE.Color();

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    // The two great circles and mirrored panel curves share the relief map's coordinates.
    const distance = Math.min(Math.abs(x), Math.abs(y), Math.abs(Math.abs(x) - (0.72 - 0.58 * y * y)));
    const panel = THREE.MathUtils.smoothstep(distance, 0.004, 0.024);
    const radius = 0.984 + panel * 0.016;
    position.setXYZ(i, x * radius, y * radius, z * radius);
    shade.copy(groove).lerp(black, panel).toArray(colors, i * 3);
  }

  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  // Weld lighting normals across the UV split and fan poles while retaining their UVs.
  const normals = geometry.attributes.normal;
  const normal = new THREE.Vector3();
  for (let row = 1; row < 140; row++) {
    const seam = row * 201;
    normal.set(normals.getX(seam) + normals.getX(seam + 200), normals.getY(seam) + normals.getY(seam + 200),
      normals.getZ(seam) + normals.getZ(seam + 200)).normalize();
    normals.setXYZ(seam, normal.x, normal.y, normal.z);
    normals.setXYZ(seam + 200, normal.x, normal.y, normal.z);
  }
  for (let column = 0; column <= 200; column++) {
    normals.setXYZ(column, 0, 1, 0);
    normals.setXYZ(140 * 201 + column, 0, -1, 0);
  }
  return geometry;
}

function Dust({ count }: { count: number }) {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const position = new Float32Array(count * 3);
    for (let index = 0; index < count; index++) {
      position[index * 3] = 4.8 * (Math.sin(index * 127.1) / 2);
      position[index * 3 + 1] = 3.5 * (Math.cos(index * 41.7) / 2);
      position[index * 3 + 2] = 2 * Math.sin(index * 79.4);
    }
    return position;
  }, [count]);

  useFrame((_, delta) => {
    if (points.current) points.current.rotation.y += delta * 0.024;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#b4b1a9" size={0.018} transparent opacity={0.28} depthWrite={false} />
    </points>
  );
}

function CourtBall({ lite, paused, catchEnabled, onReady, onFallback }: {
  catchEnabled: boolean;
  lite: boolean;
  paused: boolean;
  onReady: () => void;
  onFallback: () => void;
}) {
  const settings = useCinematic((state) => state.settings);
  const appearance = useCinematic((state) => state.ballAppearance);
  const debug = useCinematic((state) => state.debugCatch);
  const clean = useCinematic((state) => state.catchClean);
  const handoff = useCinematic((state) => state.catchHandoff);
  const ball = useRef<THREE.Mesh>(null);
  const reflection = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const keyLight = useRef<THREE.SpotLight>(null);
  const blueRim = useRef<THREE.PointLight>(null);
  const orangeRim = useRef<THREE.PointLight>(null);
  const time = useRef(0);
  const loaded = useRef({ relief: false, decalSettled: false, grainSettled: false, presented: false });
  const invalidate = useThree((state) => state.invalidate);
  const canvas = useThree((state) => state.gl.domElement);
  const screenTarget = useRef<ReturnType<typeof catchScreenTarget> | null>(null);
  const cameraOffset = useMemo(() => new THREE.Vector3(), []);
  const cameraAim = useMemo(() => new THREE.Vector3(), []);
  const projectedBall = useMemo(() => new THREE.Vector3(), []);
  const geometry = useMemo(() => groovedSphere(), []);
  const surface = useMemo(() => ballSurfaceUniforms(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useEffect(() => {
    const activeMaterial = material.current;
    if (!activeMaterial) return;
    const environment = createBallEnvironment();
    activeMaterial.envMap = environment;
    activeMaterial.needsUpdate = true;
    return () => environment.dispose();
  }, []);

  useEffect(() => {
    if (material.current) applyBallSurface(material.current, surface, appearance);
    invalidate();
  }, [appearance, invalidate, surface]);

  useEffect(() => {
    let active = true;
    loaded.current.grainSettled = false;
    const grain = new THREE.TextureLoader().load(ballTextures.grain, (texture) => {
      if (!active) return;
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      surface.ballGrain.value = texture;
      surface.ballGrainReady.value = 1;
      loaded.current.grainSettled = true;
      invalidate();
    }, undefined, () => {
      if (!active) return;
      loaded.current.grainSettled = true;
      invalidate();
    });
    return () => {
      active = false;
      surface.ballGrain.value = null;
      surface.ballGrainReady.value = 0;
      grain.dispose();
    };
  }, [invalidate, surface]);

  useEffect(() => {
    const stage = canvas.closest<HTMLElement>(".cinematic-stage");
    const poster = catchEnabled && (stage?.querySelector(".catch-reference .catch-reference-frame") ??
      stage?.querySelector(".catch-video-frame"));
    if (!stage || !poster) return;
    function measure() {
      if (!poster || !stage) return;
      const bounds = canvas.getBoundingClientRect();
      const frame = poster.getBoundingClientRect();
      if (bounds.width && bounds.height && frame.width) {
        screenTarget.current = catchScreenTarget(frame, bounds, handoff.entryFrame);
        const stageBounds = stage.getBoundingClientRect();
        stage.style.setProperty("--catch-clip-top", `${Math.max(0, frame.top - stageBounds.top)}px`);
        stage.style.setProperty("--catch-clip-right", `${Math.max(0, stageBounds.right - frame.right)}px`);
        stage.style.setProperty("--catch-clip-bottom", `${Math.max(0, stageBounds.bottom - frame.bottom)}px`);
        stage.style.setProperty("--catch-clip-left", `${Math.max(0, frame.left - stageBounds.left)}px`);
        invalidate();
      }
    }
    const observer = new ResizeObserver(measure);
    observer.observe(poster);
    observer.observe(canvas);
    measure();
    return () => {
      observer.disconnect();
      screenTarget.current = null;
    };
  }, [canvas, catchEnabled, handoff, invalidate]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    return useCinematic.subscribe((state, last) => {
      if (state.catchInspection && (state.scenePosition !== last.scenePosition || state.catchMotion !== last.catchMotion ||
          state.catchInspection !== last.catchInspection)) invalidate();
    });
  }, [invalidate]);

  useEffect(() => {
    let active = true;
    loaded.current.relief = false;
    loaded.current.presented = false;
    const texture = new THREE.TextureLoader().load(ballTextures.height, (texture) => {
      if (!active || !material.current) return;
      texture.anisotropy = lite ? 2 : 4;
      material.current.bumpMap = texture;
      material.current.roughnessMap = texture;
      material.current.needsUpdate = true;
      loaded.current.relief = true;
      invalidate();
    }, undefined, () => {
      if (active) onFallback();
    });
    return () => {
      active = false;
      texture.dispose();
    };
  }, [invalidate, lite, onFallback]);

  useEffect(() => {
    let active = true;
    loaded.current.decalSettled = false;
    function settle() {
      loaded.current.decalSettled = true;
      invalidate();
    }
    const texture = new THREE.TextureLoader().load(ballTextures.decal, (loaded) => {
      if (!active) return;
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = lite ? 2 : 4;
      surface.ballDecal.value = loaded;
      surface.ballDecalReady.value = 1;
      settle();
    }, undefined, () => {
      // The unbranded leather stays usable if the optional decal cannot load.
      if (active) settle();
    });
    return () => {
      active = false;
      surface.ballDecal.value = null;
      surface.ballDecalReady.value = 0;
      texture.dispose();
    };
  }, [surface, lite, invalidate]);

  useFrame(({ camera, gl, size }, delta) => {
    if (!ball.current) return;
    const { scrollProgress, scenePosition, catchMotion, catchInspection, session } = useCinematic.getState();
    const cut = catchCut(catchMotion.handoff, handoff.cutOffset);
    const action = catchEnabled ? sampleCatchMotion(catchMotion, scenePosition, cut) : null;
    if (!paused && !catchInspection && (!action || scenePosition <= 0.001)) time.current += Math.min(delta, 0.05);
    const idleTime = catchInspection ? 0 : time.current;
    const idle = action ? 1 - easeInOut(scenePosition / catchMotionStart) : 1;
    const y = Math.sin(idleTime * 1.15) * 0.19 * settings.floating / 50 * idle;
    const x = action?.position.x ?? 0;
    const z = action?.position.z ?? 0;
    ball.current.position.set(x, y + (action?.position.y ?? 0), z);
    ball.current.scale.setScalar(settings.scale);
    ball.current.rotation.set(
      0.26 + (action?.travel ?? 0) * 0.52,
      0.63 + (idleTime * settings.rotation / 135 % (2 * Math.PI)) * idle + (action?.angle ?? 0),
      -0.29 + (action?.travel ?? scrollProgress) * 0.4,
    );
    if (reflection.current) {
      reflection.current.position.set(x, -1.88 - y * 0.45, z);
      reflection.current.rotation.y = ball.current.rotation.y;
      reflection.current.rotation.z = -ball.current.rotation.z;
      reflection.current.visible = (action?.travel ?? 0) < 1;
      (reflection.current.material as THREE.MeshStandardMaterial).opacity = 0.19 * (1 - (action?.travel ?? 0));
    }
    const aspect = size.width / Math.max(size.height, 1);
    const portrait = aspect < 1;
    if (camera instanceof THREE.PerspectiveCamera && camera.fov !== settings.fov) {
      camera.fov = settings.fov;
      camera.updateProjectionMatrix();
    }
    gl.toneMappingExposure = settings.exposure;
    const distance = Math.max(4.65, 1 / (Math.tan(THREE.MathUtils.degToRad(37 / 2)) * aspect * 0.82));
    const tracking = action ? catchMotion.cameraTracking : 0;
    const followY = (action?.position.y ?? 0) * tracking;
    const depth = action ? z * tracking : -scrollProgress * 0.7;
    const travel = action?.travel ?? 0;
    camera.position.set(x * tracking * 0.8, (portrait ? 0.22 : 0.34) + followY, distance * settings.framing + depth);
    cameraAim.set(x * tracking + catchMotion.cameraTargetX * travel,
      -0.12 + followY + catchMotion.cameraTargetY * travel, z * tracking + catchMotion.cameraTargetZ * travel);
    camera.lookAt(cameraAim);
    cameraAim.sub(camera.position);
    if (action && screenTarget.current && camera instanceof THREE.PerspectiveCamera) {
      const offset = catchCameraOffset(screenTarget.current, aspect, Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), settings.scale);
      cameraOffset.set(offset.x, offset.y, offset.z).applyQuaternion(camera.quaternion).add(ball.current.position);
      camera.position.lerp(cameraOffset, easeInOut((travel - 0.35) / 0.65));
    }
    if (process.env.NODE_ENV === "development" && catchInspection && camera instanceof THREE.PerspectiveCamera) {
      camera.updateMatrixWorld();
      const { left, top, width, height } = gl.domElement.getBoundingClientRect();
      const ballPosition = ball.current.position.toArray();
      const cameraPosition = camera.position.toArray();
      const screen = projectedBall.copy(ball.current.position).project(camera).toArray();
      publishCatchReference({
        session, progress: scenePosition, cameraPosition, cameraTarget: cameraAim.add(camera.position).toArray(),
        fieldOfViewDegrees: camera.fov, basketballPosition: ballPosition,
        basketballRotation: [ball.current.rotation.x, ball.current.rotation.y, ball.current.rotation.z, ball.current.rotation.order],
        basketballNdc: screen,
        basketballScreenPixels: { x: left + (screen[0] + 1) * width / 2, y: top + (1 - screen[1]) * height / 2 },
        viewport: { width: window.innerWidth, height: window.innerHeight, devicePixelRatio: window.devicePixelRatio },
        canvas: { left, top, width, height },
      });
      gl.domElement.setAttribute("data-catch-pose", JSON.stringify({
        progress: scenePosition,
        ball: ballPosition,
        camera: cameraPosition,
        screen,
        rotation: ball.current.rotation.y,
      }));
      if (material.current) {
        gl.domElement.setAttribute("data-ball-appearance", JSON.stringify({
          roughness: material.current.roughness,
          bumpStrength: material.current.bumpScale,
          keyIntensity: keyLight.current?.intensity,
          keyPosition: keyLight.current?.position.toArray(),
          blueColor: blueRim.current?.color.getHexString(),
          orangeIntensity: orangeRim.current?.intensity,
        }));
      }
    }
  });

  const intensity = settings.lighting / 75;
  return (
    <>
      <hemisphereLight color="#a8b4ca" groundColor="#2f2c29" intensity={appearance.ambientIntensity * intensity} />
      <spotLight ref={keyLight} position={[appearance.keyX, appearance.keyY, appearance.keyZ]}
        intensity={appearance.keyIntensity * intensity} angle={0.49} penumbra={0.8} />
      <pointLight ref={blueRim} position={[appearance.blueX, appearance.blueY, appearance.blueZ]}
        intensity={appearance.blueIntensity * intensity} color={appearance.blueColor} />
      <pointLight ref={orangeRim} position={[appearance.orangeX, appearance.orangeY, appearance.orangeZ]}
        intensity={appearance.orangeIntensity * intensity} color={appearance.orangeColor} />
      <pointLight position={[1.3, -0.65, 3]} intensity={2.2 * intensity} color="#e5d9c6" />
      <mesh ref={ball} geometry={geometry} rotation={[0.26, 0.63, -0.29]} scale={settings.scale}
        onAfterRender={() => {
          if (!loaded.current.relief || !loaded.current.decalSettled || !loaded.current.grainSettled || loaded.current.presented) return;
          loaded.current.presented = true;
          onReady();
        }}>
        <meshStandardMaterial ref={material} vertexColors onBeforeCompile={(shader) => compileBallSurface(shader, surface)} />
      </mesh>
      {settings.reflection && !lite && (
        <mesh ref={reflection} geometry={geometry} position={[0, -1.88, 0]} scale={[0.92 * settings.scale, 0.53 * settings.scale, 0.92 * settings.scale]}>
          <meshStandardMaterial vertexColors color="#444444" roughness={1} transparent opacity={0.19} depthWrite={false} />
        </mesh>
      )}
      {process.env.NODE_ENV === "development" && catchEnabled && debug && !clean && <CatchTrajectory />}
      <Dust count={Math.round(settings.particles * (lite ? 0.6 : 1.5))} />
    </>
  );
}

function ContextMonitor({ onLost }: { onLost: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);

  useEffect(() => {
    function handleLoss(event: Event) {
      event.preventDefault();
      onLost();
    }
    canvas.addEventListener("webglcontextlost", handleLoss);
    return () => canvas.removeEventListener("webglcontextlost", handleLoss);
  }, [canvas, onLost]);

  return null;
}

function FrameRate({ paused }: { paused: boolean }) {
  const renderDpr = useThree((state) => state.viewport.dpr);
  const sample = useRef({ seconds: 0, frames: 0 });

  useEffect(() => {
    sample.current = { seconds: 0, frames: 0 };
    return () => useCinematic.setState({ fps: null });
  }, [paused]);

  useEffect(() => {
    useCinematic.setState({ renderDpr });
    return () => useCinematic.setState({ renderDpr: null });
  }, [renderDpr]);

  useFrame((_, delta) => {
    if (paused || delta <= 0) return;
    const current = sample.current;
    current.seconds += delta;
    current.frames += 1;
    if (current.seconds >= 0.75) {
      useCinematic.setState({ fps: Math.round(current.frames / current.seconds) });
      sample.current = { seconds: 0, frames: 0 };
    }
  });

  return null;
}

export default function BallCanvas({ lite, paused, catchEnabled, onReady, onFallback, onLost }: {
  catchEnabled: boolean;
  lite: boolean;
  paused: boolean;
  onReady: () => void;
  onFallback: () => void;
  onLost: () => void;
}) {
  return (
    <Canvas
      dpr={[1, lite ? 1.25 : 1.75]}
      camera={{ fov: 37, near: 0.1, far: 100, position: [0, 0.34, 4.65] }}
      frameloop={paused ? "demand" : "always"}
      gl={{ antialias: !lite, alpha: true, powerPreference: "low-power" }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <ContextMonitor onLost={onLost} />
      {process.env.NODE_ENV === "development" && <FrameRate paused={paused} />}
      <CourtBall catchEnabled={catchEnabled} lite={lite} paused={paused} onReady={onReady} onFallback={onFallback} />
    </Canvas>
  );
}
