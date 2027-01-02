"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { PerspectiveCamera } from "three";
import { CAMERA_HEIGHT, FIELD_OF_VIEW, route } from "./scenes";
import { visit } from "./visit";
import { createWorld } from "./world/createWorld";
import { measureLetters } from "./world/nameLetters";

/** Checked over this many frames before changing resolution. */
const SAMPLE = 40;
/** Full, then sharp enough, then soft. Phones sit closer to the eye. */
const LEVELS = { full: [1.5, 1, 0.7], lite: [1.5, 1.15, 0.85] };
/** Slower than this loses resolution. */
const SMOOTH = 1 / 38;
/**
 * Slower than this at the softest level loses the 3D. Phones get more room:
 * iOS holds every page to 30 frames a second in Low Power Mode.
 */
const TOO_SLOW = { full: 1 / 38, lite: 1 / 22 };
/** How long after the last movement a phone drops to half the frames. */
const REST_MS = 1500;
/** Slow samples in a row at the softest level before giving up on 3D. */
const PATIENCE = 4;

/** When something last moved, shared by the clock and the speed check. */
type Moved = { current: number };

/**
 * Phones: every frame while the page moves, every other one while it rests.
 * It draws by itself, because `invalidate` only takes effect a frame later and
 * would halve the rate all the time.
 */
const Clock = ({ active, moved }: { active: boolean; moved: Moved }) => {
  const advance = useThree((state) => state.advance);
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    let odd = false;
    let last = -1;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (route.current !== last) {
        last = route.current;
        moved.current = now;
      }
      // Nothing scrolls during a visit, but every frame counts, and so does the
      // way back after it.
      if (visit().aboard) moved.current = now + REST_MS;
      odd = !odd;
      if (odd || now - moved.current < REST_MS) advance(now / 1000);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, advance, moved]);
  return null;
};

interface VoyageProps {
  lite: boolean;
  moved: Moved;
  onReady: () => void;
  onTooSlow: () => void;
}

/** Connects the world to the page: frames, size, pointer and the heading. */
const Voyage = ({ lite, moved, onReady, onTooSlow }: VoyageProps) => {
  const [world] = useState(() => createWorld({ lite }));
  const levels = LEVELS[lite ? "lite" : "full"];
  const tooSlow = TOO_SLOW[lite ? "lite" : "full"];
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);
  const pace = useRef({ frames: [] as number[], level: 0, slow: 0, smooth: 0, recovered: false });
  const ready = useRef(onReady);

  // R3F only disposes what it created itself.
  useEffect(() => {
    world.hangPictures(document.querySelectorAll<HTMLElement>("[data-picture]"));
    return () => world.dispose();
  }, [world]);

  useEffect(() => world.resize(size.width, size.height, dpr), [world, size, dpr]);

  // Take the name's place once its font and entrance have settled.
  useEffect(() => {
    const heading = document.getElementById("hero-title");
    let cancelled = false;
    let frame = 0;
    const settled = [
      document.fonts.ready,
      world.compiled,
      ...(heading?.getAnimations().map((animation) => animation.finished) ?? []),
    ];
    void Promise.allSettled(settled).then(() => {
      if (cancelled) return;
      if (heading) {
        world.placeName(measureLetters(heading), size.height);
        world.letterSigns(getComputedStyle(heading).fontFamily);
      }
      // Two frames: one to compile the shaders, one to show the result.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => ready.current());
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [world, size]);

  useEffect(() => {
    const { pointer } = world;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      // A finger leans the view a little and lets go of it again. Passive, so
      // the page scrolls exactly as it would without it.
      const onTouch = ({ touches: [touch] }: TouchEvent) => {
        if (touch) pointer.x = (touch.clientX / window.innerWidth) * 2 - 1;
        if (touch) pointer.y = 1 - (touch.clientY / window.innerHeight) * 2;
        moved.current = performance.now();
      };
      const onLift = () => {
        pointer.x = pointer.y = 0;
      };
      const options = { passive: true };
      window.addEventListener("touchstart", onTouch, options);
      window.addEventListener("touchmove", onTouch, options);
      window.addEventListener("touchend", onLift, options);
      window.addEventListener("touchcancel", onLift, options);
      return () => {
        window.removeEventListener("touchstart", onTouch);
        window.removeEventListener("touchmove", onTouch);
        window.removeEventListener("touchend", onLift);
        window.removeEventListener("touchcancel", onLift);
      };
    }
    const onMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = 1 - (event.clientY / window.innerHeight) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [world, moved]);

  useFrame(({ gl, scene, camera, size: { width, height }, setDpr }, delta) => {
    world.update({ gl, scene, camera: camera as PerspectiveCamera, width, height, delta });

    // Long gaps are the tab or the scene waking up, not slow rendering.
    const p = pace.current;
    if (delta > 0.25 || p.slow >= PATIENCE) return;
    // Resting frames are far apart on purpose.
    if (lite && performance.now() - moved.current > REST_MS - 200) {
      p.frames = [];
      return;
    }
    p.frames.push(delta);
    if (p.frames.length < SAMPLE) return;
    // The typical frame, so a hitch while a picture loads is not held against it.
    const typical = p.frames.sort((a, b) => a - b)[SAMPLE / 2];
    const sharpest = Math.min(window.devicePixelRatio, levels[0]);
    if (typical > SMOOTH) {
      p.smooth = 0;
      // Go straight past any level that would change nothing on this screen.
      const next = levels.findIndex((dpr, i) => i > p.level && dpr < sharpest);
      if (next > 0) {
        p.level = next;
        setDpr(levels[next]);
      } else if (typical <= tooSlow) p.slow = 0;
      else if (++p.slow >= PATIENCE) onTooSlow();
    } else {
      p.slow = 0;
      p.smooth += 1;
      // Something else was busy for a while: try full sharpness again, once.
      if (p.level > 0 && p.smooth >= 8 && !p.recovered) {
        p.recovered = true;
        p.level = 0;
        setDpr(sharpest);
      }
    }
    p.frames = [];
  });

  return <primitive object={world.root} />;
};

interface HorizonCanvasProps {
  /** False while no part of the sky is on screen: rendering stops entirely. */
  active: boolean;
  onReady: () => void;
  /** WebGL was lost or cannot keep up: go back to the 2D horizon. */
  onFail: () => void;
}

export default function HorizonCanvas({ active, onReady, onFail }: HorizonCanvasProps) {
  // Settled once: turning a tablet should not build the world again.
  const [lite] = useState(() => window.matchMedia("(pointer: coarse), (max-width: 1023px)").matches);
  const moved = useRef(0);
  return (
    <Canvas
      flat
      linear
      dpr={[1, 1.5]}
      // On phones the Clock below draws every frame itself.
      frameloop={active && !lite ? "always" : "never"}
      gl={{ antialias: !lite || window.devicePixelRatio < 2, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: FIELD_OF_VIEW, near: 0.5, far: 5000, position: [0, CAMERA_HEIGHT, 0] }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", onFail, { once: true });
      }}
    >
      {lite && <Clock active={active} moved={moved} />}
      <Voyage lite={lite} moved={moved} onReady={onReady} onTooSlow={onFail} />
    </Canvas>
  );
}
