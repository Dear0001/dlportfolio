import { bottom, inflate, right, segmentHitsRect, simplify, type Point, type Rect } from "./geometry";

/**
 * Orthogonal connector router for ERDs.
 *
 * Every connector leaves its source card and enters its target card
 * horizontally, at the row of the column it describes (the parent's key, the
 * child's foreign key). In between it runs on a sparse grid made of the
 * cards' clearance lines plus evenly spaced lanes in the gaps between cards,
 * so it can never enter a card. A shortest-path search picks the route:
 * length, plus a cost for each bend, each crossing of an earlier connector
 * and every pixel run on top of one. Both sides of both cards are tried in the
 * same search, so the router also picks which sides to use.
 *
 * Connectors from the same key row share a "bundle" and may run together,
 * like a bus, instead of crowding parallel lanes. After the first pass every
 * connector is routed again against all the others, which removes most of
 * the crossings the first, greedy pass leaves.
 */

export type Side = "left" | "right";
export type Port = { rect: Rect; y: number };

export type RouteRequest = {
  id: string;
  source: Port;
  target: Port;
  /** Requests with the same bundle may overlap without cost. Defaults to the id. */
  bundle?: string;
};

export type Route = {
  id: string;
  /** Card edge to card edge; first and last segments are horizontal. */
  points: Point[];
  sourceSide: Side;
  targetSide: Side;
  /** No clear path was found and a plain elbow was drawn instead. */
  fallback?: boolean;
};

export type RouterOptions = {
  /** Distance kept between connectors and cards; also the length of the end stubs. */
  clearance: number;
  /** Spacing between parallel lanes in a gap. */
  lane: number;
  bendCost: number;
  crossCost: number;
  /** Per pixel run on top of another connector. */
  overlapCost: number;
  /** Lanes added around the outside of the diagram. */
  outerLanes: number;
  /** Most re-route passes after the first; stops early once nothing improves. */
  passes: number;
};

export const DEFAULT_ROUTER_OPTIONS: RouterOptions = {
  clearance: 24,
  lane: 10,
  bendCost: 30,
  crossCost: 400,
  overlapCost: 8,
  outerLanes: 3,
  passes: 6,
};

const snap = (v: number) => Math.round(v * 2) / 2;

/* ---------- grid ---------- */

type Grid = {
  xs: number[];
  ys: number[];
  xi: Map<number, number>;
  yi: Map<number, number>;
  /** Extra cost per pixel along each line: lanes near a gap's middle are cheapest. */
  xCost: Float64Array;
  yCost: Float64Array;
  /**
   * Rows that exist only because a port sits on them. A connector may run
   * along such a row only if it is its own port's row; otherwise it would
   * look attached to whatever key sits at the end of it.
   */
  portRow: Uint8Array;
  open: Uint8Array; // node (i, j) is outside every card
  hOpen: Uint8Array; // edge (i, j) -> (i + 1, j)
  vOpen: Uint8Array; // edge (i, j) -> (i, j + 1)
};

