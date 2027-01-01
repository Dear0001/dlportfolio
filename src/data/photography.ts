// Cartoon versions of real photographs, in public/images/journey. Do not add
// places, dates or stories that the pictures themselves do not show.

export interface Photo {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Where the sea's horizon crosses the picture, from the top (0 to 1). */
  horizon: number;
}

export const journey = {
  title: "Beyond the Screen",
  text: "Technology is a major part of my journey, but there is always more to discover beyond the screen.",
  lead: {
    src: "/images/journey/image-2.jpeg",
    alt: "Cartoon of Phea Dalen in a black sweatshirt with an astronaut on it, looking to the side, with the sea and low islands behind",
    width: 1248,
    height: 831,
    horizon: 0.533,
  },
  second: {
    src: "/images/journey/image-1.jpeg",
    alt: "Cartoon of Phea Dalen in a black hoodie on a seaside promenade, giving two thumbs up",
    width: 831,
    height: 1248,
    horizon: 0.525,
  },
} satisfies { title: string; text: string; lead: Photo; second: Photo };

export const closing = {
  /** Split in two so the halves can sit side by side above the photograph. */
  message: ["Every journey begins with curiosity.", "Mine continues through building, learning and creating."],
  photo: {
    src: "/images/journey/image-3.jpeg",
    alt: "Cartoon of Phea Dalen in a striped shirt and black face mask, holding the straps of a backpack on a tree-lined path",
    width: 1024,
    height: 1024,
  },
} satisfies { message: [string, string]; photo: Omit<Photo, "horizon"> };
