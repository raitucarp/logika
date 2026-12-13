import * as THREE from "three";

/**
 * World layout of the Ngada village plaza. Positions are given as `s` (along
 * the screen's horizontal) and `d` (depth, growing toward the viewer). The
 * house plots stand in a row across the stone plaza with their villagers
 * lined up in front; the stone stair and its queue are at the front left,
 * the thatcher behind it, the testimony board right beside the last house
 * and Ebu Lalu's council seat at the front right. The upper terrace and the
 * mountain behind are scenery only: the camera frames the playable band.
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

export const STEP = 3.1;
const SLOT = 0.62;
const YARD_D = 1.05;
const QUEUE_D = 3.2;
const QUEUE_STEP = 0.75;
/** Every other villager stands one row further forward, so neighbouring name tags never overlap. */
const ROW_D = 0.8;
/** Name tag height above a villager on wide screens. */
const TAG_Y = 1.24;

export interface Layout {
  plots: number;
  half: number;
  plotS: (i: number) => number;
  plot: (i: number) => THREE.Vector3;
  /** Spot of the k-th of n villagers in front of house i. */
  slot: (i: number, k: number, n: number) => THREE.Vector3;
  queue: (k: number) => THREE.Vector3;
  gate: THREE.Vector3;
  carpenter: THREE.Vector3;
  messenger: THREE.Vector3;
  board: THREE.Vector3;
  elder: THREE.Vector3;
  /** Street-space extent of the ground. */
  s0: number;
  s1: number;
  /** Height of a villager's name tag, in the yard of house i (k-th of n) or in the gate queue. */
  lift: (i: number, k: number, n: number) => number;
  queueLift: (k: number) => number;
  /** The rearranged village of portrait phones (absent on wide screens). */
  phone?: PhoneLayout;
}

/** Extra placements of the portrait arrangement (screen box in true-isometric screen units). */
export interface PhoneLayout {
  /** Local spots of a house's sign and of its numbered stake. */
  signAt: THREE.Vector3;
  stakeAt: THREE.Vector3;
  stakeY: number;
  /** Notice board grid: columns, column pitch, row height, rows and the panel's world height. */
  board: { cols: number; pitch: number; row: number; rows: number; h: number };
  /** Tag heights of the stair, the elder, the crier and the thatcher, and the spot of the k-th roof plaque. */
  tags: { gate: number; elder: number; news: number; roof: number };
  plaque: (k: number) => THREE.Vector3;
  /** How much the props of the stair, elder, crier and thatcher shrink. */
  props: number;
  /** Depth extent of the plaza and of the lane under the queue. */
  d0: number;
  d1: number;
  lane: [number, number];
  box: { sx0: number; sx1: number; sy0: number; sy1: number };
}

export function makeLayout(plots: number): Layout {
  const half = ((plots - 1) * STEP) / 2;
  const plotS = (i: number) => (i - (plots - 1) / 2) * STEP;
  return {
    plots,
    half,
    plotS,
    plot: (i) => at(plotS(i), 0),
    slot: (i, k, n) => at(plotS(i) + (k - (n - 1) / 2) * SLOT, YARD_D + (k % 2) * ROW_D),
    queue: (k) => at(-half - 0.7 + k * QUEUE_STEP, QUEUE_D + (k % 2) * ROW_D),
    gate: at(-half - 1.65, QUEUE_D + ROW_D / 2),
    carpenter: at(-half - 2.0, 0.55),
    messenger: at(-half - 2.05, 1.95),
    board: at(half + 3.05, 0.9),
    elder: at(half + 1.35, 3.45),
    s0: -half - 3.6,
    s1: half + 5.0,
    lift: () => TAG_Y,
    queueLift: () => TAG_Y,
  };
}
