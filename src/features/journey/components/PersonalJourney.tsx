import { journey } from "@/data/photography";
import { PhotographyGallery } from "./PhotographyGallery";

export const PersonalJourney = () => (
  <section id="journey" aria-labelledby="journey-title" className="scroll-mt-0">
    <div className="shell grid gap-6 pb-14 pt-28 lg:grid-cols-12 lg:items-end lg:pb-0 lg:pt-36">
      <h2 data-reveal id="journey-title" className="display text-[clamp(2.75rem,8.4vw,8rem)] lg:col-span-8">
        {journey.title}
      </h2>
      <p data-reveal className="max-w-[34ch] text-lg leading-relaxed lg:col-span-4 lg:pb-3 lg:text-xl lg:leading-relaxed">
        {journey.text}
      </p>
    </div>
    <PhotographyGallery />
  </section>
);
