import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StageFlow, StageTile } from "../../types/caseStudy.types";

/**
 * Something passing through stages, top to bottom, with tiles showing what
 * each stage does to it or refuses. Plain HTML, so it reflows on phones and
 * reads in order with a screen reader.
 */

const tone: Record<NonNullable<StageTile["tone"]>, string> = {
  done: "border-primary bg-primary text-primary-foreground",
  active: "border-primary",
  waiting: "border-dashed text-muted-foreground",
};

export const StageDiagram = ({ flow }: { flow: StageFlow }) => (
  <figure className="rounded-md border bg-card p-4 sm:p-6">
    <ol aria-label={flow.title}>
      {flow.stages.map((stage, i) => (
        <li key={stage.name}>
          <div className={cn("grid gap-3 rounded border bg-background p-3.5 sm:grid-cols-[14rem_1fr] sm:gap-6 sm:p-4", stage.planned && "border-dashed bg-transparent")}>
            <div>
              <p className="flex items-baseline gap-2 text-[15px] font-semibold leading-snug">
                <span aria-hidden="true" className="font-mono text-[11px] font-normal text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {stage.name}
              </p>
              {stage.planned && <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em]">Not deployed yet</p>}
              <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{stage.detail}</p>
            </div>
            <ul className="flex flex-wrap content-center items-stretch gap-2">
              {stage.tiles.map((tile) => (
                <li key={tile.text} className={cn("flex flex-col justify-center rounded border bg-card px-2.5 py-1.5", flow.glyphs && "min-w-[4.25rem] text-center", tile.tone && tone[tile.tone])}>
                  <span lang={flow.glyphs} className={flow.glyphs ? "text-xl leading-relaxed" : "text-[13px] leading-snug"}>
                    {tile.text}
                  </span>
                  {tile.sub && <span className={cn("font-mono text-[11px]", tile.tone !== "done" && "text-muted-foreground")}>{tile.sub}</span>}
                </li>
              ))}
            </ul>
          </div>
          {i < flow.stages.length - 1 && <ArrowDown aria-hidden="true" className="my-2 ml-4 h-4 w-4 text-primary" />}
        </li>
      ))}
    </ol>
  </figure>
);
