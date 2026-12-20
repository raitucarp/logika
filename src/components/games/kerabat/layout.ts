import * as THREE from "three";

/**
 * World layout of the Ngada village plaza. Positions are given as `s` (along
 * the screen's horizontal) and `d` (depth, growing toward the viewer); the
 * arrangements (`wide.ts`, `portrait.ts`) place everything by its spot on
 * screen and `arrange.ts` turns those spots into ground points.
 */

const SQUARE_ROOT_OF_TWO = Math.SQRT2;
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);

/** World point at street offset `s`, depth `d` and height `y`. */
export const at = (streetOffset: number, depth: number, y = 0) =>
  new THREE.Vector3((streetOffset + depth) / SQUARE_ROOT_OF_TWO, y, (depth - streetOffset) / SQUARE_ROOT_OF_TWO);

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = ({ x, z, y }: THREE.Vector3) => ({
  screenX: (x - z) / SQUARE_ROOT_OF_TWO,
  screenY: (2 * y - x - z) / SQUARE_ROOT_OF_SIX,
});

/** Ground point (y = 0) shown at a screen offset. */
export const groundAt = (screenX: number, screenY: number) => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

/** Rotation that turns a block's x axis along the street. */
export const STREET_YAW = Math.PI / 4;

/** Screen rise per unit of height and screen drop per unit of depth. */
export const RISE = Math.sqrt(2 / 3);
export const SINK = 1 / Math.sqrt(3);

/** Screen box in true-isometric screen units. */
export interface ScreenBox {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

export interface Layout {
  readonly plots: number;
  readonly plot: (index: number) => THREE.Vector3;
  /** Spot of the k-th of n villagers in front of house i, and the height of its name tag. */
  readonly slot: (index: number, villagerIndex: number, villagerCount: number) => THREE.Vector3;
  readonly lift: (index: number, villagerIndex: number, villagerCount: number) => number;
  /** Spot of the k-th villager in the gate queue, and the height of its name tag. */
  readonly queue: (queueIndex: number) => THREE.Vector3;
  readonly queueLift: (queueIndex: number) => number;
  readonly gate: THREE.Vector3;
  readonly carpenter: THREE.Vector3;
  readonly messenger: THREE.Vector3;
  readonly board: THREE.Vector3;
  readonly elder: THREE.Vector3;
  /** Local spots of a house's sign and of its numbered stake (with the stake tag's height). */
  readonly signAt: THREE.Vector3;
  readonly stakeAt: THREE.Vector3;
  readonly stakeY: number;
  /** Notice board grid: columns, column pitch, row height, rows and the panel's world height. */
  readonly grid: {
    readonly columns: number;
    readonly pitch: number;
    readonly row: number;
    readonly rows: number;
    readonly height: number;
  };
  /** Tag heights of the stair, the elder, the crier and the thatcher, and the spot of the k-th roof plaque. */
  readonly tags: { readonly gate: number; readonly elder: number; readonly news: number; readonly roof: number };
  readonly plaque: (plaqueIndex: number) => THREE.Vector3;
  /** How much the props of the stair, elder, crier and thatcher shrink. */
  readonly props: number;
  /** Street extent of the ground, depth extent of the plaza and of the queue's lane. */
  readonly streetStart: number;
  readonly streetEnd: number;
  readonly depthStart: number;
  readonly depthEnd: number;
  readonly lane: [number, number];
  /** Depth of the house row when the hillside stands behind it (wide screens). */
  readonly hill: number | null;
  /** Everything that must stay in frame. */
  readonly box: ScreenBox;
}
