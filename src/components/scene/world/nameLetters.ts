import { ExtrudeGeometry, Group, Mesh, ShapePath, type Material } from "three";
import { glyphs } from "./glyphs";

/** One letter of the real heading, as the browser laid it out. */
export interface LetterBox {
  char: string;
  /** Left edge in CSS pixels, from the middle of the screen. */
  left: number;
  /** Height above the last line of the heading, in CSS pixels. */
  up: number;
  fontSize: number;
}

/** Reads where each letter of the heading sits, so 3D can match the page. */
export function measureLetters(heading: HTMLElement): LetterBox[] {
  const text = heading.firstChild;
  if (!(text instanceof Text)) return [];
  const fontSize = parseFloat(getComputedStyle(heading).fontSize);
  const middle = window.innerWidth / 2;
  const range = document.createRange();
  const letters = Array.from(text.data).flatMap((char, i) => {
    if (char === " ") return [];
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    const { left, top } = range.getBoundingClientRect();
    return [{ char: char.toUpperCase(), left: left - middle, top, fontSize }];
  });
  const foot = Math.max(...letters.map(({ top }) => top));
  return letters.map(({ top, ...letter }) => ({ ...letter, up: foot - top }));
}

/** Where the name ended up, sideways, in world units at its own distance. */
export interface NameSpan {
  left: number;
  right: number;
  /** Middle of the gap between the two words. */
  gap: number;
  /** The upright of the L, wide enough to hide something behind. */
  stroke: number;
}

const EM = 1000;
const DEPTH = 170;

function letterGeometry(outline: string) {
  const path = new ShapePath();
  for (const [, command, rest] of outline.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const n = rest.split(" ").map(Number);
    if (command === "M") path.moveTo(n[0], n[1]);
    else if (command === "L") path.lineTo(n[0], n[1]);
    else if (command === "Q") path.quadraticCurveTo(n[0], n[1], n[2], n[3]);
  }
  const geometry = new ExtrudeGeometry(path.toShapes(), {
    depth: DEPTH,
    curveSegments: 10,
    bevelThickness: 14,
    bevelSize: 12,
    bevelOffset: -12,
    bevelSegments: 3,
  });
  return geometry.translate(0, 0, -DEPTH).scale(1 / EM, 1 / EM, 1 / EM);
}

/** The name as letters standing in the sea. */
export function createNameLetters(material: Material) {
  const group = new Group();
  const geometries = new Map(
    Object.entries(glyphs).map(([char, outline]) => [char, letterGeometry(outline)])
  );

  /** Which way each letter moves when the name opens, if it does. */
  let doors: { mesh: Mesh; x: number; side: number }[] = [];

  return {
    group,
    /**
     * Stands the letters where the heading is. `unit` is the size of one CSS
     * pixel at their distance.
     */
    place(boxes: LetterBox[], unit: number): NameSpan | null {
      group.clear();
      doors = [];
      // On two lines there is no way between the words, so the letters part.
      const stacked = boxes.some(({ up }) => up > 1);
      let gap = { width: 0, middle: 0 };
      let previousEnd: number | null = null;
      let first = Infinity;
      let last = -Infinity;
      let stroke = 0;
      for (const { char, left, up, fontSize } of boxes) {
        const geometry = geometries.get(char);
        if (!geometry) continue;
        const size = fontSize * unit;
        const mesh = new Mesh(geometry, material);
        mesh.position.set(left * unit, up * unit, 0);
        mesh.scale.setScalar(size);
        mesh.layers.enable(1);
        group.add(mesh);

        geometry.computeBoundingBox();
        const box = geometry.boundingBox!;
        const start = left * unit + box.min.x * size;
        const end = left * unit + box.max.x * size;
        if (stacked) doors.push({ mesh, x: mesh.position.x, side: start + end < 0 ? -1 : 1 });
        else if (previousEnd !== null && start - previousEnd > gap.width) {
          gap = { width: start - previousEnd, middle: (start + previousEnd) / 2 };
        }
        first = Math.min(first, start);
        last = Math.max(last, end);
        if (char === "L") stroke = left * unit + 0.175 * size;
        previousEnd = end;
      }
      if (previousEnd === null) return null;
      return { left: first, right: last, gap: gap.middle, stroke };
    },
    /** 0 is closed, 1 leaves a way through the middle. */
    open(amount: number) {
      for (const { mesh, x, side } of doors) mesh.position.x = x + side * amount * 9;
    },
    dispose: () => geometries.forEach((geometry) => geometry.dispose()),
  };
}
