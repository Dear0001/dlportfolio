/** Axis-aligned geometry for orthogonal connectors. No DOM here. */

export type Point = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };

export const right = (r: Rect) => r.x + r.w;
export const bottom = (r: Rect) => r.y + r.h;

export const inflate = (r: Rect, d: number): Rect => ({ x: r.x - d, y: r.y - d, w: r.w + 2 * d, h: r.h + 2 * d });

/** Strictly inside: points on the border do not count. */
export const contains = (r: Rect, p: Point) => p.x > r.x && p.x < right(r) && p.y > r.y && p.y < bottom(r);

/** Does a horizontal or vertical segment pass through the inside of a rect? */
export function segmentHitsRect(a: Point, b: Point, r: Rect): boolean {
  if (a.y === b.y) {
    const [x0, x1] = a.x < b.x ? [a.x, b.x] : [b.x, a.x];
    return a.y > r.y && a.y < bottom(r) && x1 > r.x && x0 < right(r);
  }
  const [y0, y1] = a.y < b.y ? [a.y, b.y] : [b.y, a.y];
  return a.x > r.x && a.x < right(r) && y1 > r.y && y0 < bottom(r);
}

/** Drops repeated points and the middle point of any straight run. */
export function simplify(points: Point[]): Point[] {
  const out: Point[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (last && last.x === p.x && last.y === p.y) continue;
    const prev = out[out.length - 2];
    if (prev && last && ((prev.x === last.x && last.x === p.x) || (prev.y === last.y && last.y === p.y))) {
      out[out.length - 1] = p;
      continue;
    }
    out.push(p);
  }
  return out;
}

/** SVG path through orthogonal points, with corners rounded to `radius`. */
export function roundedPath(points: Point[], radius = 6): string {
  if (points.length < 2) return "";
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [p, c, n] = [points[i - 1], points[i], points[i + 1]];
    const r = Math.min(radius, dist(p, c) / 2, dist(c, n) / 2);
    const a = toward(c, p, r);
    const b = toward(c, n, r);
    d += ` L${a.x},${a.y} Q${c.x},${c.y} ${b.x},${b.y}`;
  }
  const last = points[points.length - 1];
  return d + ` L${last.x},${last.y}`;
}

const dist = (a: Point, b: Point) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/** The point `r` along the way from `from` toward `to` (orthogonal only). */
const toward = (from: Point, to: Point, r: number): Point => ({
  x: from.x + Math.sign(to.x - from.x) * r,
  y: from.y + Math.sign(to.y - from.y) * r,
});

/** Midpoint of the longest segment, where a label reads best. */
export function labelPoint(points: Point[]): Point & { horizontal: boolean } {
  let best = { x: points[0].x, y: points[0].y, horizontal: true };
  let longest = -1;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const len = dist(a, b);
    if (len > longest) {
      longest = len;
      best = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, horizontal: a.y === b.y };
    }
  }
  return best;
}
