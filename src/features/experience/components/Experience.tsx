import { experience } from "@/data/experience";
import { More } from "@/components/shared/More";
import { cn } from "@/lib/utils";

/** Where each part of the role is seen from in the 3D chamber, in order. */
const stops = ["services", "data", "support"];

/** How much of each part is said at once; the rest opens on request. */
const SHOWN = 2;

/*
  One screen for each part of the system. With 3D, the structure being described
  stands beside the words, or above them on a narrow screen; everywhere else
  this is a plain sequence.
*/
export const Experience = () => (
  <section
    id="experience"
    aria-labelledby="experience-title"
    className="scroll-mt-16 lg:overflow-x-clip lg:scroll-mt-0 lg:[text-shadow:0_0_20px_hsl(var(--background)/0.9)]"
  >
    <div className="shell py-20 md:py-28 lg:py-0">
      <div data-stop="gateway" className="live:flex live:min-h-[100svh] live:items-end live:pb-[7svh] lg:flex lg:min-h-[100svh] lg:items-center">
        <header data-reveal-stagger className="shaded lg:w-[44%]">
          <h2 id="experience-title" className="display text-4xl md:text-6xl lg:text-[clamp(3rem,4.5vw,4.25rem)]">
            Professional experience
          </h2>
          <div className="mt-8">
            <h3 className="text-xl font-semibold">{experience.title}</h3>
            <p className="mt-1 text-foreground/80">{experience.industry}</p>
            <p className="mt-1 text-foreground/80">{experience.period}</p>
          </div>
          <p className="mt-8 max-w-[44ch] text-lg leading-relaxed lg:text-xl lg:leading-relaxed">{experience.summary}</p>
        </header>
      </div>

      <ol>
        {experience.groups.map((group, i) => (
          <li
            key={group.title}
            data-stop={stops[i]}
            className={cn(
              "mt-16 live:mt-[35svh] live:flex live:min-h-[100svh] live:items-end live:pb-[7svh] lg:mt-[45svh] lg:flex lg:min-h-[100svh] lg:items-center motion-reduce:lg:mt-0",
              // The databases stand to port, so the words change sides.
              i === 1 && "lg:justify-end"
            )}
          >
            <div data-reveal-stagger className="shaded w-full border-t border-foreground/25 pt-6 live:border-0 lg:w-[42%] lg:border-0 lg:pt-0">
              <h4 className="font-display text-2xl font-semibold leading-tight md:text-4xl">{group.title}</h4>
              <ul className="mt-6 space-y-3 text-[17px] leading-relaxed lg:text-lg lg:leading-relaxed">
                {group.items.slice(0, SHOWN).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {group.items.length > SHOWN && (
                <More label={`${group.items.length - SHOWN} more`} about={group.title}>
                  <ul className="space-y-3 text-[17px] leading-relaxed lg:text-lg lg:leading-relaxed">
                    {group.items.slice(SHOWN).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </More>
              )}
              {i === experience.groups.length - 1 && (
                <p className="mt-10 max-w-[52ch] text-sm text-foreground/75">{experience.note}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
