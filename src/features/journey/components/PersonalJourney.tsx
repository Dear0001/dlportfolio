import { journey } from "@/data/photography";
import { Picture } from "./Picture";

/*
  Each [data-stop] is where the camera pauses on its way through the bay. With
  3D the pictures stand in the water and these blocks only make room for them;
  everywhere else the same pictures sit in the page.
*/
export const PersonalJourney = () => (
  <section aria-labelledby="journey-title">
    <div
      data-stop="picture"
      className="shell grid content-center gap-10 pb-10 pt-28 live:min-h-[100svh] live:content-between live:pb-[20svh] lg:min-h-[100svh] lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-0"
    >
      <div data-reveal-stagger className="lg:col-span-5">
        <h2 id="journey-title" className="display text-[clamp(2.75rem,5.6vw,5.125rem)]">
          {journey.title}
        </h2>
        <p className="mt-6 max-w-[32ch] text-lg font-medium leading-relaxed lg:mt-8 lg:text-xl lg:leading-relaxed">
          {journey.text}
        </p>
      </div>
      <Picture
        name="lead"
        photo={journey.lead}
        sizes="(min-width: 1024px) 55vw, 100vw"
        className="lg:col-span-7"
      />
    </div>

    <div
      data-stop="pair"
      className="shell flex items-start gap-4 pb-24 live:mt-[35svh] live:min-h-[100svh] live:items-center sm:gap-8 lg:mt-[45svh] lg:min-h-[100svh] lg:items-center lg:justify-between lg:pb-0"
    >
      <Picture name="left" photo={journey.left} sizes="(min-width: 1024px) 32vw, 45vw" className="w-[42%] lg:w-[30%]" />
      <Picture
        name="right"
        photo={journey.right}
        sizes="(min-width: 1024px) 40vw, 55vw"
        className="mt-16 w-[58%] lg:mt-0 lg:w-[40%]"
      />
    </div>
  </section>
);
