import { ImageFrame } from "@/components/shared/ImageFrame";
import { journey, type Photo } from "@/data/photography";
import { scenes } from "@/components/scene/scenes";
import { cn } from "@/lib/utils";

/*
  On wide screens the gallery holds still for a moment while the photographs
  slide up until their horizon meets the one in the world behind them. Each is
  hung from that line, so the sea runs straight through the frames.
*/
const line = scenes.overcast.horizonY * 100;

const Hung = ({
  photo,
  units,
  travel,
  sizes,
  className,
}: {
  photo: Photo;
  /** Height in --u, the gallery's own unit. */
  units: number;
  travel: number;
  sizes: string;
  className?: string;
}) => (
  <div
    data-settle={travel}
    className={cn("lg:mt-[var(--hang)] lg:h-[var(--tall)] lg:w-auto", className)}
    style={
      {
        "--tall": `calc(var(--u) * ${units})`,
        "--hang": `calc(${line}svh - var(--u) * ${units * photo.horizon})`,
        aspectRatio: `${photo.width} / ${photo.height}`,
      } as React.CSSProperties
    }
  >
    <ImageFrame photo image={photo} sizes={sizes} className="h-full" />
  </div>
);

export const PhotographyGallery = () => (
  <div data-settle-stage className="lg:h-[190svh]">
    <div className="flex flex-col gap-5 px-5 pb-24 [--u:min(1svh,0.6vw)] sm:px-8 md:flex-row md:items-end md:gap-6 lg:sticky lg:top-0 lg:h-[100svh] lg:items-start lg:justify-center lg:gap-[calc(var(--u)*4)] lg:px-0 lg:pb-0">
      <Hung
        photo={journey.lead}
        units={62}
        travel={90}
        sizes="(min-width: 1024px) 60vw, (min-width: 768px) 65vw, 100vw"
        className="w-full md:w-[68%]"
      />
      <Hung
        photo={journey.second}
        units={72}
        travel={260}
        sizes="(min-width: 1024px) 32vw, (min-width: 768px) 32vw, 70vw"
        className="w-[72%] self-end md:w-[30%]"
      />
    </div>
  </div>
);
