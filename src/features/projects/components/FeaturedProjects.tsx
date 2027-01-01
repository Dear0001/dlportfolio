import { ecosystem } from "@/data/ecosystem";
import { projects } from "../data/projects";
import { ProjectScene } from "./ProjectScene";
import { TeamProjects } from "./TeamProjects";

const own = projects.filter((p) => ecosystem.products.includes(p.slug));
const team = projects.filter((p) => !ecosystem.products.includes(p.slug));

export const FeaturedProjects = () => (
  <section id="projects" aria-labelledby="projects-title">
    {/* Open to the sky: this is where the sun goes down. */}
    <div data-window className="shell flex min-h-[70svh] flex-col justify-start pb-24 pt-28 lg:min-h-[92svh] lg:pt-36">
      <h2 data-reveal id="projects-title" className="display text-[clamp(2.75rem,8.4vw,8rem)]">
        Featured projects
      </h2>
      <p data-reveal className="mt-8 max-w-[54ch] text-lg leading-relaxed lg:text-xl lg:leading-relaxed">
        {ecosystem.intro}
      </p>
    </div>

    {own.map((project, i) => (
      <ProjectScene key={project.slug} project={project} mirrored={i % 2 === 1} />
    ))}
    <TeamProjects projects={team} />
  </section>
);
