import Link from "next/link";
import type { CSSProperties } from "react";
import { ImageFrame } from "@/components/shared/ImageFrame";
import { cn } from "@/lib/utils";
import type { Project } from "../types/project.types";
import { ProjectActions } from "./ProjectActions";
import { ProjectStatus } from "./ProjectStatus";

const Detail = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="border-t border-foreground/25 pt-4">
    <dt className="font-semibold">{title}</dt>
    <dd className="mt-2 text-[15px] leading-relaxed text-foreground/80">{children}</dd>
  </div>
);

/**
 * One product in its own surroundings: its colours, its name at full size and
 * its real screens standing in space. `mirrored` swaps the sides.
 */
export const ProjectScene = ({ project, mirrored }: { project: Project; mirrored?: boolean }) => {
  const { world, cover, secondScreen } = project;
  const tone = world?.tone ?? "dark";
  const titleId = `project-${project.slug}`;

  return (
    <article
      aria-labelledby={titleId}
      data-tone={tone}
      className={cn(
        "overflow-hidden bg-background text-foreground",
        tone === "dark" ? "dusk" : "day"
      )}
      style={
        world &&
        ({
          "--background": world.surface,
          "--primary": world.accent,
          "--ring": world.accent,
        } as CSSProperties)
      }
    >
      <div className="shell py-20 md:py-28 lg:py-32">
        <header className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-10">
          <h3 id={titleId} className="display text-[clamp(3rem,9.5vw,9rem)] lg:col-span-8">
            <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-primary">
              {project.name}
            </Link>
          </h3>
          <div className="lg:col-span-4 lg:pb-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <ProjectStatus status={project.status} className="text-foreground/80" />
              <span className="text-sm text-foreground/80">{project.context}</span>
            </div>
            <p className="mt-3 max-w-[40ch] text-lg leading-relaxed">{project.summary}</p>
          </div>
        </header>

        {cover && (
          <div className="relative mt-12 [perspective:1600px] md:mt-16 lg:mt-20">
            {secondScreen && (
              <div
                data-depth="46"
                className={cn(
                  "absolute top-[14%] hidden w-[46%] lg:block",
                  mirrored ? "left-0" : "right-0"
                )}
              >
                <ImageFrame image={secondScreen} sizes="42vw" className="opacity-90" />
              </div>
            )}
            <div
              data-tilt={mirrored ? "16" : "-16"}
              className={cn("relative lg:w-[68%]", mirrored && "lg:ml-auto")}
            >
              {/* Larger click target; out of the tab order because the title links to the same page. */}
              <Link href={`/projects/${project.slug}`} tabIndex={-1} className="group block">
                <ImageFrame
                  image={cover}
                  sizes="(min-width: 1440px) 920px, (min-width: 1024px) 65vw, 100vw"
                  imageClassName="transition-transform duration-500 ease-out-expo group-hover:scale-[1.015]"
                />
              </Link>
            </div>
          </div>
        )}

        <dl
          className={cn(
            "mt-12 grid gap-8 md:mt-16 md:grid-cols-3 md:gap-10",
            !cover && "lg:mt-20"
          )}
        >
          <Detail title="My part">
            <ul className="space-y-1.5">
              {project.contribution.slice(0, 3).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Detail>
          {project.architecture && <Detail title="Architecture">{project.architecture}</Detail>}
          <div className="space-y-8">
            {project.keyDecision && (
              <Detail title="Key engineering decision">{project.keyDecision}</Detail>
            )}
            <Detail title="Stack">{project.stack.join(", ")}</Detail>
          </div>
        </dl>

        <div className="mt-10">
          <ProjectActions project={project} />
        </div>
      </div>
    </article>
  );
};
