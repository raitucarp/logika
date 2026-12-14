import * as THREE from "three";
import { forEach, map } from "lodash-es";

/** Canvas of a tag (px), and the widest text run allowed on it. */
const TAG_W = 192;
const TAG_H = 128;
const TEXT_MAX_W = 172;
const FONT_MAX = 100;

/**
 * A door plaque or a turn badge: a rounded tag whose text is drawn as large as fits. Digits are about
 * 0.72 × the font size tall, so a single-digit tag of height h shows digits of 0.72 · 100 / 128 · h ≈ 0.56 h.
 */
export function makeTag(text: string, bg: string, fg = "#ffffff") {
  const canvas = document.createElement("canvas");
  canvas.width = TAG_W;
  canvas.height = TAG_H;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(4, 6, TAG_W - 8, TAG_H - 12, 26);
    ctx.fill();
    ctx.font = `bold ${FONT_MAX}px system-ui, sans-serif`;
    const size = Math.min(FONT_MAX, Math.floor((TEXT_MAX_W / Math.max(1, ctx.measureText(text).width)) * FONT_MAX));
    ctx.font = `bold ${size}px system-ui, sans-serif`;
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, TAG_W / 2, TAG_H / 2 + 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, fog: false }));
}

/** Width : height of a tag, for its sprite scale. */
export const TAG_ASPECT = TAG_W / TAG_H;

/** A horizontal ramp from the mist colour (opaque) to clear. */
function mistRamp(color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 4;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0, color);
    grad.addColorStop(0.35, color);
    grad.addColorStop(1, "rgba(217,221,208,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 4);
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
  const mat = new THREE.MeshBasicMaterial({ map: mistRamp(color), transparent: true, depthTest: false, depthWrite: false, fog: false });
  const curtains = map([-1, 1], (side) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    m.renderOrder = 999;
    if (side > 0) m.rotation.z = Math.PI;
    camera.add(m);
    return { side, m };
  });
  return (cam: THREE.PerspectiveCamera) => {
    const halfH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * -CURTAIN_Z;
    const halfW = halfH * cam.aspect;
    const w = halfW * (cam.aspect > 1.4 ? 0.34 : 0.2);
    forEach(curtains, ({ side, m }) => {
      m.scale.set(w, halfH * 2.2, 1);
      m.position.set(side * (halfW - w / 2), 0, CURTAIN_Z);
    });
  };
}
