import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  type Material,
} from "three";

/** A slim wooden hull with a raised bow and stern, pointing down -z. */
function hullGeometry(length: number, beam: number) {
  const stations = 28;
  const ribs = 10;
  const points: number[] = [];
  const index: number[] = [];
  for (let s = 0; s <= stations; s++) {
    const t = s / stations;
    const along = t * 2 - 1;
    const width = (beam / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(along), 2.4)), 0.75);
    const sheer = 0.55 + (along > 0 ? 1.15 * along ** 4 : 0.5 * along ** 4);
    const keel = -0.35 + (along > 0 ? 1.5 * along ** 6 : 0.7 * along ** 6);
    for (let r = 0; r <= ribs; r++) {
      const a = (r / ribs) * Math.PI;
      points.push(-Math.cos(a) * width, sheer - Math.sin(a) ** 0.6 * (sheer - keel), -along * (length / 2));
    }
  }
  const row = ribs + 1;
  for (let s = 0; s < stations; s++) {
    for (let r = 0; r < ribs; r++) {
      const a = s * row + r;
      index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** Where the lantern hangs, in the boat's own space. */
export const LANTERN = { x: 0, y: 2.55, z: 2.5 };

/** The small boat that leads the way in, with a lantern at its stern. */
export function createBoat(wood: Material) {
  const group = new Group();
  const geometries: BufferGeometry[] = [];
  const add = (geometry: BufferGeometry, x = 0, y = 0, z = 0) => {
    const mesh = new Mesh(geometry, wood);
    mesh.position.set(x, y, z);
    mesh.layers.enable(1);
    geometries.push(geometry);
    group.add(mesh);
  };

  add(hullGeometry(8.4, 1.7));
  add(new BoxGeometry(1.35, 0.08, 4.6), 0, 0.42, 0.2);
  // A woven canopy on four posts.
  add(new CylinderGeometry(0.82, 0.82, 2.7, 18, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), 0, 1.15, -0.4);
  for (const [x, z] of [[-0.78, -1.6], [0.78, -1.6], [-0.78, 0.8], [0.78, 0.8]]) {
    add(new BoxGeometry(0.07, 0.8, 0.07), x, 0.8, z);
  }
  add(new CylinderGeometry(0.035, 0.05, 2.5, 8), 0, 1.6, LANTERN.z + 0.25);
  add(new BoxGeometry(0.05, 0.05, 0.4), 0, 2.82, LANTERN.z + 0.08);

  return { group, dispose: () => geometries.forEach((geometry) => geometry.dispose()) };
}
