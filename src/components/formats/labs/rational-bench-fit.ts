import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";

/** The camera looks down on the bench from the front, steep enough that each tag clears the glass behind it. */
export const VIEW_DIRECTION = new THREE.Vector3(0, 1.4, 1).normalize();
const MARGIN = 0.15;
/** Tag glyph height in CSS pixels: 13 on a phone-width stage, 15 on anything wider. */
export const labelPixels = (width: number) => (width < 520 ? 13 : 15);
/** A tag canvas is this many times its glyph height (see `makeScreenLabel`). */
const TAG_PER_GLYPH_HEIGHT = 1 / 0.7;

interface FitBenchRig {
  readonly bounds: THREE.Box3;
  readonly labels: THREE.Sprite[];
}

/**
 * Sizes the tags, then fits the camera twice: first to the bench's box, then to that box plus the full extent of
 * every tag (shown or not, so grouping never jumps the view) at the scale the first fit gives, so neither a glass nor a tag is cut at the edges.
 */
export function fitBench(
  rig: FitBenchRig,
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
  const tagHeight = (glyphPixels * TAG_PER_GLYPH_HEIGHT) / pixelsPerUnit;
  const createExtent = (label: THREE.Sprite) => {
    const at = label.getWorldPosition(new THREE.Vector3());
    const { aspect = 1 }: { aspect?: number } = label.userData;
    const halfWidth = (tagHeight * aspect) / 2;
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
  const extents = flatMap(rig.labels, createExtent);
  fitCamera(camera, [...box, ...extents], VIEW_DIRECTION, MARGIN);
}
