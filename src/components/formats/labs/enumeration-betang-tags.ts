import * as THREE from "three";
import { forEach, map } from "lodash-es";

interface PlaceCurtainInput {
  side: number;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
}

/** Canvas of a tag (px), and the widest text run allowed on it. */
const TAG_WIDTH = 192;
const TAG_HEIGHT = 128;
const TEXT_MAX_WIDTH = 172;
const FONT_MAX = 100;

/**
 * A door plaque or a turn badge: a rounded tag whose text is drawn as large as fits. Digits are about
 * 0.72 × the font size tall, so a single-digit tag of height h shows digits of 0.72 · 100 / 128 · h ≈ 0.56 h.
 */
export function makeTag(text: string, background: string, foreground = "#ffffff") {
  const canvas = document.createElement("canvas");
  canvas.width = TAG_WIDTH;
  canvas.height = TAG_HEIGHT;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = background;
    context.beginPath();
    context.roundRect(4, 6, TAG_WIDTH - 8, TAG_HEIGHT - 12, 26);
    context.fill();
    context.font = `bold ${FONT_MAX}px system-ui, sans-serif`;
    const size = Math.min(
      FONT_MAX,
      Math.floor((TEXT_MAX_WIDTH / Math.max(1, context.measureText(text).width)) * FONT_MAX)
    );
    context.font = `bold ${size}px system-ui, sans-serif`;
    context.fillStyle = foreground;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, TAG_WIDTH / 2, TAG_HEIGHT / 2 + 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, fog: false }));
}

/** Width : height of a tag, for its sprite scale. */
export const TAG_ASPECT = TAG_WIDTH / TAG_HEIGHT;

/** A horizontal ramp from the mist colour (opaque) to clear. */
function mistRamp(color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 4;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createLinearGradient(0, 0, 256, 0);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.35, color);
    gradient.addColorStop(1, "rgba(217,221,208,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const CURTAIN_Z = -0.5;

/**
 * Two mist curtains riding at the left and right edges of the view (children of the camera), so the row
 * of bilik fades out at the frame edges wherever the camera pans: the house has no last door in sight.
 * Returns a sizer to call each frame with the camera (its aspect may change).
 */
export function addMistCurtains(scene: THREE.Scene, camera: THREE.PerspectiveCamera, color: string) {
  scene.add(camera);
  const material = new THREE.MeshBasicMaterial({
    map: mistRamp(color),
    transparent: true,
    depthTest: false,
    depthWrite: false,
    fog: false,
  });
  const createCurtain = (side: number) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    mesh.renderOrder = 999;
    if (side > 0) mesh.rotation.z = Math.PI;
    camera.add(mesh);
    return { side, mesh };
  };
  const curtains = map([-1, 1], createCurtain);
  return ({ fov: fieldOfView, aspect }: THREE.PerspectiveCamera) => {
    const halfHeight = Math.tan(THREE.MathUtils.degToRad(fieldOfView / 2)) * -CURTAIN_Z;
    const halfWidth = halfHeight * aspect;
    const curtainWidth = halfWidth * (aspect > 1.4 ? 0.34 : 0.2);
    const placeCurtain = ({ side, mesh }: PlaceCurtainInput) => {
      mesh.scale.set(curtainWidth, halfHeight * 2.2, 1);
      mesh.position.set(side * (halfWidth - curtainWidth / 2), 0, CURTAIN_Z);
    };
    forEach(curtains, placeCurtain);
  };
}
