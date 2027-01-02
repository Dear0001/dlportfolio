import { ecosystem } from "@/data/ecosystem";
import { projects } from "../data/projects";
import { ProjectScene } from "./ProjectScene";
import { TeamProjects } from "./TeamProjects";

const own = projects.filter((p) => ecosystem.products.includes(p.slug));
const team = projects.filter((p) => !ecosystem.products.includes(p.slug));

/*
  An exhibition hall with a room for each project, in this order. The 3D rooms
  in world/gallery.ts follow it, with stages alternating sides.
*/
export const FeaturedProjects = () => (
  <section id="projects" aria-labelledby="projects-title">
    <div data-stop="exhibition" className="shell flex min-h-[70svh] items-center py-24 live:min-h-[100svh] live:items-end live:pb-[9svh] lg:min-h-[100svh]">
      <div data-reveal-stagger className="shaded lg:w-[44%]">
        <h2 id="projects-title" className="display text-[clamp(2.75rem,5.6vw,5.125rem)]">
          Featured projects
        </h2>
        <p className="mt-8 max-w-[46ch] text-lg leading-relaxed">{ecosystem.intro}</p>
      </div>
    </div>

    {own.map((project, i) => (
      <div key={project.slug} className="live:mt-[10svh] lg:mt-[10svh] motion-reduce:lg:mt-0">
        <ProjectScene project={project} mirrored={i % 2 === 1} />
      </div>
    ))}
    <TeamProjects projects={team} mirrored={own.length % 2 === 1} />
  </section>
);
