import { skillGroups } from "@/data/skills";
import { Section } from "@/components/shared/Section";
import type { SkillUse } from "@/types/common.types";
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

export const TechnicalSkills = () => (
  <Section
    id="skills"
    title="Technical skills"
    intro="Grouped by where they sit in a system, and marked by where I've used them."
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
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[15px]">
              {group.items.map((item) => (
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
          </dd>
        </div>
      ))}
    </dl>
  </Section>
);