function buildGrid(obstacles: Rect[], requests: RouteRequest[], o: RouterOptions): Grid {
  const c = o.clearance;
  const xw = new Map<number, number>();
  const yw = new Map<number, number>();
  // Keep the cheapest weight given to a coordinate.
  const add = (m: Map<number, number>, v: number, w: number) => {
    const k = snap(v);
    m.set(k, Math.min(m.get(k) ?? Infinity, w));
  };
  const lanes = (m: Map<number, number>, lo: number, hi: number) => {
    const mid = (lo + hi) / 2;
    for (let k = 0; mid - k * o.lane >= lo - 0.01; k++) {
      add(m, mid - k * o.lane, 0.02 * k);
      add(m, mid + k * o.lane, 0.02 * k);
    }
  };

  for (const r of obstacles) {
    add(xw, r.x - c, 0.12);
    add(xw, right(r) + c, 0.12);
    add(yw, r.y - c, 0.12);
    add(yw, bottom(r) + c, 0.12);
  }
  for (const a of obstacles)
    for (const b of obstacles) {
      if (b.x - right(a) >= 2 * c) lanes(xw, right(a) + c, b.x - c);
      if (b.y - bottom(a) >= 2 * c) lanes(yw, bottom(a) + c, b.y - c);
    }
  const minX = Math.min(...obstacles.map((r) => r.x));
  const maxX = Math.max(...obstacles.map(right));
  const minY = Math.min(...obstacles.map((r) => r.y));
  const maxY = Math.max(...obstacles.map(bottom));
  for (let k = 0; k <= o.outerLanes; k++) {
    add(xw, minX - c - k * o.lane, 0.1 + 0.02 * k);
    add(xw, maxX + c + k * o.lane, 0.1 + 0.02 * k);
    add(yw, minY - c - k * o.lane, 0.1 + 0.02 * k);
    add(yw, maxY + c + k * o.lane, 0.1 + 0.02 * k);
  }
  // Port rows: a connector running along its own row is natural.
  const structural = new Set(yw.keys());
  for (const r of requests) {
    add(yw, r.source.y, 0);
    add(yw, r.target.y, 0);
  }

  const xs = [...xw.keys()].sort((a, b) => a - b);
  const ys = [...yw.keys()].sort((a, b) => a - b);
  const nx = xs.length;
  const ny = ys.length;
  // Shrunk by half a pixel so the clearance lines themselves stay open.
  const blocks = obstacles.map((r) => inflate(r, c - 0.5));

  const open = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const p = { x: xs[i], y: ys[j] };
      open[j * nx + i] = blocks.some((b) => p.x > b.x && p.x < right(b) && p.y > b.y && p.y < bottom(b)) ? 0 : 1;
    }
  const hOpen = new Uint8Array(nx * ny);
  const vOpen = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const n = j * nx + i;
      if (!open[n]) continue;
      const p = { x: xs[i], y: ys[j] };
      if (i + 1 < nx && open[n + 1]) {
        const q = { x: xs[i + 1], y: ys[j] };
        hOpen[n] = blocks.some((b) => segmentHitsRect(p, q, b)) ? 0 : 1;
      }
      if (j + 1 < ny && open[n + nx]) {
        const q = { x: xs[i], y: ys[j + 1] };
        vOpen[n] = blocks.some((b) => segmentHitsRect(p, q, b)) ? 0 : 1;
      }
    }

  return {
    xs,
    ys,
    xi: new Map(xs.map((v, i) => [v, i])),
    yi: new Map(ys.map((v, i) => [v, i])),
    xCost: Float64Array.from(xs, (v) => xw.get(v)!),
    yCost: Float64Array.from(ys, (v) => yw.get(v)!),
    portRow: Uint8Array.from(ys, (v) => (structural.has(v) ? 0 : 1)),
    open,
    hOpen,
    vOpen,
  };
}

/* ---------- what earlier connectors occupy ---------- */

type Run = { lo: number; hi: number; bundle: string };

class Occupancy {
  /** Horizontal runs by y, vertical runs by x. */
  h = new Map<number, Run[]>();
  v = new Map<number, Run[]>();

  add(points: Point[], bundle: string) {
    for (let k = 1; k < points.length; k++) {
      const [a, b] = [points[k - 1], points[k]];
      if (a.y === b.y && a.x !== b.x) push(this.h, snap(a.y), { lo: Math.min(a.x, b.x), hi: Math.max(a.x, b.x), bundle });
      else if (a.x === b.x && a.y !== b.y) push(this.v, snap(a.x), { lo: Math.min(a.y, b.y), hi: Math.max(a.y, b.y), bundle });
    }
  }

  /**
   * Pixels of [lo, hi] on this line already used by other bundles. Runs are
   * stretched by `reach` at both ends, so two connectors that only meet end
   * to end (and would read as one line) are charged too.
   */
  overlap(along: Map<number, Run[]>, at: number, lo: number, hi: number, bundle: string, reach: number, gap: number) {
    let total = 0;
    // Parallel runs closer than one lane read as the same line, so they count too.
    for (const [line, runs] of along) {
      if (Math.abs(line - at) >= gap) continue;
      for (const r of runs)
        if (r.bundle !== bundle) total += Math.max(0, Math.min(hi, r.hi + reach) - Math.max(lo, r.lo - reach));
    }
    return total;
  }

