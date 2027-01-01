import { cn } from "@/lib/utils";

/**
 * An opening between two sections where only the world behind the page shows,
 * and the light moves from one hour to the next. A long one leaves room for the
 * camera to travel, where there is a camera.
 */
export const SceneTransition = ({ long }: { long?: boolean }) => (
  <div
    aria-hidden="true"
    data-window
    className={cn("h-[45svh]", long ? "lg:h-[150svh] motion-reduce:lg:h-[75svh]" : "lg:h-[75svh]")}
  />
);
