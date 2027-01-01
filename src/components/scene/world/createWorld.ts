import {
  BackSide,
  Color,
  CustomBlending,
  DataTexture,
  DoubleSide,
  Group,
  LinearFilter,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PerspectiveCamera,
  PlaneGeometry,
  RedFormat,
  RepeatWrapping,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderTarget,
  type Scene,
  type WebGLRenderer,
} from "three";
import {
  CAMERA_HEIGHT,
  FIELD_OF_VIEW,
  NAME_DISTANCE,
  sceneNames,
  scenes,
  timeOfDay,
  voyage,
  type SceneLook,
} from "../scenes";
import {
  glowFragment,
  glowVertex,
  landFragment,
  mistFragment,
  seaFragment,
  skyFragment,
  skyVertex,
  solidFragment,
  worldVertex,
} from "../shaders";
import { createBoat, LANTERN } from "./boat";
import { createLand } from "./land";
import { createNameLetters, type LetterBox } from "./nameLetters";

/*
  Colours are mixed and written as plain sRGB (the canvas is `flat linear`), so
  the sky matches the CSS fallback exactly and the two can crossfade.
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

const NOISE_SIZE = 256;

function createNoise() {
  const data = new Uint8Array(NOISE_SIZE * NOISE_SIZE);
  // Seeded, so the clouds are the same on every visit.
  let seed = 20270101;
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    data[i] = seed >>> 24;
  }
  const texture = new DataTexture(data, NOISE_SIZE, NOISE_SIZE, RedFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (from: number, to: number, n: number) => {
  const t = Math.min(1, Math.max(0, (n - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
/** Moves towards a target at the same pace whatever the frame rate. */
const follow = (value: number, target: number, rate: number, delta: number) =>
  mix(value, target, 1 - Math.exp(-rate * delta));

/** World units covered by one CSS pixel at the distance the name stands. */
const pixelAtName = (height: number) =>
  (2 * NAME_DISTANCE * Math.tan((FIELD_OF_VIEW * Math.PI) / 360)) / height;

/** How far in the opening has brought the camera: through the name halfway. */
const travelled = (progress: number) => 140 * progress + 120 * progress * progress;

interface Frame {
  gl: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  width: number;
  height: number;
  delta: number;
}

/**
 * The sea and everything on it. Plain Three.js, kept apart from React: the
 * canvas component only feeds it frames, sizes and the pointer.
 */
