"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { ERDControls } from "./ERDControls";
import { ERDRelationship, type RelationState } from "./ERDRelationship";
import type { ResolvedRelation } from "./types";
import { useZoomPan } from "./useZoomPan";
import { formatEnd, keyPath, relationSentence } from "./utils/cardinality";
import { labelPoint, type Rect } from "./utils/geometry";
import { routeAll, type Route } from "./utils/routing";

/** Half the distance between two different marks on one key row; each mark is 12px tall. */
const MARK_OFFSET = 7;

/**
 * Interactive ERD surface. The table cards arrive as server-rendered
 * children laid out on a CSS grid (the "world"); this measures them, routes
 * the relationship lines around them (utils/routing) and draws the lines
 * underneath. The world is panned and zoomed as one transformed layer, so
 * the measurements, and the routes, never change with the zoom.
 *
 * Hover (or focus) a table to trace its relationships, hover a line for its
 * details, click or tap either to pin the highlight.
 */

type Geometry = { w: number; h: number; rects: Record<string, Rect>; anchors: Record<string, number> };

/** Card boxes and row centres, in world pixels (independent of the current zoom). */
function measure(world: HTMLElement): Geometry {
  const origin = world.getBoundingClientRect();
  const k = origin.width / world.offsetWidth || 1;
  const rects: Record<string, Rect> = {};
  const anchors: Record<string, number> = {};
  world.querySelectorAll<HTMLElement>("[data-erd-entity]").forEach((el) => {
    const r = el.getBoundingClientRect();
    rects[el.dataset.erdEntity!] = {
      x: Math.round((r.left - origin.left) / k),
      y: Math.round((r.top - origin.top) / k),
      w: Math.round(r.width / k),
      h: Math.round(r.height / k),
    };
  });
  world.querySelectorAll<HTMLElement>("[data-erd-anchor]").forEach((el) => {
    const r = el.getBoundingClientRect();
    anchors[el.dataset.erdAnchor!] = Math.round(((r.top + r.height / 2 - origin.top) / k) * 2) / 2;
  });
  return { w: world.offsetWidth, h: world.offsetHeight, rects, anchors };
}

const sameGeometry = (a: Geometry | null, b: Geometry) => a !== null && JSON.stringify(a) === JSON.stringify(b);

const closestData = (target: EventTarget | null, attr: "erdEntity" | "erdRelation") => {
  if (!(target instanceof Element)) return null;
  const name = attr === "erdEntity" ? "data-erd-entity" : "data-erd-relation";
  return (target.closest(`[${name}]`) as HTMLElement | SVGElement | null)?.dataset[attr] ?? null;
};

