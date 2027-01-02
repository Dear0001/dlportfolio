import { Group, Mesh, PlaneGeometry, ShaderMaterial, TextureLoader, type IUniform, type Texture, type WebGLRenderer } from "three";
import { travellerFragment, travellerVertex } from "../shaders";

/*
  Phea Dalen at the oar, cut out of public/images/journey/image-4.jpeg. He is
  drawn, so he stands on a flat sheet that always faces the camera; the vertex
  shader bends the sheet to make him breathe and move.
*/

/** The picture's size, and the point in it that stands on the boards. */
const PICTURE = { url: "/images/journey/traveller.webp", width: 910, height: 760, footX: 500, footY: 690 };
/** World units to one of its pixels. */
const SCALE = 0.0024;

export function createTraveller(u: Record<string, IUniform>) {
  const blink = { value: 0 };
  const picture: { value: Texture | null } = { value: null };
  const geometry = new PlaneGeometry(PICTURE.width * SCALE, PICTURE.height * SCALE, 40, 34);
  geometry.translate((PICTURE.width / 2 - PICTURE.footX) * SCALE, (PICTURE.footY - PICTURE.height / 2) * SCALE, 0);
  const material = new ShaderMaterial({
    uniforms: { ...u, uPicture: picture, uBlink: blink, uScale: { value: SCALE } },
    vertexShader: travellerVertex,
    fragmentShader: travellerFragment,
    transparent: true,
  });
  const mesh = new Mesh(geometry, material);
  mesh.layers.enable(1);
  const group = new Group();
  group.add(mesh);
  group.visible = false;

  let loaded: Texture | null = null;
  let gone = false;
  new TextureLoader().load(PICTURE.url, (texture) => {
    texture.anisotropy = 4;
    if (gone) texture.dispose();
    else loaded = texture;
  });

  return {
    group,
    /** True once his picture is there to draw. */
    arrive(gl: WebGLRenderer) {
      if (!loaded) return false;
      // Sent to the GPU now, rather than in the first frame that shows him.
      gl.initTexture(loaded);
      picture.value = loaded;
      group.visible = true;
      return true;
    },
    update(elapsed: number, facing: number) {
      group.rotation.y = facing;
      const beat = (elapsed + Math.sin(elapsed * 0.7) * 0.6) % 4.3;
      blink.value = Math.max(0, 1 - Math.abs(beat - 0.1) / 0.1);
    },
    dispose() {
      // React runs effects twice in development, and the world is used again.
      gone = loaded === null && !group.parent;
      geometry.dispose();
      material.dispose();
      loaded?.dispose();
    },
  };
}
