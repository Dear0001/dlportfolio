import { about, profile, quickFacts } from "@/data/profile";
import { Picture } from "@/features/journey/components/Picture";

const portrait = {
  src: "/images/profile/phea-dalen.webp",
  alt: `Portrait of ${profile.name}`,
  width: 621,
  height: 800,
};

/** The mist closes in, the portrait holds still and the words pass beside it. */
export const AboutMe = () => (
  <section id="about" aria-labelledby="about-title" className="scroll-mt-16 live:mt-[30svh] lg:mt-[35svh] lg:scroll-mt-0">
    <div className="shell grid gap-12 py-20 md:py-28 lg:grid-cols-12 lg:gap-10 lg:py-0">
      <div data-stop="about" className="live:flex live:min-h-[100svh] live:items-center live:justify-center lg:col-span-5 lg:h-[100svh]">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:items-center">
          <Picture
            name="portrait"
            photo={portrait}
            sizes="(min-width: 1024px) 480px, 384px"
            className="w-full max-w-sm bg-[linear-gradient(to_top,hsl(var(--glow)),hsl(var(--sky)))] lg:max-w-[min(26rem,56svh)]"
            imageClassName="mix-blend-multiply"
          />
        </div>
      </div>

      <div className="min-w-0 lg:col-span-6 lg:col-start-7 lg:pb-[30svh]">
        <div className="lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center">
          <h2 data-reveal id="about-title" className="display text-4xl md:text-6xl">
            About me
          </h2>
          <p data-reveal className="mt-8 max-w-[38ch] text-2xl font-medium leading-snug md:text-[2rem] md:leading-[1.3]">
            {about.belief}
          </p>
        </div>

        <div className="mt-14 space-y-10 lg:mt-0 lg:space-y-14">
          {about.parts.map((part) => (
            <div data-reveal key={part.title} className="border-t border-foreground/25 pt-5">
              <h3 className="font-display text-xl font-semibold">{part.title}</h3>
              <p className="mt-3 max-w-[58ch] text-[17px] leading-[1.7]">{part.text}</p>
            </div>
          ))}
        </div>

        <dl data-stop="about-end" className="mt-14 grid gap-x-8 gap-y-5 border-t border-foreground/25 pt-6 text-[15px] sm:grid-cols-2">
          {quickFacts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm text-foreground/90">{fact.label}</dt>
              <dd className="mt-1 font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  </section>
);
