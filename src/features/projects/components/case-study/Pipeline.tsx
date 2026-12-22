import type { CaseStudy } from "../../types/caseStudy.types";

type Stage = CaseStudy["delivery"]["pipeline"][number];

/** CI stages in run order, each with its steps. */
export const Pipeline = ({ stages }: { stages: Stage[] }) => (
  <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    {stages.map((stage, index) => (
      <li key={stage.stage} className="rounded-md border bg-card p-3.5">
        <p className="flex items-baseline gap-2">
          <span className="font-mono text-[11px] text-muted-foreground">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-[15px] font-semibold">{stage.stage}</span>
        </p>
        <ul className="mt-2 space-y-1">
          {stage.steps.map((step) => (
            <li key={step} className="font-mono text-[12.5px] text-muted-foreground">
              <span aria-hidden="true" className="mr-1.5 text-primary">›</span>
              {step}
            </li>
          ))}
        </ul>
      </li>
    ))}
  </ol>
);
