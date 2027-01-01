/*
  One horizon, one day. Every scene is the same sea at a different hour, and
  scrolling moves the page from one to the next. The WebGL world and the 2D
  fallback both read these values, so they always agree.
*/

export const sceneNames = [
  "first-light",
  "overcast",
  "clear",
  "dusk",
  "night",
  "new-day",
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
  /** Sideways camera position. Near islands slide past far ones. */
  cameraX: number;
}

export const scenes: Record<SceneName, SceneLook> = {
  "first-light": {
    zenith: "#122a35",
    horizon: "#f2bd93",
    falloff: 4,
    sharpness: 2,
    sea: "#0a1f26",
    reflect: 0.4,
    land: "#1d3a42",
    cloud: "#e9a283",
    cloudAmount: 0.28,
    sun: "#ffd2a1",
    sunAmount: 1,
    sunAzimuth: 20,
    sunElevation: 1.2,
    stars: 0,
    horizonY: 0.56,
    cameraX: -190,
  },
  overcast: {
    zenith: "#a3b4bc",
    horizon: "#e2e3de",
    falloff: 4.5,
    sharpness: 1,
    sea: "#8b9695",
    reflect: 0.7,
    land: "#6f97a0",
    cloud: "#dfe1df",
    cloudAmount: 0.75,
    sun: "#ffffff",
    sunAmount: 0.12,
    sunAzimuth: -8,
    sunElevation: 24,
    stars: 0,
    horizonY: 0.58,
    cameraX: -70,
  },
  clear: {
    zenith: "#5f97b2",
    horizon: "#e3ebe6",
    falloff: 5,
    sharpness: 1,
    sea: "#2f666e",
    reflect: 0.75,
    land: "#4c7c7d",
    cloud: "#ffffff",
    cloudAmount: 0.5,
    sun: "#fff4dc",
    sunAmount: 0.45,
    sunAzimuth: -12,
    sunElevation: 20,
    stars: 0,
    horizonY: 0.55,
    cameraX: 20,
  },
  dusk: {
    zenith: "#14202c",
    horizon: "#b9633f",
    falloff: 10,
    sharpness: 1,
    sea: "#0b181f",
    reflect: 0.7,
    land: "#1a2529",
    cloud: "#7a4440",
    cloudAmount: 0.55,
    sun: "#ff9d5c",
    sunAmount: 0.75,
    sunAzimuth: -13,
    sunElevation: 0.4,
    stars: 0.15,
    horizonY: 0.74,
    cameraX: 110,
  },
  night: {
    zenith: "#050d13",
    horizon: "#1b3d47",
    falloff: 6,
    sharpness: 1,
    sea: "#050f14",
    reflect: 0.7,
    land: "#0a181d",
    cloud: "#16303a",
    cloudAmount: 0.3,
    sun: "#cfe3e6",
    sunAmount: 0.12,
    sunAzimuth: -14,
    sunElevation: -7,
    stars: 1,
    horizonY: 0.66,
    cameraX: 190,
  },
  "new-day": {
    zenith: "#aebac0",
    horizon: "#e9dccf",
    falloff: 4,
    sharpness: 1,
    sea: "#949e9e",
    reflect: 0.7,
    land: "#7ba0a8",
    cloud: "#d9d9d8",
    cloudAmount: 0.7,
    sun: "#ffe9cf",
    sunAmount: 0.3,
    sunAzimuth: -12,
    sunElevation: 7,
    stars: 0,
    horizonY: 0.6,
    cameraX: 260,
  },
};

/** The camera's vertical field of view, in degrees. */
export const FIELD_OF_VIEW = 38;

/** How far the sky has turned to its overhead colour. Same curve as shaders.ts. */
export const skyBlend = (look: SceneLook, elevation: number) =>
  1 - Math.exp(-Math.pow(elevation * look.falloff, look.sharpness));

/**
 * Where the page is in the day: 0 is the first scene, 1.5 is halfway between
 * the second and third. Written by HorizonStage on scroll and read by the
 * WebGL scene every frame, so scrolling never re-renders React.
 */
export const timeOfDay = { current: 0 };
