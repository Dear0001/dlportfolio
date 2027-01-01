import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CaseStudy, TitledText } from "../types/caseStudy.types";
import type { Project, ProjectScreenshot } from "../types/project.types";
import { hostOf } from "../utils/hostOf";
import { ArchitectureDiagram } from "./case-study/ArchitectureDiagram";
import { DataModel } from "./case-study/DataModel";
import { Pipeline } from "./case-study/Pipeline";
import { SequenceDiagram } from "./case-study/SequenceDiagram";
import { StageDiagram } from "./case-study/StageDiagram";
import { StateDiagram } from "./case-study/StateDiagram";
import { ProjectStatus } from "./ProjectStatus";

/* ---------- shared pieces ---------- */

const TitledList = ({ items }: { items: TitledText[] }) => (
  <dl className="space-y-6">
    {items.map((item) => (
      <div key={item.title}>
        <dt className="font-semibold">{item.title}</dt>
        <dd className="mt-1 text-muted-foreground">{item.text}</dd>
      </div>
    ))}
  </dl>
);

const Bullets = ({ items, className }: { items: string[]; className?: string }) => (
  <ul className={className ?? "list-disc space-y-2 pl-5"}>
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

/** A titled diagram with a line of context above it and notes below. */
const Figure = ({ title, summary, notes, children }: { title: string; summary: string; notes?: string[]; children: ReactNode }) => (
  <div>
    <h3 className="font-semibold">{title}</h3>
    <p className="mb-5 mt-1 max-w-[66ch] text-muted-foreground">{summary}</p>
    {children}
    {notes && <Bullets items={notes} className="mt-4 space-y-1 text-sm text-muted-foreground" />}
  </div>
);

const Screenshot = ({ shot, preload }: { shot: ProjectScreenshot; preload?: boolean }) => (
  <figure>
    <Image
      src={shot.src}
      alt={shot.alt}
      width={shot.width}
      height={shot.height}
      sizes="(min-width: 1152px) 860px, (min-width: 768px) 75vw, 100vw"
      preload={preload}
      className="w-full rounded-md border shadow-[0_1px_0_hsl(var(--border)),0_18px_40px_-24px_hsl(var(--foreground)/0.35)]"
    />
    {shot.caption && (
      <figcaption className="mt-2.5 text-sm text-muted-foreground">{shot.caption}</figcaption>
    )}
  </figure>
);

const SubHeading = ({ children }: { children: ReactNode }) => (
  <h3 className="mb-3 mt-10 text-sm font-semibold uppercase tracking-[0.08em] text-muted-foreground first:mt-0">
    {children}
  </h3>
);

const methodColour: Record<string, string> = {
  GET: "text-status-live",
  POST: "text-primary",
  PUT: "text-status-progress",
  PATCH: "text-status-progress",
  DELETE: "text-destructive",
  WS: "text-muted-foreground",
};

const Header = ({ project }: { project: Project }) => (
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
);

const MoreProjects = ({ previous, next }: { previous?: Project; next?: Project }) =>
  previous || next ? (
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
  ) : null;

/* ---------- full engineering case study ---------- */

export const sections = [
  { id: "overview", title: "Overview" },
  { id: "problem", title: "Problem and objectives" },
  { id: "role", title: "My role" },
  { id: "architecture", title: "System architecture" },
  { id: "flows", title: "Key request flows" },
  { id: "data", title: "Database design" },
  { id: "api", title: "API and key decisions" },
  { id: "challenges", title: "Challenges and solutions" },
  { id: "delivery", title: "Testing, CI/CD and deployment" },
  { id: "results", title: "Results and next steps" },
] as const;

type SectionId = (typeof sections)[number]["id"];

const Numbered = ({ id, children }: { id: SectionId; children: ReactNode }) => {
  const index = sections.findIndex((s) => s.id === id);
  return (
    <section data-reveal id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t py-12 first:border-t-0 first:pt-0">
      <p className="font-mono text-[12px] text-primary">{String(index + 1).padStart(2, "0")}</p>
      <h2 id={`${id}-title`} className="mt-1 font-display text-[1.75rem] font-semibold leading-tight">
        {sections[index].title}
      </h2>
      <div className="mt-6 text-[17px] leading-[1.7]">{children}</div>
    </section>
  );
};

const Contents = () => (
  <nav aria-label="Case study sections" className="hidden lg:block">
    <div className="sticky top-28">
      <p className="text-sm font-semibold">On this page</p>
      <ol className="mt-3 space-y-1.5 border-l text-[14px]">
        {sections.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className="-ml-px flex gap-2 border-l border-transparent pl-3 text-muted-foreground hover:border-primary hover:text-foreground"
            >
              <span className="font-mono text-[11px] leading-[1.9]">{String(i + 1).padStart(2, "0")}</span>
              {s.title}
            </a>
          </li>
        ))}
      </ol>
    </div>
  </nav>
);

