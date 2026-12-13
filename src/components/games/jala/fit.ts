import * as THREE from "three";

/**
 * In-world text sizing. Every text sprite keeps its unscaled size in
 * `userData.base`; portrait phones grow all of them by `k` and lift the
 * smallest up to `floor` world units tall (layered bays are drawn smaller,
 * so their floor is higher), never past a sprite's own `userData.cap`. A
 * hovered sign adds its own `userData.boost` on top.
 */

export interface TextFit {
  tall: boolean;
  k: number;
  floor: number;
}

export const WIDE_FIT: TextFit = { tall: false, k: 1, floor: 0 };
export const TALL_FIT: TextFit = { tall: true, k: 1.3, floor: 0.44 };
export const TALL_DEEP_FIT: TextFit = { tall: true, k: 1.3, floor: 0.65 };

/** Growth of text `size` units tall under a fit, never past `cap`. */
export const grown = (size: number, fit: TextFit, cap = Infinity) =>
  Math.max(1, Math.min(Math.max(fit.k, fit.floor / size), cap / size));

/** Growth of one sprite under a fit, hover boost excluded. */
export const growth = (s: THREE.Sprite, fit: TextFit) => {
  const base = s.userData.base as THREE.Vector3 | undefined;
  return base ? grown(base.y, fit, (s.userData.cap as number | undefined) ?? Infinity) : 1;
};

/** Size every text sprite under `obj` (itself included) for the fit. */
export function fitText(obj: THREE.Object3D, fit: TextFit) {
  obj.traverse((o) => {
    if (!(o instanceof THREE.Sprite) || !o.userData.base) return;
    const boost = (o.userData.boost as number | undefined) ?? 1;
    o.scale.copy(o.userData.base as THREE.Vector3).multiplyScalar(growth(o, fit) * boost);
  });
}
