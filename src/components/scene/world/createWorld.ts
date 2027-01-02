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
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type Scene,
  type WebGLRenderer,
} from "three";
import {
  CAMERA_HEIGHT,
  FIELD_OF_VIEW,
  NAME_DISTANCE,
  STACKED_BELOW,
  sceneNames,
  stackedAim,
  scenes,
  stopIndex,
  stops,
  route,
  timeOfDay,
  type SceneLook,
} from "../scenes";
import {
  chamberFragment,
  contactFragment,
  contactVertex,
  galleryFragment,
  galleryVertex,
  depthFragment,
  glowFragment,
  glowVertex,
  hallFragment,
  landFragment,
  lineFragment,
  mistFragment,
  seaFragment,
  skyFragment,
  skyVertex,
  solidFragment,
  terraceFragment,
  worldVertex,
} from "../shaders";
import { createAtmosphere } from "./atmosphere";
import { boatSpot, visit } from "../visit";
import { createBoat, LANTERN, STAND } from "./boat";
import { createChamber } from "./chamber";
import { BACK, createGallery, FRONT, rooms } from "./gallery";
import { createHall, MOUTH } from "./hall";
import { createLand } from "./land";
import { createTerrace } from "./terrace";
import { createPictures } from "./pictures";
import { createTraveller } from "./traveller";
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

/** The mist is thickest here on the way out of the bay, and the cliff takes its chance. */
const CLIFF = stopIndex("about-end") + 0.65;

/** And again on the way out to the gallery, which stands where the bay was. */
const GALLERY = stopIndex("quiet-end") + 0.78;

const ARRIVAL = stopIndex("arrival");

/** The terrace comes into view through the last doorway. */
const TERRACE = stopIndex("ownership-web") + 0.5;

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

/** Half of what the camera sees across, for each unit ahead and of aspect. */
const SPREAD = Math.tan((FIELD_OF_VIEW * Math.PI) / 360);

/** How far in the opening has brought the camera: through the name halfway. */
const travelled = (progress: number) => 140 * progress + 120 * progress * progress;

/** Where there is open water to board the boat on, in stops. */
const LANDINGS = [
  [0, 0.28],
  [0.8, 1.3],
  [stopIndex("destination") - 0.3, ARRIVAL + 0.5],
];

/** Seconds to come alongside, and to go back. */
const APPROACH = 3.4;
const DEPART = 2.4;

/** How far round the boat turns, so that the bow is in view. */
const BROADSIDE = -1.95;

/** The view from alongside. Stacked puts him above the words instead of beside them. */
const ALONGSIDE = {
  beside: { distance: 3.9, height: 1.5, aside: 0.18, horizonY: 0.5 },
  stacked: { distance: 5.2, height: 1.5, aside: 0, horizonY: 0.34 },
};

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
 * canvas component only feeds it frames, sizes and the pointer. `lite` is the
 * same place for phones and tablets: coarser rock, shorter shaders and a
 * smaller reflection.
 */