  /** Other bundles whose runs on line `at` pass strictly across `pos`. */
  crossings(across: Map<number, Run[]>, at: number, pos: number, bundle: string) {
    const seen = new Set<string>();
    for (const r of across.get(at) ?? []) if (r.bundle !== bundle && r.lo < pos && r.hi > pos) seen.add(r.bundle);
    return seen.size;
  }
}

const push = <K, V>(m: Map<K, V[]>, k: K, v: V) => {
  const list = m.get(k);
  if (list) list.push(v);
  else m.set(k, [v]);
};

/* ---------- search ---------- */

// Directions: 0 = +x, 1 = -x, 2 = +y, 3 = -y.
const DX = [1, -1, 0, 0];
const DY = [0, 0, 1, -1];
const OPPOSITE = [1, 0, 3, 2];

/** Min-heap on priority (cost so far plus the A* estimate). */
class Heap {
  private items: { prio: number; cost: number; state: number }[] = [];
  get size() {
    return this.items.length;
  }
  push(prio: number, cost: number, state: number) {
    const a = this.items;
    a.push({ prio, cost, state });
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p].prio <= a[i].prio) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.items;
    const top = a[0];
    const last = a.pop()!;
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && a[l].prio < a[m].prio) m = l;
        if (r < a.length && a[r].prio < a[m].prio) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
}

/** Cost of one grid edge from node (i, j) in direction d, bends excluded. */
function stepCost(grid: Grid, i: number, j: number, d: number, occ: Occupancy, bundle: string, o: RouterOptions) {
  const { xs, ys } = grid;
  const gap = o.lane - 0.5;
  let len: number, shared: number, crossings: number;
  if (d < 2) {
    const [x0, x1] = [xs[i], xs[i + DX[d]]];
    len = Math.abs(x1 - x0) * (1 + grid.yCost[j]);
    shared = occ.overlap(occ.h, ys[j], Math.min(x0, x1), Math.max(x0, x1), bundle, o.clearance, gap);
    crossings = occ.crossings(occ.v, x1, ys[j], bundle);
  } else {
    const [y0, y1] = [ys[j], ys[j + DY[d]]];
    len = Math.abs(y1 - y0) * (1 + grid.xCost[i]);
    shared = occ.overlap(occ.v, xs[i], Math.min(y0, y1), Math.max(y0, y1), bundle, o.clearance, gap);
    crossings = occ.crossings(occ.h, y1, xs[i], bundle);
  }
  // Running along another connector is ambiguous, which is worse than a
  // clean crossing: any overlap costs at least a crossing, plus its length.
  return len + o.crossCost * crossings + (shared > 0 ? o.crossCost + o.overlapCost * shared : 0);
}

/** A route as the search found it: grid nodes from stub to stub, and the directions at both ends. */
type Found = { route: Route; nodes: number[]; startDir: number; inward: number };

/** What a found route costs against the connectors in `occ`, on the same terms as the search. */
function evaluate(grid: Grid, f: Found, occ: Occupancy, bundle: string, o: RouterOptions) {
  const nx = grid.xs.length;
  let dir = f.startDir;
  let total = 0;
  for (let k = 1; k < f.nodes.length; k++) {
    const [a, b] = [f.nodes[k - 1], f.nodes[k]];
    const d = b === a + 1 ? 0 : b === a - 1 ? 1 : b === a + nx ? 2 : 3;
    total += stepCost(grid, a % nx, Math.floor(a / nx), d, occ, bundle, o) + (d !== dir ? o.bendCost : 0);
    dir = d;
  }
  return total + (dir === f.inward ? 0 : o.bendCost);
}

/** Grid x of a card side's stub, and the direction that leads away from the card. */
const stub = (port: Port, side: Side, c: number) =>
  side === "left" ? { x: snap(port.rect.x - c), out: 1 } : { x: snap(right(port.rect) + c), out: 0 };

