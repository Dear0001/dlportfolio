import type { ProjectStatus as Status } from "../types/project.types";
import { cn } from "@/lib/utils";

const dotColour: Record<Status, string> = {
  Live: "bg-status-live",
  "In development": "bg-status-progress",
  Completed: "bg-status-done",
};

export const ProjectStatus = ({ status, className }: { status: Status; className?: string }) => (
  <span className={cn("inline-flex items-center gap-1.5 text-sm text-muted-foreground", className)}>
    <span aria-hidden="true" className={cn("h-2 w-2 rounded-full", dotColour[status])} />
    {status}
  </span>
);
