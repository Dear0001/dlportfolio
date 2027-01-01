"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  BackSide,
  BufferGeometry,
  Color,
  LinearSRGBColorSpace,
  PerspectiveCamera,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
} from "three";
import { FIELD_OF_VIEW, sceneNames, scenes, timeOfDay, type SceneLook } from "./scenes";
import { landFragment, seaFragment, skyFragment, skyVertex, worldVertex } from "./shaders";

/*
  Colours are mixed and written as plain sRGB (see `flat linear` below), so the
  sky matches the CSS fallback exactly and the two can crossfade.
*/
const colour = (hex: string) => new Color().setStyle(hex, LinearSRGBColorSpace);

const sunDirection = (look: SceneLook) => {
  const az = (look.sunAzimuth * Math.PI) / 180;
  const el = (look.sunElevation * Math.PI) / 180;
  return new Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
};

const looks = sceneNames.map((name) => {
  const look = scenes[name];
  return {
    ...look,
    zenith: colour(look.zenith),
    horizon: colour(look.horizon),
    sea: colour(look.sea),
    land: colour(look.land),
    cloud: colour(look.cloud),
    sun: colour(look.sun),
    sunDir: sunDirection(look),
  };
});

const createUniforms = () => ({
  uZenith: { value: looks[0].zenith.clone() },
  uHorizon: { value: looks[0].horizon.clone() },
  uSea: { value: looks[0].sea.clone() },
  uLand: { value: looks[0].land.clone() },
  uCloud: { value: looks[0].cloud.clone() },
  uSun: { value: looks[0].sun.clone() },
  uSunDir: { value: looks[0].sunDir.clone() },
  uFalloff: { value: 0 },
  uSharpness: { value: 1 },
  uReflect: { value: 0 },
  uCloudAmount: { value: 0 },
  uSunAmount: { value: 0 },
  uStars: { value: 0 },
  uTime: { value: 0 },
});

type Uniforms = ReturnType<typeof createUniforms>;

