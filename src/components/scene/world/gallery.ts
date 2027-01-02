import {
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  PlaneGeometry,
  type BufferGeometry,
  type IUniform,
  type Material,
} from "three";
import { FIELD_OF_VIEW, stopIndex, stops } from "../scenes";
import { createKit, type Kit, type Tint } from "./kit";
import { createSign, type Sign } from "./signs";

/*
  The exhibition hall: one room for each project, in page order, each with its
  own light and its own structure. Structures are drawn from what the project
  is (see features/projects/data), and signs only say what is written there.
*/
export const FRONT = -1270;
export const ROOM = 120;
const WALL = 58;
const ROOF = 46;

/** The rooms, and the colour of the light in each. Odd ones are to port. */
export const rooms = [
  { name: "dltyping", light: [0.6, 0.46, 1] },
  { name: "dlnova", light: [0.68, 0.84, 1] },
  { name: "dltools", light: [0.2, 0.45, 1] },
  { name: "dlkroya", light: [1, 0.66, 0.34] },
  { name: "dlworkora", light: [0.34, 0.86, 0.68] },
  { name: "ownership-web", light: [0.95, 0.62, 0.5] },
  { name: "e-library", light: [1, 0.84, 0.6] },
] as const;

type RoomName = (typeof rooms)[number]["name"];

export const BACK = FRONT - ROOM * rooms.length;

/** A stage is seen from this far away, beside the words. */
const DISTANCE = 48;
/** The widest thing on a stage, which has to fit its half of the screen. */
const STAGE_WIDTH = 25;
const tan = Math.tan((FIELD_OF_VIEW * Math.PI) / 360);

/** Where a room's stage stands for this shape of screen. */
export function stageFrame(name: string, aspect: number, stacked: boolean) {
  const stop = stops[stopIndex(name)];
  if (stacked) {
    // In the middle, as wide as the screen, with the words above and below.
    const across = 2 * tan * aspect * DISTANCE;
    return { x: stop.x, z: stop.z - DISTANCE, scale: Math.min(0.72, (across * 0.8) / STAGE_WIDTH) };
  }
  const side = rooms.findIndex((room) => room.name === name) % 2 ? -1 : 1;
  const half = tan * aspect * DISTANCE;
  const scale = Math.min(1, (half * 0.98) / STAGE_WIDTH);
  return { x: stop.x + side * half * 0.48, z: stop.z - DISTANCE, scale };
}

/** On narrow screens a stage comes up out of the water as its room is reached. */
export const stageSink = (at: number, route: number, stacked: boolean) => {
  if (!stacked) return 0;
  const t = Math.min(1, Math.max(0, (route - at + 0.95) / 0.65));
  return -16 * (1 - t * t * (3 - 2 * t));
};

interface Screen {
  room: RoomName;
  width: number;
  /** Middle, foot and depth on the stage. */
  at: [number, number, number];
  turn?: number;
}

/** Real screenshots from the page, standing on the stages. */
export const screens: Record<string, Screen> = {
  dltyping: { room: "dltyping", width: 20, at: [-0.5, 5, 0] },
  "dltyping-2": { room: "dltyping", width: 15, at: [4, 16.4, -6.5], turn: -0.18 },
  dlnova: { room: "dlnova", width: 18, at: [2, 9.2, 0] },
  "dlnova-2": { room: "dlnova", width: 12, at: [-8.5, 12, -6.5], turn: 0.45 },
  dltools: { room: "dltools", width: 19, at: [0, 7, 0] },
  "dltools-2": { room: "dltools", width: 13, at: [3.5, 16.5, -6.5], turn: -0.25 },
  dlkroya: { room: "dlkroya", width: 14.5, at: [3.6, 4.6, 0] },
  "dlkroya-2": { room: "dlkroya", width: 8, at: [-8, 4.6, 0] },
};

const PALE: Tint = [0.62, 0.61, 0.64];
const DARK: Tint = [0.1, 0.1, 0.12];
/** Anything over 1 shines in the room's own colour. */
const LIT: Tint = [2, 2, 2];

const KEYS = { across: 14, deep: 5, pitch: 1.62 };
const TOOLS = ["JSON", "SQL", "YAML", "JWT", "Base64", "QR"];
const TOOL_PLACES: [number, number, number][] = [
  [-11.2, 17.5, 2],
  [-6.2, 21.4, -1],
  [-11.4, 9.4, 4],
  [9.9, 7.6, 3],
  [10.4, 13.4, 1.6],
  [-0.4, 22.2, 1],
];

