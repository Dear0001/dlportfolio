import {
  BoxGeometry,
  Color,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Texture,
  Vector3,
  type IUniform,
  type Material,
  type PerspectiveCamera,
} from "three";
import { FIELD_OF_VIEW, stopIndex } from "../scenes";
import { pictureFragment, pictureVertex } from "../shaders";
import { screens, stageFrame } from "./gallery";

/*
  Pictures standing in the bay, and screenshots on the stages of the gallery. Those in the bay rise out of the water as the
  camera comes up to them. The real <img> stays in the page inside a button or link, which is
  laid over the 3D picture every frame, so clicks, focus and hover are ordinary.
*/
const plan = {
  // `at` is the stop it is seen from, `distance` how far away it is then, and
  // `side` where its middle falls, from -1 (left edge) to 1 (right edge).
  lead: { at: "picture", distance: 34, side: 0.44, height: 12.6 },
  left: { at: "pair", distance: 37, side: -0.5, height: 14.2 },
  right: { at: "pair", distance: 37, side: 0.48, height: 12.2 },
  portrait: { at: "about", distance: 33, side: -0.47, height: 12.3 },
} as const;

type PictureName = keyof typeof plan;
const isPicture = (name: string): name is PictureName => name in plan;

const LIFT = 1.5;
const tan = Math.tan((FIELD_OF_VIEW * Math.PI) / 360);

interface Standing {
  name: string;
  /** The stop it is seen from. */
  at: number;
  /** Height of its lower edge on its own stand. */
  lift: number;
  load: () => void;
  button: HTMLElement;
  group: Group;
  material: ShaderMaterial;
  width: number;
  height: number;
  hover: number;
}

