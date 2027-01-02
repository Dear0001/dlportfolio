import { useSyncExternalStore } from "react";

/*
  Going aboard the boat. The page and the 3D world share nothing else about it:
  the page says whether someone is aboard, the world says where the boat is.
*/

interface Visit {
  aboard: boolean;
  /** At the last landing, where he shows everything he has learned on the way. */
  ending: boolean;
  /** Who can take the visitor there: the 3D world, or a still picture of it. */
  by: "nobody" | "world" | "picture";
}

/** Where the boat is on the screen, in CSS pixels, and how long it looks. */
export interface Spot {
  x: number;
  y: number;
  size: number;
}

let state: Visit = { aboard: false, ending: false, by: "nobody" };
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** Read every frame by the world. */
export const visit = () => state;

export const setVisit = (change: Partial<Visit>) => {
  if (Object.entries(change).every(([key, value]) => state[key as keyof Visit] === value)) return;
  state = { ...state, ...change };
  listeners.forEach((listener) => listener());
};

const before: Visit = state;
export const useVisit = () => useSyncExternalStore(subscribe, visit, () => before);

/**
 * The world calls `show` every frame with the boat's place, or null while it
 * cannot be boarded. Called directly so that React has nothing to render.
 */
export const boatSpot: { show: ((spot: Spot | null) => void) | null } = { show: null };
