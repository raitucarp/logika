import * as THREE from "three";
import { filter, flatMap, forEach, map } from "lodash-es";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";
import type { SasRig } from "./cau-sasando-scene";

/** The camera looks at the workshop from the front and a little above. */
export const VIEW_DIR = new THREE.Vector3(0, 0.32, 1).normalize();
const MARGIN = 0.15;
/** Glyph height in CSS pixels: 13 on a phone-width stage, 15 on anything wider. */
const labelPx = (width: number) => (width < 520 ? 13 : 15);
/** A tag canvas is this many times its glyph height (see `makeScreenLabel`). */
const TAG_PER_EM = 1 / 0.7;

/**
 * Sizes the tags, then fits the camera twice: to the sasando and the scale, then to that box plus the full extent
 * of every visible tag (each anchored at its own `center`) at the scale the first fit gives, so nothing is cut.
 */
export function fitSasando(rig: SasRig, root: THREE.Group, camera: THREE.PerspectiveCamera, widthPx: number, heightPx: number) {
  const em = labelPx(widthPx);
  sizeLabels(rig.labels, camera, heightPx, em);
  const box = worldCorners(rig.bounds, root);
  fitCamera(camera, box, VIEW_DIR, MARGIN);
  const centre = new THREE.Box3().setFromPoints(box).getCenter(new THREE.Vector3());
  const span = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  // Each pass sizes the tags for the distance the last pass chose; two passes settle it.
  forEach([0, 1], () => {
    const pxPerUnit = heightPx / Math.max(0.01, camera.position.distanceTo(centre) * span);
    camera.updateMatrixWorld();
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const tagH = (em * TAG_PER_EM) / pxPerUnit;
    const extents = flatMap(filter(rig.labels, ({ visible }) => visible), (s) => {
      const at = s.getWorldPosition(new THREE.Vector3());
      const { aspect = 1 }: { aspect?: number } = s.userData;
      const w = tagH * aspect;
      return map([[-s.center.x, -0.5], [1 - s.center.x, -0.5], [-s.center.x, 0.5], [1 - s.center.x, 0.5]], ([i, j]) =>
        at.clone().addScaledVector(right, i * w).addScaledVector(up, j * tagH));
    });
    fitCamera(camera, [...box, ...extents], VIEW_DIR, MARGIN);
  });
}
