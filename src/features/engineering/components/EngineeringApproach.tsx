import { approach } from "@/data/approach";
import { Section } from "@/components/shared/Section";

export const EngineeringApproach = () => (
  <Section
    id="approach"
    title="Engineering approach"
    intro="What I pay attention to when I design and build software."
  >
    <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
      {approach.map((item) => (
        <div key={item.title} className="border-t pt-4">
          <dt className="font-semibold">{item.title}</dt>
          <dd className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
            {item.text}
          </dd>
        </div>
      ))}
    </dl>
  </Section>
);
