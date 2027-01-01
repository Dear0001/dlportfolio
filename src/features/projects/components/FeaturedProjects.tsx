"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { ecosystem } from "@/data/ecosystem";
import { projects } from "../data/projects";
import type { Project } from "../types/project.types";
import { hostOf } from "../utils/hostOf";
import { Section } from "@/components/shared/Section";
import { ProjectDetailModal } from "./ProjectDetailModal";
import { ProjectStatus } from "./ProjectStatus";

interface ProjectProps {
  project: Project;
  onOpen: () => void;
}

const ProjectActions = ({ project, onOpen }: ProjectProps) => (
  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px]">
    <Link href={`/projects/${project.slug}`} className="text-link">
      Read case study
      <span className="sr-only">: {project.name}</span>
    </Link>
    <button
      type="button"
      onClick={onOpen}
      className="text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
      aria-haspopup="dialog"
    >
      Quick preview
      <span className="sr-only">: {project.name}</span>
    </button>
    {project.url && (
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
      >
        {hostOf(project.url)}
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    )}
  </div>
);

const ProjectHeading = ({ project, large }: { project: Project; large?: boolean }) => (
  <header>
    <h3 className={cn("font-display font-semibold", large ? "text-3xl tracking-[-0.01em] md:text-4xl" : "text-2xl")}>
      <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-primary">
        {project.name}
      </Link>
    </h3>
    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
      <ProjectStatus status={project.status} />
      <span className="text-sm text-muted-foreground">{project.context}</span>
    </div>
  </header>
);

/** A product with a screenshot: image on the left, text on the right. */
const ProjectFeature = ({ project, onOpen }: ProjectProps) => {
  const { cover } = project;
  if (!cover) return null;
  return (
    <article className="grid gap-6 pb-16 md:pb-24 lg:grid-cols-12 lg:items-center lg:gap-12">
      {/* Larger click target; out of the tab order because the heading links to the same page. */}
      <Link
        href={`/projects/${project.slug}`}
        tabIndex={-1}
        className="group block overflow-hidden rounded-md border bg-card shadow-[0_24px_48px_-32px_hsl(var(--foreground)/0.45)] lg:col-span-7"
      >
        <Image
          src={cover.src}
          alt={cover.alt}
          width={cover.width}
          height={cover.height}
          sizes="(min-width: 1152px) 620px, (min-width: 1024px) 58vw, 100vw"
          className="w-full transition-transform duration-200 ease-out group-hover:scale-[1.015]"
        />
      </Link>

      <div className="lg:col-span-5">
        <ProjectHeading project={project} large />
        <p className="mt-5 text-[17px] leading-relaxed">{project.summary}</p>
        {project.keyDecision && (
          <p className="mt-4 border-l-2 border-primary pl-4 text-[15px] leading-relaxed text-muted-foreground">
            <span className="sr-only">Key engineering decision: </span>
            {project.keyDecision}
          </p>
        )}
        <p className="mb-5 mt-4 font-mono text-[13px] leading-relaxed text-muted-foreground">
          {project.stack.join(", ")}
        </p>
        <ProjectActions project={project} onOpen={onOpen} />
      </div>
    </article>
  );
};

/** A project without a screenshot. */
const ProjectRow = ({ project, onOpen }: ProjectProps) => (
  <article className="grid gap-4 border-t py-8 lg:grid-cols-12 lg:gap-12">
    <div className="lg:col-span-5">
      <ProjectHeading project={project} />
    </div>
    <div className="lg:col-span-7">
      <p className="text-[17px] leading-relaxed">{project.summary}</p>
      <p className="mb-4 mt-3 font-mono text-[13px] leading-relaxed text-muted-foreground">
        {project.stack.join(", ")}
      </p>
      <ProjectActions project={project} onOpen={onOpen} />
    </div>
  </article>
);

export const FeaturedProjects = () => {
  const [selected, setSelected] = useState<Project | null>(null);

  const personal = projects.filter((p) => ecosystem.products.includes(p.slug));
  const team = projects.filter((p) => !ecosystem.products.includes(p.slug));
  const withCover = personal.filter((p) => p.cover);
  const withoutCover = personal.filter((p) => !p.cover);

  return (
    <Section id="projects" title="Featured projects" intro={ecosystem.intro} wide>
      <div data-reveal-stagger>
        {withCover.map((project) => (
          <ProjectFeature key={project.slug} project={project} onOpen={() => setSelected(project)} />
        ))}
        {withoutCover.map((project) => (
          <ProjectRow key={project.slug} project={project} onOpen={() => setSelected(project)} />
        ))}
      </div>

      <h3 className="mb-6 mt-14 font-display text-2xl font-semibold">Team projects</h3>
      <div data-reveal-stagger>
        {team.map((project) => (
          <ProjectRow key={project.slug} project={project} onOpen={() => setSelected(project)} />
        ))}
      </div>

      <ProjectDetailModal project={selected} onClose={() => setSelected(null)} />
    </Section>
  );
};
