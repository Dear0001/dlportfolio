export type ProjectStatus = "Live" | "In development" | "Completed";

export type Project = {
  slug: string;
  name: string;
  status: ProjectStatus;
  context: string; // personal product, team project, role
  url?: string;
  summary: string;
  overview: string;
  features?: string[];
  architecture?: string;
  contribution: string[];
  stack: string[];
  note?: string;
};
