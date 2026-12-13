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
export const toScreen = (p: THREE.Vector3) => ({ sx: (p.x - p.z) / S2, sy: (2 * p.y - p.x - p.z) / S6 });

/** Ground point (y = 0) shown at a screen offset. */
export const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

/** Rotation that turns a block's x axis along the street. */
export const STREET_YAW = Math.PI / 4;

/** Screen rise per unit of height and screen drop per unit of depth. */
export const RISE = Math.sqrt(2 / 3);
export const SINK = 1 / Math.sqrt(3);

/** Screen box in true-isometric screen units. */
export interface ScreenBox {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

export interface Layout {
  plots: number;
  plot: (i: number) => THREE.Vector3;
  /** Spot of the k-th of n villagers in front of house i, and the height of its name tag. */
  slot: (i: number, k: number, n: number) => THREE.Vector3;
  lift: (i: number, k: number, n: number) => number;
  /** Spot of the k-th villager in the gate queue, and the height of its name tag. */
  queue: (k: number) => THREE.Vector3;
  queueLift: (k: number) => number;
  gate: THREE.Vector3;
  carpenter: THREE.Vector3;
  messenger: THREE.Vector3;
  board: THREE.Vector3;
  elder: THREE.Vector3;
  /** Local spots of a house's sign and of its numbered stake (with the stake tag's height). */
  signAt: THREE.Vector3;
  stakeAt: THREE.Vector3;
  stakeY: number;
  /** Notice board grid: columns, column pitch, row height, rows and the panel's world height. */
  grid: { cols: number; pitch: number; row: number; rows: number; h: number };
  /** Tag heights of the stair, the elder, the crier and the thatcher, and the spot of the k-th roof plaque. */
  tags: { gate: number; elder: number; news: number; roof: number };
  plaque: (k: number) => THREE.Vector3;
  /** How much the props of the stair, elder, crier and thatcher shrink. */
  props: number;
  /** Street extent of the ground, depth extent of the plaza and of the queue's lane. */
  s0: number;
  s1: number;
  d0: number;
  d1: number;
  lane: [number, number];
  /** Depth of the house row when the hillside stands behind it (wide screens). */
  hill: number | null;
  /** Everything that must stay in frame. */
  box: ScreenBox;
}
