import Link from "next/link";
import type { CSSProperties } from "react";
import { Download, Github, Linkedin, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ecosystem } from "@/data/ecosystem";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";
import { projects } from "@/features/projects/data/projects";

/** Staggered entrance delay for the hero's pieces. */
const rise = (ms: number) => ({ "--rise-delay": `${ms}ms` }) as CSSProperties;

const liveProducts = projects.filter(
  (p) => p.status === "Live" && ecosystem.products.includes(p.slug)
);

// Plain facts, not a simulated API response: everything here is on the page
// elsewhere and links to the evidence.
const AtAGlance = () => (
  <aside aria-label="At a glance" className="border-l-2 border-foreground pl-6">
    <dl className="space-y-6 text-[15px]">
      <div>
        <dt className="text-sm text-muted-foreground">Now</dt>
        <dd className="mt-1">
          {experience.title}, {experience.company}
          <span className="block text-muted-foreground">{experience.period}</span>
        </dd>
      </div>
      <div>
        <dt className="text-sm text-muted-foreground">Production stack</dt>
        <dd className="mt-1">Java, Spring Boot, PostgreSQL, Oracle</dd>
      </div>
      <div>
        <dt className="text-sm text-muted-foreground">Live products I built alone</dt>
        <dd className="mt-1">
          <ul className="space-y-1">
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
      <div>
        <dt className="text-sm text-muted-foreground">Based in</dt>
        <dd className="mt-1">Phnom Penh, Cambodia</dd>
      </div>
    </dl>
  </aside>
);

export const HeroSection = () => (
  <section
    id="top"
    aria-labelledby="hero-title"
    className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-28 sm:px-8 md:grid-cols-12 md:pb-28 md:pt-40"
  >
    <div className="min-w-0 md:col-span-7">
      <p className="animate-rise text-muted-foreground">
        {profile.name}, {profile.roles.join(", ")}
      </p>
      <h1
        id="hero-title"
        style={rise(70)}
        className="animate-rise mt-4 font-display text-[clamp(2.6rem,6.2vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.015em]"
      >
        {profile.headline}
      </h1>
      <p style={rise(140)} className="animate-rise mt-6 max-w-[58ch] text-lg leading-relaxed text-muted-foreground">
        {profile.intro}
      </p>

      <div style={rise(210)} className="animate-rise mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg" className="px-6">
          <a href="#projects">Explore my work</a>
        </Button>
        <Button asChild size="lg" variant="outline" className="bg-transparent px-6">
          <a href="#contact">Contact me</a>
        </Button>
        <Button asChild size="lg" variant="ghost" className="px-4">
          <a href={profile.cv} download="Phea-Dalen-CV.pdf">
            <Download aria-hidden="true" />
            Download CV
            <span className="sr-only">(PDF)</span>
          </a>
        </Button>
      </div>

      <ul style={rise(280)} className="animate-rise mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <li>
          <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <Github className="h-4 w-4" aria-hidden="true" />
            GitHub
          </a>
        </li>
        <li>
          <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <Linkedin className="h-4 w-4" aria-hidden="true" />
            LinkedIn
          </a>
        </li>
        <li>
          <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <Mail className="h-4 w-4" aria-hidden="true" />
            {profile.email}
          </a>
        </li>
      </ul>
    </div>

    <div style={rise(220)} className="animate-rise min-w-0 md:col-span-4 md:col-start-9">
      <AtAGlance />
    </div>
  </section>
);
