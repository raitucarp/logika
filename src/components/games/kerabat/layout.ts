import * as THREE from "three";

/**
 * World layout of the Ngada village plaza. Positions are given as `s` (along
 * the screen's horizontal) and `d` (depth, growing toward the viewer); the
 * arrangements (`wide.ts`, `portrait.ts`) place everything by its spot on
 * screen and `arrange.ts` turns those spots into ground points.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);

/** World point at street offset `s`, depth `d` and height `y`. */
export const at = (s: number, d: number, y = 0) => new THREE.Vector3((s + d) / S2, y, (d - s) / S2);

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = ({ x, z, y }: THREE.Vector3) => ({ sx: (x - z) / S2, sy: (2 * y - x - z) / S6 });

/** Ground point (y = 0) shown at a screen offset. */
export const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

/** Rotation that turns a block's x axis along the street. */
export const STREET_YAW = Math.PI / 4;

/** Screen rise per unit of height and screen drop per unit of depth. */
export const RISE = Math.sqrt(2 / 3);
export const SINK = 1 / Math.sqrt(3);

/** Screen box in true-isometric screen units. */
export interface ScreenBox {
  readonly sx0: number;
  readonly sx1: number;
  readonly sy0: number;
  readonly sy1: number;
}

export interface Layout {
  readonly plots: number;
  readonly plot: (index: number) => THREE.Vector3;
  /** Spot of the k-th of n villagers in front of house i, and the height of its name tag. */
  readonly slot: (index: number, k: number, n: number) => THREE.Vector3;
  readonly lift: (index: number, k: number, n: number) => number;
  /** Spot of the k-th villager in the gate queue, and the height of its name tag. */
  readonly queue: (k: number) => THREE.Vector3;
  readonly queueLift: (k: number) => number;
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
  readonly grid: { readonly cols: number; readonly pitch: number; readonly row: number; readonly rows: number; readonly h: number };
  /** Tag heights of the stair, the elder, the crier and the thatcher, and the spot of the k-th roof plaque. */
  readonly tags: { readonly gate: number; readonly elder: number; readonly news: number; readonly roof: number };
  readonly plaque: (k: number) => THREE.Vector3;
  /** How much the props of the stair, elder, crier and thatcher shrink. */
  readonly props: number;
  /** Street extent of the ground, depth extent of the plaza and of the queue's lane. */
  readonly s0: number;
  readonly s1: number;
  readonly d0: number;
  readonly d1: number;
  readonly lane: [number, number];
  /** Depth of the house row when the hillside stands behind it (wide screens). */
  readonly hill: number | null;
  /** Everything that must stay in frame. */
  readonly box: ScreenBox;
}
