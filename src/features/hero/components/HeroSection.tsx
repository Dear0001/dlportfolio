import { Download } from "lucide-react";
import type { CSSProperties } from "react";
import { scenes } from "@/components/scene/scenes";
import { Button } from "@/components/ui/button";
import { profile } from "@/data/profile";

/** Staggered entrance delay for the hero's supporting pieces. */
const rise = (ms: number) => ({ "--rise-delay": `${ms}ms` }) as CSSProperties;

/*
  The name stands on the horizon as a silhouette against the first light, and
  everything else sits on the dark water below it. It is readable on the first
  paint; the entrance only lifts it the last few centimetres out of the sea.
*/
export const HeroSection = () => (
  <section
    id="top"
    aria-labelledby="hero-title"
    className="flex min-h-[100svh] flex-col"
  >
    <div
      className="flex items-end overflow-hidden pt-24"
      style={{ height: `${scenes["first-light"].horizonY * 100}lvh` }}
    >
      <h1
        id="hero-title"
        className="display hero-name shell w-full text-[hsl(192_48%_8%)]"
      >
        {profile.name}
      </h1>
    </div>

    <div className="shell flex w-full flex-1 flex-col pb-8 pt-7 lg:pb-10 lg:pt-10">
      <div className="grid gap-x-10 gap-y-7 lg:grid-cols-12">
        <p className="font-display text-2xl font-semibold sm:text-3xl lg:col-span-4">
          {profile.role}
        </p>
        <div className="lg:col-span-7 lg:col-start-6">
          <p style={rise(120)} className="animate-rise max-w-[36ch] text-xl leading-snug sm:text-2xl sm:leading-snug">
            {profile.headline}
          </p>
          <div style={rise(200)} className="animate-rise mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg" className="px-6">
              <a href="#projects">Explore My Work</a>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-foreground/40 bg-transparent px-6">
              <a href="#about">About Me</a>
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
      </div>
      <p className="mt-auto pt-8 text-sm text-foreground/75">Based in Cambodia</p>
    </div>
  </section>
);
