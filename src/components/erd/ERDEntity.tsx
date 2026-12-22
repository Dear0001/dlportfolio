import type { ErdEntity, ErdField } from "./types";

/**
 * One table card. Server-rendered; the canvas finds it and its rows through
 * the data attributes, and marks its highlight state in `data-erd-state`.
 */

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

export const ERDEntity = ({ entity, column, row }: { entity: ErdEntity; column: number; row: number }) => (
  <section
    aria-label={`Table ${entity.name}`}
    data-erd-entity={entity.name}
    tabIndex={0}
    className="relative w-60 cursor-pointer self-start overflow-hidden rounded-md border bg-background transition-[border-color,opacity,box-shadow] duration-150 hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 motion-reduce:transition-none data-[erd-state=dim]:opacity-40 data-[erd-state=on]:border-primary data-[erd-state=selected]:border-primary data-[erd-state=selected]:shadow-[0_0_0_3px_hsl(var(--primary)/0.18)]"
    style={{ gridColumn: column, gridRow: row }}
  >
    <p data-erd-anchor={entity.name} className="border-b bg-secondary/60 px-3.5 py-2 font-mono text-[13px] font-medium">
      {entity.name}
    </p>
    <ul className="divide-y text-[13px]">
      {entity.fields.map((field) => (
        <li
          key={field.name}
          data-erd-anchor={`${entity.name}.${field.name}`}
          className="flex items-baseline justify-between gap-3 px-3.5 py-1.5"
        >
          <span className="font-mono">
            <KeyBadge field={field} />
            {field.name}
          </span>
          {field.type && <span className="text-right text-[12px] text-muted-foreground">{field.type}</span>}
        </li>
      ))}
    </ul>
  </section>
);
