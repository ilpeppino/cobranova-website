"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useCinematic } from "@/state/cinematic";
import { ballTextures } from "./assets";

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

function CourtBall({ lite, onReady, onFallback }: {
  lite: boolean;
  onReady: () => void;
  onFallback: () => void;
}) {
  const settings = useCinematic((state) => state.settings);
  const ball = useRef<THREE.Mesh>(null);
  const reflection = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const time = useRef(0);
  const geometry = useMemo(() => groovedSphere(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useEffect(() => {
    let active = true;
    const texture = new THREE.TextureLoader().load(ballTextures.height, (texture) => {
      if (!active || !material.current) return;
      texture.anisotropy = lite ? 2 : 4;
      material.current.bumpMap = texture;
      material.current.roughnessMap = texture;
      material.current.needsUpdate = true;
      onReady();
    }, undefined, () => {
      if (active) onFallback();
    });
    return () => {
      active = false;
      texture.dispose();
    };
  }, [lite, onFallback, onReady]);

  useFrame(({ camera, gl, size }, delta) => {
    if (!ball.current) return;
    const step = Math.min(delta, 0.05);
    time.current += step;
    const progress = useCinematic.getState().scrollProgress;
    const y = Math.sin(time.current * 1.15) * 0.19 * settings.floating / 50;
    ball.current.position.y = y;
    ball.current.rotation.y += step * settings.rotation / 135;
    ball.current.rotation.z = -0.29 + progress * 0.4;
    if (reflection.current) {
      reflection.current.position.y = -1.88 - y * 0.45;
      reflection.current.rotation.y = ball.current.rotation.y;
      reflection.current.rotation.z = -ball.current.rotation.z;
    }
    const aspect = size.width / Math.max(size.height, 1);
    const portrait = aspect < 1;
    if (camera instanceof THREE.PerspectiveCamera && camera.fov !== settings.fov) {
      camera.fov = settings.fov;
      camera.updateProjectionMatrix();
    }
    gl.toneMappingExposure = settings.exposure;
    const distance = Math.max(4.65, 1 / (Math.tan(THREE.MathUtils.degToRad(37 / 2)) * aspect * 0.82));
    camera.position.set(0, portrait ? 0.22 : 0.34, distance * settings.framing - progress * 0.7);
    camera.lookAt(0, -0.12, 0);
  });

  const intensity = settings.lighting / 75;
  return (
    <>
      <hemisphereLight args={["#a8b4ca", "#2f2c29", 0.65 * intensity]} />
      <spotLight position={[-2.2, 4, 2.8]} intensity={46 * intensity} angle={0.49} penumbra={0.8} />
      <pointLight position={[2.8, 1.5, -2]} intensity={23 * intensity} color="#c6d6ef" />
      <pointLight position={[1.3, -0.65, 3]} intensity={2.2 * intensity} color="#e5d9c6" />
      <mesh ref={ball} geometry={geometry} rotation={[0.26, 0.63, -0.29]} scale={settings.scale}>
        <meshStandardMaterial ref={material} vertexColors roughness={0.93} bumpScale={0.024} />
      </mesh>
      {settings.reflection && !lite && (
        <mesh ref={reflection} geometry={geometry} position={[0, -1.88, 0]} scale={[0.92 * settings.scale, 0.53 * settings.scale, 0.92 * settings.scale]}>
          <meshStandardMaterial vertexColors color="#444444" roughness={1} transparent opacity={0.19} depthWrite={false} />
        </mesh>
      )}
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

export default function BallCanvas({ lite, paused, onReady, onFallback, onLost }: {
  lite: boolean;
  paused: boolean;
  onReady: () => void;
  onFallback: () => void;
  onLost: () => void;
}) {
  return (
    <Canvas
      dpr={[1, lite ? 1.25 : 1.75]}
      camera={{ fov: 37, near: 0.1, far: 25, position: [0, 0.34, 4.65] }}
      frameloop={paused ? "demand" : "always"}
      gl={{ antialias: !lite, alpha: true, powerPreference: "low-power" }}
    >
      <ContextMonitor onLost={onLost} />
      {process.env.NODE_ENV === "development" && <FrameRate paused={paused} />}
      <CourtBall lite={lite} onReady={onReady} onFallback={onFallback} />
    </Canvas>
  );
}
