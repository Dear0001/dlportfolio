"use client";

import { useState } from "react";
import type { Project } from "../types/project.types";
import { ProjectDetailModal } from "./ProjectDetailModal";

/** Opens a project's summary in a dialog without leaving the page. */
export const QuickPreview = ({ project }: { project: Project }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="py-2 underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
      >
        Quick preview
        <span className="sr-only">: {project.name}</span>
      </button>
      <ProjectDetailModal project={open ? project : null} onClose={() => setOpen(false)} />
    </>
  );
};