export function createWorld({ lite = false } = {}) {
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
    uFog: { value: 0 },
    /** Where the water is sheltered: from this z back to this one. */
    uShelter: { value: new Vector2(0, 0) },
    uMouth: { value: new Vector3(0, MOUTH.y, MOUTH.z) },
  };

  // Each material lists the shared uniforms by reference, so one write reaches all.
  const solid = (uTint: number, uRough: number, uSheen: number, uGrowth = 0, uPale = 0) =>
    new ShaderMaterial({
      uniforms: {
        ...u,
        uTint: { value: uTint },
        uRough: { value: uRough },
        uSheen: { value: uSheen },
        uGrowth: { value: uGrowth },
        uPale: { value: uPale },
      },
      vertexShader: worldVertex,
      fragmentShader: solidFragment,
      side: DoubleSide,
    });
  const line = (uPower: number) =>
    new ShaderMaterial({
      uniforms: { ...u, uPower: { value: uPower } },
      vertexShader: worldVertex,
      fragmentShader: lineFragment,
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
    letters: solid(0.42, 0.1, 1.1),
    rock: solid(0.85, 0.55, 0.1, 1),
    hills: solid(0.8, 1.1, 0.05, 1.6),
    plinth: solid(1.5, 0.08, 0.1, 0, 1),
    built: solid(1.5, 0.1, 0.25),
    wood: solid(0.8, 0.2, 0.3),
    hall: new ShaderMaterial({ uniforms: u, vertexShader: worldVertex, fragmentShader: hallFragment }),
    chamber: new ShaderMaterial({ uniforms: u, vertexShader: worldVertex, fragmentShader: chamberFragment }),
    gallery: new ShaderMaterial({
      uniforms: { ...u, uRooms: { value: rooms.map(({ light }) => new Vector3(...light)) } },
      vertexShader: galleryVertex,
      fragmentShader: galleryFragment,
    }),
    terrace: new ShaderMaterial({ uniforms: u, vertexShader: galleryVertex, fragmentShader: terraceFragment }),
    depth: new ShaderMaterial({ vertexShader: worldVertex, fragmentShader: depthFragment, colorWrite: false }),
    line: line(1),
    faint: line(0.34),
    mist: new ShaderMaterial({
      uniforms: { ...u, uAmount: { value: 0.5 } },
      vertexShader: worldVertex,
      fragmentShader: mistFragment,
      transparent: true,
      depthWrite: false,
    }),
  };
  materials.wood.defines.WOOD = "";
  if (lite) for (const material of Object.values(materials)) material.defines.LITE = "";
  const glow = (uCool = 0) =>
    new ShaderMaterial({
      uniforms: { uPower: { value: 1 }, uCool: { value: uCool } },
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
    sky: new SphereGeometry(3500, lite ? 32 : 48, lite ? 20 : 32),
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

  const land = createLand(materials.far, materials.rock, materials.hills, materials.built, beacon, lite ? 0.55 : 1);
  const letters = createNameLetters(materials.letters);
  letters.group.position.z = -NAME_DISTANCE;
  const contact = new ShaderMaterial({
    vertexShader: contactVertex,
    fragmentShader: contactFragment,
    transparent: true,
    depthWrite: false,
  });
  const boat = createBoat(materials.wood, contact);
  // Part of the boat, so the two can only ever move together.
  const traveller = createTraveller(u);
  traveller.group.position.set(STAND.x, STAND.y, STAND.z);
  boat.group.add(traveller.group);
  const lampLight = glow();
  const hall = createHall(materials.hall, lampLight);
  const pictures = createPictures(u, materials.plinth, materials.rock, materials.gallery);
  const gallery = createGallery(u, { built: materials.gallery, depth: materials.depth, lamp: lampLight });
  const packet = glow(1);
  const chamber = createChamber(u, {
    depth: materials.depth,
    stone: materials.chamber,
    line: materials.line,
    faint: materials.faint,
    hills: materials.hills,
    packet,
  }, lite ? 0.55 : 1);
  const terrace = createTerrace(materials.terrace, materials.depth);
  const air = createAtmosphere(u, { glow: lampLight, stone: materials.terrace }, lite);
  root.add(air.group, land.group, hall.group, terrace.group, chamber.group, gallery.group, pictures.group, letters.group, boat.group, lantern);

  for (const z of [-140, -290]) {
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
  let compiling = false;
  let markCompiled = () => {};
  const compiled = new Promise<void>((resolve) => (markCompiled = resolve));
  let progress: number | null = null;
  let gapX = 0;
  /** The way between the pair of pictures. */
  let aisle = 0;
  let boatX: number | null = null;
  /** One column of words, so the camera centres each thing above them. */
  let stacked = false;
  let aspect = 1;
  /** 0 on the way through the page, 1 alongside the boat. */
  let near = 0;
  let present = false;
  const berth = new Vector3();
  const mark = new Vector3();
  const eye = new Vector3();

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
    u.uSunAmount.value = mix(a.sunAmount, b.sunAmount, t) * mix(0.45, 1, ramp(0.5, 5, elapsed));
    const line = (look: Pick<SceneLook, "horizonY" | "stackedHorizonY">) => (stacked && look.stackedHorizonY) || look.horizonY;
    return mix(line(a), line(b), t);
  };

  /** Where the chapters after the entrance put the camera. */
  const onRoute = (at: number) => {
    const i = Math.min(Math.floor(at), stops.length - 1);
    const a = stops[i];
    const b = stops[Math.min(i + 1, stops.length - 1)];
    const t = at - i;
    // Lingers at each stop without ever quite standing still.
    const e = mix(t, ramp(0, 1, t), 0.7);
    let x = mix(a.x, b.x, e);
    // Steers clear of the first picture, then between the next two.
    if (a.name === "picture") x = mix((stacked ? -9 : -6.5) * Math.sin(Math.PI * ramp(0, 0.8, t)), aisle, ramp(0.5, 1, t));
    if (a.name === "pair") x = aisle * (1 - ramp(0.55, 1, t));
    let fog = mix(a.fog, b.fog, e);
    if (a.name === "about-end") fog += 0.04 * ramp(0.25, 0.62, t) * (1 - ramp(0.68, 1, t));
    if (a.name === "quiet-end") {
      fog = a.fog * (1 - ramp(0, 0.28, t)) + 0.0016 + 0.05 * ramp(0.5, 0.74, t) * (1 - ramp(0.82, 1, t));
    }
    const aim = stacked ? mix(stackedAim[a.name] ?? 0, stackedAim[b.name] ?? 0, e) : 0;
    return { x, y: mix(a.y, b.y, e), z: mix(a.z, b.z, e), fog, aim };
  };

  const moveCamera = (camera: PerspectiveCamera, at: number, delta: number) => {
    const p = Math.min(at, 1);
    const chapter = onRoute(Math.max(at, 1));
    u.uFog.value = chapter.fog * ramp(0.5, 1, at);
    sway.x = follow(sway.x, pointer.x, 2.5, delta);
    sway.y = follow(sway.y, pointer.y, 2.5, delta);
    // The gap is narrow: everything idle calms down on the way through it.
    const inGap = ramp(0.25, 0.45, p) * (1 - ramp(0.56, 0.72, p));
    const loose = 1 - inGap;
    const drift = elapsed * 0.2;
    const steer = ramp(0, 0.4, p) * (1 - ramp(0.58, 1, p));
    camera.position.set(
      chapter.x + gapX * steer + (sway.x * 1.5 + Math.sin(drift) * 0.5) * loose,
      mix(CAMERA_HEIGHT, chapter.y, ramp(0.55, 1, p)) + (sway.y * 0.35 + Math.sin(drift * 1.7) * 0.12) * loose,
      at < 1 ? -travelled(at) : chapter.z
    );
    camera.rotation.set(0, 0, 0);
    // Looking aside by shifting the picture keeps every upright upright.
    return (chapter.aim * ramp(0.5, 1, at)) / (2 * SPREAD * aspect);
  };

  /** Everything beside the camera's path comes closer in on a narrow screen. */
  const narrowly = (x: number) => (stacked ? x * Math.min(1, 0.25 + aspect * 0.45) : x);

  const moveBoat = (at: number, delta: number, turned: number) => {
    const p = Math.min(at, 1);
    const chapter = onRoute(Math.max(at, 1));
    const z = (at < 1 ? -travelled(at) : chapter.z) - 47 - 62 * p;
    const toName = Math.abs(z + NAME_DISTANCE);
    const beside = ramp(6, 50, toName);
    const target = mix(
      gapX + (z > -NAME_DISTANCE ? 0.5 : narrowly(16)) * beside,
      chapter.x * (1 - ramp(5.3, 6, at)) +
        narrowly(20) * (1 - ramp(1.4, 2, at)) -
        narrowly(30) * ramp(3.2, 3.9, at) * (1 - ramp(5.3, 6, at)),
      ramp(0.6, 1, p)
    );
    const x = boatX === null ? target : follow(boatX, target, 3, delta);
    const turn = boatX === null || delta === 0 ? 0 : (x - boatX) / delta;
    boatX = x;
    const { group } = boat;
    group.position.set(x, 0.05 + Math.sin(elapsed * 0.9) * 0.07, z);
    group.rotation.set(
      Math.sin(elapsed * 0.7) * 0.02,
      // Lies slightly across the water until it has to thread the letters.
      mix(-0.5 * beside - Math.max(-0.3, Math.min(0.3, turn * 0.04)), BROADSIDE, turned),
      Math.sin(elapsed * 1.1) * 0.035
    );
    group.updateMatrixWorld();
    boat.stir(elapsed);

    const lamp = u.uLamp.value.set(LANTERN.x, LANTERN.y, LANTERN.z);
    group.localToWorld(lamp);
    lantern.position.copy(lamp);
    const flicker = 0.92 + 0.05 * Math.sin(elapsed * 7.3) + 0.03 * Math.sin(elapsed * 12.1);
    lantern.material.uniforms.uPower.value = flicker;
    u.uLampPower.value = 0.75 * flicker;
  };

  /** Brings the camera alongside. Returns how far that has got, eased. */
  const approach = (delta: number) => {
    const { aboard } = visit();
    near = Math.min(1, Math.max(0, near + (aboard && present ? delta / APPROACH : -delta / DEPART)));
    return near * near * near * (near * (near * 6 - 15) + 10);
  };

  const comeAlongside = (camera: PerspectiveCamera, closeness: number) => {
    const view = stacked ? ALONGSIDE.stacked : ALONGSIDE.beside;
    const { position } = boat.group;
    // Where the bench will be once the boat has turned, without its rocking.
    berth.set(position.x + Math.sin(BROADSIDE) * STAND.z, view.height, position.z + Math.cos(BROADSIDE) * STAND.z + view.distance);
    berth.x += sway.x * 0.12 + Math.sin(elapsed * 0.2) * 0.05;
    berth.y += sway.y * 0.06;
    camera.position.lerp(berth, closeness);
  };

  /** However the boat lies, the drawing faces the camera. */
  const moveTraveller = (camera: PerspectiveCamera) => {
    boat.group.worldToLocal(eye.copy(camera.position));
    traveller.update(elapsed, Math.atan2(eye.x - STAND.x, eye.z - STAND.z));
  };

  /** Tells the page where the boat is, for the button that boards it. */
  const reportSpot = (camera: PerspectiveCamera, at: number, width: number, height: number) => {
    if (!boatSpot.show) return;
    const open = present && near === 0 && LANDINGS.some(([from, to]) => at >= from && at <= to);
    if (!open) return boatSpot.show(null);
    mark.copy(boat.group.position).setY(1.3);
    const away = camera.position.z - mark.z;
    mark.project(camera);
    boatSpot.show({
      x: (mark.x * 0.5 + 0.5) * width,
      y: (0.5 - mark.y * 0.5) * height,
      size: ((8.4 / away) * height) / (2 * SPREAD),
    });
  };

  return {
    root,
    pointer,
    /** Settles when every shader is ready and the world can be shown. */
    compiled,

    /** Stand the name where the page's heading is. */
    placeName(boxes: LetterBox[], height: number) {
      const span = letters.place(boxes, pixelAtName(height));
      if (!span) return;
      gapX = span.gap;
      land.arrange(span);
      const middle = (span.left + span.right) / 2;
      const reach = ((span.right - span.left) / 2) * (stacked ? 1 : 1.1);
      hall.build(middle, reach);
      air.fill(reach);
      u.uMouth.value.x = middle;
    },

    /** Stands the page's pictures in the bay. */
    hangPictures: pictures.hang,

    /** Puts the signs up in the chamber and the gallery. */
    letterSigns(font: string) {
      chamber.letter(font);
      gallery.letter(font);
    },

    resize(width: number, height: number, pixelRatio: number) {
      aspect = width / height;
      stacked = width < STACKED_BELOW;
      land.gather(stacked);
      gallery.arrange(aspect, stacked);
      aisle = pictures.arrange(aspect, stacked, stops);
      const share = pixelRatio * (lite ? 0.36 : 0.5);
      mirror.setSize(Math.max(4, Math.round(width * share)), Math.max(4, Math.round(height * share)));
    },

    update({ gl, scene, camera, width, height, delta }: Frame) {
      // A tab coming back to life must not fling anything across the sea.
      const step = Math.min(delta, 0.1);
      elapsed += step;
      u.uTime.value = elapsed;
      if (!compiling) {
        // Everything further on too, so nothing stutters when it first appears.
        // Out of sight until it is done, so the page never waits for it.
        compiling = true;
        root.visible = false;
        void gl.compileAsync(scene, camera).then(() => {
          root.visible = true;
          markCompiled();
        });
      }
      present ||= traveller.arrive(gl);
      if (!root.visible) return;
      const time = timeOfDay.current;
      const closeness = approach(step);
      const view = stacked ? ALONGSIDE.stacked : ALONGSIDE.beside;
      const horizonY = mix(applyTime(time), view.horizonY, closeness);

      // Wheels move in steps; the camera should not.
      progress = progress === null ? route.current : follow(progress, route.current, 7, step);
      const aside = mix(moveCamera(camera, progress, step), view.aside, closeness);
      letters.open(ramp(0.05, 0.3, progress));
      moveBoat(progress, step, closeness);
      if (near > 0) comeAlongside(camera, closeness);
      if (present) moveTraveller(camera);
      sky.position.set(camera.position.x, 0, camera.position.z);
      sea.position.set(camera.position.x, 0, camera.position.z - 1900);
      letters.group.visible = progress < 0.75;
      hall.group.visible = progress < 0.6;
      chamber.group.visible = progress > CLIFF && progress < GALLERY;
      gallery.group.visible = progress > GALLERY;
      terrace.group.visible = progress > TERRACE;
      air.update(
        elapsed,
        camera.position.z,
        hall.group.visible,
        progress < 2.6 || progress > ARRIVAL - 1,
        ramp(ARRIVAL - 1.6, ARRIVAL + 0.5, progress),
        aspect
      );
      if (gallery.group.visible) gallery.update(progress, elapsed);
      // The bay goes with the camera, so there is land beyond the gallery too.
      land.group.position.z = gallery.group.visible ? BACK + 20 : 0;
      if (gallery.group.visible) u.uShelter.value.set(FRONT, BACK);
      else if (chamber.group.visible) u.uShelter.value.set(-645, -1142);
      else u.uShelter.value.set(0, 0);
      if (chamber.group.visible) chamber.update(elapsed);
      lampLight.uniforms.uPower.value = 0.85 + 0.05 * Math.sin(elapsed * 2.3);
      // A slow sweep: mostly dim, bright for a moment as it comes round.
      beacon.material.uniforms.uPower.value = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * 0.8), 6);

      // Shift the picture instead of tilting the camera: the horizon stays
      // perfectly level and lands on an exact line the layout can use.
      camera.setViewOffset(width, height, aside * width, (0.5 - horizonY) * height, width, height);
      camera.updateMatrixWorld();
      reportSpot(camera, progress, width, height);

      // The same view from below the surface is what the water reflects.
      pictures.update(progress, camera, width, height, step);

      mirrorCamera.position.copy(camera.position);
      mirrorCamera.position.y *= -1;
      mirrorCamera.updateMatrixWorld();
      mirrorCamera.fov = camera.fov;
      mirrorCamera.near = camera.near;
      mirrorCamera.far = camera.far;
      mirrorCamera.aspect = width / height;
      // Turned over, so there is as much above the line as the water needs.
      mirrorCamera.setViewOffset(width, height, aside * width, (horizonY - 0.5) * height, width, height);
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
      traveller.dispose();
      contact.dispose();
      boatSpot.show?.(null);
      hall.dispose();
      pictures.dispose();
      chamber.dispose();
      gallery.dispose();
      terrace.dispose();
      air.dispose();
      packet.dispose();
      lampLight.dispose();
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