/** What stands in each room. Everything is relative to the middle of its stage. */
const builders: Record<RoomName, (kit: Kit, signs: Sign[]) => void> = {
  // A keyboard coming up out of the water (the keys move, see below).
  dltyping({ box }) {
    box(-3, 0.1, 9, 24.4, 1, 9.6, DARK);
    box(-3, 0.7, 13.9, 24.4, 0.16, 0.16, LIT);
    box(-0.5, 2.4, -0.6, 2.4, 5.2, 1, DARK);
    box(4, 7.5, -7.1, 1.6, 17, 1, DARK);
  },

  // Category, course, module, lesson: the order everything is taught in.
  dlnova({ box }, signs) {
    ["Category", "Course", "Module", "Lesson"].forEach((name, i) => {
      const height = 1.9 * (i + 1);
      const x = -6.6 + i * 5.6;
      box(x, height / 2 - 1, 4, 5.6, height + 2, 7, PALE);
      box(x, height + 0.06, 7.5, 5.6, 0.14, 0.14, LIT);
      signs.push({ name, x, y: height - 0.85, z: 7.6, width: 8.6 });
    });
    box(2, 4, -0.6, 2, 10.4, 1, DARK);
  },

  // An open box with the tools coming out of it.
  dltools({ box }) {
    const x = -1.6;
    box(x, 0.3, 5, 20, 1.2, 9, DARK);
    for (const s of [-1, 1]) {
      box(x + s * 9.8, 2, 5, 0.5, 3.6, 9, PALE);
      box(x, 2, 5 + s * 4.4, 20, 3.6, 0.5, PALE);
    }
    box(x, 3.86, 9.4, 20, 0.14, 0.56, LIT);
    box(x, 1, 5, 17, 0.2, 7, LIT);
    // The lid, thrown back.
    box(x, 5, -0.6, 20, 5, 0.5, PALE, -0.5);
  },

  // A market stall.
  dlkroya({ box }) {
    const red: Tint = [0.62, 0.11, 0.1];
    const cream: Tint = [0.85, 0.76, 0.6];
    const timber: Tint = [0.36, 0.22, 0.14];
    box(0, 1, 2.2, 24, 4.4, 4, timber);
    box(0, 3.3, 2.4, 25, 0.4, 5, cream);
    for (const x of [-11.8, 11.8]) for (const z of [-4, 4.2]) box(x, 7, z, 0.5, 15.6, 0.5, timber);
    for (let i = 0; i < 12; i++) {
      const x = -12.1 + i * 2.2;
      box(x, 17.6, 1.4, 2.2, 0.3, 12, i % 2 ? cream : red, 0.34);
      box(x, 15.1, 7.05, 2.2, 1.3, 0.2, i % 2 ? cream : red);
    }
    box(0, 9, -4.4, 24, 16, 0.3, timber);
  },

  // Still going up, so its scaffold is still standing.
  dlworkora({ box }, signs) {
    const pole: Tint = [0.5, 0.56, 0.54];
    for (const z of [-4, 4]) {
      for (let i = 0; i < 4; i++) box(-11.4 + i * 7.6, 10.5, z, 0.3, 23, 0.3, pole);
      for (let j = 0; j < 4; j++) box(0, 2 + j * 6.4, z, 24, 0.26, 0.26, pole);
    }
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) box(-11.4 + i * 7.6, 2 + j * 6.4, 0, 0.22, 0.22, 8, pole);
    }
    for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]]) {
      box(-7.6 + i * 7.6, 2.2 + j * 6.4, 0, 7.4, 0.24, 7.8, [0.34, 0.3, 0.24]);
    }
    const boards: [string, number, number][] = [
      ["Recruitment", -3.8, 11.6],
      ["Bug hunting", -3.8, 5.2],
      ["Notifications", 7.6, 5.2],
    ];
    for (const [name, x, y] of boards) {
      const wide = x < 0 ? 14.6 : 7;
      box(x, y, 4.5, wide, 5, 0.4, PALE);
      box(x, y - 2.5, 4.76, wide, 0.14, 0.14, LIT);
      signs.push({ name, x, y, z: 4.8, width: x < 0 ? 19 : 9.5 });
    }
  },

  // Blocks that each hold on to the one before.
  "ownership-web"({ box }, signs) {
    const chain: [number, number, number][] = [
      [-5.6, 3.2, 5],
      [1.8, 4.8, 2.6],
      [9, 7.2, 0],
      [3, 12.2, -2],
      [-4.4, 15.4, -4],
      [-11, 19, -6],
    ];
    chain.forEach(([x, y, z], i) => {
      box(x, y, z, 5.4, 5.4, 5.4, PALE);
      for (const s of [-1, 1]) box(x, y + s * 2.72, z + 2.72, 5.5, 0.14, 0.14, LIT);
      if (!i) return;
      const [a, b, c] = chain[i - 1];
      // Square links: across, then up, then back.
      box((a + x) / 2, b, c, Math.abs(x - a), 0.5, 0.5, LIT);
      box(x, (b + y) / 2, c, 0.5, Math.abs(y - b), 0.5, LIT);
      box(x, y, (c + z) / 2, 0.5, 0.5, Math.abs(z - c), LIT);
    });
    signs.push({ name: "Ledger", x: -5.6, y: 3.2, z: 7.8, width: 9 });
  },

  // Shelves.
  "e-library"({ box }) {
    const timber: Tint = [0.32, 0.22, 0.15];
    const cloth: Tint[] = [[0.5, 0.2, 0.16], [0.18, 0.3, 0.36], [0.62, 0.52, 0.36], [0.22, 0.34, 0.26], [0.4, 0.34, 0.42]];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [middle, back, levels] of [[-6.6, 0, 5], [6.6, -5, 6]]) {
      const height = levels * 4 + 0.4;
      box(middle, height / 2, back - 1.6, 12, height, 0.3, DARK);
      for (const s of [-1, 1]) box(middle + s * 6, height / 2 - 0.6, back, 0.4, height + 1.6, 3.4, timber);
      for (let level = 0; level <= levels; level++) {
        const y = 0.6 + level * 4;
        box(middle, y, back, 12, 0.35, 3.4, timber);
        if (level === levels) continue;
        box(middle, y + 3.7, back + 1.5, 11.4, 0.1, 0.1, LIT);
        // A few gaps, where something has been borrowed.
        for (let x = -5.4; x < 5.3; ) {
          const thick = 0.34 + random() * 0.5;
          const tall = 2 + random() * 1.1;
          if (random() > 0.12) {
            box(middle + x + thick / 2, y + 0.18 + tall / 2, back + 0.3, thick - 0.05, tall, 2, cloth[Math.floor(random() * 5)]);
          }
          x += thick;
        }
      }
    }
  },
};

