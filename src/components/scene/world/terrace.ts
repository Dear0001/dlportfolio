import { Group, Mesh, type Material } from "three";
import { createKit, type Tint } from "./kit";

/*
  The destination: two rows of columns on a stone terrace, open to the sky and
  to the sea at the far end. A channel runs down the middle for the boat.
*/
const FRONT = -2172;
const ROWS = 7;
const STEP = 23;
const HEIGHT = 31;

const STONE: Tint = [0.84, 0.81, 0.77];
const FLOOR: Tint = [0.74, 0.71, 0.68];

export function createTerrace(stone: Material, depth: Material) {
  const group = new Group();
  const { box, build } = createKit();
  const length = (ROWS - 1) * STEP;
  const middle = FRONT - length / 2;

  for (const s of [-1, 1]) {
    // Three broad steps up out of the water.
    for (let i = 0; i < 3; i++) box(s * (31 + i * 1.5), -0.6 + i * 0.7, middle, 29, 1.4, length + 26 - i * 3, FLOOR);
    for (let row = 0; row < ROWS; row++) {
      const z = FRONT - row * STEP;
      for (const x of [23, 39]) {
        box(s * x, HEIGHT / 2, z, 3.2, HEIGHT, 3.2, STONE);
        box(s * x, 2, z, 4.4, 1.6, 4.4, STONE);
        box(s * x, HEIGHT - 0.6, z, 4.6, 1.4, 4.6, STONE);
      }
      // Beams over the walk on each side; the middle stays open to the sky.
      box(s * 31, HEIGHT + 1.2, z, 23, 2, 2.4, STONE);
    }
    for (const x of [23, 39]) box(s * x, HEIGHT + 3.2, middle, 3.6, 2.2, length + 9, STONE);
  }

  const geometry = build();
  for (const [material, order] of [[depth, -2], [stone, -1]] as const) {
    const mesh = new Mesh(geometry, material);
    mesh.renderOrder = order;
    mesh.layers.enable(1);
    group.add(mesh);
  }
  return { group, dispose: () => geometry.dispose() };
}
