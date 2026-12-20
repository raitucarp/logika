import * as THREE from "three";
import { forEach, map, max } from "lodash-es";

/** Share of each half of the view kept empty around the fitted box. */
export const FIT_MARGIN = 0.15;
/** Glyph size (em) as a share of a label canvas's height. */
const glyphShare = 0.7;
const CANVAS_HEIGHT = 96;

/** The eight corners of a box, in world space after `obj`'s current transform. */
export function worldCorners(box: THREE.Box3, object: THREE.Object3D) {
  object.updateMatrixWorld();
  const { min: firstVector, max: secondVector } = box;
  const xValues = [firstVector.x, secondVector.x];
  const yValues = [firstVector.y, secondVector.y];
  const zValues = [firstVector.z, secondVector.z];
  const toWorldCorner = ([index, innerIndex, depthIndex]: number[]) =>
    new THREE.Vector3(xValues[index], yValues[innerIndex], zValues[depthIndex]).applyMatrix4(object.matrixWorld);
  return map(
    [
      [0, 0, 0],
      [1, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
      [0, 0, 1],
      [1, 0, 1],
      [0, 1, 1],
      [1, 1, 1],
    ],
    toWorldCorner
  );
}

/**
 * Places the camera along `dir` (unit vector from the target towards the camera) at the nearest distance from
 * which every point lies inside the view, leaving `margin` of each half-view empty; it looks at the points' centre.
 */
export function fitCamera(
  camera: THREE.PerspectiveCamera,
  points: THREE.Vector3[],
  direction: THREE.Vector3,
  margin = FIT_MARGIN
) {
  const centre = new THREE.Box3().setFromPoints(points).getCenter(new THREE.Vector3());
  const forward = direction.clone().negate();
  const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward);
  const targetY = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (1 - margin);
  const targetX = targetY * camera.aspect;
  const measureNeededDistance = (point: THREE.Vector3) => {
    const vector = point.clone().sub(centre);
    return vector.dot(direction) + Math.max(Math.abs(vector.dot(right)) / targetX, Math.abs(vector.dot(up)) / targetY);
  };
  const need = map(points, measureNeededDistance);
  const distance = Math.max(camera.near * 4, max(need) ?? 1);
  camera.position.copy(centre).addScaledVector(direction, distance);
  camera.lookAt(centre);
}

/** A screen-sized label: a rounded tag whose width follows its text; its size is set in CSS pixels by `sizeLabels`. */
export function makeScreenLabel(text: string, background: string, foreground = "#ffffff", isOnTop = true) {
  const font = `bold ${Math.round(CANVAS_HEIGHT * glyphShare)}px system-ui, sans-serif`;
  const probe = document.createElement("canvas").getContext("2d");
  if (probe) probe.font = font;
  const width = Math.ceil((probe?.measureText(text).width ?? text.length * 38) + 34);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = CANVAS_HEIGHT;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = background;
    context.beginPath();
    context.roundRect(2, 4, width - 4, CANVAS_HEIGHT - 8, 22);
    context.fill();
    context.fillStyle = foreground;
    context.font = font;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, width / 2, CANVAS_HEIGHT / 2 + 3);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, sizeAttenuation: false, depthTest: !isOnTop })
  );
  sprite.userData.aspect = width / CANVAS_HEIGHT;
  sprite.renderOrder = 5;
  return sprite;
}

/** Sprite height that shows glyphs `emPx` CSS pixels tall through a camera of vertical `fov` on a canvas `heightPx` high. */
export const labelHeight = (fieldOfView: number, heightPixels: number, glyphPixels: number) =>
  ((glyphPixels / glyphShare) * 2 * Math.tan(THREE.MathUtils.degToRad(fieldOfView / 2))) / Math.max(1, heightPixels);

/** Sizes one screen label to height `h` (see `labelHeight`), keeping its text's aspect. */
export const sizeLabel = ({ scale, userData }: THREE.Sprite, height: number) => {
  const { aspect }: { aspect?: number } = userData;
  return scale.set(height * (aspect ?? 1), height, 1);
};

/** Sizes screen labels so their glyphs are `emPx` CSS pixels tall on a canvas `heightPx` CSS pixels high. */
export function sizeLabels(
  labels: THREE.Sprite[],
  camera: THREE.PerspectiveCamera,
  heightPixels: number,
  glyphPixels: number
) {
  const height = labelHeight(camera.fov, heightPixels, glyphPixels);
  const resizeLabel = (label: THREE.Sprite) => sizeLabel(label, height);
  forEach(labels, resizeLabel);
}
