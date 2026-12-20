import * as THREE from "three";
import { map } from "lodash-es";
import { arcRibbon, loopRibbon } from "./sculpt-badge-ribbons";

/** Heights on a peg where R (low) and S (high) ropes tie on. */
export const PEG_TIE = { low: 0.2, high: 0.3 };

/** The tie point on a peg standing at `spot` (board top 0.05). */
export const tie = (spot: THREE.Vector3, level: keyof typeof PEG_TIE) => spot.clone().setY(0.05 + PEG_TIE[level]);

/** Ropes for a list of pairs between pegs; loops for ⟨x, x⟩. */
export function ropes(
  spots: Record<string, THREE.Vector3>,
  pairs: [string, string][],
  material: THREE.Material,
  level: keyof typeof PEG_TIE,
  lift = 0.2
) {
  const createRope = ([x, y]: [string, string]) =>
    x === y
      ? loopRibbon(tie(spots[x], level), spots[x].clone().setY(0), material, 0.14)
      : arcRibbon(tie(spots[x], level), tie(spots[y], level), material, lift, 0.06);
  return map(pairs, createRope);
}
