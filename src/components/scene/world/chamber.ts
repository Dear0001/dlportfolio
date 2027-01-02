import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  PlaneGeometry,
  Vector3,
  type BufferGeometry,
  type IUniform,
  type Material,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { pillarGeometry } from "./land";
import { createSign, type Sign } from "./signs";

/*
  The engineering chapter: a system diagram built at full size inside a cliff.
  A request comes in over the water, goes through the gateway to the services,
  on to the databases and out along the links to other systems. The lane down
  the middle, x = 0, stays clear for the camera and the boat.
*/
const FRONT = -640;
const BACK = -1130;
const BAY = 35;
const WALL = 46;
const ROOF = 40;

/** Only things named in data/experience.ts. */
const towers = [
  { name: "Java", x: 14.5, z: -812, height: 9 },
  { name: "Spring Boot", x: 25, z: -816, height: 13.5 },
  { name: "Spring Security", x: 14, z: -838, height: 19 },
  { name: "Docker", x: 27, z: -846, height: 24 },
];
const databases = [
  { name: "PostgreSQL", x: -17 },
  { name: "Oracle", x: -34 },
];
const DATA_Z = -935;
const links = [
  { name: "Payment systems", from: -17, y: 27, label: 8 },
  { name: "Third-party APIs", from: -34, y: 31.5, label: 24 },
];
const gates = [
  { name: "REST APIs", z: -728, height: 17, lintel: 5 },
  { name: "SIT", z: -1040, height: 18, lintel: 3.6 },
  { name: "UAT", z: -1068, height: 18, lintel: 3.6 },
  { name: "Production", z: -1096, height: 18, lintel: 3.6 },
];
/** Half the width of every gate's opening. */
const GATE = 12;

type Point = [number, number, number];

/** What the requests travel along. */
const paths: Point[][] = [
  [[0, 0.5, FRONT + 30], [0, 0.5, -826], [19.8, 0.5, -826], [19.8, 0.5, -872], [-17, 0.5, -872], [-17, 0.5, -927]],
  ...links.map(({ from, y }): Point[] => [[from, 18, DATA_Z], [from, y, DATA_Z], [WALL - 1, y, DATA_Z]]),
  [[0, 0.5, -872], [0, 0.5, BACK + 5]],
];
const PACKETS = [10, 4, 4, 7];
const SPEED = 24;

interface ChamberMaterials {
  /** Writes depth only, so hidden stone is never shaded. */
  depth: Material;
  stone: Material;
  line: Material;
  faint: Material;
  hills: Material;
  packet: Material;
}

