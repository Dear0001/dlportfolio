import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { SceneName } from "./scenes";

interface CinematicSceneProps {
  /** The hour of day this part of the page belongs to. */
  scene: SceneName;
  /** Dark switches every colour inside, and the header above it, to light text. */
  tone: "light" | "dark";
  /**
   * Open shows the world behind the page, solid covers it for reading. Mixed
   * leaves it to the content, which marks its own openings with `data-window`
   * so the 3D scene can rest whenever none is on screen.
   */
  surface?: "open" | "solid" | "mixed";
  className?: string;
  children: ReactNode;
}

/** A stretch of the page set at one hour of the day. */
export const CinematicScene = ({
  scene,
  tone,
  surface = "open",
  className,
  children,
}: CinematicSceneProps) => (
  <div
    data-scene={scene}
    data-tone={tone}
    data-window={surface === "open" ? "" : undefined}
    className={cn(
      "relative text-foreground",
      tone === "dark" && "dusk",
      surface === "solid" && "bg-background",
      className
    )}
  >
    {children}
  </div>
);
