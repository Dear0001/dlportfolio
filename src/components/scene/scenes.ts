/*
  One place, five chapters, joined by water. Each chapter has its own light, and
  scrolling moves the page from one to the next. The WebGL world and the 2D
  fallback both read these values, so they always agree.
*/

export const sceneNames = [
  "entrance",
  "journey",
  "engineering",
  "projects",
  "destination",
] as const;

export type SceneName = (typeof sceneNames)[number];

export interface SceneLook {
  /** Sky colour overhead and where it meets the sea. */
  zenith: string;
  horizon: string;
  /** How quickly the sky leaves the horizon colour. Higher is tighter. */
  falloff: number;
  /** Above 1, the sky stays bright just over the horizon and then drops away. */
  sharpness: number;
  sea: string;
  /** How much of the sky the water gives back, 0 to 1. */
  reflect: number;
  land: string;
  cloud: string;
  cloudAmount: number;
  sun: string;
  sunAmount: number;
  /** Sun position in degrees: right of centre, and above the horizon. */
  sunAzimuth: number;
  sunElevation: number;
  stars: number;
  /** Height of the horizon line, as a fraction of the viewport from the top. */
  horizonY: number;
  /** The same in the 3D world on narrow screens, where the words go underneath. */
  stackedHorizonY?: number;
}

export const scenes: Record<SceneName, SceneLook> = {
  entrance: {
    zenith: "#2c3742",
    horizon: "#ffd6a0",
    falloff: 4.2,
    sharpness: 1.3,
    sea: "#07090c",
    reflect: 0.85,
    land: "#26292b",
    cloud: "#a58470",
    cloudAmount: 0.5,
    sun: "#ffd59a",
    sunAmount: 1,
    sunAzimuth: -3,
    sunElevation: 3,
    stars: 0,
    horizonY: 0.56,
  },
  journey: {
    zenith: "#7ea4ba",
    horizon: "#ebe6d8",
    falloff: 4.5,
    sharpness: 1,
    sea: "#8faba8",
    reflect: 0.7,
    land: "#74867c",
    cloud: "#f4f1ea",
    cloudAmount: 0.75,
    sun: "#fff0d2",
    sunAmount: 0.4,
    sunAzimuth: -26,
    sunElevation: 26,
    stars: 0,
    horizonY: 0.58,
  },
  engineering: {
    zenith: "#050b14",
    horizon: "#1d3a52",
    falloff: 6,
    sharpness: 1,
    sea: "#040b13",
    reflect: 0.7,
    land: "#0b1620",
    cloud: "#15283a",
    cloudAmount: 0.35,
    sun: "#bcd8f0",
    sunAmount: 0.14,
    sunAzimuth: -14,
    sunElevation: 14,
    stars: 0.9,
    horizonY: 0.62,
    stackedHorizonY: 0.46,
  },
  projects: {
    zenith: "#0b1119",
    horizon: "#5b4947",
    falloff: 8,
    sharpness: 1,
    sea: "#070d13",
    reflect: 0.7,
    land: "#10181e",
    cloud: "#33303a",
    cloudAmount: 0.45,
    sun: "#f0b68a",
    sunAmount: 0.3,
    sunAzimuth: -13,
    sunElevation: 0.4,
    stars: 0.5,
    horizonY: 0.72,
    stackedHorizonY: 0.6,
  },
  destination: {
    zenith: "#8ba4b6",
    horizon: "#ffd5a4",
    falloff: 3.4,
    sharpness: 1.1,
    sea: "#8b9a9b",
    reflect: 0.7,
    land: "#7ba0a8",
    cloud: "#e0d8cf",
    cloudAmount: 0.6,
    sun: "#ffe4bd",
    sunAmount: 0.85,
    // Straight ahead, so it rises inside the gate at the end of the terrace.
    sunAzimuth: 0,
    sunElevation: 4.2,
    stars: 0,
    horizonY: 0.6,
  },
};

/** The camera's vertical field of view, in degrees. */
export const FIELD_OF_VIEW = 38;

/** Where the page opens: this high above the water, this far from the name. */
export const CAMERA_HEIGHT = 3;
export const NAME_DISTANCE = 100;

