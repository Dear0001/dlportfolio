import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { Project } from "../types/project.types";
import { hostOf } from "../utils/hostOf";
import { QuickPreview } from "./QuickPreview";

export const ProjectActions = ({ project }: { project: Project }) => (
  <div className="flex flex-wrap items-center gap-x-7 gap-y-1 text-[15px]">
    <Link
      href={`/projects/${project.slug}`}
      className="my-1 inline-flex min-h-11 items-center rounded-md bg-primary px-5 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
    >
      Explore project
      <span className="sr-only">: {project.name}</span>
    </Link>
    <QuickPreview project={project} />
    {project.url && (
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 py-2 underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
      >
        {hostOf(project.url)}
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    )}
  </div>
);
