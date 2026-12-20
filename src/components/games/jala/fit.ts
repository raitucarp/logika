import * as THREE from "three";
import { baseScaleOf } from "../engine";

/**
 * In-world text sizing. Every text sprite keeps its unscaled size in
 * `userData.base`; it is scaled by `k` and the smallest are lifted up to
 * `floor` world units tall (see `sizing.ts` for how the floor is chosen),
 * never past a sprite's own `userData.cap`. A hovered sign adds its own
 * `userData.boost` on top.
 */

export interface TextFit {
  textScale: number;
  floor: number;
}

/** Phone portrait fits: layered bays are drawn smaller, so their floor is higher. */
export const PHONE_FIT: TextFit = { textScale: 1.3, floor: 0.44 };
export const PHONE_DEEP_FIT: TextFit = { textScale: 1.3, floor: 0.7 };

/** Growth of text `size` units tall under a fit, never past `cap`. */
export const grown = (size: number, { textScale, floor }: TextFit, cap = Infinity) =>
  Math.min(Math.max(textScale, floor / size), cap / size);

/** Growth of one sprite under a fit, hover boost excluded. */
export const growth = ({ userData }: THREE.Sprite, fit: TextFit) => {
  const base: THREE.Vector3 | undefined = userData.base;
  return base ? grown(base.y, fit, userData.cap ?? Infinity) : 1;
};

/** Size every text sprite under `obj` (itself included) for the fit. */
export function fitText(node: THREE.Object3D, fit: TextFit) {
  const resizeTextSprite = (otherNode: THREE.Object3D) => {
    const { userData, scale } = otherNode;
    if (!(otherNode instanceof THREE.Sprite) || !userData.base) return;
    const boost: number = userData.boost ?? 1;
    scale.copy(baseScaleOf(otherNode)).multiplyScalar(growth(otherNode, fit) * boost);
  };
  node.traverse(resizeTextSprite);
}
