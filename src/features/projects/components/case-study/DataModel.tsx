import type { ErdEntity, ErdField, ErdRelation } from "../../types/caseStudy.types";

const KeyBadge = ({ field }: { field: ErdField }) =>
  field.key ? (
    <span className="mr-1.5 inline-flex gap-0.5">
      {field.key.split(" ").map((k) => (
        <abbr
          key={k}
          title={k === "pk" ? "Primary key" : "Foreign key"}
          className={
            k === "pk"
              ? "rounded-sm bg-primary px-1 font-mono text-[10px] font-medium uppercase text-primary-foreground no-underline"
              : "rounded-sm border border-primary/40 px-1 font-mono text-[10px] font-medium uppercase text-primary no-underline"
          }
        >
          {k}
        </abbr>
      ))}
    </span>
  ) : null;

const symbol: Record<ErdRelation["cardinality"], string> = {
  "1 to 1": "1 ── 1",
  "1 to many": "1 ──< n",
  "many to many": "n >──< n",
};

/** Entity cards plus a list of relations: a readable ERD that needs no layout engine. */
export const DataModel = ({ entities, relations }: { entities: ErdEntity[]; relations: ErdRelation[] }) => (
  <div className="space-y-6">
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {entities.map((entity) => (
        <li key={entity.name} className="overflow-hidden rounded-md border bg-card">
          <p className="border-b bg-secondary/60 px-3.5 py-2 font-mono text-[13px] font-medium">
            {entity.name}
          </p>
          <ul className="divide-y text-[13px]">
            {entity.fields.map((field) => (
              <li key={field.name} className="flex items-baseline justify-between gap-3 px-3.5 py-1.5">
                <span className="font-mono">
                  <KeyBadge field={field} />
                  {field.name}
                </span>
                {field.type && (
                  <span className="text-right text-[12px] text-muted-foreground">{field.type}</span>
                )}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>

    <div>
      <h4 className="text-sm font-semibold">Relationships</h4>
      <ul className="mt-2 grid gap-x-8 gap-y-1.5 text-[14px] sm:grid-cols-2">
        {relations.map((r) => (
          <li key={`${r.from}-${r.to}`} className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-mono">{r.from}</span>
            <span aria-hidden="true" className="font-mono text-[12px] text-primary">
              {symbol[r.cardinality]}
            </span>
            <span className="sr-only">{r.cardinality}</span>
            <span className="font-mono">{r.to}</span>
            {r.label && <span className="text-muted-foreground">({r.label})</span>}
          </li>
        ))}
      </ul>
    </div>
  </div>
);
