import { experience } from "@/data/experience";
import { Section } from "@/components/shared/Section";

export const Experience = () => (
  <Section id="experience" title="Professional experience">
    <article>
      <header className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h3 className="font-display text-2xl font-semibold">
            {experience.title}
          </h3>
          <p className="mt-1 text-muted-foreground">
            {experience.company}, {experience.department}
          </p>
        </div>
        <p className="text-sm text-muted-foreground sm:text-right">
          {experience.period}
        </p>
      </header>

      <p className="mt-6 max-w-[62ch] text-[17px] leading-[1.7]">
        {experience.summary}
      </p>

      <div className="mt-10 grid gap-8 sm:grid-cols-3">
        {experience.groups.map((group) => (
          <div key={group.title} className="border-t-2 border-foreground pt-4">
            <h4 className="font-semibold">{group.title}</h4>
            <ul className="mt-3 space-y-2.5 text-[15px] leading-snug text-muted-foreground">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="mt-10 text-sm text-muted-foreground">{experience.note}</p>
    </article>
  </Section>
);