const FullCaseStudy = ({ project, study }: { project: Project; study: CaseStudy }) => (
  <div className="mt-14 grid gap-10 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
    <Contents />

    <div className="min-w-0">
      <Numbered id="overview">
        <Screenshot shot={study.hero} preload />
        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border md:grid-cols-4">
          {study.facts.map((fact) => (
            <div key={fact.label} className="bg-card px-4 py-3">
              <dt className="text-[12px] text-muted-foreground">{fact.label}</dt>
              <dd className="mt-0.5 text-[15px] font-semibold leading-snug">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 max-w-[66ch]">{project.overview}</p>
        {project.features && (
          <>
            <SubHeading>What it does</SubHeading>
            <Bullets items={project.features} className="grid list-disc gap-x-10 gap-y-1.5 pl-5 sm:grid-cols-2" />
          </>
        )}
        <SubHeading>Stack</SubHeading>
        <ul className="flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <li key={tech} className="rounded border bg-card px-2.5 py-1 font-mono text-[13px]">
              {tech}
            </li>
          ))}
        </ul>
      </Numbered>

      <Numbered id="problem">
        <p className="max-w-[66ch]">{study.problem}</p>
        <SubHeading>Objectives</SubHeading>
        <Bullets items={study.objectives} />
      </Numbered>

      <Numbered id="role">
        <p className="max-w-[66ch] font-medium">{study.role}</p>
        <SubHeading>What I owned</SubHeading>
        <Bullets items={study.ownership} />
      </Numbered>

      <Numbered id="architecture">
        <p className="mb-6 max-w-[66ch]">{study.architecture.summary}</p>
        <ArchitectureDiagram tiers={study.architecture.tiers} title={`${project.name} system architecture`} />
        {study.architecture.notes && (
          <Bullets items={study.architecture.notes} className="mt-4 space-y-1 text-sm text-muted-foreground" />
        )}
      </Numbered>

      <Numbered id="flows">
        <div className="space-y-12">
          {study.flows.map((flow) => (
            <Figure key={flow.title} title={flow.title} summary={flow.summary} notes={flow.notes}>
              <SequenceDiagram flow={flow} />
            </Figure>
          ))}
          {study.lifecycle && (
            <Figure title={study.lifecycle.title} summary={study.lifecycle.summary} notes={study.lifecycle.notes}>
              <StateDiagram machine={study.lifecycle} />
            </Figure>
          )}
          {study.stages && (
            <Figure title={study.stages.title} summary={study.stages.summary} notes={study.stages.notes}>
              <StageDiagram flow={study.stages} />
            </Figure>
          )}
        </div>
      </Numbered>

      <Numbered id="data">
        <p className="mb-6 max-w-[66ch]">{study.data.summary}</p>
        <DataModel
          entities={study.data.entities}
          relations={study.data.relations}
          layout={study.data.layout}
          title={`${project.name} database schema`}
        />
        {study.data.notes && (
          <Bullets items={study.data.notes} className="mt-6 list-disc space-y-1 pl-5 text-[15px] text-muted-foreground" />
        )}
      </Numbered>

      <Numbered id="api">
        <p className="max-w-[66ch]">{study.api.summary}</p>
        <SubHeading>Representative endpoints</SubHeading>
        {/* Stacks on phones, three aligned columns from md up; no sideways scrolling. */}
        <ul className="divide-y rounded-md border bg-card text-[14px]">
          {study.api.endpoints.map((e) => (
            <li
              key={`${e.method} ${e.path}`}
              className="grid gap-x-4 gap-y-0.5 px-3.5 py-2.5 md:grid-cols-[4rem_minmax(0,19rem)_1fr] md:items-baseline"
            >
              <span className="flex items-baseline gap-2 md:contents">
                <span className={`font-mono text-[12px] font-medium ${methodColour[e.method]}`}>{e.method}</span>
                <code className="break-all font-mono text-[12.5px]">{e.path}</code>
              </span>
              <span className="text-muted-foreground">{e.note}</span>
            </li>
          ))}
        </ul>
        <SubHeading>Implementation decisions</SubHeading>
        <TitledList items={study.api.decisions} />
      </Numbered>

      <Numbered id="challenges">
        <TitledList items={study.challenges} />
      </Numbered>

      <Numbered id="delivery">
        <SubHeading>Testing</SubHeading>
        <Bullets items={study.delivery.testing} />
        <SubHeading>CI pipeline</SubHeading>
        <Pipeline stages={study.delivery.pipeline} />
        <SubHeading>Deployment</SubHeading>
        <Bullets items={study.delivery.deployment} />
      </Numbered>

      <Numbered id="results">
        <SubHeading>Results</SubHeading>
        <Bullets items={study.results} />
        <SubHeading>Lessons learned</SubHeading>
        <Bullets items={study.lessons} />
        <SubHeading>Future improvements</SubHeading>
        <Bullets items={study.next} />
      </Numbered>

      {study.gallery && study.gallery.length > 0 && (
        <section aria-label="More screenshots" className="space-y-8 border-t pt-12">
          {study.gallery.map((shot) => (
            <Screenshot key={shot.src} shot={shot} />
          ))}
        </section>
      )}
    </div>
  </div>
);

