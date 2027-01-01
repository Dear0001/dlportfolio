import { HeaderSkeleton } from "@/components/layout/HeaderSkeleton";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CaseStudy } from "../types/caseStudy.types";
import type { Project } from "../types/project.types";
import { hostOf } from "../utils/hostOf";
import { sections } from "./ProjectCaseStudy";

const button = cn(buttonVariants({ variant: "ghost" }), "bone-block");

/** Side list and screenshot, as FullCaseStudy opens. */
const FullStart = ({ hero }: { hero: CaseStudy["hero"] }) => (
  <div className="mt-14 grid gap-10 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
    <div className="hidden lg:block">
      <p className="text-sm font-semibold">
        <span className="bone">On this page</span>
      </p>
      <div className="mt-3 space-y-1.5 border-l text-[14px]">
        {sections.map((s, i) => (
          <div key={s.id} className="-ml-px flex gap-2 border-l border-transparent pl-3">
            <span className="font-mono text-[11px] leading-[1.9]">
              <span className="bone">{String(i + 1).padStart(2, "0")}</span>
            </span>
            <span>
              <span className="bone">{s.title}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
    <div className="min-w-0">
      <p className="font-mono text-[12px]">
        <span className="bone">01</span>
      </p>
      <p className="mt-1 font-display text-[1.75rem] font-semibold leading-tight">
        <span className="bone">Overview</span>
      </p>
      <div
        className="bone-block mt-6 w-full rounded-md"
        style={{ aspectRatio: `${hero.width} / ${hero.height}` }}
      />
    </div>
  </div>
);

/** Heading beside text, as ShortCaseStudy opens. */
const ShortStart = ({ project }: { project: Project }) => (
  <div className="mt-16 grid gap-4 border-t py-10 md:grid-cols-12 md:gap-10">
    <p className="font-display text-2xl font-semibold md:col-span-4">
      <span className="bone">Problem and goal</span>
    </p>
    <p className="max-w-[62ch] text-[17px] leading-[1.7] md:col-span-8">
      <span className="bone">{project.overview}</span>
    </p>
  </div>
);

/**
 * The shape of ProjectCaseStudy's first screen: the same words in the same
 * classes, drawn as bars. Keep the two in step.
 */
export const CaseStudySkeleton = ({ project, study }: { project: Project; study?: CaseStudy }) => (
  <div className="loader-page">
    <HeaderSkeleton />
    <div className="mx-auto max-w-6xl px-5 pt-28 sm:px-8 md:pt-36">
      <span className="-my-1.5 inline-flex items-center gap-1.5 py-1.5 text-sm">
        <span className="bone-block h-4 w-4 scale-75" />
        <span className="bone">All projects</span>
      </span>

      <div className="mt-8 max-w-3xl">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="inline-flex items-center gap-1.5">
            <span className="bone-block h-2 w-2 rounded-full" />
            <span className="bone">{project.status}</span>
          </span>
          <span className="bone">{project.context}</span>
        </div>
        <p className="mt-3 font-display text-[clamp(2.4rem,5vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.01em]">
          <span className="bone">{project.name}</span>
        </p>
        <p className="mt-5 text-xl leading-relaxed">
          <span className="bone">{project.summary}</span>
        </p>
        {(project.url || project.repo) && (
          <div className="mt-8 flex flex-wrap gap-3">
            {project.url && (
              <span className={button}>
                Visit {hostOf(project.url)}
                <span className="size-4" />
              </span>
            )}
            {project.repo && (
              <span className={cn(button, "border")}>
                <span className="size-4" />
                Source code
              </span>
            )}
          </div>
        )}
        {project.note && (
          <p className="mt-6 text-sm">
            <span className="bone">{project.note}</span>
          </p>
        )}
      </div>

      {study ? <FullStart hero={study.hero} /> : <ShortStart project={project} />}
    </div>
  </div>
);
