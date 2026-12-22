import { secondarySkills, skillGroups } from "@/data/skills";
import { Section } from "@/components/shared/Section";
import type { SkillItem, SkillUse } from "@/types/common.types";
import { cn } from "@/lib/utils";

const useLabel: Record<SkillUse, string> = {
  production: "Used in production banking systems at FTB Bank",
  project: "Used in a project shown on this site",
};

const UseMark = ({ use }: { use: SkillUse }) => (
  <span
    aria-hidden="true"
    className={cn(
      "mr-1.5 inline-block h-2 w-2 -translate-y-[1px] rounded-full",
      use === "production" ? "bg-primary" : "border-[1.5px] border-primary"
    )}
  />
);

const SkillList = ({ items, className }: { items: SkillItem[]; className?: string }) => (
  <ul className={cn("flex flex-wrap gap-x-5 gap-y-1.5", className)}>
    {items.map((item) => (
      <li key={item.name} className={cn(!item.use && "text-muted-foreground")}>
        {item.use && <UseMark use={item.use} />}
        {item.name}
        {item.use && (
          <span className="sr-only">
            {item.use === "production" ? " (used in production)" : " (used in projects)"}
          </span>
        )}
      </li>
    ))}
  </ul>
);

export const TechnicalSkills = () => (
  <Section
    id="skills"
    title="Technical skills"
    intro="Ordered by how central they are to my work, and marked by where I've used them."
  >
    <ul className="mb-8 space-y-1.5 text-sm text-muted-foreground">
      {(Object.keys(useLabel) as SkillUse[]).map((use) => (
        <li key={use}>
          <UseMark use={use} />
          {useLabel[use]}
        </li>
      ))}
      <li>
        <span aria-hidden="true" className="mr-1.5 inline-block w-2" />
        Unmarked: training, coursework or self-study
      </li>
    </ul>

    <dl className="divide-y border-y">
      {skillGroups.map((group) => (
        <div key={group.title} className="grid gap-2 py-5 sm:grid-cols-8 sm:gap-6">
          <dt className="font-semibold sm:col-span-3">{group.title}</dt>
          <dd className="sm:col-span-5">
            <SkillList items={group.items} className="text-[15px]" />
          </dd>
        </div>
      ))}
      <div className="grid gap-2 py-5 sm:grid-cols-8 sm:gap-6">
        <dt className="text-sm font-medium text-muted-foreground sm:col-span-3">
          Also worked with
        </dt>
        <dd className="sm:col-span-5">
          <SkillList items={secondarySkills} className="text-sm" />
        </dd>
      </div>
    </dl>
  </Section>
);
