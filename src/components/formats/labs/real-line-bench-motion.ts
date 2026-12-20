import * as THREE from "three";
import { constant, filter, flatMap, forEach, map, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";
import type { BenchKey } from "./real-line-bench-props";
import type { BenchRig } from "./real-line-bench-panel";

/** The camera looks at the bench from the front and above, along this direction. */
export const VIEW_DIRECTION = new THREE.Vector3(0, 1.3, 1).normalize();
const MARGIN = 0.15;
const GLOW = 0xffc23a;
/** Label glyph height in CSS pixels: 13 on a phone-width stage, 15 on anything wider. */
const labelPixels = (width: number) => (width < 520 ? 13 : 15);
/** A label canvas is this many times its glyph height (see `makeScreenLabel`). */
const TAG_PER_GLYPH_HEIGHT = 1 / 0.7;
const ease = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;

interface BenchView {
  readonly hovered: BenchKey | null;
  readonly picked: BenchKey | null;
}

/** How strongly a part glows: pointed at, picked, or neither. */
const glowOf = (key: string, { hovered, picked }: BenchView) => {
  const isPartKeyOfHovered = (partKey: string) => partKey === hovered;
  const isPartKeyOfPicked = (partKey: string) => partKey === picked;
  return match(key)
    .when(isPartKeyOfHovered, constant(0.55))
    .when(isPartKeyOfPicked, constant(0.32))
    .otherwise(constant(0));
};

/** Hover glows brighter than a pick; the two panels are lowered onto the floor one after the other. */
export function stepBench(rig: BenchRig | null, view: BenchView, elapsed: number) {
  if (!rig) return;
  const lightPart = ([key, materials]: [string, THREE.MeshStandardMaterial[]]) => {
    const on = glowOf(key, view);
    const lightMaterial = (material: THREE.MeshStandardMaterial) => {
      material.emissive.setHex(GLOW);
      material.emissiveIntensity = on;
    };
    forEach(materials, lightMaterial);
  };
  forEach(toPairs(rig.glow), lightPart);
  const setPositionY = ({ position }: THREE.Group, index: number) => {
    position.y = 0.7 * (1 - ease((elapsed - 0.15 - index * 0.45) / 0.6));
  };
  forEach(rig.drops, setPositionY);
}

const hasVisible = ({ visible }: THREE.Sprite) => visible;

/**
 * Sizes the labels, then fits the camera twice: to the bench's box, then to that box plus the full extent of every
 * label at the scale the first fit gives, so neither a part nor a tag is cut at the canvas edges.
 */
export function fitBench(
  rig: BenchRig,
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
  const createExtent = (sprite: THREE.Sprite) => {
    const at = sprite.getWorldPosition(new THREE.Vector3());
    const { aspect = 1 }: { aspect?: number } = sprite.userData;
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
  const extents = flatMap(filter(rig.labels, hasVisible), createExtent);
  fitCamera(camera, [...box, ...extents], VIEW_DIRECTION, MARGIN);
}
