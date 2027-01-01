"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import {
  FIELD_OF_VIEW,
  sceneNames,
  scenes,
  skyBlend,
  stopIndex,
  timeOfDay,
  route,
  type SceneLook,
  type SceneName,
} from "./scenes";

const HorizonCanvas = dynamic(() => import("./HorizonCanvas"), { ssr: false });

/** The shader's sky as CSS gradient stops, from the horizon up. */
const skyGradient = (look: SceneLook) => {
  const reach = look.horizonY * 2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
  const stops = Array.from({ length: 9 }, (_, i) => {
    const overhead = Math.round(skyBlend(look, (i / 8) * reach) * 100);
    return `color-mix(in srgb, ${look.zenith} ${overhead}%, ${look.horizon}) ${i * 12.5}%`;
  });
  return `linear-gradient(to top, ${stops.join(", ")})`;
};

/** The 2D version of one scene: server-rendered, and what phones always see. */
const PaintedScene = ({ look }: { look: SceneLook }) => {
  const line = look.horizonY * 100;
  // How much of the water's own colour is left where it reflects the most.
  const depth = Math.round((1 - look.reflect * 0.75) * 100);
  const sunX = 50 + look.sunAzimuth * 1.7;
  const sunY = line - look.sunElevation * 1.3;
  return (
    <>
      <div
        className="absolute inset-x-0 top-0"
        style={{
          height: `${line}%`,
          background: `radial-gradient(42% 46% at ${sunX}% ${(sunY / line) * 100}%, ${look.sun}${Math.round(
            look.sunAmount * 110
          )
            .toString(16)
            .padStart(2, "0")}, transparent), ${skyGradient(look)}`,
        }}
      />
      <svg
        viewBox="0 0 1440 60"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 h-[7%] w-full"
        style={{ bottom: `${100 - line}%` }}
      >
        <path
          fill={`color-mix(in srgb, ${look.land} 38%, ${look.horizon})`}
          d="M900 60C960 57 985 46 1030 43C1075 39 1110 24 1165 22C1215 20 1250 34 1300 37C1350 40 1400 52 1440 54V60Z"
        />
        <path
          fill={`color-mix(in srgb, ${look.land} 62%, ${look.horizon})`}
          d="M330 60C395 57 420 48 470 44C520 40 545 20 600 17C650 14 675 30 720 36C770 42 800 54 850 60ZM0 60V50C40 47 75 50 110 54L140 60Z"
        />
      </svg>
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          top: `${line}%`,
          background: `linear-gradient(to bottom, color-mix(in srgb, ${look.sea} ${depth}%, ${look.horizon}), color-mix(in srgb, ${look.sea} ${Math.round(70 + depth * 0.3)}%, ${look.horizon}) 22%, ${look.sea} 70%)`,
        }}
      />
    </>
  );
};

/** Stone for the built places, from the innermost frame outwards. */
const halls = {
  entrance: ["#5d4a3a", "#332c27", "#1f1c1b", "#121113"],
  engineering: ["#1c3345", "#14242f", "#0e1a24", "#0a131b"],
  destination: ["#f3dfc3", "#e6d1b4", "#d9c4a7", "#ccb79b"],
};

/** A hall in flat tones: nested frames around the light. */
const PaintedHall = ({ name }: { name: keyof typeof halls }) => {
  const line = scenes[name].horizonY * 100;
  const frames = halls[name].map((tone, i) => ({ side: 14 - i * 3.5, top: 14 - i * 3.5, tone }));
  return (
    <div className="absolute inset-0 [--k:0.28] lg:[--k:1]">
      {frames.map(({ side, top, tone }, i) => (
        <div
          key={tone}
          className="absolute inset-0"
          style={{
            borderStyle: "solid",
            borderColor: tone,
            borderWidth: `${top}lvh calc(${side}vw * var(--k)) 0`,
            // Below the waterline the frames are only a reflection.
            maskImage: `linear-gradient(black ${line}%, rgb(0 0 0 / ${0.75 - i * 0.05}) ${line}%, transparent 94%)`,
          }}
        />
      ))}
    </div>
  );
};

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

  // The 3D world is an upgrade. It waits until the page is loaded and idle.
  useEffect(() => {
    let idle = 0;
    const start = () => {
      const run = () => canRunWebGL() && setWebgl(true);
      if ("requestIdleCallback" in window) idle = requestIdleCallback(run, { timeout: 1500 });
      else run();
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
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
