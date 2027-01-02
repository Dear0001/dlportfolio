import { NAME_DISTANCE } from "../scenes";
import type { NameSpan } from "./nameLetters";
import {
  BufferGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  PlaneGeometry,
  SphereGeometry,
  type Material,
  type Object3D,
} from "three";

const hash = (x: number, y: number, z: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return n - Math.floor(n);
};
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function noise(x: number, y: number, z: number) {
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const [u, v, w] = [ease(x - i), ease(y - j), ease(z - k)];
  const row = (dy: number, dz: number) =>
    mix(hash(i, j + dy, k + dz), hash(i + 1, j + dy, k + dz), u);
  return mix(mix(row(0, 0), row(1, 0), v), mix(row(0, 1), row(1, 1), v), w);
}

function fbm(x: number, y: number, z: number, octaves = 5) {
  let sum = 0;
  let size = 0.5;
  for (let o = 0; o < octaves; o++) {
    sum += size * noise(x, y, z);
    [x, y, z] = [x * 2.03 + 1.7, y * 2.03 + 9.2, z * 2.03 + 3.1];
    size *= 0.5;
  }
  return sum;
}

// Loosely after the islands on the horizon in the pictures: one long low ridge
// with a hump, and smaller ones scattered off it.
const islands = [
  { x: -180, z: -1410, width: 470, height: 62, seed: 3 },
  { x: -620, z: -1960, width: 520, height: 58, seed: 11 },
  { x: 310, z: -1760, width: 300, height: 40, seed: 23 },
  { x: 540, z: -1160, width: 240, height: 34, seed: 31 },
  { x: 770, z: -2160, width: 680, height: 90, seed: 47 },
];

// Limestone mountains across the bay, framed by the entrance hall.
const mountains = [
  { x: -172, z: -700, radius: 44, height: 112, seed: 101 },
  { x: -226, z: -740, radius: 50, height: 158, seed: 113 },
  { x: -112, z: -760, radius: 34, height: 66, seed: 127 },
  { x: -290, z: -980, radius: 62, height: 190, seed: 109 },
  { x: -120, z: -1240, radius: 62, height: 128, seed: 139 },
  { x: 142, z: -780, radius: 36, height: 84, seed: 131 },
  { x: 190, z: -800, radius: 46, height: 138, seed: 149 },
  { x: 250, z: -760, radius: 48, height: 104, seed: 157 },
  { x: 120, z: -1180, radius: 60, height: 150, seed: 151 },
  { x: 330, z: -1000, radius: 64, height: 180, seed: 163 },
  { x: -400, z: -860, radius: 66, height: 150, seed: 173 },
  { x: 30, z: -1500, radius: 70, height: 96, seed: 181 },
];

function islandGeometry(width: number, height: number, seed: number) {
  const geometry = new PlaneGeometry(width, width * 0.35, 180, 16);
  geometry.rotateX(-Math.PI / 2);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i) / (width / 2);
    const v = position.getZ(i) / (width * 0.175);
    const shore = Math.pow(Math.max(0, 1 - u * u), 0.7) * Math.max(0, 1 - v * v);
    const ridge = fbm(u * 3.2 + seed, v * 1.2, seed) * 1.5 - 0.15;
    position.setY(i, height * shore * Math.max(0.05, ridge) - 0.6);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/*
  Limestone stacks standing off the coast, in clusters. Each cluster is placed
  from the name (see `arrange`), so it frames the letters on any screen.
*/
const clusters = {
  port: {
    z: -205,
    pillars: [
      { x: 0, z: 0, radius: 11, height: 30, seed: 5 },
      { x: -18, z: -17, radius: 14, height: 46, seed: 8 },
    ],
  },
  starboard: {
    z: -236,
    pillars: [
      { x: 0, z: 0, radius: 11, height: 22, seed: 21 },
      { x: 18, z: -10, radius: 9, height: 33, seed: 34 },
    ],
  },
  // Hidden behind a stroke of the letters until the camera is through.
  farStarboard: { z: -460, pillars: [{ x: 0, z: 0, radius: 6, height: 24, seed: 89 }] },
};
type Cluster = keyof typeof clusters;

/** The lighthouse stands on the first stack to starboard, at this height. */
const TOWER_BASE = 20.5;

