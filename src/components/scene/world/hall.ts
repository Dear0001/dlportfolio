import {
  BoxGeometry,
  BufferGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  PlaneGeometry,
  type Material,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { NAME_DISTANCE } from "../scenes";

/** Where the hall opens to the sea, just short of the name. */
export const MOUTH = { y: 13, z: -(NAME_DISTANCE - 7), height: 29 };

/** The frames around the opening: each one further in is narrower and lower. */
const FRAMES = [
  { step: 7.5, drop: -7, z: MOUTH.z + 21 },
  { step: 5, drop: -4.6, z: MOUTH.z + 14 },
  { step: 2.5, drop: -2.3, z: MOUTH.z + 7 },
  { step: 0, drop: 0, z: MOUTH.z },
];

/**
 * The flooded hall the page opens in. Its opening is as wide as the name, so
 * it is rebuilt when the name changes size, and it is only ever seen from
 * inside.
 */
export function createHall(stone: Material, lamp: Material) {
  const group = new Group();
  const flame = new PlaneGeometry(1, 1);
  let walls: BufferGeometry | null = null;
  let lamps: InstancedMesh | null = null;

  const clear = () => {
    group.clear();
    walls?.dispose();
    lamps?.dispose();
    walls = lamps = null;
  };

  return {
    group,
    /** `reach` is half the width of the opening, `middle` its centre. */
    build(middle: number, reach: number) {
      clear();
      const parts: BufferGeometry[] = [];
      const block = (x: number, y: number, z: number, w: number, h: number, d: number) =>
        parts.push(new BoxGeometry(w, h, d).translate(x, y, z));
      const lights: [number, number, number, number][] = [];

      for (const { step, drop, z } of FRAMES) {
        const inner = reach + step;
        const top = MOUTH.height - drop;
        for (const side of [-1, 1]) {
          block(side * (inner + 30), 28, z, 60, 64, 2.6);
          // A lamp on the water at the foot of each frame.
          lights.push([side * (inner + 2.6), 1.5, z + 1.7, 4.2]);
          // A thin raised edge, which is what catches the light.
          block(side * (inner + 0.55), top / 2 - 1, z - 1.2, 1.1, top + 2, 1.4);
        }
        // Lanterns on long cords, further out and lower the nearer they hang.
        for (const side of [-1, 1]) {
          for (const [along, fall] of [[0.84, 0.3], [0.52, 0.16]]) {
            const x = side * (inner * along + step * 0.3);
            const y = top - 2 - MOUTH.height * fall;
            block(x, (top + y) / 2 + 0.6, z - 3.4, 0.09, top - y, 0.09);
            lights.push([x, y, z - 3.3, 5.2]);
          }
        }
        block(0, top + 20, z, inner * 2 + 4, 40, 2.6);
        block(0, top + 0.5, z - 1.2, inner * 2 + 2, 1, 1.4);
      }

      walls = mergeGeometries(parts);
      parts.forEach((part) => part.dispose());
      const mesh = new Mesh(walls, stone);
      mesh.layers.enable(1);

      lamps = new InstancedMesh(flame, lamp, lights.length);
      const place = new Matrix4();
      lights.forEach(([x, y, z, size], i) =>
        lamps!.setMatrixAt(i, place.makeScale(size, size, size).setPosition(x, y, z))
      );
      lamps.frustumCulled = false;
      lamps.layers.enable(1);
      group.add(mesh, lamps);
      group.position.x = middle;
    },
    dispose() {
      clear();
      flame.dispose();
    },
  };
}
