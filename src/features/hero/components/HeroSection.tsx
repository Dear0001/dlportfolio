import { Download } from "lucide-react";
import type { CSSProperties } from "react";
import { NAME_DROP, scenes } from "@/components/scene/scenes";
import { Button } from "@/components/ui/button";
import { profile } from "@/data/profile";
import { StillBoatButton } from "@/features/journey/components/BoatJourney";

/** Staggered entrance delay for the hero's supporting pieces. */
const rise = (ms: number) => ({ "--rise-delay": `${ms}ms` }) as CSSProperties;

/*
  The name stands where a dark hall opens to the sea, and everything else sits
  on the still water at the foot of the screen. It is
  readable on the first paint. Where the 3D world runs, letters with the same
  outlines take this heading's place, and the camera sails between them. On a
  narrow screen the name is on two lines, and its letters part to let it by.
*/
export const HeroSection = () => (
  <section
    id="top"
    aria-labelledby="hero-title"
    className="flex min-h-[100svh] flex-col"
  >
    <div
      className="flex items-end overflow-hidden pt-24"
      style={{ height: `${(scenes.entrance.horizonY + NAME_DROP) * 100}lvh` }}
    >
      <h1
        id="hero-title"
        className="display hero-name shell w-full text-[hsl(212_45%_7%)]"
      >
        {profile.name}
      </h1>
    </div>

    <div data-opening-words className="shell flex w-full flex-1 flex-col justify-between gap-8 pb-8 pt-7 lg:justify-end lg:pb-10">
      <div className="grid gap-y-7 lg:grid-cols-12 lg:items-end lg:gap-x-10">
        <div className="[text-shadow:0_0_18px_rgb(6_9_13/0.85),0_0_4px_rgb(6_9_13/0.5)] lg:col-span-7">
          <p className="text-base sm:text-lg">{profile.role}</p>
          <p
            style={rise(120)}
            className="animate-rise mt-2 max-w-[30ch] text-balance font-display text-2xl font-semibold leading-tight sm:text-3xl sm:leading-tight"
          >
            {profile.headline}
          </p>
        </div>
        <div style={rise(200)} className="animate-rise flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
          <Button asChild size="lg" className="px-6">
            <a href="#journey">Explore my world</a>
          </Button>
          <Button asChild size="lg" variant="outline" className="border-foreground/40 bg-transparent px-6">
            <a href="#projects">View projects</a>
          </Button>
          {profile.cv && (
            <Button asChild size="lg" variant="ghost" className="px-4">
              <a href={profile.cv} download>
                <Download aria-hidden="true" />
                Download CV
                <span className="sr-only">(PDF)</span>
              </a>
            </Button>
          )}
        </div>
      </div>
      <div className="flex items-end justify-between text-sm [text-shadow:0_0_14px_rgb(6_9_13/0.9),0_0_4px_rgb(6_9_13/0.7)]">
        <p>Based in Cambodia</p>
        <StillBoatButton />
        <a href="#journey" className="inline-flex items-center gap-3 transition-colors hover:text-foreground">
          Scroll to enter
          <span aria-hidden="true" className="relative h-9 w-px overflow-hidden bg-foreground/25">
            <span className="animate-sink absolute inset-x-0 top-0 h-2/5 bg-primary" />
          </span>
        </a>
      </div>
    </div>
  </section>
);
