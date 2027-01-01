import { education } from "@/data/education";
import { Section } from "@/components/shared/Section";

const formatHours = (hours: number) => hours.toLocaleString("en-US");

export const EducationArchive = () => {
  const { degree, training } = education;

  return (
    <Section id="education" title="Education and training">
      <article>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3 className="font-display text-2xl font-semibold">{degree.school}</h3>
          <p className="text-sm text-muted-foreground">{degree.period}</p>
        </div>
        <p className="mt-1">{degree.program}</p>
        <p className="mt-1 text-sm text-muted-foreground">{degree.detail}</p>
      </article>

      <article className="mt-14 border-t pt-10">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3 className="font-display text-2xl font-semibold">{training.school}</h3>
          <p className="text-sm text-muted-foreground">2024</p>
        </div>
        <p className="mt-1">{training.program}</p>

        <p className="mt-10 flex flex-col gap-3 lg:flex-row lg:items-baseline lg:gap-6">
          <span className="display text-[clamp(4.5rem,15vw,13rem)] leading-[0.85] tabular-nums">
            {formatHours(training.totalHours)}
          </span>
          <span className="max-w-[16ch] text-lg text-muted-foreground">
            training hours across two programs
          </span>
        </p>

        {/* Proportional bar: each stage's share of the total hours */}
        <div className="mt-6 flex h-3 w-full overflow-hidden rounded-sm" aria-hidden="true">
          {training.stages.map((stage, i) => (
            <div
              key={stage.name}
              className={i === 0 ? "bg-primary" : "bg-primary/45"}
              style={{ width: `${(stage.hours / training.totalHours) * 100}%` }}
            />
          ))}
        </div>
        <ol className="mt-4 grid gap-4 sm:grid-cols-2">
          {training.stages.map((stage, i) => (
            <li key={stage.name} className="flex gap-3">
              <span
                aria-hidden="true"
                className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-sm ${i === 0 ? "bg-primary" : "bg-primary/45"}`}
              />
              <div>
                <p className="font-medium">{stage.name}</p>
                <p className="text-sm text-muted-foreground">
                  {stage.dates}, {formatHours(stage.hours)} hours
                </p>
              </div>
            </li>
          ))}
        </ol>

        <h4 className="mt-10 font-semibold">What the training covered</h4>
        <dl className="mt-4 grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {training.topics.map((topic) => (
            <div key={topic.title} className="border-t pt-3">
              <dt className="text-[15px] font-medium">{topic.title}</dt>
              <dd className="mt-1 text-[15px] leading-relaxed text-muted-foreground">
                {topic.items.join(", ")}
              </dd>
            </div>
          ))}
        </dl>
      </article>
    </Section>
  );
};
