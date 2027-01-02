import { closing } from "@/data/photography";
import { StillBoatButton } from "@/features/journey/components/BoatJourney";

/** The closing words, standing in the sunrise between the columns. */
export const ClosingScene = () => {
  const [curiosity, building] = closing;
  return (
    <section
      aria-label="Closing thought"
      data-stop="arrival"
      className="shell flex min-h-[80svh] justify-center pb-16 live:min-h-[115svh] pt-[16svh] text-center lg:min-h-[100svh] lg:pt-[20svh]"
    >
      <p className="display text-[clamp(1.55rem,7vw,2.5rem)] lg:text-[clamp(1.9rem,3.3vw,3.4rem)] leading-[1.1] lg:leading-[1.08]">
        <span data-reveal className="mx-auto block max-w-[15em]">
          {curiosity}
        </span>{" "}
        <span data-reveal className="mx-auto mt-[0.45em] block max-w-[17em]">
          {building}
        </span>
        <span className="mt-6 block font-sans text-base font-medium leading-normal tracking-normal">
          <StillBoatButton ending />
        </span>
      </p>
    </section>
  );
};
