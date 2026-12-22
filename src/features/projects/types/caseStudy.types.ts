import type { ProjectScreenshot } from "./project.types";

/**
 * Engineering case study detail. Kept apart from `Project` so the homepage's
 * client components never bundle it: only the server-rendered case study page
 * imports `data/caseStudies.ts`.
 */

/** One box in an architecture tier. */
export type DiagramNode = {
  name: string;
  /** Technology or a few words on its job. */
  detail?: string;
  /** Optional or not yet deployed parts are drawn dashed. */
  optional?: boolean;
};

/** A horizontal layer of the system, drawn top to bottom. */
export type DiagramTier = {
  label: string;
  nodes: DiagramNode[];
  /** How this tier talks to the next one down (drawn on the connector). */
  link?: string;
};

export type ErdField = {
  name: string;
  type?: string;
  key?: "pk" | "fk" | "pk fk";
};

export type ErdEntity = {
  name: string;
  fields: ErdField[];
  note?: string;
};

export type ErdRelation = {
  from: string;
  to: string;
  /** Read as "from <cardinality> to", e.g. "1 to many". */
  cardinality: "1 to 1" | "1 to many" | "many to many";
  label?: string;
};

export type Endpoint = {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "WS";
  path: string;
  note: string;
};

export type TitledText = { title: string; text: string };

export type CaseStudy = {
  /** 1. Overview: the main screenshot, shown under the header. */
  hero: ProjectScreenshot;
  /** Quick facts shown beside the overview, e.g. { label: "Migrations", value: "47" }. */
  facts: { label: string; value: string }[];

  /** 2. Problem statement and objectives. */
  problem: string;
  objectives: string[];

  /** 3. Role and engineering ownership. */
  role: string;
  ownership: string[];

  /** 4. System architecture. */
  architecture: { summary: string; tiers: DiagramTier[]; notes?: string[] };

  /** 5. Database design. */
  data: {
    summary: string;
    entities: ErdEntity[];
    relations: ErdRelation[];
    notes?: string[];
  };

  /** 6. API design and implementation decisions. */
  api: { summary: string; endpoints: Endpoint[]; decisions: TitledText[] };

  /** 7. Technical challenges and how they were solved. */
  challenges: TitledText[];

  /** 8. Testing, deployment and CI/CD. */
  delivery: {
    testing: string[];
    /** Pipeline stages in run order. */
    pipeline: { stage: string; steps: string[] }[];
    deployment: string[];
  };

  /** 9. Results, lessons learned and future improvements. */
  results: string[];
  lessons: string[];
  next: string[];

  /** Further screenshots, after the overview. */
  gallery?: ProjectScreenshot[];
};
