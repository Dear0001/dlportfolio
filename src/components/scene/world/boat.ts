import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  PlaneGeometry,
  TubeGeometry,
  Vector3,
  type Material,
} from "three";

/** A slim wooden hull with a raised bow and stern, pointing down -z. */
function hullGeometry(length: number, beam: number) {
  const stations = 28;
  const ribs = 10;
  const points: number[] = [];
  const index: number[] = [];
  const uv: number[] = [];
  for (let s = 0; s <= stations; s++) {
    const t = s / stations;
    const along = t * 2 - 1;
    const width = (beam / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(along), 2.4)), 0.75);
    const sheer = 0.55 + (along > 0 ? 1.15 * along ** 4 : 0.5 * along ** 4);
    const keel = -0.35 + (along > 0 ? 1.5 * along ** 6 : 0.7 * along ** 6);
    for (let r = 0; r <= ribs; r++) {
      const a = (r / ribs) * Math.PI;
      points.push(-Math.cos(a) * width, sheer - Math.sin(a) ** 0.6 * (sheer - keel), -along * (length / 2));
      // One plank to each whole number across.
      uv.push(t, (r / ribs) * 12);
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
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** The rail along the top of the hull on one side. Follows hullGeometry. */
function railGeometry(length: number, beam: number, side: number) {
  const points: Vector3[] = [];
  for (let s = 0; s <= 24; s++) {
    const along = (s / 24) * 1.94 - 0.97;
    const width = (beam / 2) * Math.pow(1 - Math.pow(Math.abs(along), 2.4), 0.75);
    const sheer = 0.55 + (along > 0 ? 1.15 * along ** 4 : 0.5 * along ** 4);
    points.push(new Vector3(side * width, sheer, -along * (length / 2)));
  }
  return new TubeGeometry(new CatmullRomCurve3(points), 48, 0.035, 6);
}

/** Where the lantern hangs, in the boat's own space. */
export const LANTERN = { x: 0, y: 2.55, z: 2.5 };

/** Where he stands at the bow, on the boards. */
export const STAND = { x: 0, y: 0.32, z: -2.6 };

/** The canopy's loose edge: a row of points along one side, hanging from y = 0. */
function valance(length: number, drop: number, points: number) {
  const position: number[] = [];
  const step = length / points;
  for (let i = 0; i < points; i++) {
    const a = -length / 2 + i * step;
    position.push(0, 0, a, 0, 0, a + step, 0, -drop * 0.5, a + step);
    position.push(0, 0, a, 0, -drop * 0.5, a + step, 0, -drop * 0.5, a);
    position.push(0, -drop * 0.5, a, 0, -drop * 0.5, a + step, 0, -drop, a + step / 2);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** The small boat that leads the way in, with a lantern at its stern. */
export function createBoat(wood: Material, shadow: Material) {
  const group = new Group();
  const geometries: BufferGeometry[] = [];
  const add = (geometry: BufferGeometry, x = 0, y = 0, z = 0) => {
    // Only the hull is built of planks.
    if (group.children.length) geometry.deleteAttribute("uv");
    const mesh = new Mesh(geometry, wood);
    mesh.position.set(x, y, z);
    mesh.layers.enable(1);
    geometries.push(geometry);
    group.add(mesh);
    return mesh;
  };

  add(hullGeometry(8.4, 1.7));
  for (const side of [-1, 1]) add(railGeometry(8.4, 1.7, side));
  add(new BoxGeometry(1.35, 0.08, 4.6), 0, 0.42, 0.2);
  // A woven canopy on four posts.
  add(new CylinderGeometry(0.82, 0.82, 2.7, 18, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), 0, 1.15, -0.4);
  for (const [x, z] of [[-0.78, -1.6], [0.78, -1.6], [-0.78, 0.8], [0.78, 0.8]]) {
    add(new BoxGeometry(0.07, 0.8, 0.07), x, 0.8, z);
  }
  add(new CylinderGeometry(0.035, 0.05, 2.5, 8), 0, 1.6, LANTERN.z + 0.25);
  add(new BoxGeometry(0.05, 0.05, 0.4), 0, 2.82, LANTERN.z + 0.08);

  // Boards at the bow to stand on.
  add(new BoxGeometry(0.56, 0.06, 1.15), 0, STAND.y - 0.03, -2.66);
  const cloth = [-1, 1].map((side) => add(valance(2.7, 0.24, 11), side * 0.825, 1.17, -0.4));

  // What he keeps the light from.
  const under = new PlaneGeometry(0.72, 0.9).rotateX(-Math.PI / 2);
  const shade = new Mesh(under, shadow);
  shade.position.set(0, STAND.y + 0.004, STAND.z);
  shade.renderOrder = 3;
  geometries.push(under);
  group.add(shade);

  return {
    group,
    /** A light wind in the cloth. */
    stir(elapsed: number) {
      cloth.forEach((edge, i) => {
        edge.rotation.z = (i ? 1 : -1) * 0.06 + Math.sin(elapsed * 1.7 + i) * 0.1 + Math.sin(elapsed * 2.9) * 0.05;
      });
    },
    dispose: () => geometries.forEach((geometry) => geometry.dispose()),
  };
}
