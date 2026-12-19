import * as THREE from "three";
import { forEach, map, max } from "lodash-es";

/** Share of each half of the view kept empty around the fitted box. */
export const FIT_MARGIN = 0.15;
/** Glyph size (em) as a share of a label canvas's height. */
const EM = 0.7;
const CANVAS_H = 96;

/** The eight corners of a box, in world space after `obj`'s current transform. */
export function worldCorners(box: THREE.Box3, obj: THREE.Object3D) {
  obj.updateMatrixWorld();
  const { min: a, max: b } = box;
  const xs = [a.x, b.x];
  const ys = [a.y, b.y];
  const zs = [a.z, b.z];
  return map(
    [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]],
    ([i, j, k]) => new THREE.Vector3(xs[i], ys[j], zs[k]).applyMatrix4(obj.matrixWorld)
  );
}

/**
 * Places the camera along `dir` (unit vector from the target towards the camera) at the nearest distance from
 * which every point lies inside the view, leaving `margin` of each half-view empty; it looks at the points' centre.
 */
export function fitCamera(camera: THREE.PerspectiveCamera, points: THREE.Vector3[], dir: THREE.Vector3, margin = FIT_MARGIN) {
  const centre = new THREE.Box3().setFromPoints(points).getCenter(new THREE.Vector3());
  const forward = dir.clone().negate();
  const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward);
  const ty = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (1 - margin);
  const tx = ty * camera.aspect;
  const need = map(points, (p) => {
    const q = p.clone().sub(centre);
    return q.dot(dir) + Math.max(Math.abs(q.dot(right)) / tx, Math.abs(q.dot(up)) / ty);
  });
  const distance = Math.max(camera.near * 4, max(need) ?? 1);
  camera.position.copy(centre).addScaledVector(dir, distance);
  camera.lookAt(centre);
}

/** A screen-sized label: a rounded tag whose width follows its text; its size is set in CSS pixels by `sizeLabels`. */
export function makeScreenLabel(text: string, bg: string, fg = "#ffffff", isOnTop = true) {
  const font = `bold ${Math.round(CANVAS_H * EM)}px system-ui, sans-serif`;
  const probe = document.createElement("canvas").getContext("2d");
  if (probe) probe.font = font;
  const width = Math.ceil((probe?.measureText(text).width ?? text.length * 38) + 34);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(2, 4, width - 4, CANVAS_H - 8, 22);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, width / 2, CANVAS_H / 2 + 3);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, sizeAttenuation: false, depthTest: !isOnTop }));
  sprite.userData.aspect = width / CANVAS_H;
  sprite.renderOrder = 5;
  return sprite;
}

/** Sprite height that shows glyphs `emPx` CSS pixels tall through a camera of vertical `fov` on a canvas `heightPx` high. */
export const labelHeight = (fov: number, heightPx: number, emPx: number) =>
  ((emPx / EM) * 2 * Math.tan(THREE.MathUtils.degToRad(fov / 2))) / Math.max(1, heightPx);

/** Sizes one screen label to height `h` (see `labelHeight`), keeping its text's aspect. */
export const sizeLabel = ({ scale, userData }: THREE.Sprite, h: number) => {
  const { aspect }: { aspect?: number } = userData;
  return scale.set(h * (aspect ?? 1), h, 1);
};

/** Sizes screen labels so their glyphs are `emPx` CSS pixels tall on a canvas `heightPx` CSS pixels high. */
export function sizeLabels(labels: THREE.Sprite[], camera: THREE.PerspectiveCamera, heightPx: number, emPx: number) {
  const h = labelHeight(camera.fov, heightPx, emPx);
  forEach(labels, (s) => sizeLabel(s, h));
}
