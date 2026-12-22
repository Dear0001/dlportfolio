// Keep every claim here verifiable: no invented metrics, users or features.

export interface Ecosystem {
  intro: string;
  /** Project slugs, in display order. */
  products: string[];
}

export const ecosystem: Ecosystem = {
  intro:
    "DL Projects is my independent product work, done on my own time. I own each product end to end: what it is for, its architecture and data model, the UI and APIs, and its deployment and upkeep.",
  products: ["dltyping", "dlnova", "dltools", "dlkroya", "dlworkora"],
};
