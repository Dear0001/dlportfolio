import { ImageFrame } from "@/components/shared/ImageFrame";
import { about, profile, quickFacts } from "@/data/profile";

export const AboutMe = () => (
  <section id="about" aria-labelledby="about-title" className="scroll-mt-16">
    <div className="shell grid gap-12 py-20 md:py-32 lg:grid-cols-12 lg:gap-10">
      <div data-reveal className="lg:col-span-4">
        {/* Multiply lets the studio's white backdrop take on the morning behind it. */}
        <div className="max-w-sm bg-[linear-gradient(to_top,hsl(var(--glow)),hsl(var(--sky)))] lg:sticky lg:top-28 lg:max-w-none">
          <ImageFrame
            photo
            image={{
              src: "/images/profile/phea-dalen.webp",
              alt: `Portrait of ${profile.name}`,
              width: 621,
              height: 800,
            }}
            sizes="(min-width: 1024px) 420px, 384px"
            className="shadow-none"
            imageClassName="mix-blend-multiply"
          />
        </div>
      </div>

      <div className="min-w-0 lg:col-span-7 lg:col-start-6">
        <h2 data-reveal id="about-title" className="display text-4xl md:text-6xl">
          About me
        </h2>
        <p data-reveal className="mt-8 max-w-[38ch] text-2xl font-medium leading-snug md:text-[2rem] md:leading-[1.3]">
          {about.belief}
        </p>

        <div data-reveal-stagger className="mt-14 space-y-10">
          {about.parts.map((part) => (
            <div key={part.title} className="grid gap-2 border-t pt-6 sm:grid-cols-7 sm:gap-8">
              <h3 className="font-semibold sm:col-span-2">{part.title}</h3>
              <p className="max-w-[60ch] leading-[1.7] text-muted-foreground sm:col-span-5">{part.text}</p>
            </div>
          ))}
        </div>

        <dl data-reveal className="mt-14 grid gap-x-8 gap-y-5 border-t pt-6 text-[15px] sm:grid-cols-2">
          {quickFacts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm text-muted-foreground">{fact.label}</dt>
              <dd className="mt-1">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  </section>
);
