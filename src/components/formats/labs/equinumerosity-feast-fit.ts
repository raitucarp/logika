import * as THREE from "three";
import { filter, flatMap, map } from "lodash-es";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";
import type { FeastRig } from "./equinumerosity-feast-scene";

/** The camera looks at the feast from the front and above, along this direction. */
export const VIEW_DIRECTION = new THREE.Vector3(0, 1.2, 1).normalize();
const MARGIN = 0.15;
/** Label glyph height in CSS pixels: 13 on a phone-width stage, 15 on anything wider. */
export const labelPixels = (width: number) => (width < 520 ? 13 : 15);
/** A label canvas is this many times its glyph height (see `makeScreenLabel`). */
const TAG_PER_GLYPH = 1 / 0.7;

const hasVisible = ({ visible }: THREE.Sprite) => visible;

/**
 * Sizes the labels, then fits the camera twice: first to the feast's box, then to that box plus the full extent
 * of every visible label at the scale the first fit gives, so neither a diner nor a label is cut at the edges.
 */
export function fitFeast(
  rig: FeastRig,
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
  const pixelsPerUnit = heightPixels / Math.max(0.01, camera.position.distanceTo(centre) * span);
  camera.updateMatrixWorld();
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const tagHeight = (glyphPixels * TAG_PER_GLYPH) / pixelsPerUnit;
  const createExtent = (sprite: THREE.Sprite) => {
    const at = sprite.getWorldPosition(new THREE.Vector3());
    const { aspect }: { aspect?: number } = sprite.userData;
    const halfWidth = (tagHeight * (aspect ?? 1)) / 2;
    const toTagCorner = ([index, innerIndex]: number[]) =>
      at
        .clone()
        .addScaledVector(right, index * halfWidth)
        .addScaledVector(up, (innerIndex * tagHeight) / 2);
    return map(
      [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ],
      toTagCorner
    );
  };
  const extents = flatMap(filter(rig.labels, hasVisible), createExtent);
  fitCamera(camera, [...box, ...extents], VIEW_DIRECTION, MARGIN);
}
