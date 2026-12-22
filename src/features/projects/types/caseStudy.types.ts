import type { ErdEntity, ErdLayout, ErdRelation } from "@/components/erd/types";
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
  /** Optional or not yet deployed parts are drawn dashed. Say which one in `detail`. */
  optional?: boolean;
};

/** A horizontal layer of the system, drawn top to bottom. */
export type DiagramTier = {
  label: string;
  nodes: DiagramNode[];
  /** How this tier talks to the next one down (drawn on the connector). */
  link?: string;
};

/** ERD shapes live with the shared ERD components; re-exported for case study data. */
export type { ErdEntity, ErdField, ErdLayout, ErdRelation } from "@/components/erd/types";

export type Endpoint = {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "WS";
  path: string;
  note: string;
};

export type TitledText = { title: string; text: string };

/** One message in a sequence diagram. `from` and `to` name participants. */
export type SequenceStep = {
  from: string;
  /** The same as `from` for work a participant does on its own. */
  to: string;
  label: string;
  /** A response to an earlier call, drawn dashed. */
  reply?: boolean;
};

/** A request or processing flow, drawn as a sequence diagram. */
export type SequenceFlow = {
  title: string;
  summary: string;
  /** Left to right, in the order they first act. */
  participants: { name: string; detail?: string }[];
  steps: SequenceStep[];
  notes?: string[];
};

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

  /** 5. Key request and processing flows, as sequence diagrams. */
  flows: SequenceFlow[];

  /** 6. Database design. */
  data: {
    summary: string;
    entities: ErdEntity[];
    relations: ErdRelation[];
    /** Where each table sits in the diagram: rows of entity names, "" for an empty cell. */
    layout: ErdLayout;
    notes?: string[];
  };

  /** 7. API design and implementation decisions. */
  api: { summary: string; endpoints: Endpoint[]; decisions: TitledText[] };

  /** 8. Technical challenges and how they were solved. */
  challenges: TitledText[];

  /** 9. Testing, deployment and CI/CD. */
  delivery: {
    testing: string[];
    /** Pipeline stages in run order. */
    pipeline: { stage: string; steps: string[] }[];
    deployment: string[];
  };

  /** 10. Results, lessons learned and future improvements. */
  results: string[];
  lessons: string[];
  next: string[];

  /** Further screenshots, after the overview. */
  gallery?: ProjectScreenshot[];
};
