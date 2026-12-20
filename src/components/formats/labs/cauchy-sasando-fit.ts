import * as THREE from "three";
import { filter, flatMap, forEach, map } from "lodash-es";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";
import type { SasRig } from "./cauchy-sasando-scene";

/** The camera looks at the workshop from the front and a little above. */
export const VIEW_DIRECTION = new THREE.Vector3(0, 0.32, 1).normalize();
const MARGIN = 0.15;
/** Glyph height in CSS pixels: 13 on a phone-width stage, 15 on anything wider. */
const labelPixels = (width: number) => (width < 520 ? 13 : 15);
/** A tag canvas is this many times its glyph height (see `makeScreenLabel`). */
const TAG_PER_GLYPH = 1 / 0.7;

const hasVisible = ({ visible }: THREE.Sprite) => visible;

/**
 * Sizes the tags, then fits the camera twice: to the sasando and the scale, then to that box plus the full extent
 * of every visible tag (each anchored at its own `center`) at the scale the first fit gives, so nothing is cut.
 */
export function fitSasando(
  rig: SasRig,
  root: THREE.Group,
  camera: THREE.PerspectiveCamera,
  widthPixels: number,
  heightPixels: number
) {
  const glyphPixels = labelPixels(widthPixels);
  sizeLabels(rig.labels, camera, heightPixels, glyphPixels);
  const box = worldCorners(rig.bounds, root);
  fitCamera(camera, box, VIEW_DIRECTION, MARGIN);
  const centre = new THREE.Box3().setFromPoints(box).getCenter(new THREE.Vector3());
  const span = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const fitAroundTags = () => {
    const pixelsPerUnit = heightPixels / Math.max(0.01, camera.position.distanceTo(centre) * span);
    camera.updateMatrixWorld();
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const tagHeight = (glyphPixels * TAG_PER_GLYPH) / pixelsPerUnit;
    const createExtent = (sprite: THREE.Sprite) => {
      const at = sprite.getWorldPosition(new THREE.Vector3());
      const { aspect = 1 }: { aspect?: number } = sprite.userData;
      const tagWidth = tagHeight * aspect;
      const toTagCorner = ([index, innerIndex]: number[]) =>
        at
          .clone()
          .addScaledVector(right, index * tagWidth)
          .addScaledVector(up, innerIndex * tagHeight);
      return map(
        [
          [-sprite.center.x, -0.5],
          [1 - sprite.center.x, -0.5],
          [-sprite.center.x, 0.5],
          [1 - sprite.center.x, 0.5],
        ],
        toTagCorner
      );
    };
    const extents = flatMap(filter(rig.labels, hasVisible), createExtent);
    fitCamera(camera, [...box, ...extents], VIEW_DIRECTION, MARGIN);
  };
  // Each pass sizes the tags for the distance the last pass chose; two passes settle it.
  forEach([0, 1], fitAroundTags);
}
