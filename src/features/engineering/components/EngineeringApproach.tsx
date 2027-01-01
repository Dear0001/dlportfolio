import { ArrowDown, ArrowRight } from "lucide-react";
import { approach, requestPath } from "@/data/approach";
import { Section } from "@/components/shared/Section";

/** A still diagram: what gets checked as a request moves through a service. */
const RequestPath = () => (
  <figure className="mb-12">
    <figcaption className="text-sm text-muted-foreground">
      What I check as a request moves through a service
    </figcaption>
    <ol className="mt-4 flex flex-col gap-2 lg:flex-row lg:items-stretch">
      {requestPath.map((step, i) => (
        <li key={step.title} className="flex flex-1 flex-col gap-2 lg:flex-row lg:items-center">
          {i > 0 && (
            <>
              <ArrowDown className="ml-4 h-4 w-4 shrink-0 text-primary lg:hidden" aria-hidden="true" />
              <ArrowRight className="hidden h-4 w-4 shrink-0 text-primary lg:block" aria-hidden="true" />
            </>
          )}
          <div className="h-full flex-1 rounded-md border bg-card px-3 py-3">
            <p className="text-[15px] font-semibold">{step.title}</p>
            <p className="mt-1 text-sm leading-snug text-muted-foreground">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  </figure>
);

export const EngineeringApproach = () => (
  <Section
    id="approach"
    title="Engineering approach"
    intro="What I pay attention to when I design and build software."
  >
    <RequestPath />
    <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
      {approach.map((item) => (
        <div key={item.title} className="border-t pt-4">
          <dt className="font-semibold">{item.title}</dt>
          <dd className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{item.text}</dd>
        </div>
      ))}
    </dl>
  </Section>
);