/* ---------- shorter write-up for projects without one ---------- */

const Part = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="grid gap-4 border-t py-10 md:grid-cols-12 md:gap-10">
    <h2 id={id} className="font-display text-2xl font-semibold md:col-span-4">
      {title}
    </h2>
    <div className="min-w-0 text-[17px] leading-[1.7] md:col-span-8">{children}</div>
  </section>
);

const ShortCaseStudy = ({ project }: { project: Project }) => (
  <div className="mt-16">
    <Part id="overview" title="Problem and goal">
      <p className="max-w-[62ch]">{project.overview}</p>
    </Part>
    <Part id="role" title="My role">
      <Bullets items={project.contribution} />
    </Part>
    {project.architecture && (
      <Part id="architecture" title="Architecture">
        <p className="max-w-[62ch]">{project.architecture}</p>
      </Part>
    )}
    {project.features && (
      <Part id="features" title="Key features">
        <Bullets items={project.features} className="grid list-disc gap-x-10 gap-y-2 pl-5 sm:grid-cols-2" />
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
            <Screenshot key={shot.src} shot={shot} />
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
);

/* ---------- page body ---------- */

interface ProjectCaseStudyProps {
  project: Project;
  /** Full engineering case study, when the project has one. */
  study?: CaseStudy;
  previous?: Project;
  next?: Project;
}

export const ProjectCaseStudy = ({ project, study, previous, next }: ProjectCaseStudyProps) => (
  <article className="mx-auto max-w-6xl px-5 pb-20 pt-28 sm:px-8 md:pt-36">
    <Link
      href="/#projects"
      className="-my-1.5 inline-flex items-center gap-1.5 py-1.5 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      All projects
    </Link>

    <Header project={project} />

    {study ? <FullCaseStudy project={project} study={study} /> : <ShortCaseStudy project={project} />}

    <MoreProjects previous={previous} next={next} />
  </article>
);
