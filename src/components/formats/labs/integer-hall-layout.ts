import * as THREE from "three";
import { map, range } from "lodash-es";

/** Mbah Sumi's boxes stand on a long low rack at the back, one per balance −max … max, left to right. */
export const BOX_GAP = 0.5;
export const BOX = { width: 0.38, height: 0.2, depth: 0.3 };
export const RACK_Z = -0.95;
export const RACK_TOP = 0.32;
/** The slip table in front: its top, its centre's depth, and the two crate stacks on it. */
export const TABLE = { y: 0.46, z: 0.95, width: 2.3, depth: 0.72 };
export const STACK_X = 0.95;
export const CRATE = { width: 0.32, height: 0.12, depth: 0.26 };
/** Where the slip lies on the table, and where a filed slip begins its flight. */
export const SLIP_AT = new THREE.Vector3(0, TABLE.y + 0.012, TABLE.z + 0.12);
/** At most this many slips are drawn in one box (the readout lists them all). */
export const BOX_CAP = 8;
/** Mbah Sumi sits on a stool past the rack's right end; Wahyu stands between the rack and the table, on the left. */
export const SUMI_Z = RACK_Z - 0.05;
export const WAHYU_AT = new THREE.Vector3(-2.45, 0, 0.3);

/** The balances −max … max of the boxes, left to right. */
export const balances = (max: number) => range(-max, max + 1);
export const boxX = (balance: number) => balance * BOX_GAP;
/** x of Mbah Sumi: just past the right end of the rack. */
export const sumiX = (max: number) => boxX(max) + 0.6;

/** The resting place of the i-th slip inside the box of balance d (a gently fanned pile). */
export const cardSpot = (balance: number, index: number) =>
  new THREE.Vector3(
    boxX(balance) + ((index % 3) - 1) * 0.025,
    RACK_TOP + 0.03 + index * 0.016,
    RACK_Z + ((index % 2) - 0.5) * 0.03
  );

/**
 * The tag of a box floats above it; odd balances float a tag's height higher, so neighbouring tags never touch,
 * even on a phone, where boxes stand closer on screen than a tag is wide.
 */
export const boxTagAt = (balance: number) =>
  new THREE.Vector3(boxX(balance), RACK_TOP + BOX.height + (Math.abs(balance) % 2 === 1 ? 1.15 : 0.3), RACK_Z);

/** The bottom of the i-th crate (0-based) of a stack at x. */
export const crateAt = (x: number, index: number) =>
  new THREE.Vector3(x, TABLE.y + index * (CRATE.height + 0.008), TABLE.z - 0.08);
/** The height above the floor of a stack's tag: just over the tallest stack the steppers allow. */
export const stackTagY = (max: number) => TABLE.y + max * (CRATE.height + 0.008) + 0.2;

/** A flight path for a filed slip: from the table up over the rack and down into its box. */
export function flightCurve(balance: number, index: number) {
  const end = cardSpot(balance, index);
  const mid = SLIP_AT.clone().lerp(end, 0.5).setY(1.55);
  return new THREE.QuadraticBezierCurve3(SLIP_AT.clone(), mid, end);
}

/** The corners of everything meaningful on the stage (labels are added separately, at their screen size). */
export function hallPoints(max: number) {
  const pointAt = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const left = boxX(-max) - BOX.width;
  const right = sumiX(max) + 0.3;
  const toStackTop = (side: number) => pointAt(side * STACK_X, TABLE.y + 7 * CRATE.height, TABLE.z);
  return [
    pointAt(left, 0, RACK_Z - 0.3),
    pointAt(right, 0, RACK_Z - 0.3),
    pointAt(left, 1.75, RACK_Z),
    pointAt(right, 0.95, RACK_Z),
    pointAt(WAHYU_AT.x - 0.3, 0.95, WAHYU_AT.z + 0.45),
    pointAt(-TABLE.width / 2 - 0.1, 0, TABLE.z + TABLE.depth / 2 + 0.05),
    pointAt(TABLE.width / 2 + 0.1, 0, TABLE.z + TABLE.depth / 2 + 0.05),
    pointAt(0, 1.6, 0),
    ...map([-1, 1], toStackTop),
  ];
}