export function createChamber(shared: Record<string, IUniform>, materials: ChamberMaterials, detail = 1) {
  const group = new Group();
  const owned: { dispose: () => void }[] = [];
  const stone: BufferGeometry[] = [];
  const bright: BufferGeometry[] = [];
  const faint: BufferGeometry[] = [];

  const box = (to: BufferGeometry[], x: number, y: number, z: number, w: number, h: number, d: number) =>
    to.push(new BoxGeometry(w, h, d).translate(x, y, z));

  /** A wall across the lane with an opening in it. `outer` is half its width. */
  const frame = (z: number, half: number, height: number, outer: number, top: number, depth: number) => {
    const side = outer - half;
    for (const s of [-1, 1]) box(stone, s * (half + side / 2), top / 2 - 1, z, side, top + 2, depth);
    box(stone, 0, (height + top) / 2, z, half * 2, top - height, depth);
  };
  /** A thin line of light just inside an opening. */
  const outline = (to: BufferGeometry[], z: number, half: number, height: number, size: number) => {
    for (const s of [-1, 1]) box(to, s * (half - size / 2), height / 2, z, size, height, size);
    box(to, 0, height - size / 2, z, half * 2, size, size);
  };

  // The way in, between two limestone peaks, and the way out.
  frame(FRONT, 24, 30, 112, 64, 6);
  frame(FRONT - 9, 21, 27, 60, 50, 5);
  outline(bright, FRONT - 6, 21.4, 27.2, 0.35);
  frame(BACK, 26, 32, 60, 50, 6);

  // The chamber: two long walls and a roof, with a rib and a lamp to each bay.
  const length = FRONT - BACK;
  const middle = (FRONT + BACK) / 2;
  for (const s of [-1, 1]) box(stone, s * (WALL + 3), ROOF / 2 - 1, middle, 6, ROOF + 2, length);
  box(stone, 0, ROOF + 2, middle, WALL * 2 + 12, 4, length);
  for (let z = FRONT - BAY; z > BACK; z -= BAY) {
    for (const s of [-1, 1]) box(stone, s * (WALL - 1.5), ROOF / 2 - 1, z, 3, ROOF + 2, 3.4);
    box(stone, 0, ROOF - 1.5, z, WALL * 2, 3, 3.4);
  }
  for (let z = FRONT - BAY / 2; z > BACK; z -= BAY) {
    for (const s of [-1, 1]) box(bright, s * (WALL - 0.2), 14, z, 0.4, 20, 0.45);
  }

  for (const { z, height, lintel } of gates) {
    frame(z, GATE, height, GATE + 4, height + lintel, 4);
    outline(bright, z + 2.1, GATE, height, 0.22);
  }

  const WIDTH = 7.5;
  for (const { x, z, height } of towers) {
    box(stone, x, height / 2 - 1, z, WIDTH, height + 2, WIDTH);
    box(stone, x, 0.4, z, WIDTH + 1.6, 1.6, WIDTH + 1.6);
    box(bright, x, height + 0.1, z + WIDTH / 2, WIDTH, 0.2, 0.2);
    // Floors, dark except for a seam of light.
    for (let y = 2.6; y < height - 3.4; y += 2.1) box(faint, x, y, z + WIDTH / 2, WIDTH - 1.6, 0.16, 0.14);
  }

  for (const { x } of databases) {
    for (let i = 0; i < 4; i++) {
      stone.push(new CylinderGeometry(7, 7, 4, 56).translate(x, 2.2 + i * 4.5, DATA_Z));
      bright.push(new CylinderGeometry(6.7, 6.7, 0.5, 56).translate(x, 4.45 + i * 4.5, DATA_Z));
    }
    stone.push(new CylinderGeometry(8, 8, 2, 56).translate(x, -0.4, DATA_Z));
  }
  for (const { y, label } of links) box(stone, label, y, DATA_Z, 17, 3.4, 1.4);

  // The lines themselves, dim until a request passes.
  for (const path of paths) {
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]];
      const size = (n: 0 | 1 | 2) => Math.abs(a[n] - b[n]) + 0.16;
      box(faint, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.3, (a[2] + b[2]) / 2, size(0), size(1), size(2));
    }
  }

  const merged: [BufferGeometry[], Material][] = [
    [stone, materials.stone],
    [bright, materials.line],
    [faint, materials.faint],
  ];
  for (const [parts, material] of merged) {
    const geometry = mergeGeometries(parts);
    parts.forEach((part) => part.dispose());
    const mesh = new Mesh(geometry, material);
    mesh.layers.enable(1);
    mesh.renderOrder = -1;
    owned.push(geometry);
    group.add(mesh);
    if (parts !== stone) continue;
    const first = new Mesh(geometry, materials.depth);
    first.layers.enable(1);
    first.renderOrder = -2;
    group.add(first);
  }
  for (const [x, height, seed] of [[-122, 138, 211], [124, 118, 223]]) {
    const geometry = pillarGeometry(56, height, seed, 2.8, detail);
    const peak = new Mesh(geometry, materials.hills);
    peak.position.set(x, 0, FRONT - 34);
    peak.layers.enable(1);
    owned.push(geometry);
    group.add(peak);
  }

  const flame = new PlaneGeometry(1, 1);
  owned.push(flame);
  const packets = new InstancedMesh(flame, materials.packet, PACKETS.reduce((a, b) => a + b));
  packets.frustumCulled = false;
  packets.layers.enable(1);
  group.add(packets);

  const routes = paths.map((path) => {
    const points = path.map((p) => new Vector3(...p));
    const lengths = points.slice(1).map((p, i) => p.distanceTo(points[i]));
    return { points, lengths, total: lengths.reduce((a, b) => a + b) };
  });
  const at = new Vector3();
  const place = new Matrix4();

  const signs: Sign[] = [
    ...gates.map(({ name, z, height, lintel }) => ({ name, x: 0, y: height + lintel / 2, z: z + 2.1, width: 20 })),
    ...towers.map(({ name, x, z, height }) => ({ name, x, y: height - 1.5, z: z + WIDTH / 2 + 0.1, width: 10 })),
    ...databases.map(({ name, x }) => ({ name, x, y: 6.8, z: DATA_Z + 7.3, width: 15 })),
    ...links.map(({ name, y, label }) => ({ name, x: label, y, z: DATA_Z + 0.8, width: 22 })),
  ];
  let lettered = false;

  return {
    group,

    /** Writes the signs, once the page's own typeface has loaded. */
    letter(font: string) {
      if (lettered) return;
      lettered = true;
      for (const sign of signs) {
        const made = createSign(sign, font, flame, shared);
        owned.push(made);
        group.add(made.mesh);
      }
    },

    update(elapsed: number) {
      let n = 0;
      routes.forEach(({ points, lengths, total }, r) => {
        for (let i = 0; i < PACKETS[r]; i++) {
          // Every third one is an answer on its way back.
          const run = (elapsed * SPEED + (i * total) / PACKETS[r] + (i % 2) * 9) % total;
          let left = i % 3 === 2 ? total - run : run;
          let s = 0;
          while (s < lengths.length - 1 && left > lengths[s]) left -= lengths[s++];
          at.lerpVectors(points[s], points[s + 1], Math.min(1, left / lengths[s]));
          const size = 4.2 * Math.min(1, run / 8, (total - run) / 8);
          packets.setMatrixAt(n++, place.makeScale(size, size, size).setPosition(at));
        }
      });
      packets.instanceMatrix.needsUpdate = true;
    },

    dispose() {
      packets.dispose();
      owned.forEach((item) => item.dispose());
      group.clear();
    },
  };
}