export const ERDCanvas = ({
  relations,
  columns,
  title,
  legend,
  children,
}: {
  relations: ResolvedRelation[];
  columns: number;
  title: string;
  legend: ReactNode;
  children: ReactNode;
}) => {
  const frame = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const fullscreenButton = useRef<HTMLButtonElement>(null);

  const [geo, setGeo] = useState<Geometry | null>(null);
  const [full, setFull] = useState(false);
  const [hoverEntity, setHoverEntity] = useState<string | null>(null);
  const [hoverRel, setHoverRel] = useState<string | null>(null);
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);
  const [selectedRel, setSelectedRel] = useState<string | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null);

  /* ---------- measure and route ---------- */

  useEffect(() => {
    const el = world.current;
    if (!el) return;
    const update = () => {
      const next = measure(el);
      setGeo((prev) => (sameGeometry(prev, next) ? prev : next));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    let live = true;
    document.fonts?.ready.then(() => live && update());
    return () => {
      live = false;
      observer.disconnect();
    };
  }, []);

  const routes = useMemo(() => {
    if (!geo) return new Map<string, Route>();
    // A key referenced by both required and nullable foreign keys has two
    // different marks at its end. They leave the row on separate lines, since
    // drawn on the same point they would be unreadable.
    const minsAt = new Map<string, Set<number>>();
    for (const r of relations) minsAt.set(r.fromAnchor, (minsAt.get(r.fromAnchor) ?? new Set()).add(r.parentEnd.min));
    const requests = relations.flatMap((r) => {
      const source = geo.rects[r.from];
      const target = geo.rects[r.to];
      const sy = geo.anchors[r.fromAnchor];
      const ty = geo.anchors[r.toAnchor];
      if (!source || !target || sy === undefined || ty === undefined) return [];
      const mixed = minsAt.get(r.fromAnchor)!.size > 1;
      const offset = mixed ? (r.parentEnd.min === 0 ? -MARK_OFFSET : MARK_OFFSET) : 0;
      const bundle = mixed ? `${r.fromAnchor}:${r.parentEnd.min}` : r.fromAnchor;
      return [{ id: r.id, bundle, source: { rect: source, y: sy + offset }, target: { rect: target, y: ty } }];
    });
    return new Map(routeAll(Object.values(geo.rects), requests).map((route) => [route.id, route]));
  }, [geo, relations]);

  const content = useMemo(() => (geo ? { w: geo.w, h: geo.h } : null), [geo?.w, geo?.h]); // eslint-disable-line react-hooks/exhaustive-deps
  const zp = useZoomPan(viewport, content, full);

  /* ---------- highlight ---------- */

  const byId = useMemo(() => new Map(relations.map((r) => [r.id, r])), [relations]);
  const focusEntity = hoverEntity ?? selectedEntity;
  const focusRel = hoverRel ?? selectedRel;
  const lit = useMemo(() => {
    if (focusRel) return new Set([focusRel]);
    if (focusEntity) return new Set(relations.filter((r) => r.from === focusEntity || r.to === focusEntity).map((r) => r.id));
    return new Set<string>();
  }, [focusRel, focusEntity, relations]);
  const anyFocus = lit.size > 0 || focusEntity !== null;

  // Card states live on the server-rendered cards, so set them on the DOM.
  useEffect(() => {
    const el = world.current;
    if (!el) return;
    const on = new Set<string>();
    for (const id of lit) {
      const r = byId.get(id);
      if (r) on.add(r.from).add(r.to);
    }
    if (focusEntity) on.add(focusEntity);
    el.querySelectorAll<HTMLElement>("[data-erd-entity]").forEach((card) => {
      const name = card.dataset.erdEntity!;
      const state = name === selectedEntity ? "selected" : on.has(name) ? "on" : anyFocus ? "dim" : null;
      if (state) card.dataset.erdState = state;
      else delete card.dataset.erdState;
      if (name === selectedEntity) card.setAttribute("aria-current", "true");
      else card.removeAttribute("aria-current");
    });
  }, [lit, byId, focusEntity, selectedEntity, anyFocus]);

  const stateOf = (id: string): RelationState => (lit.has(id) ? "lit" : anyFocus ? "dim" : "default");

  /* ---------- fullscreen ---------- */

  useEffect(() => {
    if (!full) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const button = fullscreenButton.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      button?.focus();
    };
  }, [full]);

  /* ---------- pointer and keyboard ---------- */

  const clearSelection = () => {
    setSelectedEntity(null);
    setSelectedRel(null);
  };

  const onPointerOver = (e: ReactPointerEvent) => {
    if (e.pointerType === "touch" || zp.dragging) return; // touch selects on tap instead
    const rel = closestData(e.target, "erdRelation");
    setHoverEntity(closestData(e.target, "erdEntity"));
    setHoverRel(rel);
    if (rel) placeTip(e);
  };

  /** Tooltip spot beside the pointer, kept inside the viewport. */
  const placeTip = (e: ReactPointerEvent) => {
    const r = viewport.current?.getBoundingClientRect();
    if (r) setTip({ x: Math.max(8, Math.min(e.clientX - r.left + 14, r.width - 268)), y: e.clientY - r.top + 16 });
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    zp.handlers.onPointerMove(e);
    if (hoverRel) placeTip(e);
  };

  const onClick = (e: ReactMouseEvent) => {
    if (zp.consumeDrag()) return;
    const rel = closestData(e.target, "erdRelation");
    const entity = closestData(e.target, "erdEntity");
    if (rel) {
      setSelectedRel(rel === selectedRel ? null : rel);
      setSelectedEntity(null);
    } else if (entity) {
      setSelectedEntity(entity === selectedEntity ? null : entity);
      setSelectedRel(null);
    } else clearSelection();
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLElement>) => {
    const entity = closestData(e.target, "erdEntity");
    if (entity && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      setSelectedEntity(entity === selectedEntity ? null : entity);
      setSelectedRel(null);
    } else if (e.key === "Escape" && !full) {
      clearSelection();
    } else if (e.key === "Tab" && full && frame.current) {
      // Keep focus inside the fullscreen view.
      const focusable = [...frame.current.querySelectorAll<HTMLElement>("button, [tabindex='0']")];
      const [first, last] = [focusable[0], focusable[focusable.length - 1]];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
  };

  /* ---------- render ---------- */

  const ordered = relations
    .filter((r) => routes.has(r.id))
    .sort((a, b) => Number(lit.has(a.id)) - Number(lit.has(b.id)));

  // Labels only for highlighted lines, nudged apart where they would collide.
  const labels: { id: string; text: string; x: number; y: number }[] = [];
  for (const r of ordered) {
    if (!r.label || !lit.has(r.id)) continue;
    const p = labelPoint(routes.get(r.id)!.points);
    const width = r.label.length * 6.6 + 8;
    let y = p.horizontal ? p.y - 9 : p.y;
    while (labels.some((l) => Math.abs(l.y - y) < 14 && Math.abs(l.x - p.x) < (width + l.text.length * 6.6 + 8) / 2)) y += 14;
    labels.push({ id: r.id, text: r.label, x: p.x, y });
  }

  const tipRel = hoverRel ? byId.get(hoverRel) : undefined;
  const pinnedRel = selectedRel ? byId.get(selectedRel) : undefined;
  const { x, y, k } = zp.view;
  const ready = zp.ready && geo !== null;

  return (
    <figure
      ref={frame}
      role={full ? "dialog" : undefined}
      aria-modal={full ? true : undefined}
      aria-label={title}
      onKeyDown={onKeyDown}
      className={cn(
        "overflow-hidden border bg-card",
        full ? "fixed inset-0 z-[100] flex flex-col rounded-none border-0" : "relative rounded-md",
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b px-3 py-1.5 sm:px-4">
        <p className="truncate font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
          {title}
          <span className="hidden sm:inline">
            {" "}
            · {Object.keys(geo?.rects ?? {}).length || "…"} tables · {relations.length} relationships
          </span>
        </p>
        <ERDControls
          zoom={k}
          full={full}
          onZoomIn={zp.zoomIn}
          onZoomOut={zp.zoomOut}
          onFit={zp.fit}
          onReset={zp.reset}
          onFullscreen={() => setFull((f) => !f)}
          fullscreenRef={fullscreenButton}
        />
      </div>

      <div
        ref={viewport}
        {...zp.handlers}
        onPointerMove={onPointerMove}
        onPointerOver={onPointerOver}
        onPointerLeave={() => {
          setHoverEntity(null);
          setHoverRel(null);
          setTip(null);
        }}
        onClick={onClick}
        onFocus={(e) => setHoverEntity(closestData(e.target, "erdEntity"))}
        onBlur={() => setHoverEntity(null)}
        className={cn(
          "relative select-none",
          ready ? "overflow-hidden" : "overflow-x-auto",
          full && "min-h-0 flex-1",
          zp.dragging ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{
          height: ready ? zp.height : undefined,
          touchAction: full ? "none" : "pan-y",
          backgroundImage: "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
          backgroundSize: `${18 * k}px ${18 * k}px`,
          backgroundPosition: `${x}px ${y}px`,
        }}
      >
        <div
          ref={world}
          className={cn("grid w-max origin-top-left gap-x-28 gap-y-20 p-16", ready ? "absolute left-0 top-0" : "relative")}
          style={{
            gridTemplateColumns: `repeat(${columns}, 15rem)`,
            transform: ready ? `translate(${x}px, ${y}px) scale(${k})` : undefined,
          }}
        >
          <svg
            aria-hidden="true"
            width={geo?.w ?? 0}
            height={geo?.h ?? 0}
            className={cn(
              "pointer-events-none absolute left-0 top-0 overflow-visible transition-opacity duration-300",
              ready ? "opacity-100" : "opacity-0",
            )}
          >
            {ordered.map((r) => (
              <ERDRelationship
                key={r.id}
                relation={r}
                route={routes.get(r.id)!}
                state={stateOf(r.id)}
                hovered={hoverRel === r.id || selectedRel === r.id}
              />
            ))}
          </svg>
          {children}
          <svg
            aria-hidden="true"
            width={geo?.w ?? 0}
            height={geo?.h ?? 0}
            className="pointer-events-none absolute left-0 top-0 overflow-visible"
          >
            {labels.map((l) => (
              <text
                key={l.id}
                x={l.x}
                y={l.y}
                dy="0.32em"
                textAnchor="middle"
                className="fill-primary stroke-card font-mono text-[11px] font-medium"
                strokeWidth={5}
                strokeLinejoin="round"
                style={{ paintOrder: "stroke" }}
              >
                {l.text}
              </text>
            ))}
          </svg>
        </div>

        {tipRel && tip && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-10 max-w-[18rem] rounded-md border bg-popover px-3 py-2 text-[12px] text-popover-foreground shadow-md"
            style={{
              left: tip.x,
              top: tip.y,
            }}
          >
            <p className="font-mono text-[12px] text-foreground">{keyPath(tipRel)}</p>
            <p className="mt-0.5 font-mono text-[11px] text-primary">
              {tipRel.from} {formatEnd(tipRel.parentEnd)} ── {formatEnd(tipRel.childEnd)} {tipRel.to}
              {tipRel.label && <span className="text-muted-foreground"> · {tipRel.label}</span>}
            </p>
          </div>
        )}
      </div>

      <figcaption className="space-y-2 border-t px-3 py-2.5 sm:px-4">
        {legend}
        <p aria-live="polite" className="min-h-[1.25rem] text-[12px] text-muted-foreground">
          {pinnedRel ? (
            <>
              <span className="font-mono text-foreground">{keyPath(pinnedRel)}</span> · {relationSentence(pinnedRel)}
            </>
          ) : selectedEntity ? (
            <EntitySummary name={selectedEntity} relations={relations} />
          ) : (
            <>
              <span className="hidden [@media(hover:hover)]:inline">
                Drag to pan, Ctrl + scroll to zoom. Hover a table or line to trace it; click to pin.
              </span>
              <span className="[@media(hover:hover)]:hidden">
                Swipe sideways to pan, or open fullscreen to pinch-zoom. Tap a table or line for details.
              </span>
            </>
          )}
        </p>
      </figcaption>
    </figure>
  );
};

/** Which tables a selected table points at, and which point at it. */
const EntitySummary = ({ name, relations }: { name: string; relations: ResolvedRelation[] }) => {
  const outgoing = relations.filter((r) => r.to === name); // its foreign keys
  const incoming = relations.filter((r) => r.from === name); // foreign keys pointing at it
  const list = (items: string[]) => items.join(", ");
  return (
    <>
      <span className="font-mono text-foreground">{name}</span>
      {outgoing.length > 0 && (
        <> · references {list(outgoing.map((r) => `${r.from}${r.toField ? ` (${r.toField})` : ""}`))}</>
      )}
      {incoming.length > 0 && <> · referenced by {list(incoming.map((r) => r.to))}</>}
      {!outgoing.length && !incoming.length && <> · no relationships shown</>}
    </>
  );
};