export function createWorld() {
  const look = looks[0];
  const noise = createNoise();
  const mirror = new WebGLRenderTarget(4, 4);
  const u = {
    uZenith: { value: look.zenith.clone() },
    uHorizon: { value: look.horizon.clone() },
    uSea: { value: look.sea.clone() },
    uLand: { value: look.land.clone() },
    uCloud: { value: look.cloud.clone() },
    uSun: { value: look.sun.clone() },
    uSunDir: { value: look.sunDir.clone() },
    uFalloff: { value: 0 },
    uSharpness: { value: 1 },
    uReflect: { value: 0 },
    uCloudAmount: { value: 0 },
    uSunAmount: { value: 0 },
    uStars: { value: 0 },
    uTime: { value: 0 },
    uNoise: { value: noise },
    uLamp: { value: new Vector3() },
    uLampPower: { value: 1 },
    uMirror: { value: mirror.texture },
    uMirrorMatrix: { value: new Matrix4() },
  };

  // Each material lists the shared uniforms by reference, so one write reaches all.
  const solid = (uTint: number, uRough: number, uSheen: number, uGrowth = 0) =>
    new ShaderMaterial({
      uniforms: {
        ...u,
        uTint: { value: uTint },
        uRough: { value: uRough },
        uSheen: { value: uSheen },
        uGrowth: { value: uGrowth },
      },
      vertexShader: worldVertex,
      fragmentShader: solidFragment,
      side: DoubleSide,
    });
  const materials = {
    sky: new ShaderMaterial({
      uniforms: u,
      vertexShader: skyVertex,
      fragmentShader: skyFragment,
      side: BackSide,
      depthWrite: false,
    }),
    sea: new ShaderMaterial({ uniforms: u, vertexShader: worldVertex, fragmentShader: seaFragment }),
    far: new ShaderMaterial({ uniforms: u, vertexShader: worldVertex, fragmentShader: landFragment }),
    letters: solid(0.3, 0.1, 0.4),
    rock: solid(0.85, 0.55, 0.1, 1),
    built: solid(1.5, 0.1, 0.25),
    wood: solid(0.8, 0.2, 0.3),
    mist: new ShaderMaterial({
      uniforms: { ...u, uAmount: { value: 0.5 } },
      vertexShader: worldVertex,
      fragmentShader: mistFragment,
      transparent: true,
      depthWrite: false,
    }),
  };
  const glow = () =>
    new ShaderMaterial({
      uniforms: { uPower: { value: 1 } },
      vertexShader: glowVertex,
      fragmentShader: glowFragment,
      transparent: true,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
    });

  const root = new Group();
  const geometries = {
    sky: new SphereGeometry(3500, 48, 32),
    sea: new PlaneGeometry(9000, 4000),
    mist: new PlaneGeometry(700, 14),
    glow: new PlaneGeometry(1, 1),
  };

  // Drawn last of the solid things, so hidden sky costs nothing.
  const sky = new Mesh(geometries.sky, materials.sky);
  sky.renderOrder = 2;
  const sea = new Mesh(geometries.sea, materials.sea);
  sea.rotation.x = -Math.PI / 2;
  sea.renderOrder = 1;
  sky.frustumCulled = sea.frustumCulled = false;
  root.add(sky, sea);

  const lantern = new Mesh(geometries.glow, glow());
  lantern.scale.setScalar(7);
  const beacon = new Mesh(geometries.glow, glow());
  beacon.scale.setScalar(44);
  for (const lamp of [lantern, beacon]) lamp.layers.enable(1);

  const land = createLand(materials.far, materials.rock, materials.built, beacon);
  const letters = createNameLetters(materials.letters);
  letters.group.position.z = -NAME_DISTANCE;
  const boat = createBoat(materials.wood);
  root.add(land.group, letters.group, boat.group, lantern);

  for (const z of [-84, -140, -290]) {
    const bank = new Mesh(geometries.mist, materials.mist);
    bank.position.set(0, 7, z);
    root.add(bank);
  }

  const mirrorCamera = new PerspectiveCamera();
  mirrorCamera.layers.set(1);
  // Clip space (-1 to 1) to texture space (0 to 1).
  const toTexture = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

  const pointer = { x: 0, y: 0 };
  const sway = { x: 0, y: 0 };
  let elapsed = 0;
  let progress: number | null = null;
  let gapX = 0;
  let boatX: number | null = null;

  /** Blend two neighbouring scenes into the shared uniforms. */
  const applyTime = (time: number) => {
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
    u.uStars.value = mix(a.stars, b.stars, t);
    // The sun comes up over the first few seconds of a visit.
    u.uSunAmount.value = mix(a.sunAmount, b.sunAmount, t) * mix(0.6, 1, ramp(0.5, 5, elapsed));
    return { horizonY: mix(a.horizonY, b.horizonY, t), cameraX: mix(a.cameraX, b.cameraX, t) };
  };

  const moveCamera = (camera: PerspectiveCamera, cameraX: number, p: number, delta: number) => {
    sway.x = follow(sway.x, pointer.x, 2.5, delta);
    sway.y = follow(sway.y, pointer.y, 2.5, delta);
    // The gap is narrow: everything idle calms down on the way through it.
    const inGap = ramp(0.25, 0.45, p) * (1 - ramp(0.56, 0.72, p));
    const loose = 1 - inGap;
    const drift = elapsed * 0.2;
    const steer = ramp(0, 0.4, p) * (1 - ramp(0.58, 1, p));
    camera.position.set(
      cameraX + gapX * steer + (sway.x * 1.5 + Math.sin(drift) * 0.5) * loose,
      mix(CAMERA_HEIGHT, 5, ramp(0.55, 1, p)) + (sway.y * 0.35 + Math.sin(drift * 1.7) * 0.12) * loose,
      -travelled(p)
    );
    camera.rotation.set(0, 0, 0);
  };

  const moveBoat = (camera: PerspectiveCamera, cameraX: number, p: number, delta: number) => {
    const z = -travelled(p) - 47 - 62 * p;
    const toName = Math.abs(z + NAME_DISTANCE);
    const beside = ramp(6, 50, toName);
    const target = mix(gapX + (z > -NAME_DISTANCE ? 5 : 16) * beside, cameraX + 20, ramp(0.6, 1, p));
    const x = boatX === null ? target : follow(boatX, target, 3, delta);
    const turn = boatX === null || delta === 0 ? 0 : (x - boatX) / delta;
    boatX = x;
    const { group } = boat;
    group.position.set(x, 0.05 + Math.sin(elapsed * 0.9) * 0.07, z);
    group.rotation.set(
      Math.sin(elapsed * 0.7) * 0.02,
      // Lies slightly across the water until it has to thread the letters.
      -0.5 * beside - Math.max(-0.3, Math.min(0.3, turn * 0.04)),
      Math.sin(elapsed * 1.1) * 0.035
    );
    group.updateMatrixWorld();

    const lamp = u.uLamp.value.set(LANTERN.x, LANTERN.y, LANTERN.z);
    group.localToWorld(lamp);
    lantern.position.copy(lamp);
    const flicker = 0.92 + 0.05 * Math.sin(elapsed * 7.3) + 0.03 * Math.sin(elapsed * 12.1);
    lantern.material.uniforms.uPower.value = flicker;
    u.uLampPower.value = 0.75 * flicker;
  };

  return {
    root,
    pointer,

    /** Stand the name where the page's heading is. */
    placeName(boxes: LetterBox[], height: number) {
      const span = letters.place(boxes, pixelAtName(height));
      if (!span) return;
      gapX = span.gap;
      land.arrange(span);
    },

    resize(width: number, height: number, pixelRatio: number) {
      mirror.setSize(
        Math.max(4, Math.round(width * pixelRatio * 0.5)),
        Math.max(4, Math.round(height * pixelRatio * 0.5))
      );
    },

    update({ gl, scene, camera, width, height, delta }: Frame) {
      // A tab coming back to life must not fling anything across the sea.
      const step = Math.min(delta, 0.1);
      elapsed += step;
      u.uTime.value = elapsed;
      const time = timeOfDay.current;
      const { horizonY, cameraX } = applyTime(time);

      // Wheels move in steps; the camera should not.
      progress = progress === null ? voyage.current : follow(progress, voyage.current, 7, step);
      moveCamera(camera, cameraX, progress, step);
      moveBoat(camera, cameraX, progress, step);
      sky.position.set(camera.position.x, 0, camera.position.z);
      sea.position.set(camera.position.x, 0, camera.position.z - 1900);
      letters.group.visible = progress < 0.75;
      // A slow sweep: mostly dim, bright for a moment as it comes round.
      beacon.material.uniforms.uPower.value = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * 0.8), 6);

      // Shift the picture instead of tilting the camera: the horizon stays
      // perfectly level and lands on an exact line the layout can use.
      camera.setViewOffset(width, height, 0, (0.5 - horizonY) * height, width, height);
      camera.updateMatrixWorld();

      // The same view from below the surface is what the water reflects.
      mirrorCamera.position.copy(camera.position);
      mirrorCamera.position.y *= -1;
      mirrorCamera.updateMatrixWorld();
      mirrorCamera.projectionMatrix.copy(camera.projectionMatrix);
      mirrorCamera.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
      u.uMirrorMatrix.value
        .copy(toTexture)
        .multiply(mirrorCamera.projectionMatrix)
        .multiply(mirrorCamera.matrixWorldInverse);
      gl.setRenderTarget(mirror);
      gl.clear();
      gl.render(scene, mirrorCamera);
      gl.setRenderTarget(null);
    },

    dispose() {
      land.dispose();
      letters.dispose();
      boat.dispose();
      Object.values(geometries).forEach((geometry) => geometry.dispose());
      Object.values(materials).forEach((material) => material.dispose());
      lantern.material.dispose();
      beacon.material.dispose();
      noise.dispose();
      mirror.dispose();
    },
  };
}

export type World = ReturnType<typeof createWorld>;
