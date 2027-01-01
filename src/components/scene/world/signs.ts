import {
  CanvasTexture,
  LinearFilter,
  Mesh,
  ShaderMaterial,
  type BufferGeometry,
  type IUniform,
} from "three";
import { labelFragment, pictureVertex } from "../shaders";

export interface Sign {
  name: string;
  x: number;
  y: number;
  z: number;
  /** Width of the whole plate; letters are about a twelfth of it high. */
  width: number;
}

/** Lettering in the page's own typeface, on a plate eight times as wide as high. */
export function createSign(
  { name, x, y, z, width }: Sign,
  font: string,
  plane: BufferGeometry,
  shared: Record<string, IUniform>
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 128;
  const pen = canvas.getContext("2d");
  if (pen) {
    pen.font = `600 88px ${font}`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillStyle = "#fff";
    pen.fillText(name, 512, 68);
  }
  const texture = new CanvasTexture(canvas);
  texture.magFilter = LinearFilter;
  texture.anisotropy = 4;
  const material = new ShaderMaterial({
    uniforms: { ...shared, uMap: { value: texture } },
    vertexShader: pictureVertex,
    fragmentShader: labelFragment,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new Mesh(plane, material);
  mesh.scale.set(width, width / 8, 1);
  mesh.position.set(x, y, z);
  return {
    mesh,
    dispose() {
      texture.dispose();
      material.dispose();
    },
  };
}
