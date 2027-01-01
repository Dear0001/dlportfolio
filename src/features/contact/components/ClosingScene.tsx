import Image from "next/image";
import { closing } from "@/data/photography";

/**
 * The last picture. Its top edge fades into the sky behind the page, and the
 * message sits in that sky, above the trees, where it stays readable.
 */
export const ClosingScene = () => {
  const [curiosity, building] = closing.message;
  return (
    <section aria-label="Closing thought" className="relative overflow-hidden">
      <p className="relative z-10 grid gap-4 px-5 pt-10 font-display text-[1.7rem] font-semibold leading-[1.15] tracking-[-0.02em] text-[hsl(192_48%_9%)] sm:px-8 md:text-4xl lg:mx-auto lg:max-w-[90rem] lg:grid-cols-2 lg:gap-[22%] lg:px-12 lg:text-[clamp(2rem,3.1vw,3.1rem)] lg:leading-[1.1]">
        <span data-reveal className="max-w-[11em]">
          {curiosity}
        </span>
        <span data-reveal className="max-w-[12em] lg:mt-[0.5em] lg:justify-self-end">
          {building}
        </span>
      </p>
      <div className="relative -mt-10 h-[120vw] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_26%)] md:h-[80vw] lg:h-[min(66.6vw,112svh)]">
        <Image
          src={closing.photo.src}
          alt={closing.photo.alt}
          width={closing.photo.width}
          height={closing.photo.height}
          sizes="(min-width: 1024px) 100vw, 180vw"
          quality={85}
          className="h-full w-full object-cover object-top"
        />
      </div>
    </section>
  );
};