/*
  Built here rather than as <shaderMaterial> elements: R3F copies a uniforms
  prop, and these three must share one object so each frame writes it once.
*/
const createMaterials = () => {
  const uniforms = createUniforms();
  return {
    uniforms,
    sky: new ShaderMaterial({
      uniforms,
      vertexShader: skyVertex,
      fragmentShader: skyFragment,
      side: BackSide,
      depthWrite: false,
    }),
    sea: new ShaderMaterial({ uniforms, vertexShader: worldVertex, fragmentShader: seaFragment }),
    land: new ShaderMaterial({ uniforms, vertexShader: worldVertex, fragmentShader: landFragment }),
  };
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Blend two neighbouring scenes into the shared uniforms. */
function applyTime(u: Uniforms, time: number) {
  const i = Math.min(Math.floor(time), looks.length - 1);
  const a = looks[i];
  const b = looks[Math.min(i + 1, looks.length - 1)];
  const t = time - i;
  u.uZenith.value.lerpColors(a.zenith, b.zenith, t);
  u.uHorizon.value.lerpColors(a.horizon, b.horizon, t);
  u.uSea.value.lerpColors(a.sea, b.sea, t);
  u.uLand.value.lerpColors(a.land, b.land, t);
  u.uCloud.value.lerpColors(a.cloud, b.cloud, t);
  u.uSun.value.lerpColors(a.sun, b.sun, t);
  u.uSunDir.value.lerpVectors(a.sunDir, b.sunDir, t).normalize();
  u.uFalloff.value = mix(a.falloff, b.falloff, t);
  u.uSharpness.value = mix(a.sharpness, b.sharpness, t);
  u.uReflect.value = mix(a.reflect, b.reflect, t);
  u.uCloudAmount.value = mix(a.cloudAmount, b.cloudAmount, t);
  u.uSunAmount.value = mix(a.sunAmount, b.sunAmount, t);
  u.uStars.value = mix(a.stars, b.stars, t);
  return { horizonY: mix(a.horizonY, b.horizonY, t), cameraX: mix(a.cameraX, b.cameraX, t) };
}

interface Island {
  x: number;
  z: number;
  width: number;
  height: number;
  seed: number;
}

// Loosely after the islands on the horizon in the photographs: one long low
// ridge with a hump, and smaller ones scattered off it.
const islands: Island[] = [
  { x: -250, z: -1150, width: 430, height: 52, seed: 3 },
  { x: -560, z: -1700, width: 380, height: 34, seed: 11 },
  { x: 240, z: -1500, width: 260, height: 30, seed: 23 },
  { x: 430, z: -900, width: 210, height: 27, seed: 31 },
  { x: 700, z: -1900, width: 620, height: 64, seed: 47 },
];

/** A ridge with a few smooth humps and a rough tree line. */
function islandGeometry({ width, height, seed }: Island): BufferGeometry {
  const geometry = new PlaneGeometry(width, width * 0.35, 120, 14);
  geometry.rotateX(-Math.PI / 2);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i) / (width / 2);
    const v = position.getZ(i) / (width * 0.175);
    const shore = Math.pow(Math.max(0, 1 - u * u), 0.8) * Math.max(0, 1 - v * v);
    const humps =
      0.5 + 0.3 * Math.sin(u * 3.1 + seed) + 0.2 * Math.sin(u * 7.3 + seed * 1.7 + v);
    const trees =
      0.03 * Math.sin(u * 61 + seed) + 0.025 * Math.sin(u * 97 + seed * 3 + v * 9);
    position.setY(i, height * shore * (humps + trees) - 1);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Checked over this many frames before changing resolution. */
const SAMPLE = 40;

const World = ({ onTooSlow }: { onTooSlow: () => void }) => {
  const [materials] = useState(createMaterials);
  const [ridges] = useState(() => islands.map(islandGeometry));
  const uniforms = useRef(materials.uniforms);
  const pace = useRef({ frames: 0, seconds: 0, level: 0 });

  // R3F only disposes what it created itself.
  useEffect(
    () => () => {
      ridges.forEach((ridge) => ridge.dispose());
      materials.sky.dispose();
      materials.sea.dispose();
      materials.land.dispose();
    },
    [materials, ridges]
  );

  useFrame(({ camera, size, setDpr, clock }, delta) => {
    const u = uniforms.current;
    u.uTime.value = clock.elapsedTime;
    const { horizonY, cameraX } = applyTime(u, timeOfDay.current);

    const drift = clock.elapsedTime * 0.12;
    camera.position.set(cameraX + Math.sin(drift) * 1.6, 5 + Math.sin(drift * 1.7) * 0.25, 0);
    // R3F aims its default camera at the origin; this one looks out to sea.
    camera.rotation.set(0, 0, 0);
    // Shift the picture instead of tilting the camera: the horizon stays
    // perfectly level and lands on an exact line the layout can use.
    (camera as PerspectiveCamera).setViewOffset(
      size.width,
      size.height,
      0,
      (0.5 - horizonY) * size.height,
      size.width,
      size.height
    );

    // Long gaps are the tab or the scene waking up, not slow rendering.
    const p = pace.current;
    if (delta > 0.25 || p.level > 2) return;
    p.frames += 1;
    p.seconds += delta;
    if (p.frames < SAMPLE) return;
    if (p.seconds / p.frames > 1 / 38) {
      p.level += 1;
      if (p.level === 1) setDpr(1);
      else if (p.level === 2) setDpr(0.7);
      else onTooSlow();
    }
    p.frames = 0;
    p.seconds = 0;
  });

  return (
    <>
      <mesh material={materials.sky} renderOrder={-1} frustumCulled={false}>
        <sphereGeometry args={[3500, 48, 32]} />
      </mesh>
      <mesh material={materials.sea} rotation-x={-Math.PI / 2} position-z={-1900} frustumCulled={false}>
        <planeGeometry args={[9000, 4000]} />
      </mesh>
      {islands.map((island, i) => (
        <mesh
          key={island.seed}
          geometry={ridges[i]}
          material={materials.land}
          position={[island.x, 0, island.z]}
        />
      ))}
    </>
  );
};

interface HorizonCanvasProps {
  /** False while no part of the sky is on screen: rendering stops entirely. */
  active: boolean;
  onReady: () => void;
  /** WebGL was lost or cannot keep up: go back to the 2D horizon. */
  onFail: () => void;
}

export default function HorizonCanvas({ active, onReady, onFail }: HorizonCanvasProps) {
  return (
    <Canvas
      flat
      linear
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: FIELD_OF_VIEW, near: 1, far: 5000, position: [0, 5, 0] }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", onFail, { once: true });
        // Two frames: one to compile the shaders, one to show the result.
        requestAnimationFrame(() => requestAnimationFrame(onReady));
      }}
    >
      <World onTooSlow={onFail} />
    </Canvas>
  );
}
