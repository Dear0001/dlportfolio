import type { Project } from "../types/project.types";
import { ProjectScene } from "./ProjectScene";

/** Work built with other people: the last two rooms. */
export const TeamProjects = ({ projects, mirrored }: { projects: Project[]; mirrored?: boolean }) => (
  <section aria-labelledby="team-projects-title">
    <div data-reveal className="shell flex items-center py-16 lg:min-h-[32svh]">
      <h3 id="team-projects-title" className="display text-3xl md:text-5xl">
        Team projects
      </h3>
    </div>
    {projects.map((project, i) => (
      <div key={project.slug} className="lg:mt-[10svh] lg:first-of-type:mt-0 motion-reduce:lg:mt-0">
        <ProjectScene project={project} heading="h4" mirrored={(i % 2 === 1) !== Boolean(mirrored)} />
      </div>
    ))}
  </section>
);