/** `peak` is how soon the sides close in: high for blunt stacks, low for hills. */
export function pillarGeometry(radius: number, height: number, seed: number, peak = 9, detail = 1) {
  const geometry: BufferGeometry = new CylinderGeometry(1, 1, 1, Math.round(72 * detail), Math.round(44 * detail), false);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const [x, z] = [position.getX(i), position.getZ(i)];
    const y = position.getY(i) + 0.5;
    const reach = Math.hypot(x, z);
    // Undercut by the sea at the foot, rounded off at the top.
    const undercut = 1 - 0.22 * Math.exp(-(((y - 0.05) / 0.06) ** 2));
    const profile = (1 - 0.35 * y) * Math.pow(Math.max(0, 1 - Math.pow(y, peak)), peak > 5 ? 0.35 : 0.62) * undercut;
    const bulk = 0.55 + 0.9 * fbm(x * 1.5 + seed, y * 1.6, z * 1.5 + seed, 3);
    const ledges = 0.3 * (fbm(x * 2 + seed, y * 9, z * 2) - 0.5);
    const grooves = 0.5 * (fbm(x * 4.5 + seed, y * 1.3, z * 4.5) - 0.5);
    const r = radius * reach * Math.max(0.02, profile) * (bulk + ledges + grooves);
    const lift = height * y * (0.7 + 0.6 * fbm(x * profile * 2.2 + seed, 0, z * profile * 2.2)) - 1;
    position.setXYZ(i, (reach ? x / reach : 0) * r, lift, (reach ? z / reach : 0) * r);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Far islands, near stacks and the lighthouse. */
export function createLand(far: Material, rock: Material, hills: Material, built: Material, beacon: Object3D, detail = 1) {
  const group = new Group();
  const geometries: BufferGeometry[] = [];
  const add = (
    geometry: BufferGeometry,
    material: Material,
    x: number,
    y: number,
    z: number,
    parent: Group = group
  ) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.layers.enable(1);
    geometries.push(geometry);
    parent.add(mesh);
    return mesh;
  };

  islands.forEach((i) => add(islandGeometry(i.width, i.height, i.seed), far, i.x, 0, i.z));

  const peaks = mountains.map((m) => add(pillarGeometry(m.radius, m.height, m.seed, 2.8, detail), hills, m.x, 0, m.z));

  const stacks = { port: new Group(), starboard: new Group(), farStarboard: new Group() };
  for (const name of Object.keys(clusters) as Cluster[]) {
    const { z, pillars } = clusters[name];
    const stack = stacks[name];
    stack.position.z = z;
    group.add(stack);
    pillars.forEach((p) => add(pillarGeometry(p.radius, p.height, p.seed, 9, detail), rock, p.x, 0, p.z, stack));
  }

  const tower = (geometry: BufferGeometry, y: number) =>
    add(geometry, built, 0, TOWER_BASE + y, 0, stacks.starboard);
  tower(new CylinderGeometry(0.85, 1.35, 8, 20), 4);
  tower(new CylinderGeometry(1.35, 1.1, 0.35, 20), 8);
  tower(new CylinderGeometry(0.6, 0.6, 1.3, 12), 8.8);
  tower(new SphereGeometry(0.85, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 9.4);
  beacon.position.set(0, TOWER_BASE + 8.6, 1.4);
  stacks.starboard.add(beacon);

  /** Puts each cluster on the line from the opening view past the name. */
  const arrange = ({ left, right, stroke }: Pick<NameSpan, "left" | "right" | "stroke">) => {
    const behind = (x: number, name: Cluster) => (x * -clusters[name].z) / NAME_DISTANCE;
    stacks.port.position.x = behind(left, "port") - 15;
    stacks.starboard.position.x = behind(right, "starboard") + 17;
    stacks.farStarboard.position.x = behind(stroke, "farStarboard");
  };
  arrange({ left: -51, right: 44, stroke: 17 });

  /** Brings the mountains in where a tall screen can see them. */
  const gather = (stacked: boolean) =>
    peaks.forEach((peak, i) => (peak.position.x = mountains[i].x * (stacked ? 0.72 : 1)));

  return { group, arrange, gather, dispose: () => geometries.forEach((geometry) => geometry.dispose()) };
}
