import { Maximize2, Minimize2, RotateCcw, Scan, ZoomIn, ZoomOut } from "lucide-react";
import type { ComponentType, Ref } from "react";
import { cn } from "@/lib/utils";

/** Zoom, fit, reset and fullscreen buttons; rendered inside the (client) canvas. */

const Control = ({
  label,
  icon: Icon,
  onClick,
  buttonRef,
  pressed,
}: {
  label: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  onClick: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
  pressed?: boolean;
}) => (
  <button
    ref={buttonRef}
    type="button"
    onClick={onClick}
    aria-label={label}
    aria-pressed={pressed}
    title={label}
    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
  >
    <Icon className="h-4 w-4" aria-hidden />
  </button>
);

export const ERDControls = ({
  zoom,
  full,
  onZoomIn,
  onZoomOut,
  onFit,
  onReset,
  onFullscreen,
  fullscreenRef,
  className,
}: {
  zoom: number;
  full: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  onReset: () => void;
  onFullscreen: () => void;
  fullscreenRef?: Ref<HTMLButtonElement>;
  className?: string;
}) => (
  <div role="toolbar" aria-label="Diagram view" className={cn("flex items-center gap-0.5", className)}>
    <Control label="Zoom out" icon={ZoomOut} onClick={onZoomOut} />
    <output aria-live="polite" className="w-11 text-center font-mono text-[11px] tabular-nums text-muted-foreground">
      {Math.round(zoom * 100)}%
    </output>
    <Control label="Zoom in" icon={ZoomIn} onClick={onZoomIn} />
    <span aria-hidden="true" className="mx-1 h-4 w-px bg-border" />
    <Control label="Fit to screen" icon={Scan} onClick={onFit} />
    <Control label="Reset to actual size" icon={RotateCcw} onClick={onReset} />
    <Control
      label={full ? "Exit fullscreen" : "Fullscreen"}
      icon={full ? Minimize2 : Maximize2}
      onClick={onFullscreen}
      buttonRef={fullscreenRef}
      pressed={full}
    />
  </div>
);
