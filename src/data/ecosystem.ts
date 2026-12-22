import type { TitledText } from "@/types/common.types";

// Keep every claim here verifiable: no invented metrics, users or features.

export interface Ecosystem {
  intro: string;
  /** Project slugs, in display order. */
  products: string[];
  ownership: TitledText[];
}

export const ecosystem: Ecosystem = {
  intro:
    "DL Projects is my independent product work: applications I design, build, deploy and maintain on my own time. It is where I practise the parts of engineering a single role doesn't always cover, from product decisions and architecture from scratch to deployment and long-term upkeep.",
  products: ["dltyping", "dlnova", "dltools", "dlkroya", "dlworkora"],
  ownership: [
    {
      title: "Product thinking",
      text: "Deciding what each product is for, who it serves and what to build next.",
    },
    {
      title: "Architecture",
      text: "Choosing the stack, data model and boundaries for each product from a blank page.",
    },
    {
      title: "Full-stack implementation",
      text: "Building the UI, APIs and database layers myself, end to end.",
    },
    {
      title: "Deployment",
      text: "Running live products on Vercel and managed PostgreSQL, and Docker Compose for local stacks.",
    },
    {
      title: "Maintenance",
      text: "Fixing bugs, updating dependencies and improving products after launch.",
    },
  ],
};
