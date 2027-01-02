import Image from "next/image";
import { cn } from "@/lib/utils";

export interface FrameImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

interface ImageFrameProps {
  image: FrameImage;
  sizes: string;
  /** Photographs get a higher quality than interface screenshots. */
  photo?: boolean;
  /** Opens up from the waterline when scrolled to. */
  reveal?: boolean;
  className?: string;
  imageClassName?: string;
}

/** A picture with its edges and shadow. Used for photographs and screenshots. */
export const ImageFrame = ({ image, sizes, photo, reveal, className, imageClassName }: ImageFrameProps) => (
  <div
    data-reveal={reveal ? "picture" : undefined}
    className={cn(
      "overflow-hidden shadow-[0_40px_80px_-40px_rgb(5_15_20/0.55)]",
      photo ? "stood rounded-[2px]" : "rounded-lg",
      className
    )}
  >
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      quality={photo ? 85 : 75}
      className={cn("h-full w-full object-cover", imageClassName)}
    />
  </div>
);
