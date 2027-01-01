/** A titled piece of text, used for facts, principles and ownership areas. */
export interface LabelValue {
  label: string;
  value: string;
}

export interface TitledText {
  title: string;
  text: string;
}

export interface NavItem {
  /** id of the section element the link scrolls to */
  id: string;
  label: string;
}

/** A chapter of the homepage. `id` is where its link lands. */
export interface Chapter extends NavItem {
  name: string;
  sections?: NavItem[];
}

/**
 * Where a skill has been used, strongest first:
 * - professional: in my professional work
 * - project: in a project shown on this site (see its stack)
 * Leave it unset for training, coursework or self-study.
 */
export type SkillUse = "professional" | "project";

export interface SkillItem {
  name: string;
  use?: SkillUse;
}

export interface SkillGroup {
  title: string;
  items: SkillItem[];
}
