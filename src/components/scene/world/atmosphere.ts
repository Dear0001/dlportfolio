import {
  BufferAttribute,
  BufferGeometry,
  CustomBlending,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  ShaderMaterial,
  TorusGeometry,
  DoubleSide,
  type IUniform,
  type Material,
} from "three";
import { birdFragment, glowVertex, lanternFragment } from "../shaders";

/*
  Small things in the air: embers in the entrance hall, birds over the bay, and
  at the very end the gate the sun rises in, with lanterns let go around it.
  The boat's own lantern leads here from the first screen.
*/

/** The gate stands in the sea beyond the last columns. */
const GATE = { y: 15, z: -2346, radius: 24 };

/** The same numbers every visit, spread evenly enough to look natural. */
const scatter = (i: number, salt: number) => {
  const n = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

/** Two bent triangles: wings, seen from below and behind. */
function birdGeometry() {
  const geometry = new BufferGeometry();
  const points = [0, 0, 0, -1, 0.42, 0.1, -0.42, 0.34, -0.22, 0, 0, 0, 0.42, 0.34, -0.22, 1, 0.42, 0.1];
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(points), 3));
  return geometry;
}

interface AtmosphereMaterials {
  glow: Material;
  stone: Material;
}

export function createAtmosphere(shared: Record<string, IUniform>, materials: AtmosphereMaterials, lite: boolean) {
  const group = new Group();
  const plane = new PlaneGeometry(1, 1);
  const wings = birdGeometry();
  const place = new Matrix4();

  const paper = new ShaderMaterial({
    vertexShader: glowVertex,
    fragmentShader: lanternFragment,
    transparent: true,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  });
  const ink = new ShaderMaterial({
    uniforms: shared,
    vertexShader: glowVertex.replace("vUv = uv * 2.0 - 1.0;", "vUv = vec2(0.0);"),
    fragmentShader: birdFragment,
    side: DoubleSide,
  });

  const cloud = (geometry: BufferGeometry, material: Material, count: number, mirrored = false) => {
    const mesh = new InstancedMesh(geometry, material, count);
    mesh.frustumCulled = false;
    if (mirrored) mesh.layers.enable(1);
    group.add(mesh);
    return mesh;
  };
  const embers = cloud(plane, materials.glow, lite ? 22 : 54);
  const birds = cloud(wings, ink, lite ? 9 : 15);
  const lanterns = cloud(plane, paper, lite ? 34 : 80, true);
  lanterns.renderOrder = 3;

  const ring = new TorusGeometry(GATE.radius, 1.7, lite ? 8 : 12, lite ? 72 : 128);
  const tint = new Float32Array(ring.attributes.position.count * 3).fill(0.8);
  ring.setAttribute("tint", new BufferAttribute(tint, 3));
  const gate = new Mesh(ring, materials.stone);
  gate.position.set(0, GATE.y, GATE.z);
  gate.layers.enable(1);
  group.add(gate);

  let reach = 40;

  return {
    group,
    /** Half the width of the entrance hall. */
    fill: (width: number) => void (reach = width),

    /** `release` is how many of the lanterns have been let go, 0 to 1. */
    update(elapsed: number, cameraZ: number, indoors: boolean, sky: boolean, release: number, aspect: number) {
      embers.visible = indoors;
      if (indoors) {
        for (let i = 0; i < embers.count; i++) {
          const life = (elapsed * (0.025 + scatter(i, 1) * 0.03) + scatter(i, 2)) % 1;
          const size = (0.5 + scatter(i, 3) * 1.1) * Math.sin(Math.PI * life);
          place
            .makeScale(size, size, size)
            .setPosition(
              (scatter(i, 4) * 2 - 1) * reach + Math.sin(elapsed * 0.3 + i) * 1.4,
              1 + life * 20,
              -14 - scatter(i, 5) * 72
            );
          embers.setMatrixAt(i, place);
        }
        embers.instanceMatrix.needsUpdate = true;
      }

      birds.visible = sky;
      if (sky) {
        const wide = Math.min(1, aspect);
        for (let i = 0; i < birds.count; i++) {
          const size = 2.6 + scatter(i, 6) * 1.8;
          // A few beats, then a glide.
          const beat = Math.sin(elapsed * (5 + scatter(i, 7) * 2) + i * 2.4) * Math.max(0, Math.sin(elapsed * 0.5 + i));
          const along = ((elapsed * 0.011 + 0.34) % 1) * 2 - 1;
          place
            .makeScale(size, size * (0.5 + beat * 0.9), size)
            .setPosition(
              (along * 170 + (scatter(i, 8) - 0.5) * 74) * wide,
              62 + (scatter(i, 9) - 0.5) * 30 + Math.sin(elapsed * 0.4 + i) * 1.5,
              cameraZ - 330 - scatter(i, 10) * 50
            );
          birds.setMatrixAt(i, place);
        }
        birds.instanceMatrix.needsUpdate = true;
      }

      gate.visible = lanterns.visible = release > 0;
      if (release > 0) {
        for (let i = 0; i < lanterns.count; i++) {
          const life = (elapsed * (0.011 + scatter(i, 11) * 0.008) + scatter(i, 12)) % 1;
          const near = scatter(i, 13);
          const out = Math.min(1, Math.max(0, release * 1.6 - scatter(i, 14) * 0.6));
          const size = 5.4 * out * Math.min(1, life * 9, (1 - life) * 6);
          // Kept out of the middle, which belongs to the sun and the words.
          const side = i % 2 ? 1 : -1;
          const spread = (5 + Math.pow(scatter(i, 15), 0.8) * 62) * Math.min(1, 0.4 + aspect * 0.5);
          place
            .makeScale(size, size, size)
            .setPosition(
              side * spread + Math.sin(elapsed * 0.35 + i * 1.7) * 1.8,
              1 + life * 62,
              GATE.z + 34 - near * 130
            );
          lanterns.setMatrixAt(i, place);
        }
        lanterns.instanceMatrix.needsUpdate = true;
      }
    },

    dispose() {
      [embers, birds, lanterns].forEach((mesh) => mesh.dispose());
      [plane, wings, ring, paper, ink].forEach((item) => item.dispose());
      group.clear();
    },
  };
}
