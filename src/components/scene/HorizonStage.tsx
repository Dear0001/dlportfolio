"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { halls, PaintedHall, PaintedScene } from "./PaintedScene";
import {
  sceneNames,
  scenes,
  stopIndex,
  timeOfDay,
  route,
  type SceneName,
} from "./scenes";

const HorizonCanvas = dynamic(() => import("./HorizonCanvas"), { ssr: false });

/** Wide screens with a real GPU, and nobody asking for less. */
const canRunWebGL = () => {
  if (!window.matchMedia("(min-width: 1024px)").matches) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (connection?.saveData) return false;
  const gl = document
    .createElement("canvas")
    .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return gl !== null;
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * The fixed world behind the page. Sections say which hour they belong to with
 * `data-scene`, and whether the world can be seen through them with
 * `data-window`. The gap between two scenes is where the light changes.
 */
export const HorizonStage = () => {
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const [webgl, setWebgl] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const regions = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
    const marks = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter], [data-stop]"))
      .map((el) => ({ el, index: stopIndex(el.dataset.chapter ?? el.dataset.stop ?? "") }))
      .filter(({ index }) => index >= 0);
    const words = document.querySelector<HTMLElement>("[data-opening-words]");
    const windows = Array.from(document.querySelectorAll<HTMLElement>("[data-window]"));

    let frame = 0;
    const update = () => {
      frame = 0;
      const height = window.innerHeight;
      const probe = height / 2;

      let time = 0;
      regions.forEach((region, i) => {
        const own = sceneNames.indexOf(region.dataset.scene as SceneName);
        const { top } = region.getBoundingClientRect();
        if (top <= probe) {
          time = own;
          return;
        }
        const before = regions[i - 1];
        if (!before) return;
        const end = before.getBoundingClientRect().bottom;
        if (end > probe) return;
        const t = clamp01((probe - end) / Math.max(1, top - end));
        const from = sceneNames.indexOf(before.dataset.scene as SceneName);
        time = from + (own - from) * t * t * (3 - 2 * t);
      });
      timeOfDay.current = time;

      // How far each stop still is from the middle of the screen.
      const ahead = marks.map(({ el, index }) => {
        if (index === 0) return -window.scrollY;
        const box = el.getBoundingClientRect();
        return box.top + (el.dataset.stop ? box.height / 2 : 0) - probe;
      });
      const here = Math.max(0, ahead.findLastIndex((distance) => distance <= 0));
      const from = marks[here]?.index ?? 0;
      const to = marks[here + 1]?.index;
      route.current =
        to === undefined ? from : from + ((to - from) * -ahead[here]) / (ahead[here + 1] - ahead[here]);

      // The opening words clear the way before the camera reaches the name.
      if (words) {
        words.style.setProperty("--route", Math.min(route.current, 0.25).toFixed(3));
        words.toggleAttribute("data-sailed", route.current > 0.1);
      }

      // Each painted scene covers the one before it as its hour arrives.
      layers.current.forEach((layer, i) => {
        if (layer) layer.style.opacity = i === 0 ? "1" : String(clamp01(time - i + 1));
      });

      setActive(
        windows.some((el) => {
          const box = el.getBoundingClientRect();
          return box.bottom > 0 && box.top < height;
        })
      );
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      timeOfDay.current = 0;
      route.current = 0;
    };
  }, []);

  // A window made narrow goes back to the 2D version and its layout.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (!wide.matches) setReady(false);
      setWebgl(wide.matches && canRunWebGL());
    };
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  // The name stands in the 3D sea, so the heading on the page steps aside.
  const live = webgl && ready;
  useEffect(() => {
    document.documentElement.toggleAttribute("data-world-live", live);
    return () => document.documentElement.removeAttribute("data-world-live");
  }, [live]);

  // The 3D world is an upgrade. It waits until the page is loaded and idle,
  // and the loading screen has gone: starting it would make the fade stutter.
  useEffect(() => {
    let idle = 0;
    let current = true;
    const start = async () => {
      const screen = document.querySelector(".loader");
      await Promise.allSettled(screen?.getAnimations().map((a) => a.finished) ?? []);
      if (!current) return;
      const run = () => canRunWebGL() && setWebgl(true);
      if ("requestIdleCallback" in window) idle = requestIdleCallback(run, { timeout: 1500 });
      else run();
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      current = false;
      window.removeEventListener("load", start);
      if (idle) cancelIdleCallback(idle);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-stage={live ? "webgl" : "painted"}
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[100lvh] overflow-hidden"
    >
      {sceneNames.map((name, i) => (
        <div
          key={name}
          ref={(el) => {
            layers.current[i] = el;
          }}
          className="absolute inset-0"
          style={{ opacity: i === 0 ? 1 : 0 }}
        >
          <PaintedScene look={scenes[name]} />
          {name in halls && <PaintedHall name={name as keyof typeof halls} />}
        </div>
      ))}
      {webgl && (
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-1000",
            ready ? "opacity-100" : "opacity-0"
          )}
        >
          <HorizonCanvas
            active={active}
            onReady={() => setReady(true)}
            onFail={() => {
              setWebgl(false);
              setReady(false);
            }}
          />
        </div>
      )}
    </div>
  );
};
