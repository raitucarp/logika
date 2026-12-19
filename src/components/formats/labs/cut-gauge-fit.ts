import * as THREE from "three";
import { flatMap, forEach, map } from "lodash-es";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";
import { TAG_X, placeScenery, sceneryBox, type GaugeRig } from "./cut-gauge-scene";

/** The camera looks at the gauge almost head-on, a little from above, so the notches stand in a clean column. */
export const VIEW_DIR = new THREE.Vector3(0, 0.3, 1).normalize();
const MARGIN = 0.15;
/** Label glyph height in CSS pixels: 13 on a phone-width stage, 15 on anything wider. */
export const labelPx = (width: number) => (width < 520 ? 13 : 15);
/** A label canvas is this many times its glyph height (see `makeScreenLabel`). */
const TAG_PER_EM = 1 / 0.7;
/** Gap between the two tags (and the notch they flank), in CSS pixels. */
const GAP_PX = 3;

/** World points at the four corners of a screen label, honouring its anchor (`center`). */
function labelCorners(s: THREE.Sprite, tagH: number, right: THREE.Vector3, up: THREE.Vector3) {
  const at = s.getWorldPosition(new THREE.Vector3());
  const { aspect = 1 }: { aspect?: number } = s.userData;
  const w = tagH * aspect;
  const xs = [-s.center.x * w, (1 - s.center.x) * w];
  const ys = [-s.center.y * tagH, (1 - s.center.y) * tagH];
  return flatMap(xs, (x) => map(ys, (y) => at.clone().addScaledVector(right, x).addScaledVector(up, y)));
}

/**
 * Lays the scenery out for the stage's shape, sizes the labels, then fits the camera twice: first to the post and
 * scenery, then to that plus every label at the scale the first fit gives. The two tags are pushed apart
 * (submerged below its notch, dry above), so they never overlap however close the notches are.
 */
export function fitGauge(rig: GaugeRig, root: THREE.Group, camera: THREE.PerspectiveCamera, widthPx: number, heightPx: number) {
  placeScenery(rig, widthPx / Math.max(1, heightPx));
  const em = labelPx(widthPx);
  sizeLabels(rig.labels, camera, heightPx, em);
  const box = worldCorners(sceneryBox(rig), root);
  fitCamera(camera, box, VIEW_DIR, MARGIN);
  const centre = new THREE.Box3().setFromPoints(box).getCenter(new THREE.Vector3());
  const span = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const pxPerUnit = heightPx / Math.max(0.01, camera.position.distanceTo(centre) * span);
  const tagH = (em * TAG_PER_EM) / pxPerUnit;
  const off = tagH / 2 + GAP_PX / pxPerUnit;
  forEach(rig.notches, ({ sub, y, dry }) => {
    sub.position.set(TAG_X, y - off, 0.1);
    dry.position.set(TAG_X, y + off, 0.1);
  });
  camera.updateMatrixWorld();
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  // Every tag counts, shown or not, so the view never jumps when the water settles.
  const extents = flatMap(rig.labels, (s) => labelCorners(s, tagH, right, up));
  fitCamera(camera, [...box, ...extents], VIEW_DIR, MARGIN);
}
