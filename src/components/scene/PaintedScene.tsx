import { FIELD_OF_VIEW, scenes, skyBlend, type SceneLook } from "./scenes";

/** The shader's sky as CSS gradient stops, from the horizon up. */
const skyGradient = (look: SceneLook) => {
  const reach = look.horizonY * 2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
  const stops = Array.from({ length: 9 }, (_, i) => {
    const overhead = Math.round(skyBlend(look, (i / 8) * reach) * 100);
    return `color-mix(in srgb, ${look.zenith} ${overhead}%, ${look.horizon}) ${i * 12.5}%`;
  });
  return `linear-gradient(to top, ${stops.join(", ")})`;
};

/**
 * The 2D version of one scene: server-rendered, and all there is without WebGL.
 * HorizonStage moves it with the page through --through and --leaving.
 */
export const PaintedScene = ({ look }: { look: SceneLook }) => {
  const line = look.horizonY * 100;
  // How much of the water's own colour is left where it reflects the most.
  const depth = Math.round((1 - look.reflect * 0.75) * 100);
  const sunX = 50 + look.sunAzimuth * 1.7;
  const sunY = line - look.sunElevation * 1.3;
  return (
    <>
      <div
        className="painted-sky absolute inset-x-0 top-0"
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
        className="painted-land absolute inset-x-0 h-[7%] w-full"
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
export const halls = {
  entrance: ["#5d4a3a", "#332c27", "#1f1c1b", "#121113"],
  engineering: ["#1c3345", "#14242f", "#0e1a24", "#0a131b"],
  destination: ["#f3dfc3", "#e6d1b4", "#d9c4a7", "#ccb79b"],
};

/** A hall in flat tones: nested frames around the light. */
export const PaintedHall = ({ name }: { name: keyof typeof halls }) => {
  const line = scenes[name].horizonY * 100;
  const frames = halls[name].map((tone, i) => ({ side: 14 - i * 3.5, top: 14 - i * 3.5, tone }));
  return (
    <div className="painted-hall absolute inset-0 [--k:0.28] lg:[--k:1]">
      {frames.map(({ side, top, tone }, i) => (
        <div
          key={tone}
          className="absolute inset-0"
          style={{
            // The nearest frame is the last, and passes first.
            scale: `calc(1 + var(--leaving, 0) * ${0.5 + i * 0.45} + var(--through, 0) * ${0.03 + i * 0.03})`,
            transformOrigin: `50% ${line}%`,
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
