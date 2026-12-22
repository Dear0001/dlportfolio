import { CardinalityMarker } from "./ERDRelationship";
import type { ResolvedRelation } from "./types";
import { describeEnd, END_KINDS, formatEnd } from "./utils/cardinality";

/**
 * Notation key: only the line ends this diagram uses, always in the same
 * order, plus the key badges. Server-rendered and passed into the canvas.
 */
export const ERDLegend = ({ relations }: { relations: ResolvedRelation[] }) => {
  const used = new Set(relations.flatMap((r) => [formatEnd(r.parentEnd), formatEnd(r.childEnd)]));
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-muted-foreground">
      {END_KINDS.filter((end) => used.has(formatEnd(end))).map((end) => (
        <li key={formatEnd(end)} className="flex items-center gap-2 whitespace-nowrap">
          {/* A line meeting a table edge (the short upright on the right). */}
          <svg aria-hidden="true" width="40" height="14" className="fill-none stroke-muted-foreground" strokeWidth="1.5">
            <path d="M0,7 H38" />
            <path d="M39,0 V14" className="stroke-border" strokeWidth="2" />
            <CardinalityMarker x={38} y={7} out={-1} end={end} />
          </svg>
          <span>
            <span className="font-mono text-foreground">{formatEnd(end)}</span> {describeEnd(end)}
          </span>
        </li>
      ))}
      <li className="flex items-center gap-1.5 whitespace-nowrap">
        <span className="rounded-sm bg-primary px-1 font-mono text-[10px] font-medium uppercase text-primary-foreground">pk</span>
        primary key
      </li>
      <li className="flex items-center gap-1.5 whitespace-nowrap">
        <span className="rounded-sm border border-primary/40 px-1 font-mono text-[10px] font-medium uppercase text-primary">fk</span>
        foreign key
      </li>
    </ul>
  );
};
