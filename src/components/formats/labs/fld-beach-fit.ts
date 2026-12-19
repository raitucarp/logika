import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";

/** The camera looks at the flag row from the front and a little above, the boat behind it and the sea beyond. */
export const VIEW_DIR = new THREE.Vector3(0, 0.62, 1).normalize();
const MARGIN = 0.15;
/** Tag glyph height in CSS pixels: 13 on a phone-width stage, 15 on anything wider. */
export const labelPx = (width: number) => (width < 520 ? 13 : 15);
/** A tag canvas is this many times its glyph height (see `makeScreenLabel`). */
const TAG_PER_EM = 1 / 0.7;

/**
 * Sizes the tags, then fits the camera twice: first to the beach's box, then to that box plus the full extent of
 * every tag (of every verdict, so a verdict never jumps the view) at the scale the first fit gives. Run each frame,
 * so it follows every resize of the stage.
 */
export function fitBeach(rig: { readonly bounds: THREE.Box3; readonly labels: THREE.Sprite[] }, root: THREE.Group, camera: THREE.PerspectiveCamera, widthPx: number, heightPx: number) {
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
  const extents = flatMap(rig.labels, (s) => {
    const at = s.getWorldPosition(new THREE.Vector3());
    const { aspect = 1 }: { aspect?: number } = s.userData;
    const halfW = (tagH * aspect) / 2;
    // A tag hangs up from its anchor (its sprite centre is at the bottom edge).
    return map([[-1, 0], [1, 0], [-1, 1], [1, 1]], ([i, j]) => at.clone().addScaledVector(right, i * halfW).addScaledVector(up, j * tagH));
  });
  fitCamera(camera, [...box, ...extents], VIEW_DIR, MARGIN);
}
