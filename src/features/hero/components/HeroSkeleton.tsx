import { HeaderSkeleton } from "@/components/layout/HeaderSkeleton";
import { NAME_DROP, scenes } from "@/components/scene/scenes";
import { buttonVariants } from "@/components/ui/button";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

const button = (className: string) =>
  cn(buttonVariants({ variant: "ghost", size: "lg" }), "bone-block", className);

/**
 * The shape of HeroSection. It sets the same words in the same classes and
 * draws bars in their place, so the blocks are the size of the real lines on
 * every screen. Keep the two in step.
 */
export const HeroSkeleton = () => (
  <div className="dusk loader-page">
    {/* The edges of PaintedHall's frames, down to the waterline. */}
    <div
      className="absolute inset-x-0 top-0 overflow-hidden [--k:0.28] lg:[--k:1]"
      style={{ height: `${scenes.entrance.horizonY * 100}lvh` }}
    >
      {[14, 10.5, 7, 3.5].map((edge) => (
        <div
          key={edge}
          className="absolute bottom-0 border border-b-0 border-foreground/15"
          style={{ top: `${edge}lvh`, insetInline: `calc(${edge}vw * var(--k))` }}
        />
      ))}
    </div>
    <HeaderSkeleton />
    <div
      className="absolute inset-x-0 h-px bg-foreground/15"
      style={{ top: `${scenes.entrance.horizonY * 100}lvh` }}
    />
    <div className="relative flex min-h-[100svh] flex-col">
      <div
        className="flex items-end overflow-hidden pt-24"
        style={{ height: `${(scenes.entrance.horizonY + NAME_DROP) * 100}lvh` }}
      >
        <div className="display hero-name shell w-full animate-none">
          <span className="bone">{profile.name}</span>
        </div>
      </div>

      <div className="shell flex w-full flex-1 flex-col justify-between gap-8 pb-8 pt-7 lg:justify-end lg:pb-10">
        <div className="grid gap-y-7 lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <div className="lg:col-span-7">
            <p className="text-base sm:text-lg">
              <span className="bone">{profile.role}</span>
            </p>
            <p className="mt-2 max-w-[30ch] text-balance font-display text-2xl font-semibold leading-tight sm:text-3xl sm:leading-tight">
              <span className="bone">{profile.headline}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <span className={button("px-6")}>Explore my world</span>
            <span className={button("border px-6")}>View projects</span>
            {profile.cv && (
              <span className={button("px-4")}>
                <span className="size-4" />
                Download CV
              </span>
            )}
          </div>
        </div>
        <div className="flex items-end justify-between text-sm">
          <p>
            <span className="bone">Based in Cambodia</span>
          </p>
          <span className="inline-flex items-center gap-3">
            <span className="bone">Scroll to enter</span>
            <span className="h-9 w-px bg-foreground/25" />
          </span>
        </div>
      </div>
    </div>
  </div>
);
