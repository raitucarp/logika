import * as THREE from "three";
import type { Cell } from "./rules";
import type { Specification } from "./types";

/**
 * World layout of the bay. First coordinate (posts, A) runs along +z, second
 * (bridge spans, B) along +x, third (depth layers, C) downward. Lower layers
 * hang far enough below the surface that, seen from the isometric camera, no
 * layer covers another (each layer's screen diamond is (rows + cols)/√6 tall).
 */

const SQUARE_ROOT_OF_TWO = Math.SQRT2;
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = (x: number, y: number, z: number) => ({
  screenX: (x - z) / SQUARE_ROOT_OF_TWO,
  screenY: (-x + 2 * y - z) / SQUARE_ROOT_OF_SIX,
});

/** Ground point (y = 0) shown at a screen offset. */
export const groundAt = (screenX: number, screenY: number) => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

/** World point at height `y` shown at a screen offset. */
export const fromScreen = (screenX: number, screenY: number, y: number) =>
  new THREE.Vector3(
    (SQUARE_ROOT_OF_TWO * screenX + 2 * y - SQUARE_ROOT_OF_SIX * screenY) / 2,
    y,
    (2 * y - SQUARE_ROOT_OF_SIX * screenY - SQUARE_ROOT_OF_TWO * screenX) / 2
  );

/** World height that lifts a sprite by `dy` screen units. */
export const liftFor = (deltaY: number) => (deltaY * SQUARE_ROOT_OF_SIX) / 2;

export interface Layout {
  readonly rows: number;
  readonly columns: number;
  readonly layers: number;
  readonly gap: number;
  readonly layerY: (layerIndex: number) => number;
  readonly cellPosition: (cell: Cell) => THREE.Vector3;
  /** Height of the bridge deck and of the post signs. */
  readonly deckY: number;
  readonly postX: number;
  readonly bridgeZ: number;
  /** Where the boat waits between casts. */
  readonly boatHome: THREE.Vector3;
}

export function makeLayout(specification: Specification): Layout {
  const { axes } = specification;
  const rows = axes[0].length;
  const columns = axes[1].length;
  const layers = axes[2]?.length ?? 1;
  const gap = layers > 1 ? Math.max((rows + columns) / 2 + 0.7, columns + 0.3, rows + 0.3) : 0;
  const layerY = (layerIndex: number) => -layerIndex * gap;
  return {
    rows,
    columns,
    layers,
    gap,
    layerY,
    cellPosition: (cell) => new THREE.Vector3(cell[1], layerY(cell[2] ?? 0), cell[0]),
    deckY: 0.42,
    postX: -0.85,
    bridgeZ: -0.95,
    boatHome: new THREE.Vector3(columns + 0.25, 0, Math.max(0.6, rows - 0.9)),
  };
}