const ramp = (from: number, to: number, n: number) => {
  const t = Math.min(1, Math.max(0, (n - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export function createPictures(shared: Record<string, IUniform>, stone: Material, bezel: Material) {
  const group = new Group();
  const standing: Standing[] = [];
  const unit = { box: new BoxGeometry(1, 1, 1), plane: new PlaneGeometry(1, 1) };
  const corner = new Vector3();
  let disposed = false;

  const hang = (button: HTMLElement) => {
    const name = button.dataset.picture ?? "";
    const image = button.querySelector("img");
    const screen = screens[name];
    if (!image || !(screen || isPicture(name))) return;
    const ratio = Number(image.getAttribute("height")) / Number(image.getAttribute("width"));
    const height = screen ? screen.width * ratio : plan[name as PictureName].height;
    const lift = screen ? 0 : LIFT;
    // The attributes, not the size it happens to be drawn at.
    const width = height / ratio;

    const texture = new Texture<ImageBitmap>();
    texture.flipY = false;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = 4;
    const material = new ShaderMaterial({
      uniforms: {
        ...shared,
        uMap: { value: texture },
        uLoaded: { value: 0 },
        uHover: { value: 0 },
        // The studio portrait has a white backdrop: let it take the bay's light.
        uDaylight: { value: name === "portrait" ? 0.75 : 0 },
        uPaper: { value: new Color(0.8, 0.78, 0.73) },
      },
      vertexShader: pictureVertex,
      fragmentShader: pictureFragment,
    });
    // A bitmap of the file itself: an <img> reports the size it is drawn at.
    const show = async () => {
      const bitmap = await createImageBitmap(image, { imageOrientation: "flipY" });
      if (disposed) return bitmap.close();
      texture.image = bitmap;
      texture.needsUpdate = true;
      material.uniforms.uLoaded.value = 1;
    };
    // The page's own image, so nothing is downloaded twice, and not before
    // the camera is on its way there.
    let asked = false;
    const load = () => {
      if (asked) return;
      asked = true;
      image.loading = "eager";
      if (image.complete && image.naturalWidth) void show().catch(() => {});
      else image.addEventListener("load", () => void show().catch(() => {}), { once: true });
    };

    const slab = new Mesh(unit.box, screen ? bezel : stone);
    if (screen) {
      slab.scale.set(width + 0.5, height + 0.5, 0.5);
      slab.position.y = height / 2;
    } else {
      slab.scale.set(width + 0.9, height + LIFT + 3.45, 0.7);
      slab.position.y = (height + LIFT + 0.45 - 3) / 2;
    }
    const front = new Mesh(unit.plane, material);
    front.scale.set(width, height, 1);
    front.position.set(0, lift + height / 2, 0.37);
    const stand = new Group();
    for (const mesh of [slab, front]) {
      mesh.layers.enable(1);
      stand.add(mesh);
    }
    group.add(stand);
    const at = stopIndex(screen ? screen.room : plan[name as PictureName].at);
    standing.push({ name, at, lift, load, button, group: stand, material, width, height, hover: 0 });
  };

  return {
    group,
    hang(buttons: Iterable<HTMLElement>) {
      disposed = false;
      Array.from(buttons).forEach(hang);
    },

    /** Places everything for this screen. Returns the middle of the way through the pair. */
    arrange(aspect: number, stops: readonly { x: number; z: number }[]) {
      const edges = { left: -2, right: 2 };
      for (const picture of standing) {
        const screen = screens[picture.name];
        if (screen) {
          const frame = stageFrame(screen.room, aspect);
          const [x, y, z] = screen.at;
          picture.group.scale.setScalar(frame.scale);
          picture.group.position.set(frame.x + x * frame.scale, y * frame.scale, frame.z + z * frame.scale);
          picture.group.rotation.y = screen.turn ?? 0;
          continue;
        }
        if (!isPicture(picture.name)) continue;
        const { at, distance, side } = plan[picture.name];
        const stop = stops[stopIndex(at)];
        const half = tan * aspect * distance;
        // Never wider than its half of a narrow screen.
        const scale = Math.min(1, (half * 0.98) / (picture.width + 0.9));
        picture.group.scale.setScalar(scale);
        picture.group.position.x = stop.x + side * half;
        picture.group.position.z = stop.z - distance;
        const reach = ((picture.width + 0.9) / 2) * scale;
        if (picture.name === "left") edges.left = picture.group.position.x + reach;
        if (picture.name === "right") edges.right = picture.group.position.x - reach;
      }
      return (edges.left + edges.right) / 2;
    },

    update(route: number, camera: PerspectiveCamera, width: number, height: number, delta: number) {
      for (const picture of standing) {
        const { at, button, group: stand, lift, material } = picture;
        if (route > at - 3 && route < at + 2) picture.load();
        const size = stand.scale.y;
        let reachable: boolean;
        if (screens[picture.name]) {
          stand.visible = route > at - 2.2 && route < at + 0.95;
          reachable = Math.abs(route - at) < 0.5;
        } else {
          const risen = ramp(at - 0.72, at - 0.12, route);
          stand.visible = risen > 0 && route < at + 2;
          stand.position.y = -(picture.height + LIFT + 1) * size * (1 - risen);
          reachable = stand.visible && risen > 0.6 && camera.position.z - stand.position.z > 12;
        }
        button.toggleAttribute("data-away", !reachable);
        const wanted = reachable && button.matches(":hover, :focus-visible") ? 1 : 0;
        picture.hover += (wanted - picture.hover) * (1 - Math.exp(-9 * delta));
        material.uniforms.uHover.value = picture.hover;
        if (!reachable) continue;

        const halfWidth = (picture.width / 2) * size;
        const [cos, sin] = [Math.cos(stand.rotation.y), Math.sin(stand.rotation.y)];
        const place = (x: number, y: number) => {
          corner.set(
            stand.position.x + x * cos,
            stand.position.y + y * size,
            stand.position.z - x * sin + 0.37 * size
          );
          corner.project(camera);
          return [((corner.x + 1) / 2) * width, ((1 - corner.y) / 2) * height];
        };
        // The box around all four corners, in case it is turned.
        const [left, leftTop] = place(-halfWidth, lift + picture.height);
        const [right, rightBottom] = place(halfWidth, lift);
        const top = Math.min(leftTop, place(halfWidth, lift + picture.height)[1]);
        const bottom = Math.max(rightBottom, place(-halfWidth, lift)[1]);
        const { style } = button;
        style.setProperty("--x", `${left.toFixed(1)}px`);
        style.setProperty("--y", `${top.toFixed(1)}px`);
        style.setProperty("--w", `${(right - left).toFixed(1)}px`);
        style.setProperty("--h", `${(bottom - top).toFixed(1)}px`);
      }
    },

    dispose() {
      disposed = true;
      unit.box.dispose();
      unit.plane.dispose();
      for (const { material, button } of standing) {
        const texture = material.uniforms.uMap.value as Texture<ImageBitmap>;
        texture.image?.close();
        texture.dispose();
        material.dispose();
        button.removeAttribute("data-away");
      }
      standing.length = 0;
      group.clear();
    },
  };
}