function search(grid: Grid, req: RouteRequest, occ: Occupancy, o: RouterOptions): (Found & { cost: number }) | null {
  const { xs, ys, xi, yi } = grid;
  const nx = xs.length;
  const bundle = req.bundle ?? req.id;
  const sj = yi.get(snap(req.source.y));
  const tj = yi.get(snap(req.target.y));
  if (sj === undefined || tj === undefined) return null;

  const size = nx * ys.length * 4;
  const best = new Float64Array(size).fill(Infinity);
  const prev = new Int32Array(size).fill(-1);
  const heap = new Heap();
  const startSide = new Map<number, Side>();

  for (const side of ["left", "right"] as const) {
    const s = stub(req.source, side, o.clearance);
    const i = xi.get(s.x);
    if (i === undefined || !grid.open[sj * nx + i]) continue;
    const state = (sj * nx + i) * 4 + s.out;
    best[state] = 0;
    startSide.set(state, side);
    heap.push(0, 0, state);
  }

  // Goal nodes, with the direction that enters the card (arriving that way needs no bend).
  const goals = new Map<number, { side: Side; inward: number }>();
  for (const side of ["left", "right"] as const) {
    const s = stub(req.target, side, o.clearance);
    const i = xi.get(s.x);
    if (i !== undefined && grid.open[tj * nx + i]) goals.set(tj * nx + i, { side, inward: OPPOSITE[s.out] });
  }
  if (!goals.size) return null;
  // Every step costs at least its length, so the distance to the nearest goal never overestimates.
  const targets = [...goals.keys()].map((n) => ({ x: xs[n % nx], y: ys[Math.floor(n / nx)] }));
  const estimate = (i: number, j: number) =>
    Math.min(...targets.map((t) => Math.abs(xs[i] - t.x) + Math.abs(ys[j] - t.y)));

  let found = -1;
  let foundCost = Infinity;
  while (heap.size) {
    const { prio, cost, state } = heap.pop();
    if (prio >= foundCost) break;
    if (cost > best[state]) continue;
    const node = state >> 2;
    const dir = state & 3;
    const goal = goals.get(node);
    if (goal) {
      const total = cost + (dir === goal.inward ? 0 : o.bendCost);
      if (total < foundCost) {
        foundCost = total;
        found = state;
      }
    }
    const i = node % nx;
    const j = (node - i) / nx;
    for (let d = 0; d < 4; d++) {
      if (d === OPPOSITE[dir]) continue;
      const i2 = i + DX[d];
      const j2 = j + DY[d];
      if (i2 < 0 || j2 < 0 || i2 >= nx || j2 >= ys.length) continue;
      const edgeOpen =
        d === 0 ? grid.hOpen[node] : d === 1 ? grid.hOpen[node - 1] : d === 2 ? grid.vOpen[node] : grid.vOpen[node - nx];
      if (!edgeOpen) continue;
      // Along someone else's port row: see Grid.portRow.
      if (d < 2 && grid.portRow[j] && j !== sj && j !== tj) continue;

      const step = stepCost(grid, i, j, d, occ, bundle, o) + (d !== dir ? o.bendCost : 0);

      const next = (j2 * nx + i2) * 4 + d;
      const total = cost + step;
      if (total < best[next]) {
        best[next] = total;
        prev[next] = state;
        heap.push(total + estimate(i2, j2), total, next);
      }
    }
  }
  if (found < 0) return null;

  // Walk back to the start.
  const nodes: number[] = [];
  let s = found;
  let first = s;
  while (s >= 0) {
    nodes.push(s >> 2);
    first = s;
    s = prev[s];
  }
  nodes.reverse();
  const path = nodes.map((n) => ({ x: xs[n % nx], y: ys[Math.floor(n / nx)] }));
  const sourceSide = startSide.get(first)!;
  const goal = goals.get(found >> 2)!;
  const targetSide = goal.side;
  const sx = sourceSide === "left" ? req.source.rect.x : right(req.source.rect);
  const tx = targetSide === "left" ? req.target.rect.x : right(req.target.rect);
  return {
    route: {
      id: req.id,
      points: simplify([{ x: sx, y: snap(req.source.y) }, ...path, { x: tx, y: snap(req.target.y) }]),
      sourceSide,
      targetSide,
    },
    nodes,
    startDir: first & 3,
    inward: goal.inward,
    cost: foundCost,
  };
}

