import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DiagramTier } from "../../types/caseStudy.types";

/**
 * Layered system diagram: tiers stacked top to bottom, each connector labelled
 * with how one tier talks to the next. Plain HTML, so it reflows on phones,
 * stays selectable and reads in order with a screen reader.
 */
export const ArchitectureDiagram = ({ tiers, title }: { tiers: DiagramTier[]; title: string }) => (
  <figure className="rounded-md border bg-card p-4 sm:p-6">
    <ol aria-label={title} className="space-y-0">
      {tiers.map((tier, index) => (
        <li key={tier.label}>
          <div className="grid gap-3 sm:grid-cols-[8.5rem_1fr] sm:items-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              {tier.label}
            </p>
            <ul className="flex flex-wrap gap-3">
              {tier.nodes.map((node) => (
                <li
                  key={node.name}
                  className={cn(
                    "min-w-[10rem] flex-1 rounded border bg-background px-3.5 py-2.5",
                    node.optional && "border-dashed bg-transparent",
                  )}
                >
                  <span className="block text-[15px] font-semibold leading-snug">{node.name}</span>
                  {node.detail && (
                    <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">
                      {node.detail}
                    </span>
                  )}
                  {node.optional && <span className="sr-only"> (optional or not deployed)</span>}
                </li>
              ))}
            </ul>
          </div>

          {index < tiers.length - 1 && (
            <div className="grid sm:grid-cols-[8.5rem_1fr]" aria-hidden={!tier.link}>
              <span className="hidden sm:block" />
              <div className="flex items-center gap-2 py-2.5 pl-4 text-primary">
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                {tier.link && (
                  <span className="font-mono text-[12px] text-muted-foreground">
                    <span className="sr-only">Connects down by: </span>
                    {tier.link}
                  </span>
                )}
              </div>
            </div>
          )}
        </li>
      ))}
    </ol>
  </figure>
);
