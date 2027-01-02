import { secondarySkills, skillGroups } from "@/data/skills";
import { Section } from "@/components/shared/Section";
import type { SkillItem, SkillUse } from "@/types/common.types";
import { cn } from "@/lib/utils";

export const useLabel: Record<SkillUse, string> = {
  professional: "Used in my professional work",
  project: "Used in a project on this site",
};

export const UseMark = ({ use }: { use: SkillUse }) => (
  <span
    aria-hidden="true"
    className={cn(
      "mr-1.5 inline-block h-2 w-2 -translate-y-[1px] rounded-full",
      use === "professional" ? "bg-primary" : "border-[1.5px] border-primary"
    )}
  />
);

export const SkillList = ({ items, className }: { items: SkillItem[]; className?: string }) => (
  <ul className={cn("flex flex-wrap gap-x-5 gap-y-1.5", className)}>
    {items.map((item) => (
      <li key={item.name} className={cn(!item.use && "text-muted-foreground")}>
        {item.use && <UseMark use={item.use} />}
        {item.name}
        {item.use && (
          <span className="sr-only">
            {item.use === "professional" ? " (professional work)" : " (projects)"}
          </span>
        )}
      </li>
    ))}
  </ul>
);

export const TechnicalSkills = () => (
  <Section
    id="skills"
    title="Technical expertise"
    intro="Ordered by how central they are to my work, and marked by where I've used them."
  >
    <ul className="mb-8 flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-muted-foreground">
      {(Object.keys(useLabel) as SkillUse[]).map((use) => (
        <li key={use}>
          <UseMark use={use} />
          {useLabel[use]}
        </li>
      ))}
      <li>
        Unmarked: training or self-study
      </li>
    </ul>

    <dl className="skill-rows divide-y border-y">
      {skillGroups.map((group) => (
        <div key={group.title} className="grid gap-3 py-7 md:py-9 lg:grid-cols-12 lg:items-baseline lg:gap-10">
          <dt className="font-display text-2xl font-semibold leading-tight md:text-4xl lg:col-span-7">{group.title}</dt>
          <dd className="lg:col-span-5">
            <SkillList items={group.items} className="text-lg" />
          </dd>
        </div>
      ))}
      <div className="grid gap-3 py-7 md:py-9 lg:grid-cols-12 lg:gap-10">
        <dt className="text-muted-foreground lg:col-span-7">
          Also worked with
        </dt>
        <dd className="lg:col-span-5">
          <SkillList items={secondarySkills} className="text-[15px]" />
        </dd>
      </div>
    </dl>
  </Section>
);
