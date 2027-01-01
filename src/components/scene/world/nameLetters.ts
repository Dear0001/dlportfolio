import { ExtrudeGeometry, Group, Mesh, ShapePath, type Material } from "three";
import { glyphs } from "./glyphs";

/** One letter of the real heading, as the browser laid it out. */
export interface LetterBox {
  char: string;
  /** Left edge in CSS pixels, from the middle of the screen. */
  left: number;
  fontSize: number;
}

/** Reads where each letter of the heading sits, so 3D can match the page. */
export function measureLetters(heading: HTMLElement): LetterBox[] {
  const text = heading.firstChild;
  if (!(text instanceof Text)) return [];
  const fontSize = parseFloat(getComputedStyle(heading).fontSize);
  const middle = window.innerWidth / 2;
  const range = document.createRange();
  return Array.from(text.data).flatMap((char, i) => {
    if (char === " ") return [];
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    return [{ char: char.toUpperCase(), left: range.getBoundingClientRect().left - middle, fontSize }];
  });
}

/** Where the name ended up, sideways, in world units at its own distance. */
export interface NameSpan {
  left: number;
  right: number;
  /** Middle of the gap between the two words. */
  gap: number;
  /** Two upright strokes wide enough to hide something behind. */
  strokes: [number, number];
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
    bevelThickness: 7,
    bevelSize: 7,
    bevelOffset: -7,
    bevelSegments: 2,
  });
  return geometry.translate(0, 0, -DEPTH).scale(1 / EM, 1 / EM, 1 / EM);
}

/** The name as letters standing in the sea. */
export function createNameLetters(material: Material) {
  const group = new Group();
  const geometries = new Map(
    Object.entries(glyphs).map(([char, outline]) => [char, letterGeometry(outline)])
  );

  return {
    group,
    /**
     * Stands the letters where the heading is. `unit` is the size of one CSS
     * pixel at their distance.
     */
    place(boxes: LetterBox[], unit: number): NameSpan | null {
      group.clear();
      let gap = { width: 0, middle: 0 };
      let previousEnd: number | null = null;
      let first: number | null = null;
      const strokes: [number, number] = [0, 0];
      for (const { char, left, fontSize } of boxes) {
        const geometry = geometries.get(char);
        if (!geometry) continue;
        const size = fontSize * unit;
        const mesh = new Mesh(geometry, material);
        mesh.position.x = left * unit;
        mesh.scale.setScalar(size);
        mesh.layers.enable(1);
        group.add(mesh);

        geometry.computeBoundingBox();
        const box = geometry.boundingBox!;
        const start = left * unit + box.min.x * size;
        if (previousEnd !== null && start - previousEnd > gap.width) {
          gap = { width: start - previousEnd, middle: (start + previousEnd) / 2 };
        }
        first ??= start;
        // The right-hand upright of the H, and the upright of the L.
        if (char === "H") strokes[0] = left * unit + 0.773 * size;
        if (char === "L") strokes[1] = left * unit + 0.175 * size;
        previousEnd = left * unit + box.max.x * size;
      }
      if (first === null || previousEnd === null) return null;
      return { left: first, right: previousEnd, gap: gap.middle, strokes };
    },
    dispose: () => geometries.forEach((geometry) => geometry.dispose()),
  };
}
