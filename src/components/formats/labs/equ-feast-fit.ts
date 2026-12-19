import * as THREE from "three";
import { filter, flatMap, map } from "lodash-es";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";
import type { FeastRig } from "./equ-feast-scene";

/** The camera looks at the feast from the front and above, along this direction. */
export const VIEW_DIR = new THREE.Vector3(0, 1.2, 1).normalize();
const MARGIN = 0.15;
/** Label glyph height in CSS pixels: 13 on a phone-width stage, 15 on anything wider. */
export const labelPx = (width: number) => (width < 520 ? 13 : 15);
/** A label canvas is this many times its glyph height (see `makeScreenLabel`). */
const TAG_PER_EM = 1 / 0.7;

/**
 * Sizes the labels, then fits the camera twice: first to the feast's box, then to that box plus the full extent
 * of every visible label at the scale the first fit gives, so neither a diner nor a label is cut at the edges.
 */
export function fitFeast(rig: FeastRig, root: THREE.Group, camera: THREE.PerspectiveCamera, widthPx: number, heightPx: number) {
  const em = labelPx(widthPx);
  sizeLabels(rig.labels, camera, heightPx, em);
  const box = worldCorners(rig.bounds, root);
  fitCamera(camera, box, VIEW_DIR, MARGIN);
  const centre = new THREE.Box3().setFromPoints(box).getCenter(new THREE.Vector3());
  const span = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const pxPerUnit = heightPx / Math.max(0.01, camera.position.distanceTo(centre) * span);
  camera.updateMatrixWorld();
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const tagH = (em * TAG_PER_EM) / pxPerUnit;
  const extents = flatMap(
    filter(rig.labels, ({ visible }) => visible),
    (s) => {
      const at = s.getWorldPosition(new THREE.Vector3());
      const { aspect }: { aspect?: number } = s.userData;
      const halfW = (tagH * (aspect ?? 1)) / 2;
      return map([[-1, -1], [1, -1], [-1, 1], [1, 1]], ([i, j]) => at.clone().addScaledVector(right, i * halfW).addScaledVector(up, (j * tagH) / 2));
    }
  );
  fitCamera(camera, [...box, ...extents], VIEW_DIR, MARGIN);
}
