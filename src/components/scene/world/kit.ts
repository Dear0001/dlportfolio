import { BoxGeometry, BufferAttribute, type BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Tint = readonly [number, number, number];

/** The gallery's own walls. */
const STONE: Tint = [0.33, 0.31, 0.32];

/** Collects boxes of different colours into one geometry. */
export function createKit() {
  const parts: BufferGeometry[] = [];
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, tint: Tint = STONE, tip = 0) => {
    const part = new BoxGeometry(w, h, d);
    if (tip) part.rotateX(tip);
    part.translate(x, y, z);
    const count = part.attributes.position.count;
    const colours = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) colours.set(tint, i * 3);
    part.setAttribute("tint", new BufferAttribute(colours, 3));
    parts.push(part);
  };
  return {
    box,
    /** A wall across the lane with an opening in it. */
    frame(z: number, half: number, height: number, outer: number, top: number, depth: number) {
      const side = outer - half;
      for (const s of [-1, 1]) box(s * (half + side / 2), top / 2 - 1, z, side, top + 2, depth);
      box(0, (height + top) / 2, z, half * 2, top - height, depth);
    },
    build() {
      const geometry = mergeGeometries(parts);
      parts.forEach((part) => part.dispose());
      return geometry;
    },
  };
}
export type Kit = ReturnType<typeof createKit>;