interface GalleryMaterials {
  built: Material;
  depth: Material;
  lamp: Material;
}

export function createGallery(shared: Record<string, IUniform>, materials: GalleryMaterials) {
  const group = new Group();
  const owned: { dispose: () => void }[] = [];
  const plane = new PlaneGeometry(1, 1);
  owned.push(plane);

  /** Depth first, so nothing hidden is ever shaded. */
  const add = (geometry: BufferGeometry, parent: Group) => {
    owned.push(geometry);
    for (const [material, order] of [[materials.depth, -2], [materials.built, -1]] as const) {
      const mesh = new Mesh(geometry, material);
      mesh.renderOrder = order;
      mesh.layers.enable(1);
      parent.add(mesh);
    }
  };

  const shell = createKit();
  const length = FRONT - BACK;
  const middle = (FRONT + BACK) / 2;
  shell.frame(FRONT, 25, 30, 150, 74, 6);
  shell.frame(FRONT + 7, 31, 35, 62, 56, 5);
  for (let i = 1; i <= rooms.length; i++) shell.frame(FRONT - ROOM * i, 27, 36, WALL + 4, ROOF + 4, 4);
  for (const s of [-1, 1]) {
    shell.box(s * (WALL + 3), ROOF / 2 - 1, middle, 6, ROOF + 2, length);
    shell.box(s * 13, ROOF - 0.3, middle, 0.7, 0.5, length - 8, LIT);
  }
  shell.box(0, ROOF + 2, middle, WALL * 2 + 12, 4, length);
  add(shell.build(), group);

  const hallSigns: Sign[] = [{ name: "DL Projects", x: 0, y: 32.7, z: FRONT + 9.6, width: 36 }];
  const stages = rooms.map(({ name }) => {
    const stage = new Group();
    const kit = createKit();
    const signs: Sign[] = [];
    builders[name](kit, signs);
    add(kit.build(), stage);
    group.add(stage);
    return { name, at: stopIndex(name), stage, signs };
  });
  const stageOf = (name: RoomName) => stages[rooms.findIndex((room) => room.name === name)].stage;

  const tinted = (w: number, h: number, d: number, tint: Tint) => {
    const kit = createKit();
    kit.box(0, 0, 0, w, h, d, tint);
    const geometry = kit.build();
    owned.push(geometry);
    return geometry;
  };
  const place = new Matrix4();

  const keys = new InstancedMesh(tinted(1.42, 1.1, 1.42, [0.7, 0.68, 0.78]), materials.built, KEYS.across * KEYS.deep);
  keys.frustumCulled = false;
  keys.layers.enable(1);
  stageOf("dltyping").add(keys);

  const toolGeometry = tinted(4.2, 2.6, 2.6, [0.42, 0.46, 0.6]);
  const tools = TOOLS.map((name, i) => {
    const tool = new Group();
    const block = new Mesh(toolGeometry, materials.built);
    block.layers.enable(1);
    tool.add(block);
    stageOf("dltools").add(tool);
    return { name, tool, home: TOOL_PLACES[i] };
  });

  // Lanterns along the front of the stall.
  const lanterns = new InstancedMesh(plane, materials.lamp, 5);
  for (let i = 0; i < 5; i++) lanterns.setMatrixAt(i, place.makeScale(5, 5, 5).setPosition(-10.4 + i * 5.2, 13.4, 7.4));
  lanterns.frustumCulled = false;
  lanterns.layers.enable(1);
  stageOf("dlkroya").add(lanterns);

  let lettered = false;
  let narrow = false;

  return {
    group,

    /** Writes the signs, once the page's own typeface has loaded. */
    letter(font: string) {
      if (lettered) return;
      lettered = true;
      const write = (sign: Sign, parent: Group) => {
        const made = createSign(sign, font, plane, shared);
        owned.push(made);
        parent.add(made.mesh);
      };
      hallSigns.forEach((sign) => write(sign, group));
      stages.forEach(({ signs, stage }) => signs.forEach((sign) => write(sign, stage)));
      tools.forEach(({ name, tool }) => write({ name, x: 0, y: 0, z: 1.32, width: 7.6 }, tool));
    },

    arrange(aspect: number, stacked: boolean) {
      narrow = stacked;
      for (const { name, stage } of stages) {
        const { x, z, scale } = stageFrame(name, aspect, stacked);
        stage.position.set(x, 0, z);
        stage.scale.setScalar(scale);
      }
    },

    update(route: number, elapsed: number) {
      for (const { at, stage } of stages) {
        stage.visible = route > at - 2.2 && route < at + 0.95;
        stage.position.y = stageSink(at, route, narrow);
      }

      if (stageOf("dltyping").visible) {
        let n = 0;
        for (let row = 0; row < KEYS.deep; row++) {
          for (let i = 0; i < KEYS.across; i++) {
            // Mostly still, with a few keys going down as if being typed on.
            const beat = Math.sin(elapsed * 1.7 + Math.sin(i * 12.9 + row * 78.2) * 40);
            const down = Math.max(0, beat - 0.9) * 6;
            keys.setMatrixAt(
              n++,
              place.makeTranslation(
                (i - (KEYS.across - 1) / 2) * KEYS.pitch + (row % 2) * 0.4 - 3.2,
                1 + row * 0.42 - down,
                12.4 - row * KEYS.pitch
              )
            );
          }
        }
        keys.instanceMatrix.needsUpdate = true;
      }
      if (stageOf("dltools").visible) {
        tools.forEach(({ tool, home: [x, y, z] }, i) => {
          tool.position.set(x, y + Math.sin(elapsed * 0.7 + i * 1.9) * 0.35, z);
          tool.rotation.set(Math.sin(elapsed * 0.5 + i) * 0.06, Math.sin(elapsed * 0.4 + i * 2.3) * 0.16, 0);
        });
      }
    },

    dispose() {
      keys.dispose();
      lanterns.dispose();
      owned.forEach((item) => item.dispose());
      group.clear();
    },
  };
}
