export type ProjectStatus = "Live" | "In development" | "Completed";

export type ProjectScreenshot = {
  /** Path under /public, e.g. "/images/projects/dltyping/lesson.png". */
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
};

export type Project = {
  slug: string;
  name: string;
  status: ProjectStatus;
  context: string; // personal product, team project, role
  url?: string;
  /** Public source repository, if there is one. */
  repo?: string;
  summary: string;
  overview: string;
  features?: string[];
  architecture?: string;
  contribution: string[];
  stack: string[];
  /** Real problems met while building it and how they were solved. */
  challenges?: { title: string; text: string }[];
  /** Engineering choices and the reason for each. */
  decisions?: { title: string; text: string }[];
  /** Large homepage screenshot. Without one the project is shown as text. */
  cover?: ProjectScreenshot;
  /** A second screen that stands behind the cover on the homepage. */
  secondScreen?: ProjectScreenshot;
  /** The product's own colours on the homepage, as HSL channels. */
  world?: { surface: string; accent: string; tone: "light" | "dark" };
  /** The engineering decision worth knowing first. */
  keyDecision?: string;
  screenshots?: ProjectScreenshot[];
  note?: string;
};
