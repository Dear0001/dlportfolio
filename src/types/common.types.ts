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

export interface SkillItem {
  name: string;
  /** Used in production banking systems at FTB Bank. */
  production?: boolean;
}

export interface SkillGroup {
  title: string;
  items: SkillItem[];
}
