import { ERDCanvas } from "./ERDCanvas";
import { ERDEntity } from "./ERDEntity";
import { ERDLegend } from "./ERDLegend";
import type { ErdEntity, ErdLayout, ErdRelation } from "./types";
import { describeEnd, formatEnd, keyPath } from "./utils/cardinality";
import { placeEntities, resolveRelations } from "./utils/model";

/**
 * The one ERD component every case study (and anything else) uses. Server
 * component: it checks the data, renders the table cards and the text list,
 * and hands the cards to the interactive canvas, which draws the lines.
 *
 * The relationships are also listed in words, for screen readers and for
 * anyone who prefers reading to tracing lines.
 */
export const ERDViewer = ({
  entities,
  relations,
  layout,
  title = "Entity relationship diagram",
}: {
  entities: ErdEntity[];
  relations: ErdRelation[];
  /** Rows of entity names; "" leaves a cell empty. */
  layout: ErdLayout;
  title?: string;
}) => {
  const resolved = resolveRelations(entities, relations);
  const { place, columns } = placeEntities(entities, layout);

  return (
    <div className="space-y-6">
      <ERDCanvas relations={resolved} columns={columns} title={title} legend={<ERDLegend relations={resolved} />}>
        {entities.map((entity) => {
          const at = place.get(entity.name)!;
          return <ERDEntity key={entity.name} entity={entity} column={at.column} row={at.row} />;
        })}
      </ERDCanvas>

      <div>
        <h4 className="text-sm font-semibold">Relationships</h4>
        <ul className="mt-2 grid gap-x-8 gap-y-1.5 text-[14px] sm:grid-cols-2">
          {resolved.map((r) => (
            <li key={r.id} className="flex flex-wrap items-baseline gap-x-2" title={keyPath(r)}>
              <span className="font-mono">{r.from}</span>
              <span aria-hidden="true" className="font-mono text-[12px] text-primary">
                {formatEnd(r.parentEnd)} ── {formatEnd(r.childEnd)}
              </span>
              <span className="sr-only">
                {describeEnd(r.parentEnd)} to {describeEnd(r.childEnd)}
              </span>
              <span className="font-mono">{r.to}</span>
              {r.label && <span className="text-muted-foreground">({r.label})</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
