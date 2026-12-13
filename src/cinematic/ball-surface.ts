import * as THREE from "three";
import type { BallAppearance } from "@/config/ball-appearance";

const originalLeather = new THREE.Color("#353535");

export function ballSurfaceUniforms() {
  return {
    ballDecal: { value: null as THREE.Texture | null },
    ballDecalReady: { value: 0 },
    ballGrain: { value: null as THREE.Texture | null },
    ballGrainReady: { value: 0 },
    ballTint: { value: new THREE.Color() },
    ballDetail: { value: 0 },
    ballSeam: { value: 1 },
    ballRoughnessVariation: { value: 1 },
    ballReflection: { value: 1 },
    ballLogoScale: { value: 1 },
    ballLogoOpacity: { value: 1 },
    ballLogoIntegration: { value: 0 },
  };
}

type SurfaceUniforms = ReturnType<typeof ballSurfaceUniforms>;

export function applyBallSurface(material: THREE.MeshStandardMaterial, uniforms: SurfaceUniforms, settings: BallAppearance) {
  material.roughness = settings.roughness;
  material.bumpScale = settings.bumpStrength;
  material.envMapIntensity = settings.environmentIntensity;
  uniforms.ballTint.value.set(settings.leatherColor).multiplyScalar(1 / originalLeather.r);
  uniforms.ballDetail.value = settings.textureIntensity;
  uniforms.ballSeam.value = settings.seamDefinition;
  uniforms.ballRoughnessVariation.value = settings.roughnessVariation;
  uniforms.ballReflection.value = settings.reflectionIntensity;
  uniforms.ballLogoScale.value = settings.logoScale;
  uniforms.ballLogoOpacity.value = settings.logoOpacity;
  uniforms.ballLogoIntegration.value = settings.logoIntegration;
}

export function compileBallSurface(
  shader: Parameters<THREE.MeshStandardMaterial["onBeforeCompile"]>[0],
  uniforms: SurfaceUniforms,
) {
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = `varying vec3 ballSurfacePosition;\n${shader.vertexShader}`.replace(
    "#include <begin_vertex>", "#include <begin_vertex>\nballSurfacePosition = position;");
  shader.fragmentShader = `
    uniform sampler2D ballDecal, ballGrain;
    uniform vec3 ballTint;
    uniform float ballDecalReady, ballGrainReady, ballDetail, ballSeam, ballRoughnessVariation,
      ballReflection, ballLogoScale, ballLogoOpacity, ballLogoIntegration;
    varying vec3 ballSurfacePosition;
    ${shader.fragmentShader}`
    .replace("#include <color_fragment>", `
      #include <color_fragment>
      vec3 surface = normalize(ballSurfacePosition);
      vec3 weights = abs(surface);
      weights *= weights;
      weights *= weights;
      weights /= dot(weights, vec3(1.0));
      vec3 grain = vec3(0.5);
      if (ballGrainReady > 0.5 && ballDetail > 0.0) {
        vec3 tile = surface * 4.7;
        grain = texture2D(ballGrain, tile.yz).rgb * weights.x
          + texture2D(ballGrain, tile.zx + vec2(0.19, 0.41)).rgb * weights.y
          + texture2D(ballGrain, tile.xy + vec2(0.71, 0.13)).rgb * weights.z;
      }

      // The original vertex color already describes the molded grooves.
      vec3 neutralLeather = vec3(${originalLeather.r.toFixed(8)});
      float panelDetail = ballDetail * smoothstep(0.13, 0.9, diffuseColor.r / neutralLeather.r);
      diffuseColor.rgb = max(vec3(0.0), mix(neutralLeather, diffuseColor.rgb, ballSeam) * ballTint);
      diffuseColor.rgb *= 1.0 + panelDetail * ((grain.r - 0.5) * 0.26 + (grain.b - 0.5) * 0.28);

      vec3 decalNormal = normalize(vec3(-0.49, 0.19, 0.85));
      vec3 decalRight = normalize(cross(vec3(0.0, 1.0, 0.0), decalNormal));
      vec3 decalUp = cross(decalNormal, decalRight);
      vec2 printUV = vec2(dot(surface, decalRight), dot(surface, decalUp)) / (0.73 * ballLogoScale) + 0.5;
      float printCoverage = 0.0;
      if (ballDecalReady > 0.5 && dot(surface, decalNormal) > 0.0 &&
          all(greaterThanEqual(printUV, vec2(0.0))) && all(lessThanEqual(printUV, vec2(1.0)))) {
        vec4 ink = texture2D(ballDecal, printUV);
        printCoverage = ink.a * ballLogoOpacity;
        ink.rgb *= 1.0 + (grain.r - 0.5) * panelDetail * ballLogoIntegration * 0.55;
        diffuseColor.rgb = mix(diffuseColor.rgb, ink.rgb, printCoverage);
      }
    `)
    .replace("#include <roughnessmap_fragment>", `
      #include <roughnessmap_fragment>
      #ifdef USE_ROUGHNESSMAP
        roughnessFactor = roughness * mix(1.0, texelRoughness.g, ballRoughnessVariation);
      #endif
      roughnessFactor = clamp(roughnessFactor
        + ballRoughnessVariation * panelDetail * (grain.g - 0.5) * 0.3
        - printCoverage * ballLogoIntegration * 0.055, 0.25, 1.0);
    `)
    .replace("#include <normal_fragment_maps>", `
      #include <normal_fragment_maps>
      #ifdef USE_BUMPMAP
        if (ballGrainReady > 0.5 && ballDetail > 0.0) {
          float microHeight = grain.r * panelDetail * (1.0 - printCoverage * ballLogoIntegration * 0.38);
          normal = perturbNormalArb(-vViewPosition, normal,
            vec2(dFdx(microHeight), dFdy(microHeight)) * bumpScale * 13.0, faceDirection);
        }
      #endif
    `)
    .replace("#include <lights_fragment_maps>", `
      #include <lights_fragment_maps>
      #if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
        radiance *= ballReflection;
      #endif
    `);
}

// Small, neutral studio light cards for indirect diffuse and filtered dielectric reflection.
export function createBallEnvironment() {
  const size = 32;
  const faces = [
    (u: number, v: number) => [1, -v, -u], (u: number, v: number) => [-1, -v, u],
    (u: number, v: number) => [u, 1, v], (u: number, v: number) => [u, -1, -v],
    (u: number, v: number) => [u, -v, 1], (u: number, v: number) => [-u, -v, -1],
  ].map((direction) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const context = canvas.getContext("2d")!;
    const map = context.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const [dx, dy, dz] = direction((x + 0.5) * 2 / size - 1, (y + 0.5) * 2 / size - 1);
        const length = Math.hypot(dx, dy, dz);
        const overhead = Math.max(0, (dy + dz * 0.25 - dx * 0.15) / (length * 1.042)) ** 14;
        const bounce = Math.max(0, (-dy + dz * 0.38) / (length * 1.07)) ** 4;
        const level = Math.min(1, 0.045 + 0.82 * overhead + 0.1 * bounce);
        const index = (y * size + x) * 4;
        map.data.set([level * 244, level * 249, level * 255, 255], index);
      }
    }
    context.putImageData(map, 0, 0);
    return canvas;
  });
  const texture = new THREE.CubeTexture(faces);
  texture.colorSpace = THREE.LinearSRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
