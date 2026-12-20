import * as THREE from "three";
import { filter, flatMap, map } from "lodash-es";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";

/** The camera looks at the hall from the front and above, along this direction. */
export const VIEW_DIRECTION = new THREE.Vector3(0, 1.25, 1).normalize();
const MARGIN = 0.15;
/** Tag glyph height in CSS pixels: 13 on a phone-width stage, 15 on anything wider. */
export const labelPixels = (width: number) => (width < 520 ? 13 : 15);
/** A tag canvas is this many times its glyph height (see `makeTag`). */
const TAG_PER_GLYPH_HEIGHT = 1 / 0.7;

interface Fittable {
  readonly labels: THREE.Sprite[];
  readonly bounds: THREE.Box3;
}

/** The four corners of a screen-sized tag at the current fit, honouring its pivot (`sprite.center`). */
function tagCorners(sprite: THREE.Sprite, tagHeight: number, right: THREE.Vector3, up: THREE.Vector3) {
  const at = sprite.getWorldPosition(new THREE.Vector3());
  const { aspect = 1 }: { aspect?: number } = sprite.userData;
  const width = tagHeight * aspect;
  const x0 = -sprite.center.x * width;
  const y0 = -sprite.center.y * tagHeight;
  const toTagCorner = ([index, innerIndex]: number[]) =>
    at
      .clone()
      .addScaledVector(right, x0 + index * width)
      .addScaledVector(up, y0 + innerIndex * tagHeight);
  return map(
    [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ],
    toTagCorner
  );
}

const hasVisible = ({ visible }: THREE.Sprite) => visible;

/**
 * Sizes the tags, then fits the camera twice: first to the hall's box, then to that box plus the full extent of
 * every visible tag at the scale the first fit gives, so neither a figure nor a tag is cut at the stage's edges.
 */
export function fitHall(
  rig: Fittable,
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
  const createExtent = (sprite: THREE.Sprite) => tagCorners(sprite, tagHeight, right, up);
  const extents = flatMap(filter(rig.labels, hasVisible), createExtent);
  fitCamera(camera, [...box, ...extents], VIEW_DIRECTION, MARGIN);
}
