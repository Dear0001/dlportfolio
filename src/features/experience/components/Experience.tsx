import { experience } from "@/data/experience";

export const Experience = () => (
  <section id="experience" aria-labelledby="experience-title" className="scroll-mt-16 border-t">
    <div className="shell py-20 md:py-32">
      <header className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
        <h2 data-reveal id="experience-title" className="display text-4xl md:text-6xl lg:col-span-7 lg:text-7xl">
          Professional experience
        </h2>
        <div data-reveal className="lg:col-span-4 lg:col-start-9">
          <h3 className="text-xl font-semibold">{experience.title}</h3>
          <p className="mt-1 text-muted-foreground">{experience.industry}</p>
          <p className="mt-1 text-muted-foreground">{experience.period}</p>
        </div>
      </header>

      <p data-reveal className="mt-12 max-w-[52ch] text-xl leading-relaxed md:text-2xl md:leading-relaxed lg:mt-16">
        {experience.summary}
      </p>

      {/* One line from the start of the role to now, drawn as you read down it. */}
      <div className="relative mt-16 pl-8 md:mt-24 lg:pl-0">
        <span
          aria-hidden="true"
          data-draw
          className="absolute bottom-0 left-0 top-2 w-px origin-top bg-primary lg:left-[41.666%]"
        />
        <ol className="space-y-16 md:space-y-24">
          {experience.groups.map((group) => (
            <li key={group.title} data-reveal className="relative grid gap-5 lg:grid-cols-12 lg:gap-10">
              <span
                aria-hidden="true"
                className="absolute -left-8 top-3 h-[9px] w-[9px] -translate-x-1/2 rounded-full bg-primary lg:left-[41.666%]"
              />
              <h4 className="font-display text-2xl font-semibold leading-tight md:text-4xl lg:col-span-5 lg:pr-12 lg:text-right">
                {group.title}
              </h4>
              <ul className="space-y-3 text-[17px] leading-relaxed lg:col-span-6 lg:col-start-6 lg:pl-8">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>

      <p className="mt-16 text-sm text-muted-foreground">{experience.note}</p>
    </div>
  </section>
);
