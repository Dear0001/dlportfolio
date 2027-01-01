import Link from "next/link";
import type { CSSProperties } from "react";
import { Download } from "lucide-react";
import { Horizon } from "@/components/shared/Horizon";
import { Button } from "@/components/ui/button";
import { ecosystem } from "@/data/ecosystem";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";
import { projects } from "@/features/projects/data/projects";

/** Staggered entrance delay for the hero's supporting pieces. */
const rise = (ms: number) => ({ "--rise-delay": `${ms}ms` }) as CSSProperties;

const liveProducts = projects.filter(
  (p) => p.status === "Live" && ecosystem.products.includes(p.slug)
);

// Who, what and proof, each readable at a glance and backed up further down.
const AtAGlance = () => (
  <dl className="grid gap-x-10 gap-y-6 text-[15px] sm:grid-cols-3">
    <div>
      <dt className="text-sm text-muted-foreground">Now</dt>
      <dd className="mt-1">
        {experience.title}, {experience.industry}
        <span className="block text-muted-foreground">{experience.period}</span>
      </dd>
    </div>
    <div>
      <dt className="text-sm text-muted-foreground">Core stack</dt>
      <dd className="mt-1">Java, Spring Boot, REST APIs, PostgreSQL, Oracle</dd>
    </div>
    <div>
      <dt className="text-sm text-muted-foreground">Live products I built alone</dt>
      <dd className="mt-1">
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {liveProducts.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`} className="text-link">
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </dd>
    </div>
  </dl>
);

// The name and role never animate: they are readable on the first paint.
export const HeroSection = () => (
  <section id="top" aria-labelledby="hero-title" className="relative isolate">
    {/* The facts below sit in the water, so the waterline clears them. */}
    <Horizon className="[--waterline:19rem] sm:[--waterline:12rem] lg:[--waterline:10.5rem]" />
    <div className="mx-auto flex min-h-[min(100svh,60rem)] max-w-6xl flex-col px-5 pb-10 pt-28 sm:px-8 md:pt-36">
      <h1
        id="hero-title"
        className="font-display text-[clamp(3.25rem,13vw,9.5rem)] font-semibold leading-[0.9] tracking-[-0.045em]"
      >
        {profile.name}
      </h1>
      <p className="mt-5 font-display text-2xl font-medium text-primary sm:text-3xl">
        {profile.role}
      </p>
      <p
        style={rise(60)}
        className="animate-rise mt-5 max-w-[34ch] text-xl leading-snug sm:text-2xl sm:leading-snug"
      >
        {profile.headline}
      </p>

      <div style={rise(120)} className="animate-rise mt-9 flex flex-wrap gap-3">
        <Button asChild size="lg" className="px-6">
          <a href="#projects">Explore projects</a>
        </Button>
        <Button asChild size="lg" variant="outline" className="border-foreground/25 bg-transparent px-6">
          <a href="#contact">Contact me</a>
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

      <div style={rise(180)} className="animate-rise mt-auto pt-16">
        <AtAGlance />
      </div>
    </div>
  </section>
);
