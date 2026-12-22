/**
 * Data an ERD is drawn from. Kept free of any one project's content: case
 * studies (or anything else) supply entities, relations and a layout grid,
 * and the shared ERD components draw them.
 */

export type ErdField = {
  name: string;
  type?: string;
  key?: "pk" | "fk" | "pk fk";
  /**
   * The column accepts NULL. Only meaningful on a foreign key: it makes the
   * parent end of the relation "zero or one" instead of "exactly one".
   */
  nullable?: boolean;
};

export type ErdEntity = {
  name: string;
  fields: ErdField[];
  note?: string;
};

export type ErdRelation = {
  /** The referenced (parent) table. */
  from: string;
  /** The referencing (child) table, which holds the foreign key. */
  to: string;
  /**
   * Read as "from <cardinality> to", e.g. "1 to many". "1 to 1" means the
   * foreign key is unique (or is the child's primary key).
   */
  cardinality: "1 to 1" | "1 to many" | "many to many";
  label?: string;
  /**
   * The foreign key on `to` that points at `from`, where the line ends.
   * Leave out when its name follows the parent (courses -> course_id).
   */
  fk?: string;
};

/** Rows of entity names, top to bottom; "" leaves a cell empty. */
export type ErdLayout = string[][];

/** How many rows one end of a relation can have: min..max. */
export type EndCardinality = { min: 0 | 1; max: 1 | "N" };

/** A relation with its line ends and notation worked out, ready to draw. */
export type ResolvedRelation = {
  id: string;
  from: string;
  to: string;
  /** data-erd-anchor of the parent's key row, or of its header. */
  fromAnchor: string;
  /** data-erd-anchor of the child's foreign key row, or of its header. */
  toAnchor: string;
  /** Column names for the tooltip, when known. */
  fromField?: string;
  toField?: string;
  /** How many parent rows one child row points at (drawn at the parent). */
  parentEnd: EndCardinality;
  /** How many child rows one parent row has (drawn at the child). */
  childEnd: EndCardinality;
  label?: string;
};
