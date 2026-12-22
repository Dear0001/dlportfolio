import Image from "next/image";
import { about, quickFacts, profile } from "@/data/profile";
import { Section } from "@/components/shared/Section";

export const AboutMe = () => (
  <Section id="about" title="About me">
    <div className="grid gap-10 lg:grid-cols-8">
      <div className="space-y-5 text-[17px] leading-[1.7] lg:col-span-5">
        {about.map((paragraph) => (
          <p key={paragraph.slice(0, 24)} className="max-w-[62ch]">
            {paragraph}
          </p>
        ))}

        <dl className="mt-8 grid gap-x-8 gap-y-5 border-t pt-6 text-[15px] sm:grid-cols-2">
          {quickFacts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm text-muted-foreground">{fact.label}</dt>
              <dd className="mt-1">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="lg:col-span-3">
        <Image
          src="/images/profile/phea-dalen.webp"
          alt={`Portrait of ${profile.name}`}
          width={720}
          height={900}
          sizes="(min-width: 1024px) 360px, 320px"
          className="aspect-[4/5] w-full max-w-xs rounded-md object-cover lg:max-w-none"
        />
      </div>
    </div>
  </Section>
);
