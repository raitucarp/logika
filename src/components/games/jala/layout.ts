import * as THREE from "three";
import type { Cell } from "./rules";
import type { Spec } from "./types";

/**
 * World layout of the bay. First coordinate (posts, A) runs along +z, second
 * (bridge spans, B) along +x, third (depth layers, C) downward. Lower layers
 * hang far enough below the surface that, seen from the isometric camera, no
 * layer covers another (each layer's screen diamond is (rows + cols)/√6 tall).
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = (x: number, y: number, z: number) => ({ sx: (x - z) / S2, sy: (-x + 2 * y - z) / S6 });

/** Ground point (y = 0) shown at a screen offset. */
export const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

/** World point at height `y` shown at a screen offset. */
export const fromScreen = (sx: number, sy: number, y: number) =>
  new THREE.Vector3((S2 * sx + 2 * y - S6 * sy) / 2, y, (2 * y - S6 * sy - S2 * sx) / 2);

/** World height that lifts a sprite by `dy` screen units. */
export const liftFor = (dy: number) => (dy * S6) / 2;

export interface Layout {
  readonly rows: number;
  readonly cols: number;
  readonly layers: number;
  readonly gap: number;
  readonly layerY: (k: number) => number;
  readonly cellPos: (cell: Cell) => THREE.Vector3;
  /** Height of the bridge deck and of the post signs. */
  readonly deckY: number;
  readonly postX: number;
  readonly bridgeZ: number;
  /** Where the boat waits between casts. */
  readonly boatHome: THREE.Vector3;
}

export function makeLayout(spec: Spec): Layout {
  const { axes } = spec;
  const rows = axes[0].length;
  const cols = axes[1].length;
  const layers = axes[2]?.length ?? 1;
  const gap = layers > 1 ? Math.max((rows + cols) / 2 + 0.7, cols + 0.3, rows + 0.3) : 0;
  const layerY = (k: number) => -k * gap;
  return {
    rows,
    cols,
    layers,
    gap,
    layerY,
    cellPos: (c) => new THREE.Vector3(c[1], layerY(c[2] ?? 0), c[0]),
    deckY: 0.42,
    postX: -0.85,
    bridgeZ: -0.95,
    boatHome: new THREE.Vector3(cols + 0.25, 0, Math.max(0.6, rows - 0.9)),
  };
}
