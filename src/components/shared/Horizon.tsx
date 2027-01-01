import { cn } from "@/lib/utils";

/**
 * Decorative sky, light and far hills over water. Drawn with CSS and one small
 * SVG, so it costs no image download. Colours come from --sky, --glow, --ridge
 * and --water: morning by default, evening inside `.dusk`.
 * The parent needs `relative isolate`, and can set --waterline, the height of
 * the water from its bottom edge.
 */
export const Horizon = ({ className }: { className?: string }) => (
  <div
    aria-hidden="true"
    className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
  >
    <div className="absolute inset-x-0 bottom-[var(--waterline,8rem)] top-0 bg-[linear-gradient(to_bottom,hsl(var(--sky)),hsl(var(--background)))]" />
    <div className="animate-light absolute -inset-x-[10%] bottom-[8%] h-[70%] bg-[radial-gradient(50%_60%_at_68%_85%,hsl(var(--glow)),transparent)]" />
    <svg
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className="absolute inset-x-0 bottom-[var(--waterline,8rem)] h-20 w-full"
    >
      <path
        fill="hsl(var(--ridge) / 0.35)"
        d="M760 120C850 112 900 92 965 84C1010 78 1040 50 1095 42C1140 36 1165 60 1215 66C1275 74 1320 58 1370 72L1440 88V120Z"
      />
      <path
        fill="hsl(var(--ridge) / 0.55)"
        d="M980 120C1050 114 1090 98 1150 94C1200 90 1225 74 1270 78C1330 84 1380 104 1440 108V120ZM0 120V106C50 100 95 104 140 110C170 114 195 118 220 120Z"
      />
    </svg>
    <div className="absolute inset-x-0 bottom-0 h-[var(--waterline,8rem)] bg-[linear-gradient(to_bottom,hsl(var(--water)),hsl(var(--background)))]" />
  </div>
);
