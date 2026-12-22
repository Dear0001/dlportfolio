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

/** One arrow in a state diagram. Positions are in the drawing's 760-wide space. */
export type StateTransition = {
  /** State names, or the group's label for an arrow that applies to every state inside it. */
  from: string;
  to: string;
  /** Written out on phones and for screen readers. */
  label: string;
  points: [number, number][];
  /** The label as drawn, broken into lines. Leave out when the arrow needs none. */
  drawn?: { x: number; y: number; anchor?: "start" | "middle" | "end"; lines: string[] };
};

/** The states something moves through, drawn as a state diagram. */
export type StateMachine = {
  title: string;
  summary: string;
  height: number;
  /** `start`: how something enters here from outside. `end`: a final state. */
  states: { name: string; x: number; y: number; start?: string; end?: boolean }[];
  /** A dashed frame around states that share an arrow. */
  group: { label: string; x: number; y: number; w: number; h: number };
  transitions: StateTransition[];
  notes?: string[];
};

export type StageTile = { text: string; sub?: string; tone?: "done" | "active" | "waiting" };

/** Something processed or checked stage by stage. */
export type StageFlow = {
  title: string;
  summary: string;
  stages: { name: string; detail: string; tiles: StageTile[]; /** Built but not deployed; drawn dashed. */ planned?: boolean }[];
  /** Language code when tiles show characters of a script, which are then drawn large. */
  glyphs?: string;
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
  lifecycle?: StateMachine;
  stages?: StageFlow;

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
