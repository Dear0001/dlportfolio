import { cn } from "@/lib/utils";

/**
 * An opening between two sections where only the world behind the page shows,
 * and the light moves from one hour to the next. A long one leaves room for the
 * camera to travel, where there is a camera. `tone` is what the header changes
 * to on the way, for when the light has already turned by then.
 */
export const SceneTransition = ({ long, tone }: { long?: boolean; tone?: "light" | "dark" }) => (
  <div
    aria-hidden="true"
    data-window
    data-tone={tone}
    className={cn(
      "h-[45svh]",
      long ? "live:h-[120svh] lg:h-[150svh] motion-reduce:lg:h-[75svh]" : "live:h-[75svh] lg:h-[75svh]"
    )}
  />
);
