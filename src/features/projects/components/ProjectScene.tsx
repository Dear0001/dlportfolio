import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ImageFrame } from "@/components/shared/ImageFrame";
import { More } from "@/components/shared/More";
import { cn } from "@/lib/utils";
import type { Project } from "../types/project.types";
import { ProjectActions } from "./ProjectActions";
import { ProjectStatus } from "./ProjectStatus";

const Detail = ({ title, children }: { title: string; children: ReactNode }) => (
  <div>
    <dt className="text-sm text-foreground/75">{title}</dt>
    <dd className="mt-1 text-[15px] leading-relaxed lg:text-sm lg:leading-relaxed xl:text-[15px] xl:leading-relaxed">{children}</dd>
  </div>
);

/** The main technologies; the rest are listed with the details. */
const LEAD_STACK = 4;

interface ProjectSceneProps {
  project: Project;
  /** Words to starboard, stage to port. */
  mirrored?: boolean;
  /** Team projects sit one level down, under their own heading. */
  heading?: "h3" | "h4";
}

/**
 * One project in its own room. With 3D its stage stands beside the words, or
 * between them on a narrow screen (world/gallery.ts), and its screenshots are
 * drawn there; everywhere else the screenshots sit in the page on the
 * project's own colour. What it is comes first; how it was made opens below.
 */
export const ProjectScene = ({ project, mirrored, heading: Heading = "h3" }: ProjectSceneProps) => {
  const { world, cover, secondScreen } = project;
  const titleId = `project-${project.slug}`;

  return (
    <article
      aria-labelledby={titleId}
      data-stop={project.slug}
      className="room overflow-x-clip live:flex live:min-h-[100svh] live:items-center lg:flex lg:min-h-[100svh] lg:items-center"
      style={
        world &&
        ({
          "--background": world.surface,
          "--primary": world.accent,
          "--ring": world.accent,
        } as CSSProperties)
      }
    >
      <div className="shell grid gap-10 py-20 live:gap-4 live:pb-6 live:pt-24 md:py-28 lg:grid-cols-12 lg:gap-y-5 lg:pb-12 lg:pt-20 xl:gap-y-7">
        {/* Room for the stage between the words; these projects have no screens. */}
        {!cover && <div aria-hidden="true" className="order-2 hidden h-[37svh] live:block" />}
        {cover && (
          <div
            className={cn(
              "relative order-2 live:h-[37svh] lg:order-none lg:col-span-7 lg:row-span-2 lg:row-start-1 lg:self-center",
              mirrored ? "lg:col-start-1" : "lg:col-start-6"
            )}
          >
            {/* Larger click target; out of the tab order because the title links to the same page. */}
            <Link href={`/projects/${project.slug}`} tabIndex={-1} data-picture={project.slug} className="group block">
              <ImageFrame reveal image={cover} sizes="(min-width: 1024px) 55vw, 100vw" />
            </Link>
            {secondScreen && (
              <div data-picture={`${project.slug}-2`} className="pointer-events-none mt-4 w-2/3 lg:mt-5 lg:w-1/2">
                <ImageFrame reveal image={secondScreen} sizes="(min-width: 1024px) 40vw, 66vw" />
              </div>
            )}
          </div>
        )}

        <div
          aria-hidden="true"
          className={cn(
            "shaded hidden lg:col-span-5 lg:row-span-2 lg:row-start-1 lg:block",
            mirrored ? "lg:col-start-8" : "lg:col-start-1"
          )}
        />
        <header
          data-reveal-stagger
          className={cn(
            "banded relative order-1 lg:order-none lg:col-span-5 lg:row-start-1 lg:self-end",
            mirrored ? "lg:col-start-8" : "lg:col-start-1"
          )}
        >
          <Heading id={titleId} className="display text-[clamp(2.75rem,5vw,4.75rem)]">
            <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-primary">
              {project.name}
            </Link>
          </Heading>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
            <ProjectStatus status={project.status} className="text-foreground/85" />
            <span className="text-sm text-foreground/85">{project.context}</span>
          </div>
          <p className="mt-4 max-w-[38ch] text-lg leading-relaxed lg:text-base lg:leading-relaxed xl:text-lg xl:leading-relaxed">{project.summary}</p>
        </header>

        <div
          data-reveal
          className={cn(
            "banded relative order-3 lg:order-none lg:col-span-5 lg:row-start-2 lg:self-start",
            mirrored ? "lg:col-start-8" : "lg:col-start-1"
          )}
        >
          <p className="max-w-[46ch] text-[15px] leading-relaxed text-foreground/80">
            <span className="sr-only">Built with </span>
            {project.stack.slice(0, LEAD_STACK).join(", ")}
          </p>
          <div className="mt-4">
            <ProjectActions project={project} />
          </div>
          <More label="My part and how it's built" about={project.name}>
            <dl className="max-w-[52ch] space-y-4 lg:space-y-3 xl:space-y-4">
              <Detail title="My part">
                <ul className="space-y-1">
                  {project.contribution.slice(0, 3).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Detail>
              {project.keyDecision && <Detail title="Key engineering decision">{project.keyDecision}</Detail>}
              <Detail title="Built with">{project.stack.join(", ")}</Detail>
            </dl>
          </More>
        </div>
      </div>
    </article>
  );
};
