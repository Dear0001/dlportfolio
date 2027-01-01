"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { PerspectiveCamera } from "three";
import { CAMERA_HEIGHT, FIELD_OF_VIEW } from "./scenes";
import { createWorld } from "./world/createWorld";
import { measureLetters } from "./world/nameLetters";

/** Checked over this many frames before changing resolution. */
const SAMPLE = 40;

interface VoyageProps {
  onReady: () => void;
  onTooSlow: () => void;
}

/** Connects the world to the page: frames, size, pointer and the heading. */
const Voyage = ({ onReady, onTooSlow }: VoyageProps) => {
  const [world] = useState(createWorld);
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);
  const pace = useRef({ frames: 0, seconds: 0, level: 0 });
  const ready = useRef(onReady);

  // R3F only disposes what it created itself.
  useEffect(() => () => world.dispose(), [world]);

  useEffect(() => world.resize(size.width, size.height, dpr), [world, size, dpr]);

  // Take the name's place once its font and entrance have settled.
  useEffect(() => {
    const heading = document.getElementById("hero-title");
    let cancelled = false;
    let frame = 0;
    const settled = [
      document.fonts.ready,
      ...(heading?.getAnimations().map((animation) => animation.finished) ?? []),
    ];
    void Promise.allSettled(settled).then(() => {
      if (cancelled) return;
      if (heading) world.placeName(measureLetters(heading), size.height);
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
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const { pointer } = world;
    const onMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = 1 - (event.clientY / window.innerHeight) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [world]);

  useFrame(({ gl, scene, camera, size: { width, height }, setDpr }, delta) => {
    world.update({ gl, scene, camera: camera as PerspectiveCamera, width, height, delta });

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
  return (
    <Canvas
      flat
      linear
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: FIELD_OF_VIEW, near: 0.5, far: 5000, position: [0, CAMERA_HEIGHT, 0] }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", onFail, { once: true });
      }}
    >
      <Voyage onReady={onReady} onTooSlow={onFail} />
    </Canvas>
  );
}
