import { skillGroups } from "@/data/skills";
import { Section } from "@/components/shared/Section";

const ProductionMark = () => (
  <span
    aria-hidden="true"
    className="mr-1.5 inline-block h-1.5 w-1.5 -translate-y-[2px] rounded-full bg-primary"
  />
);

export const TechnicalSkills = () => (
  <Section
    id="skills"
    title="Technical skills"
    intro="Grouped by where they sit in a system."
  >
    <p className="mb-8 text-sm text-muted-foreground">
      <ProductionMark />
      Used in production banking systems at FTB Bank
    </p>

    <dl className="divide-y border-y">
      {skillGroups.map((group) => (
        <div key={group.title} className="grid gap-2 py-5 sm:grid-cols-8 sm:gap-6">
          <dt className="font-semibold sm:col-span-3">{group.title}</dt>
          <dd className="sm:col-span-5">
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[15px]">
              {group.items.map((item) => (
                <li key={item.name}>
                  {item.production && <ProductionMark />}
                  {item.name}
                  {item.production && (
                    <span className="sr-only"> (used in production)</span>
                  )}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  </Section>
);
