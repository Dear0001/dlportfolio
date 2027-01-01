import type { Chapter } from "@/types/common.types";

/** The five chapters, in page order. Names match `data-chapter` in the page. */
export const chapters: Chapter[] = [
  { name: "entrance", id: "top", label: "Entrance" },
  {
    name: "journey",
    id: "journey",
    label: "Journey",
    sections: [{ id: "about", label: "About me" }],
  },
  {
    name: "engineering",
    id: "experience",
    label: "Engineering",
    sections: [
      { id: "skills", label: "Skills" },
      { id: "education", label: "Education" },
      { id: "approach", label: "Approach" },
    ],
  },
  { name: "projects", id: "projects", label: "Projects" },
  { name: "destination", id: "contact", label: "Contact" },
];

/** The chapter a section belongs to. */
export const chapterOf = (id: string) =>
  chapters.find((c) => c.id === id || c.sections?.some((section) => section.id === id))?.name ?? null;
