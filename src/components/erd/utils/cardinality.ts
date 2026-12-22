import type { EndCardinality, ErdField, ErdRelation, ResolvedRelation } from "../types";

/**
 * Cardinality as a foreign key actually enforces it.
 *
 * Parent end (rows of `from` per child row): exactly one, or zero or one when
 * the foreign key is nullable. Many to many has no single FK, so it is many.
 *
 * Child end (rows of `to` per parent row): a foreign key cannot force a
 * parent to have children, so the minimum is always zero; the maximum is one
 * when the FK is unique ("1 to 1"), otherwise many.
 */
export function relationEnds(
  rel: ErdRelation,
  fk: ErdField | undefined,
): { parentEnd: EndCardinality; childEnd: EndCardinality } {
  if (rel.cardinality === "many to many") {
    return { parentEnd: { min: 0, max: "N" }, childEnd: { min: 0, max: "N" } };
  }
  return {
    parentEnd: { min: fk?.nullable ? 0 : 1, max: 1 },
    childEnd: { min: 0, max: rel.cardinality === "1 to 1" ? 1 : "N" },
  };
}

/** "1", "0..1", "0..N" or "1..N". */
export const formatEnd = ({ min, max }: EndCardinality) => (min === max ? "1" : `${min}..${max}`);

const words: Record<string, string> = {
  "1": "exactly one",
  "0..1": "zero or one",
  "0..N": "zero or many",
  "1..N": "one or many",
};

/** "zero or many", for screen readers and tooltips. */
export const describeEnd = (end: EndCardinality) => words[formatEnd(end)];

/** All four end kinds, in the order a legend lists them. */
export const END_KINDS: EndCardinality[] = [
  { min: 1, max: 1 },
  { min: 0, max: 1 },
  { min: 1, max: "N" },
  { min: 0, max: "N" },
];

/** "Each orders row references exactly one users row; each users row has zero or many orders rows." */
export const relationSentence = (r: ResolvedRelation) =>
  `Each ${r.to} row references ${describeEnd(r.parentEnd)} ${r.from} row${r.parentEnd.min === 0 ? " (the foreign key is nullable)" : ""}; ` +
  `each ${r.from} row has ${describeEnd(r.childEnd)} ${r.to} row${r.childEnd.max === "N" ? "s" : ""}.`;

/** "orders.buyer_id → users.id": the foreign key and the key it points at. */
export const keyPath = (r: ResolvedRelation) =>
  `${r.to}${r.toField ? `.${r.toField}` : ""} → ${r.from}${r.fromField ? `.${r.fromField}` : ""}`;
