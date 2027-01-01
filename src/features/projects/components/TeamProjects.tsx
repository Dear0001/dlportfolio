import Link from "next/link";
import type { Project } from "../types/project.types";
import { ProjectActions } from "./ProjectActions";
import { ProjectStatus } from "./ProjectStatus";

/** Work built with other people: told in type, side by side. */
export const TeamProjects = ({ projects }: { projects: Project[] }) => (
  <div data-tone="dark" className="dusk border-t bg-background text-foreground">
    <div className="shell py-20 md:py-28">
      <h3 data-reveal className="text-xl font-semibold text-muted-foreground">
        Team projects
      </h3>
      <div data-reveal-stagger className="mt-10 grid gap-16 lg:grid-cols-2 lg:gap-10">
        {projects.map((project) => (
          <article key={project.slug} className="flex flex-col">
            <h4 className="display text-4xl md:text-5xl">
              <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-primary">
                {project.name}
              </Link>
            </h4>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
              <ProjectStatus status={project.status} />
              <span className="text-sm text-muted-foreground">{project.context}</span>
            </div>
            <p className="mt-5 max-w-[46ch] text-lg leading-relaxed">{project.summary}</p>
            <ul className="mt-5 max-w-[52ch] space-y-1.5 text-[15px] leading-relaxed text-muted-foreground">
              {project.contribution.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="mb-6 mt-5 max-w-[52ch] text-[15px] leading-relaxed">{project.stack.join(", ")}</p>
            <div className="mt-auto">
              <ProjectActions project={project} />
            </div>
          </article>
        ))}
      </div>
    </div>
  </div>
);