/**
 * The name stands in the water, so its foot is a little below the horizon.
 * This is by how much, as a fraction of the viewport's height.
 */
export const NAME_DROP =
  CAMERA_HEIGHT / NAME_DISTANCE / (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360));

/** How far the sky has turned to its overhead colour. Same curve as shaders.ts. */
export const skyBlend = (look: SceneLook, elevation: number) =>
  1 - Math.exp(-Math.pow(elevation * look.falloff, look.sharpness));

/**
 * Where the page is in the day: 0 is the first scene, 1.5 is halfway between
 * the second and third. Written by HorizonStage on scroll and read by the
 * WebGL scene every frame, so scrolling never re-renders React.
 */
export const timeOfDay = { current: 0 };

/**
 * The camera's way through the world. A stop is reached when the element with
 * its name in `data-stop` is in the middle of the screen, or, for a chapter,
 * when the top of its `data-chapter` is. `fog` is how quickly distance fades.
 */
export const stops = [
  { name: "entrance", x: 0, y: CAMERA_HEIGHT, z: 0, fog: 0 },
  { name: "journey", x: 0, y: 5, z: -260, fog: 0.0004 },
  { name: "picture", x: 0, y: 4.4, z: -311, fog: 0.0012 },
  { name: "pair", x: 0, y: 4.4, z: -388, fog: 0.0016 },
  { name: "about", x: 0, y: 4.6, z: -472, fog: 0.006 },
  { name: "about-end", x: 0, y: 4.6, z: -476, fog: 0.007 },
  { name: "engineering", x: 0, y: 5, z: -556, fog: 0.002 },
  { name: "gateway", x: -12, y: 4.6, z: -664, fog: 0.0028 },
  { name: "services", x: -5, y: 4.6, z: -752, fog: 0.003 },
  { name: "data", x: -3, y: 4.6, z: -858, fog: 0.003 },
  { name: "support", x: -6, y: 4.6, z: -985, fog: 0.003 },
  { name: "quiet", x: -6, y: 4.6, z: -994, fog: 0.036 },
  { name: "quiet-end", x: -5, y: 4.6, z: -1002, fog: 0.036 },
  { name: "projects", x: 0, y: 5, z: -1168, fog: 0.0016 },
  { name: "exhibition", x: -12, y: 5, z: -1192, fog: 0.0016 },
  // One room each, in page order: see world/gallery.ts.
  { name: "dltyping", x: 8, y: 5, z: -1330, fog: 0.0022 },
  { name: "dlnova", x: -8, y: 5, z: -1450, fog: 0.0022 },
  { name: "dltools", x: 8, y: 5, z: -1570, fog: 0.0022 },
  { name: "dlkroya", x: -8, y: 5, z: -1690, fog: 0.0022 },
  { name: "dlworkora", x: 8, y: 5, z: -1810, fog: 0.0022 },
  { name: "ownership-web", x: -8, y: 5, z: -1930, fog: 0.0022 },
  { name: "e-library", x: 8, y: 5, z: -2050, fog: 0.0022 },
  { name: "destination", x: 0, y: 5, z: -2158, fog: 0.0012 },
  { name: "arrival", x: 0, y: 5, z: -2184, fog: 0.0008 },
  { name: "farewell", x: 0, y: 5, z: -2250, fog: 0.0006 },
] as const;

export type StopName = (typeof stops)[number]["name"];

/** Below this width the page is one column, and the 3D world composes for it. */
export const STACKED_BELOW = 1024;

/**
 * On narrow screens each thing stands above its words instead of beside them.
 * The camera keeps to its own path and looks sideways by this much: how far
 * across for each unit ahead.
 */
export const stackedAim: Partial<Record<StopName, number>> = {
  gateway: 0.19,
  services: 0.33,
  data: -0.29,
  support: 0.1,
  quiet: 0.1,
  "quiet-end": 0.06,
  exhibition: 0.11,
};

export const stopIndex = (name: string) => stops.findIndex((stop) => stop.name === name);

/**
 * Where the page has got to along the stops: 0 at the very top, 1 when the
 * second is reached, 1.5 halfway to the third. Halfway to the first stop after
 * the entrance is the name.
 */
export const route = { current: 0 };
