import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MoreProps {
  label: string;
  /** What it is more of, for anyone hearing the label on its own. */
  about: string;
  className?: string;
  children: ReactNode;
}

/**
 * Detail that waits to be asked for. A plain <details>, so it works without
 * scripts and the browser's own find-in-page can open it.
 */
export const More = ({ label, about, className, children }: MoreProps) => (
  <details className={cn("more group/more mt-3", className)}>
    <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-[15px] font-medium text-primary [&::-webkit-details-marker]:hidden">
      <Plus
        aria-hidden="true"
        className="h-4 w-4 transition-transform duration-300 group-open/more:rotate-45"
      />
      {label}
      <span className="sr-only">: {about}</span>
    </summary>
    <div className="pb-1 pt-2">{children}</div>
  </details>
);