/** A plain three-segment elbow, for when no clear route exists. */
function elbow(req: RouteRequest): Route {
  const toRight = req.target.rect.x >= right(req.source.rect);
  const sx = toRight ? right(req.source.rect) : req.source.rect.x;
  const tx = toRight ? req.target.rect.x : right(req.target.rect);
  const mx = (sx + tx) / 2;
  return {
    id: req.id,
    points: simplify([
      { x: sx, y: req.source.y },
      { x: mx, y: req.source.y },
      { x: mx, y: req.target.y },
      { x: tx, y: req.target.y },
    ]),
    sourceSide: toRight ? "right" : "left",
    targetSide: toRight ? "left" : "right",
    fallback: true,
  };
}

/** Routes every request around `obstacles` (all cards, including the requests' own). */
export function routeAll(obstacles: Rect[], requests: RouteRequest[], options: Partial<RouterOptions> = {}): Route[] {
  if (!obstacles.length || !requests.length) return [];
  const o = { ...DEFAULT_ROUTER_OPTIONS, ...options };
  const grid = buildGrid(obstacles, requests, o);

  // Short connectors first: they have the fewest good options.
  const span = (r: RouteRequest) =>
    Math.abs(r.source.rect.x - r.target.rect.x) + Math.abs(r.source.y - r.target.y);
  const order = [...requests].sort((a, b) => span(a) - span(b));
  const routes = new Map<string, Route>();
  const found = new Map<string, Found>();

  const occupancyWithout = (skip: string) => {
    const occ = new Occupancy();
    for (const r of order) {
      const route = routes.get(r.id);
      if (route && r.id !== skip) occ.add(route.points, r.bundle ?? r.id);
    }
    return occ;
  };

  // First pass: greedy, each against the ones before it. Then re-route each
  // against all the others, keeping a new route only when it is cheaper than
  // the current one on the same terms. Total cost can only fall, so the
  // passes settle instead of two connectors trading a lane forever.
  for (let pass = 0; pass <= o.passes; pass++) {
    let changed = false;
    for (const req of order) {
      const bundle = req.bundle ?? req.id;
      const occ = occupancyWithout(req.id);
      const next = search(grid, req, occ, o);
      const current = found.get(req.id);
      if (!next) {
        if (!routes.has(req.id)) routes.set(req.id, elbow(req));
        continue;
      }
      if (current && next.cost >= evaluate(grid, current, occ, bundle, o) - 0.01) continue;
      routes.set(req.id, next.route);
      found.set(req.id, next);
      changed = pass > 0 || changed;
    }
    if (pass > 0 && !changed) break;
  }
  return requests.map((r) => routes.get(r.id)!);
}

/** Interior crossings between routes of different bundles; used by tests and dev checks. */
export function countCrossings(routes: Route[], bundles: Map<string, string>): number {
  let n = 0;
  for (let a = 0; a < routes.length; a++)
    for (let b = a + 1; b < routes.length; b++) {
      if (bundles.get(routes[a].id) === bundles.get(routes[b].id)) continue;
      for (const [p, q] of pairs(routes[a].points))
        for (const [r, s] of pairs(routes[b].points)) if (crosses(p, q, r, s)) n++;
    }
  return n;
}

const pairs = (pts: Point[]) => pts.slice(1).map((p, i) => [pts[i], p] as const);

function crosses(p: Point, q: Point, r: Point, s: Point) {
  const h1 = p.y === q.y;
  const h2 = r.y === s.y;
  if (h1 === h2) return false;
  const [hA, hB, vA, vB] = h1 ? [p, q, r, s] : [r, s, p, q];
  const x = vA.x;
  const y = hA.y;
  return x > Math.min(hA.x, hB.x) && x < Math.max(hA.x, hB.x) && y > Math.min(vA.y, vB.y) && y < Math.max(vA.y, vB.y);
}
