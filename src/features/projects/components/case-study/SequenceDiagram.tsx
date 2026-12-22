import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { SequenceFlow, SequenceStep } from "../../types/caseStudy.types";

/**
 * Sequence diagram drawn with CSS grid: one column per participant, a lifeline
 * down each column's centre, one row per message. Every step is also written
 * out as text, which is what phones and screen readers get; the drawing is
 * shown from md up and hidden from assistive technology.
 */

const Arrowhead = ({ left }: { left: boolean }) => (
  <span
    aria-hidden="true"
    className={cn(
      "h-0 w-0 shrink-0 border-y-[4.5px] border-y-transparent",
      left ? "border-r-[8px] border-r-current" : "border-l-[8px] border-l-current",
    )}
  />
);

const StepDrawing = ({
  step,
  number,
  columns,
  indexOf,
}: {
  step: SequenceStep;
  number: number;
  columns: CSSProperties;
  indexOf: (name: string) => number;
}) => {
  const from = indexOf(step.from);
  const to = indexOf(step.to);
  const start = Math.min(from, to);
  const span = Math.abs(to - from) + 1;
  const label = (
    <span className="bg-card px-1 [box-decoration-break:clone]">
      <span className="mr-1 font-mono text-[11px] text-muted-foreground">{number}</span>
      {step.label}
    </span>
  );

  // Work done inside one participant: a box on its lifeline.
  if (from === to) {
    return (
      <div aria-hidden="true" className="relative hidden py-1.5 md:grid" style={columns}>
        <p
          className="mx-2 rounded border border-dashed bg-card px-2 py-1 text-center text-[13px] leading-snug"
          style={{ gridColumn: `${start + 1} / span 1` }}
        >
          {label}
        </p>
      </div>
    );
  }

  const left = to < from;
  return (
    <div aria-hidden="true" className="relative hidden py-1.5 md:grid" style={columns}>
      {/* Percentage margins on a grid item resolve against its grid area, so
          50% / span lands each end on a lifeline. */}
      <div
        className={cn(step.reply ? "text-muted-foreground" : "text-primary")}
        style={{ gridColumn: `${start + 1} / span ${span}`, marginInline: `calc(50% / ${span})` }}
      >
        <p className="px-2 text-center text-[13px] leading-snug text-foreground">{label}</p>
        <div className={cn("mt-1 flex items-center", left && "flex-row-reverse")}>
          <span className={cn("flex-1 border-t-[1.5px] border-current", step.reply && "border-dashed")} />
          <Arrowhead left={left} />
        </div>
      </div>
    </div>
  );
};

export const SequenceDiagram = ({ flow }: { flow: SequenceFlow }) => {
  const names = flow.participants.map((p) => p.name);
  const indexOf = (name: string) => {
    const i = names.indexOf(name);
    if (i === -1) throw new Error(`Sequence "${flow.title}": unknown participant "${name}"`);
    return i;
  };
  const columns: CSSProperties = { gridTemplateColumns: `repeat(${names.length}, minmax(0, 1fr))` };

  return (
    <figure className="rounded-md border bg-card p-4 sm:p-6">
      <figcaption className="sr-only">{flow.title}, step by step</figcaption>

      <div className="relative">
        {/* Lifelines */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:grid" style={columns}>
          {names.map((name) => (
            <span key={name} className="mx-auto w-px bg-border" />
          ))}
        </div>

        {/* Participants */}
        {/* No grid gap here: columns must line up with the lifelines and arrows. */}
        <div aria-hidden="true" className="relative mb-3 hidden md:grid" style={columns}>
          {flow.participants.map((p) => (
            <div key={p.name} className="mx-1.5 rounded border bg-background px-2 py-2 text-center">
              <span className="block text-[14px] font-semibold leading-snug">{p.name}</span>
              {p.detail && (
                <span className="mt-0.5 block text-[12px] leading-snug text-muted-foreground">{p.detail}</span>
              )}
            </div>
          ))}
        </div>

        <ol className="relative space-y-3 md:space-y-0">
          {flow.steps.map((step, i) => (
            <li key={i}>
              {/* Text form: visible on phones, read by screen readers everywhere. */}
              <div className="md:sr-only">
                <p className="font-mono text-[12px] text-muted-foreground">
                  {String(i + 1).padStart(2, "0")} · {step.from}
                  {step.to !== step.from && (
                    <>
                      {" "}
                      <span aria-hidden="true">→</span>
                      <span className="sr-only">{step.reply ? "replies to" : "to"}</span> {step.to}
                      {step.reply && <span aria-hidden="true"> (reply)</span>}
                    </>
                  )}
                </p>
                <p className="text-[15px] leading-snug">{step.label}</p>
              </div>
              <StepDrawing step={step} number={i + 1} columns={columns} indexOf={indexOf} />
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
};
