"use client";

import Image from "next/image";
import type { FocusEvent } from "react";
import { ImageFrame } from "@/components/shared/ImageFrame";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Photo } from "@/data/photography";

interface PictureProps {
  /** Its place in the 3D bay, see world/pictures.ts. */
  name: "lead" | "left" | "right" | "portrait";
  photo: Photo;
  sizes: string;
  className?: string;
  imageClassName?: string;
}

/**
 * A picture that opens larger when chosen. In the 3D world the button lies over
 * the picture standing in the water; everywhere else it is the picture.
 */
export const Picture = ({ name, photo, sizes, className, imageClassName }: PictureProps) => {
  // Tabbing to a picture that is still under water brings the page to it.
  const comeUp = (event: FocusEvent<HTMLButtonElement>) => {
    if (!event.currentTarget.hasAttribute("data-away")) return;
    event.currentTarget.closest("[data-stop]")?.scrollIntoView({ block: "center" });
  };

  return (
    <Dialog>
      <div className={className}>
        <DialogTrigger data-picture={name} onFocus={comeUp} className="group block w-full cursor-zoom-in text-left">
          <ImageFrame photo image={photo} sizes={sizes} className="h-full" imageClassName={imageClassName} />
          <span className="sr-only">Enlarge</span>
        </DialogTrigger>
      </div>
      <DialogContent className="w-auto max-w-[94vw] gap-0 border-0 bg-transparent p-0 text-white shadow-none sm:rounded-none [&>button]:-top-10 [&>button]:right-0 [&>button]:p-2">
        <DialogTitle className="sr-only">Picture</DialogTitle>
        <DialogDescription className="sr-only">{photo.alt}</DialogDescription>
        <Image
          src={photo.src}
          alt=""
          width={photo.width}
          height={photo.height}
          sizes="94vw"
          quality={85}
          className="h-auto max-h-[84svh] w-auto max-w-full"
        />
      </DialogContent>
    </Dialog>
  );
};
