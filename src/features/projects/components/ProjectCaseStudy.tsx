import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Project } from "../types/project.types";
import { hostOf } from "../utils/hostOf";
import { ProjectStatus } from "./ProjectStatus";

const Part = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="grid gap-4 border-t py-10 md:grid-cols-12 md:gap-10">
    <h2 id={id} className="font-display text-2xl font-semibold md:col-span-4">
      {title}
    </h2>
    <div className="min-w-0 text-[17px] leading-[1.7] md:col-span-8">{children}</div>
  </section>
);

const TitledList = ({ items }: { items: { title: string; text: string }[] }) => (
  <dl className="space-y-6">
    {items.map((item) => (
      <div key={item.title}>
        <dt className="font-semibold">{item.title}</dt>
        <dd className="mt-1 text-muted-foreground">{item.text}</dd>
      </div>
    ))}
  </dl>
);

interface ProjectCaseStudyProps {
  project: Project;
  previous?: Project;
  next?: Project;
}

/** Full case study page body. Sections without data are left out. */
export const ProjectCaseStudy = ({ project, previous, next }: ProjectCaseStudyProps) => (
  <article className="mx-auto max-w-6xl px-5 pb-20 pt-28 sm:px-8 md:pt-36">
    <Link
      href="/#projects"
      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      All projects
    </Link>

    <header className="mt-8 max-w-3xl">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <ProjectStatus status={project.status} />
        <span className="text-sm text-muted-foreground">{project.context}</span>
      </div>
      <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.01em]">
        {project.name}
      </h1>
      <p className="mt-5 text-xl leading-relaxed text-muted-foreground">{project.summary}</p>

      {(project.url || project.repo) && (
        <div className="mt-8 flex flex-wrap gap-3">
          {project.url && (
            <Button asChild>
              <a href={project.url} target="_blank" rel="noopener noreferrer">
                Visit {hostOf(project.url)}
                <ExternalLink aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </Button>
          )}
          {project.repo && (
            <Button asChild variant="outline" className="bg-transparent">
              <a href={project.repo} target="_blank" rel="noopener noreferrer">
                <Github aria-hidden="true" />
                Source code
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </Button>
          )}
        </div>
      )}
      {project.note && <p className="mt-6 text-sm text-muted-foreground">{project.note}</p>}
    </header>

    <div className="mt-16">
      <Part id="overview" title="Problem and goal">
        <p className="max-w-[62ch]">{project.overview}</p>
      </Part>

      <Part id="role" title="My role">
        <ul className="list-disc space-y-2 pl-5">
          {project.contribution.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Part>

      {project.architecture && (
        <Part id="architecture" title="Architecture">
          <p className="max-w-[62ch]">{project.architecture}</p>
        </Part>
      )}

      {project.features && (
        <Part id="features" title="Key features">
          <ul className="grid list-disc gap-x-10 gap-y-2 pl-5 sm:grid-cols-2">
            {project.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </Part>
      )}

      {project.decisions && (
        <Part id="decisions" title="Engineering decisions">
          <TitledList items={project.decisions} />
        </Part>
      )}

      {project.challenges && (
        <Part id="challenges" title="Challenges">
          <TitledList items={project.challenges} />
        </Part>
      )}

      {project.screenshots && (
        <Part id="screenshots" title="Screenshots">
          <div className="space-y-8">
            {project.screenshots.map((shot) => (
              <figure key={shot.src}>
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  sizes="(min-width: 768px) 720px, 100vw"
                  className="w-full rounded-md border"
                />
                {shot.caption && (
                  <figcaption className="mt-2 text-sm text-muted-foreground">
                    {shot.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </Part>
      )}

      <Part id="stack" title="Tech stack">
        <ul className="flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <li key={tech} className="rounded border bg-card px-2.5 py-1 font-mono text-[13px]">
              {tech}
            </li>
          ))}
        </ul>
      </Part>
    </div>

    {(previous || next) && (
      <nav aria-label="More projects" className="mt-6 grid gap-4 border-t pt-8 sm:grid-cols-2">
        {previous ? (
          <Link href={`/projects/${previous.slug}`} className="group">
            <span className="text-sm text-muted-foreground">Previous</span>
            <span className="mt-1 block font-display text-xl font-semibold group-hover:text-primary">
              {previous.name}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/projects/${next.slug}`} className="group sm:text-right">
            <span className="text-sm text-muted-foreground">Next</span>
            <span className="mt-1 block font-display text-xl font-semibold group-hover:text-primary">
              {next.name}
            </span>
          </Link>
        )}
      </nav>
    )}
  </article>
);
