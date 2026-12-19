import * as THREE from "three";
import type { Spec } from "./types";

/**
 * Where things stand. The sea covers the harbour tiles; land rims it at the
 * back and left, a plank quay on the right. The ledger and order panels float
 * beside the sea on screen (see `scene.ts`), never over a harbour or a lane.
 */

export const SEA_Y = -0.08;
export const LANE_Y = 0.02;
export const ISLAND_R = 0.46;
export const LOOP_R = 0.66;
export const QUAY_W = 2.2;
/** Height at which the floating ledger and order panels hang. */
export const PANEL_Y = 1.2;
/**
 * World sizes of in-world text at text scale 1. `fit.ts` scales them all
 * so the smallest reaches a size in CSS px that suits the canvas (a glyph is
 * 2/3 of a sprite's height).
 */
export const TEXT = { name: 0.36, info: 0.28, flag: 0.3, hover: 0.3, sign: 0.28, head: 0.31, line: 0.28, button: 0.3 };

export function layoutOf(spec: Spec) {
  const [cols, rows] = spec.size;
  const sea = { x0: -1.3, x1: cols - 0.15, z0: -1.3, z1: rows + 0.3 };
  return {
    cols,
    rows,
    sea,
    land: { x0: -2.5, z0: -2.5, x1: sea.x1 + QUAY_W },
  };
}

export type Layout = ReturnType<typeof layoutOf>;

export const tileOf = ({ harbours }: Spec, id: string) => {
  const at = harbours.find((harbour) => harbour.id === id)?.at ?? [0, 0];
  return new THREE.Vector3(at[0], 0, at[1]);
};
