import * as THREE from "three";
import { flatMap, forEach, map } from "lodash-es";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";
import { TAG_X, placeScenery, sceneryBox, type GaugeRig } from "./cut-gauge-scene";
import type { NotchRig } from "./cut-gauge-scene";

/** The camera looks at the gauge almost head-on, a little from above, so the notches stand in a clean column. */
export const VIEW_DIRECTION = new THREE.Vector3(0, 0.3, 1).normalize();
const MARGIN = 0.15;
/** Label glyph height in CSS pixels: 13 on a phone-width stage, 15 on anything wider. */
export const labelPixels = (width: number) => (width < 520 ? 13 : 15);
/** A label canvas is this many times its glyph height (see `makeScreenLabel`). */
const TAG_PER_GLYPH = 1 / 0.7;
/** Gap between the two tags (and the notch they flank), in CSS pixels. */
const GAP_PIXELS = 3;

/** World points at the four corners of a screen label, honouring its anchor (`center`). */
function labelCorners(sprite: THREE.Sprite, tagHeight: number, right: THREE.Vector3, up: THREE.Vector3) {
  const at = sprite.getWorldPosition(new THREE.Vector3());
  const { aspect = 1 }: { aspect?: number } = sprite.userData;
  const labelWidth = tagHeight * aspect;
  const xValues = [-sprite.center.x * labelWidth, (1 - sprite.center.x) * labelWidth];
  const yValues = [-sprite.center.y * tagHeight, (1 - sprite.center.y) * tagHeight];
  const createLabelCorner = (x: number) => {
    const toLabelCorner = (y: number) => at.clone().addScaledVector(right, x).addScaledVector(up, y);
    return map(yValues, toLabelCorner);
  };
  return flatMap(xValues, createLabelCorner);
}

/**
 * Lays the scenery out for the stage's shape, sizes the labels, then fits the camera twice: first to the post and
 * scenery, then to that plus every label at the scale the first fit gives. The two tags are pushed apart
 * (submerged below its notch, dry above), so they never overlap however close the notches are.
 */
export function fitGauge(
  rig: GaugeRig,
  root: THREE.Group,
  camera: THREE.PerspectiveCamera,
  widthPixels: number,
  heightPixels: number
) {
  placeScenery(rig, widthPixels / Math.max(1, heightPixels));
  const glyphPixels = labelPixels(widthPixels);
  sizeLabels(rig.labels, camera, heightPixels, glyphPixels);
  const box = worldCorners(sceneryBox(rig), root);
  fitCamera(camera, box, VIEW_DIRECTION, MARGIN);
  const centre = new THREE.Box3().setFromPoints(box).getCenter(new THREE.Vector3());
  const span = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const pixelsPerUnit = heightPixels / Math.max(0.01, camera.position.distanceTo(centre) * span);
  const tagHeight = (glyphPixels * TAG_PER_GLYPH) / pixelsPerUnit;
  const off = tagHeight / 2 + GAP_PIXELS / pixelsPerUnit;
  const placeNotchLabels = ({ sub, y, dry }: NotchRig) => {
    sub.position.set(TAG_X, y - off, 0.1);
    dry.position.set(TAG_X, y + off, 0.1);
  };
  forEach(rig.notches, placeNotchLabels);
  camera.updateMatrixWorld();
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const createExtent = (label: THREE.Sprite) => labelCorners(label, tagHeight, right, up);
  // Every tag counts, shown or not, so the view never jumps when the water settles.
  const extents = flatMap(rig.labels, createExtent);
  fitCamera(camera, [...box, ...extents], VIEW_DIRECTION, MARGIN);
}
