import { cn } from "@/lib/utils";
import type { EndCardinality, ResolvedRelation } from "./types";
import type { Route } from "./utils/routing";
import { roundedPath } from "./utils/geometry";

/**
 * One relationship line and its crow's-foot ends. No hooks, so the legend
 * (a server component) can reuse the markers.
 *
 * Information engineering notation, read at each end:
 *   max one:  a bar          max many: a crow's foot
 *   min one:  a second bar   min zero: a circle
 */

export type RelationState = "default" | "lit" | "dim";

/** Draws the cardinality marks for one end. `out` is +1 when the line leaves to the right. */
export const CardinalityMarker = ({ x, y, out, end }: { x: number; y: number; out: 1 | -1; end: EndCardinality }) => {
  const at = (d: number) => x + out * d;
  const many = end.max === "N";
  const max = many ? `M${at(12)},${y} L${x},${y - 6} M${at(12)},${y} L${x},${y + 6}` : `M${at(8)},${y - 6} V${y + 6}`;
  const minBar = end.min === 1 ? ` M${at(many ? 16 : 14)},${y - 6} V${y + 6}` : "";
  return (
    <>
      <path d={max + minBar} strokeLinecap="round" />
      {end.min === 0 && <circle cx={at(many ? 18 : 17)} cy={y} r={3.5} className="fill-card" />}
    </>
  );
};

export const ERDRelationship = ({
  relation,
  route,
  state,
  hovered,
}: {
  relation: ResolvedRelation;
  route: Route;
  state: RelationState;
  hovered: boolean;
}) => {
  const pts = route.points;
  const d = roundedPath(pts, 7);
  const first = pts[0];
  const last = pts[pts.length - 1];
  return (
    <g
      className={cn(
        "fill-none transition-[opacity,stroke] duration-150 motion-reduce:transition-none",
        state === "lit" ? "stroke-primary" : "stroke-muted-foreground",
        state === "dim" && "opacity-25",
      )}
      strokeWidth={hovered ? 2.5 : state === "lit" ? 2 : 1.5}
    >
      <path d={d} strokeLinejoin="round" strokeDasharray={route.fallback ? "4 3" : undefined} />
      <CardinalityMarker x={first.x} y={first.y} out={route.sourceSide === "right" ? 1 : -1} end={relation.parentEnd} />
      <CardinalityMarker x={last.x} y={last.y} out={route.targetSide === "right" ? 1 : -1} end={relation.childEnd} />
      {/* Wide, invisible hit area so the thin line is easy to hover and tap. */}
      <path
        d={d}
        data-erd-relation={relation.id}
        stroke="transparent"
        strokeWidth={14}
        className="cursor-pointer"
        style={{ pointerEvents: "stroke" }}
      />
    </g>
  );
};
