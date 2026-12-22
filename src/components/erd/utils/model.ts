import type { ErdEntity, ErdLayout, ErdRelation, ResolvedRelation } from "../types";
import { relationEnds } from "./cardinality";

const squash = (s: string) => s.toLowerCase().replace(/_/g, "");

/**
 * Works out where each relation's line ends (the parent's primary key row and
 * the child's foreign key row) and its cardinality. Throws on a relation that
 * names an unknown table or column, so a typo fails the build instead of
 * drawing a wrong diagram.
 */
export function resolveRelations(entities: ErdEntity[], relations: ErdRelation[]): ResolvedRelation[] {
  const byName = new Map(entities.map((e) => [e.name, e]));
  const seen = new Map<string, number>();

  return relations.map((rel) => {
    const parent = byName.get(rel.from);
    const child = byName.get(rel.to);
    if (!parent || !child) throw new Error(`ERD relation ${rel.from} -> ${rel.to}: unknown table`);

    const pk = parent.fields.find((f) => f.key?.includes("pk"));
    const fks = child.fields.filter((f) => f.key?.includes("fk"));
    // courses -> course_id, User -> userId
    const stem = squash(rel.from).replace(/s$/, "");
    const fk = rel.fk
      ? child.fields.find((f) => f.name === rel.fk)
      : (fks.find((f) => squash(f.name).startsWith(stem)) ?? (fks.length === 1 ? fks[0] : undefined));
    if (rel.fk && !fk) throw new Error(`ERD relation ${rel.from} -> ${rel.to}: no field ${rel.fk}`);

    // Two relations between the same tables get distinct ids.
    const base = `${rel.from}.${pk?.name ?? ""}->${rel.to}.${fk?.name ?? ""}`;
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);

    return {
      id: n ? `${base}#${n}` : base,
      from: rel.from,
      to: rel.to,
      fromAnchor: pk ? `${parent.name}.${pk.name}` : parent.name,
      toAnchor: fk ? `${child.name}.${fk.name}` : child.name,
      fromField: pk?.name,
      toField: fk?.name,
      ...relationEnds(rel, fk),
      label: rel.label,
    };
  });
}

/** Grid cell (1-based) of each entity named in the layout. */
export function placeEntities(entities: ErdEntity[], layout: ErdLayout) {
  const names = new Set(entities.map((e) => e.name));
  const place = new Map<string, { column: number; row: number }>();
  layout.forEach((row, r) =>
    row.forEach((name, c) => {
      if (!name) return;
      if (!names.has(name)) throw new Error(`ERD layout: unknown table ${name}`);
      place.set(name, { column: c + 1, row: r + 1 });
    }),
  );
  for (const name of names) if (!place.has(name)) throw new Error(`ERD layout: table ${name} is not placed`);
  return { place, columns: Math.max(...layout.map((row) => row.length)) };
}
