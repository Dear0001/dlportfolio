"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { ecosystem } from "@/data/ecosystem";
import { projects } from "../data/projects";
import type { Project } from "../types/project.types";
import { hostOf } from "../utils/hostOf";
import { Section } from "@/components/shared/Section";
import { ProjectDetailModal } from "./ProjectDetailModal";
import { ProjectStatus } from "./ProjectStatus";

const ProjectRow = ({ project, onOpen }: { project: Project; onOpen: () => void }) => (
  <article className="grid gap-4 border-t py-8 first:border-t-0 first:pt-0 sm:grid-cols-8 sm:gap-6">
    <header className="sm:col-span-3">
      <h3 className="font-display text-2xl font-semibold">{project.name}</h3>
      <div className="mt-2 flex flex-col gap-1">
        <ProjectStatus status={project.status} />
        <span className="text-sm text-muted-foreground">{project.context}</span>
      </div>
    </header>

    <div className="sm:col-span-5">
      <p className="text-[17px] leading-relaxed">{project.summary}</p>
      <p className="mt-3 font-mono text-[13px] leading-relaxed text-muted-foreground">
        {project.stack.join(", ")}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px]">
        <button
          type="button"
          onClick={onOpen}
          className="text-link"
          aria-haspopup="dialog"
        >
          Read case study
        </button>
        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
          >
            {hostOf(project.url)}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
      </div>
    </div>
  </article>
);

export const FeaturedProjects = () => {
  const [selected, setSelected] = useState<Project | null>(null);

  const personal = projects.filter((p) => ecosystem.products.includes(p.slug));
  const team = projects.filter((p) => !ecosystem.products.includes(p.slug));

  return (
    <Section
      id="projects"
      title="Featured projects"
      intro="Products I build independently, followed by team projects."
    >
      <div>
        {personal.map((project) => (
          <ProjectRow key={project.slug} project={project} onOpen={() => setSelected(project)} />
        ))}
      </div>

      <h3 className="mb-6 mt-14 border-b pb-3 text-sm text-muted-foreground">
        Team projects
      </h3>
      <div>
        {team.map((project) => (
          <ProjectRow key={project.slug} project={project} onOpen={() => setSelected(project)} />
        ))}
      </div>

      <ProjectDetailModal project={selected} onClose={() => setSelected(null)} />
    </Section>
  );
};
